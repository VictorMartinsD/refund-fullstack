import { Request, Response } from "express";
import { Prisma, UserRole } from "@prisma/client";
import { prisma } from "@/database/prisma";
import { AppError } from "@/utils/AppError";
import { compare, hash } from "bcrypt";
import { z } from "zod";
import { createHmac, randomInt, timingSafeEqual } from "crypto";
import { sendEmailChangeCode } from "@/providers/email-provider";
import { authConfig } from "@/configs/auth";
import {
  findUserIdByNormalizedEmail,
  normalizeEmail,
} from "@/utils/email";

const emailChangeValidityMinutes = 15;
const emailChangeResendSeconds = 60;
const emailChangeMaxAttempts = 5;

const emailSchema = z
  .string()
  .trim()
  .email({ message: "E-mail inválido" })
  .transform((email) => email.toLowerCase());

function hashConfirmationCode(code: string) {
  return createHmac("sha256", authConfig.jwt.secret).update(code).digest("hex");
}

function confirmationCodesMatch(receivedCode: string, storedHash: string) {
  const receivedHash = hashConfirmationCode(receivedCode);
  const receivedBuffer = Buffer.from(receivedHash);
  const storedBuffer = Buffer.from(storedHash);

  return (
    receivedBuffer.length === storedBuffer.length &&
    timingSafeEqual(receivedBuffer, storedBuffer)
  );
}

const displayNameSchema = z
  .string()
  .trim()
  .min(3, { message: "O nome deve ter pelo menos 3 caracteres" });

const passwordSchema = z
  .string()
  .min(8, { message: "A senha deve ter pelo menos 8 caracteres" })
  .refine((password) => /\p{Ll}/u.test(password), {
    message: "Utilize pelo menos uma letra minúscula",
  })
  .refine((password) => /\p{Lu}/u.test(password), {
    message: "Utilize pelo menos uma letra maiúscula",
  })
  .refine((password) => /\p{N}/u.test(password), {
    message: "Utilize pelo menos um número",
  })
  .refine((password) => /[^\p{L}\p{N}\s]/u.test(password), {
    message: "Utilize pelo menos um caractere especial",
  });

class UsersController {
  async create(request: Request, response: Response) {
    const bodySchema = z.object({
      name: displayNameSchema,
      email: z
        .string()
        .trim()
        .email({ message: "E-mail inválido" })
        .toLowerCase(),
      password: passwordSchema,
    });

    const { name, email, password } = bodySchema.parse(request.body);

    const userWithSameEmail = await findUserIdByNormalizedEmail(email);

    if (userWithSameEmail) {
      throw new AppError("Já existe um usuário cadastrado com esse e-mail");
    }

    const hashedPassword = await hash(password, 8);

    try {
      await prisma.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
          role: UserRole.employee,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new AppError("Já existe um usuário cadastrado com esse e-mail", 409);
      }

      throw error;
    }

