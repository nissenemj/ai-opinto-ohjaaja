import { NextResponse } from "next/server";
import { markSessionDeleted } from "@/server/repositories/sessionsRepo";

export async function POST(
  _: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await markSessionDeleted(id);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "DB_DOWN" }, { status: 503 });
  }
}
