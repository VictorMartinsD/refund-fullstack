import { Request, Response } from "express";
import { Prisma, UserRole } from "@prisma/client";
import { prisma } from "@/database/prisma";
import { AppError } from "@/utils/AppError";
import { compare, hash } from "bcrypt";
import { z } from "zod";
import {
  findUserIdByNormalizedEmail,
  normalizeEmail,
} from "@/utils/email";

const emailSchema = z
  .string()
  .trim()
  .email({ message: "E-mail inválido" })
  .transform((email) => email.toLowerCase());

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

  async updateEmail(request: Request, response: Response) {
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
      select: { id: true, email: true },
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

    try {
      const updatedUser = await prisma.user.update({
        where: { id: user.id },
        data: { email: newEmail },
        select: { id: true, name: true, email: true, role: true },
      });

      response.json({
        message: "E-mail atualizado com sucesso.",
        user: updatedUser,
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
  }
}

export { UsersController };
