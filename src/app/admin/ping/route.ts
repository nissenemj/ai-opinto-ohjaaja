import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyAdminToken } from "@/lib/auth";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("aioo_admin")?.value;
  if (!token) return NextResponse.json({ error: "NO_AUTH" }, { status: 401 });
  try {
    await verifyAdminToken(token);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "BAD_AUTH" }, { status: 401 });
  }
}
