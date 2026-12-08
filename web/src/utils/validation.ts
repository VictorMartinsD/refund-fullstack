import { z } from "zod";

export const displayNameSchema = z
  .string()
  .trim()
  .min(3, { message: "O nome deve ter pelo menos 3 caracteres" });
