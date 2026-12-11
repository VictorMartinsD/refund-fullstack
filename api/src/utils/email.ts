import { prisma } from "@/database/prisma";

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export async function findUserIdByNormalizedEmail(email: string) {
  const users = await prisma.$queryRaw<Array<{ id: string }>>`
    SELECT id
    FROM users
    WHERE lower(trim(email)) = ${normalizeEmail(email)}
    LIMIT 1
  `;

  return users[0]?.id;
}
