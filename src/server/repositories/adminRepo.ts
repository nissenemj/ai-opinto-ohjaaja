import { db } from "@/lib/db";

export async function getAdminByEmail(email: string) {
  const { rows } = await db.query(`SELECT id, email, password_hash FROM "AdminUser" WHERE email=$1`, [email]);
  return rows[0] ?? null;
}

export async function createAdmin(email: string, passwordHash: string) {
  const { rows } = await db.query(
    `INSERT INTO "AdminUser"(email, password_hash) VALUES($1,$2) RETURNING id,email`,
    [email, passwordHash]
  );
  return rows[0];
}
