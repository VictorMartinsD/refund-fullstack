import { Request, Response } from "express";
import { UserRole } from "@prisma/client";
import { prisma } from "@/database/prisma";
import { AppError } from "@/utils/AppError";
import { compare, hash } from "bcrypt";
import { z } from "zod";
import { createHash, randomInt, timingSafeEqual } from "crypto";
import { sendEmailChangeCode } from "@/providers/email-provider";

const emailChangeValidityMinutes = 15;
const emailChangeResendSeconds = 60;
const emailChangeMaxAttempts = 5;

const emailSchema = z
  .string()
  .trim()
  .email({ message: "E-mail inválido" })
  .transform((email) => email.toLowerCase());

function hashConfirmationCode(code: string) {
  return createHash("sha256").update(code).digest("hex");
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
      password: z
        .string()
        .min(6, { message: "A senha deve ter pelo menos 6 dígitos" }),
      role: z
        .enum([UserRole.employee, UserRole.manager])
        .default(UserRole.employee),
    });

    const { name, email, password, role } = bodySchema.parse(request.body);

    const userWithSameEmail = await prisma.user.findFirst({ where: { email } });

    if (userWithSameEmail) {
      throw new AppError("Já existe um usuário cadastrado com esse e-mail");
    }

    const hashedPassword = await hash(password, 8);

    await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role,
      },
    });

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

    if (result.data.email === user.email) {
      response.json({
        available: false,
        reason: "Este e-mail já está associado à sua conta.",
      });
      return;
    }

    const accountWithEmail = await prisma.user.findUnique({
      where: { email: result.data.email },
      select: { id: true },
    });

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

    if (newEmail === user.email) {
      throw new AppError(
        "Este e-mail já está associado à sua conta.",
        400,
      );
    }

    const accountWithEmail = await prisma.user.findUnique({
      where: { email: newEmail },
      select: { id: true },
    });

    if (accountWithEmail) {
      throw new AppError(
        "Este e-mail já está sendo utilizado por outra conta.",
        409,
      );
    }

    const existingRequest = await prisma.emailChangeRequest.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });

    if (
      existingRequest &&
      existingRequest.resendAvailableAt > new Date()
    ) {
      const seconds = Math.ceil(
        (existingRequest.resendAvailableAt.getTime() - Date.now()) / 1000,
      );
      throw new AppError(
        `Aguarde ${seconds} segundos antes de solicitar um novo código.`,
        429,
      );
    }

    const code = String(randomInt(100000, 1000000));
    const expiresAt = new Date(
      Date.now() + emailChangeValidityMinutes * 60 * 1000,
    );
    const resendAvailableAt = new Date(
      Date.now() + emailChangeResendSeconds * 1000,
    );

    await prisma.$transaction([
      prisma.emailChangeRequest.deleteMany({ where: { userId: user.id } }),
      prisma.emailChangeRequest.create({
        data: {
          userId: user.id,
          email: newEmail,
          codeHash: hashConfirmationCode(code),
          expiresAt,
          resendAvailableAt,
        },
      }),
    ]);

    try {
      await sendEmailChangeCode(
        user.name,
        newEmail,
        code,
        emailChangeValidityMinutes,
      );
    } catch (error) {
      await prisma.emailChangeRequest.deleteMany({
        where: { userId: user.id },
      });
      throw error;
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

    const pendingRequest = await prisma.emailChangeRequest.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" },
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
      const attempts = pendingRequest.attempts + 1;

      if (attempts >= emailChangeMaxAttempts) {
        await prisma.emailChangeRequest.delete({
          where: { id: pendingRequest.id },
        });
        throw new AppError(
          "Número máximo de tentativas atingido. Solicite um novo código.",
          429,
        );
      }

      await prisma.emailChangeRequest.update({
        where: { id: pendingRequest.id },
        data: { attempts },
      });

      throw new AppError("Código incorreto.", 400);
    }

    const accountWithEmail = await prisma.user.findUnique({
      where: { email: pendingRequest.email },
      select: { id: true },
    });

    if (accountWithEmail && accountWithEmail.id !== userId) {
      await prisma.emailChangeRequest.delete({
        where: { id: pendingRequest.id },
      });
      throw new AppError(
        "Este e-mail tornou-se indisponível. Informe outro endereço.",
        409,
      );
    }

    const updatedUser = await prisma.$transaction(async (transaction) => {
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

    response.json({
      message: "E-mail atualizado com sucesso.",
      user: updatedUser,
    });
  }
}

export { UsersController };
