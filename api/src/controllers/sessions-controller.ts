import { Request, Response } from "express";
import { prisma } from "@/database/prisma";
import { AppError } from "@/utils/AppError";
import { authConfig } from "@/configs/auth";
import { sign } from "jsonwebtoken";
import { compare } from "bcrypt";
import { z } from "zod";
import {
  findUserIdByNormalizedEmail,
  normalizeEmail,
} from "@/utils/email";

class SessionsController {
  async create(request: Request, response: Response) {
    const bodySchema = z.object({
      email: z
        .string()
        .trim()
        .email({ message: "E-mail inválido" })
        .transform(normalizeEmail),
      password: z.string(),
    });

    const { email, password } = bodySchema.parse(request.body);

    const userId = await findUserIdByNormalizedEmail(email);
    const user = userId
      ? await prisma.user.findUnique({ where: { id: userId } })
      : null;

    if (!user) {
      throw new AppError("E-mail ou senha inválido!", 401);
    }

    const passwordMached = await compare(password, user.password);

    if (!passwordMached) {
      throw new AppError("E-mail ou senha inválido!", 401);
    }

    const { secret, expiresIn } = authConfig.jwt;

    const token = sign({ role: user.role }, secret, {
      subject: user.id,
      expiresIn,
    });

    const { password: _, ...userWithoutPassword } = user;

    response.json({ token, user: userWithoutPassword });
  }
}

export { SessionsController };