    response.status(201).json();
  }

  async updateName(request: Request, response: Response) {
    const bodySchema = z.object({ name: displayNameSchema });
    const result = bodySchema.safeParse(request.body);

    if (!result.success) {
      throw new AppError(result.error.issues[0].message);
    }

    const userId = request.user?.id;

    if (!userId) {
      throw new AppError("Usuário não autenticado", 401);
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true },
    });

    if (!user) {
      throw new AppError("Usuário não encontrado", 404);
    }

    if (result.data.name === user.name) {
      throw new AppError("O novo nome deve ser diferente do nome atual.");
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: { name: result.data.name },
      select: { name: true },
    });

    response.json(updatedUser);
  }

  async updatePassword(request: Request, response: Response) {
    const bodySchema = z
      .object({
        currentPassword: z.string().min(1, {
          message: "Informe sua senha atual",
        }),
        newPassword: passwordSchema,
        newPasswordConfirm: z.string().min(1, {
          message: "Confirme sua nova senha",
        }),
      })
      .refine((data) => data.newPassword === data.newPasswordConfirm, {
        message: "A confirmação da nova senha não corresponde",
        path: ["newPasswordConfirm"],
      });
    const result = bodySchema.safeParse(request.body);

    if (!result.success) {
      throw new AppError(result.error.issues[0].message);
    }

    const userId = request.user?.id;

    if (!userId) {
      throw new AppError("Usuário não autenticado", 401);
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, password: true },
    });

    if (!user) {
      throw new AppError("Usuário não encontrado", 404);
    }

    const currentPasswordMatches = await compare(
      result.data.currentPassword,
      user.password,
    );

    if (!currentPasswordMatches) {
      throw new AppError("A senha atual está incorreta.", 400);
    }

    const newPasswordMatches = await compare(
      result.data.newPassword,
      user.password,
    );

    if (newPasswordMatches) {
      throw new AppError(
        "A nova senha precisa ser diferente da senha atual.",
        400,
      );
    }

    const hashedPassword = await hash(result.data.newPassword, 8);

    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    });

    response.json({ message: "Senha atualizada com sucesso." });
  }

  async checkEmailAvailability(request: Request, response: Response) {
    const result = z
      .object({ email: emailSchema })
      .safeParse(request.query);

    if (!result.success) {
      throw new AppError(result.error.issues[0].message);
    }

    const userId = request.user?.id;
    if (!userId) {
      throw new AppError("Usuário não autenticado", 401);
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true },
    });

    if (!user) {
      throw new AppError("Usuário não encontrado", 404);
    }

    if (result.data.email === normalizeEmail(user.email)) {
      response.json({
        available: false,
        reason: "Este e-mail já está associado à sua conta.",
      });
      return;
    }

    const accountWithEmail = await findUserIdByNormalizedEmail(
      result.data.email,
    );

    response.json({
      available: !accountWithEmail,
      reason: accountWithEmail
        ? "Este e-mail já está sendo utilizado por outra conta."
        : undefined,
    });
  }

  async requestEmailChange(request: Request, response: Response) {
    const result = z
      .object({ email: emailSchema })
      .safeParse(request.body);

    if (!result.success) {
      throw new AppError(result.error.issues[0].message);
    }

    const userId = request.user?.id;
    if (!userId) {
      throw new AppError("Usuário não autenticado", 401);
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true },
    });

    if (!user) {
      throw new AppError("Usuário não encontrado", 404);
    }

    const newEmail = result.data.email;

    if (newEmail === normalizeEmail(user.email)) {
      throw new AppError(
        "Este e-mail já está associado à sua conta.",
        400,
      );
    }

    const accountWithEmail = await findUserIdByNormalizedEmail(newEmail);

    if (accountWithEmail) {
      throw new AppError(
        "Este e-mail já está sendo utilizado por outra conta.",
        409,
      );
    }

    const code = String(randomInt(100000, 1000000));
    const now = new Date();
    const expiresAt = new Date(
      now.getTime() + emailChangeValidityMinutes * 60 * 1000,
    );
    const resendAvailableAt = new Date(
      now.getTime() + emailChangeResendSeconds * 1000,
    );

    try {
      await prisma.$transaction(async (transaction) => {
        const existingRequest =
          await transaction.emailChangeRequest.findUnique({
            where: { userId: user.id },
          });

        if (existingRequest) {
          if (existingRequest.resendAvailableAt > now) {
            const seconds = Math.ceil(
              (existingRequest.resendAvailableAt.getTime() - now.getTime()) /
                1000,
            );
            throw new AppError(
              `Aguarde ${seconds} segundos antes de solicitar um novo código.`,
              429,
            );
          }

          await transaction.emailChangeRequest.update({
            where: { id: existingRequest.id },
            data: {
              email: newEmail,
              codeHash: hashConfirmationCode(code),
              expiresAt,
              resendAvailableAt,
              attempts: 0,
              createdAt: now,
            },
          });
          return;
        }

        await transaction.emailChangeRequest.create({
          data: {
            userId: user.id,
            email: newEmail,
            codeHash: hashConfirmationCode(code),
            expiresAt,
            resendAvailableAt,
            createdAt: now,
          },
        });
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new AppError(
          `Aguarde ${emailChangeResendSeconds} segundos antes de solicitar um novo código.`,
          429,
        );
      }

      throw error;
    }

    try {
      await sendEmailChangeCode(
        user.name,
        newEmail,
        code,
        emailChangeValidityMinutes,
      );
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError("Não foi possível enviar o código de confirmação.", 502);
    }

    response.json({
      message: "Código de confirmação enviado.",
      expiresInMinutes: emailChangeValidityMinutes,
      resendAvailableInSeconds: emailChangeResendSeconds,
    });
  }

  async confirmEmailChange(request: Request, response: Response) {
    const result = z
      .object({
        code: z
          .string()
          .trim()
          .regex(/^\d{6}$/, { message: "O código deve possuir 6 dígitos." }),
      })
      .safeParse(request.body);

    if (!result.success) {
      throw new AppError(result.error.issues[0].message);
    }

    const userId = request.user?.id;
    if (!userId) {
      throw new AppError("Usuário não autenticado", 401);
    }

    const pendingRequest = await prisma.emailChangeRequest.findUnique({
      where: { userId },
    });

    if (!pendingRequest) {
      throw new AppError(
        "Solicite o envio de um código antes de confirmar.",
        400,
      );
    }

    if (pendingRequest.expiresAt <= new Date()) {
      await prisma.emailChangeRequest.delete({
        where: { id: pendingRequest.id },
      });
      throw new AppError(
        "O código expirou. Solicite o envio de um novo código.",
        400,
      );
    }

    if (!confirmationCodesMatch(result.data.code, pendingRequest.codeHash)) {
      const attemptUpdate = await prisma.emailChangeRequest.updateMany({
        where: {
          id: pendingRequest.id,
          attempts: { lt: emailChangeMaxAttempts },
          expiresAt: { gt: new Date() },
        },
        data: { attempts: { increment: 1 } },
      });

      if (attemptUpdate.count === 0) {
        const latestRequest = await prisma.emailChangeRequest.findUnique({
          where: { id: pendingRequest.id },
          select: { attempts: true },
        });

        if (
          !latestRequest ||
          latestRequest.attempts >= emailChangeMaxAttempts
        ) {
          await prisma.emailChangeRequest.deleteMany({
            where: { id: pendingRequest.id },
          });
          throw new AppError(
            "Número máximo de tentativas atingido. Solicite um novo código.",
            429,
          );
        }

        throw new AppError(
          "O código expirou. Solicite o envio de um novo código.",
          400,
        );
      }

      const updatedRequest = await prisma.emailChangeRequest.findUnique({
        where: { id: pendingRequest.id },
        select: { attempts: true },
      });

      if (
        updatedRequest &&
        updatedRequest.attempts >= emailChangeMaxAttempts
      ) {
        await prisma.emailChangeRequest.deleteMany({
          where: { id: pendingRequest.id },
        });
        throw new AppError(
          "Número máximo de tentativas atingido. Solicite um novo código.",
          429,
        );
      }

      throw new AppError("Código incorreto.", 400);
    }

    const accountWithEmail = await findUserIdByNormalizedEmail(
      pendingRequest.email,
    );

    if (accountWithEmail && accountWithEmail !== userId) {
      await prisma.emailChangeRequest.delete({
        where: { id: pendingRequest.id },
      });
      throw new AppError(
        "Este e-mail tornou-se indisponível. Informe outro endereço.",
        409,
      );
    }

    let updatedUser;

    try {
      updatedUser = await prisma.$transaction(async (transaction) => {
        const consumedRequest = await transaction.emailChangeRequest.deleteMany({
          where: {
            id: pendingRequest.id,
            codeHash: pendingRequest.codeHash,
            expiresAt: { gt: new Date() },
            attempts: { lt: emailChangeMaxAttempts },
          },
        });

        if (consumedRequest.count !== 1) {
          throw new AppError(
            "O código expirou ou já foi utilizado. Solicite um novo código.",
            400,
          );
        }

        const user = await transaction.user.update({
          where: { id: userId },
          data: { email: pendingRequest.email },
          select: { id: true, name: true, email: true, role: true },
        });

        await transaction.emailChangeRequest.deleteMany({
          where: { userId },
        });

        return user;
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new AppError(
          "Este e-mail já está sendo utilizado por outra conta.",
          409,
        );
      }

      throw error;
    }

    response.json({
      message: "E-mail atualizado com sucesso.",
      user: updatedUser,
    });
  }
}

export { UsersController };
