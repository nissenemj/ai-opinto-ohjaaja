import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { getAdminByEmail } from "@/server/repositories/adminRepo";
import { signAdminToken } from "@/lib/auth";

const Schema = z.object({ email: z.string().email(), password: z.string().min(6) });

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = Schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "BAD_REQUEST" }, { status: 400 });

  const admin = await getAdminByEmail(parsed.data.email);
  if (!admin) return NextResponse.json({ error: "INVALID_CREDENTIALS" }, { status: 401 });

  const ok = await bcrypt.compare(parsed.data.password, admin.password_hash);
  if (!ok) return NextResponse.json({ error: "INVALID_CREDENTIALS" }, { status: 401 });

  const token = await signAdminToken({ adminId: admin.id, email: admin.email });

  const res = NextResponse.json({ ok: true });
  res.cookies.set("aioo_admin", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7
  });
  return res;
}
