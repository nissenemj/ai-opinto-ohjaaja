import { NextResponse } from "next/server";
import { createSession, getSessionWithMessages, updateProfile } from "@/server/repositories/sessionsRepo";
import { z } from "zod";

export async function POST() {
  try {
    const session = await createSession();
    return NextResponse.json({ sessionId: session.id });
  } catch {
    return NextResponse.json({ error: "DB_DOWN" }, { status: 503 });
  }
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const sessionId = url.searchParams.get("sessionId");
  if (!sessionId) return NextResponse.json({ error: "MISSING_SESSION" }, { status: 400 });

  try {
    const data = await getSessionWithMessages(sessionId);
    if (!data) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    return NextResponse.json({
      profile: data.profile_json ?? null,
      messages: data.messages.map((m: { role: string; content: string }) => ({ role: m.role, content: m.content }))
    });
  } catch {
    return NextResponse.json({ error: "DB_DOWN" }, { status: 503 });
  }
}

export async function PATCH(req: Request) {
  const body = await req.json().catch(() => null);
  const schema = z.object({ sessionId: z.string().uuid(), profile: z.any() });
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "BAD_REQUEST" }, { status: 400 });

  try {
    await updateProfile(parsed.data.sessionId, parsed.data.profile);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "DB_DOWN" }, { status: 503 });
  }
}
