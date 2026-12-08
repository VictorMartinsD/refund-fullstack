import { Request, Response } from "express";
import { UserRole } from "@prisma/client";
import { prisma } from "@/database/prisma";
import { AppError } from "@/utils/AppError";
import { hash } from "bcrypt";
import { z } from "zod";

const displayNameSchema = z
  .string()
  .trim()
  .min(3, { message: "O nome deve ter pelo menos 3 caracteres" });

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
}

export { UsersController };
