import "dotenv/config";
import pg from "pg";
import bcrypt from "bcryptjs";

const { Pool } = pg;

const DATABASE_URL = process.env.DATABASE_URL;
const email = process.env.ADMIN_SEED_EMAIL || "admin@example.com";
const password = process.env.ADMIN_SEED_PASSWORD || "Admin1234!";

if (!DATABASE_URL) {
  console.error("DATABASE_URL puuttuu");
  process.exit(1);
}

const pool = new Pool({ connectionString: DATABASE_URL });

const hash = await bcrypt.hash(password, 10);

await pool.query(
  `INSERT INTO "AdminUser"(email, password_hash)
   VALUES ($1,$2)
   ON CONFLICT (email) DO NOTHING`,
  [email, hash]
);

console.log(`Admin valmis: ${email} / ${password}`);
await pool.end();
