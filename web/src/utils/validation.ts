import { z } from "zod";

export const displayNameSchema = z
  .string()
  .trim()
  .min(3, { message: "O nome deve ter pelo menos 3 caracteres" });

export const passwordCriterionIds = [
  "minLength",
  "lowercase",
  "uppercase",
  "number",
  "special",
  "match",
] as const;

export type PasswordCriterionId = (typeof passwordCriterionIds)[number];
export type PasswordCriteriaStatus = Record<PasswordCriterionId, boolean>;

export const noPasswordCriterionErrors: PasswordCriteriaStatus = {
  minLength: false,
  lowercase: false,
  uppercase: false,
  number: false,
  special: false,
  match: false,
};

export function getPasswordCriteriaStatus(
  password: string,
  passwordConfirm: string,
): PasswordCriteriaStatus {
  return {
    minLength: password.length >= 8,
    lowercase: /\p{Ll}/u.test(password),
    uppercase: /\p{Lu}/u.test(password),
    number: /\p{N}/u.test(password),
    special: /[^\p{L}\p{N}\s]/u.test(password),
    match: password.length > 0 && password === passwordConfirm,
  };
}
