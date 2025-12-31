import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyAdminToken } from "@/lib/auth";
import { z } from "zod";
import { embedText } from "@/lib/rag/embed";
import { upsertProgram } from "@/server/repositories/programsRepo";

const RowSchema = z.object({
  name: z.string().min(1),
  institution: z.string().min(1),
  city: z.string().min(1),
  level: z.string().min(1),
  duration: z.string().min(1),
  description: z.string().min(1),
  tags: z.string().optional(),
  prerequisites: z.string().optional(),
  outcomes: z.string().optional(),
  url: z.string().optional()
});

function parseCSV(text: string) {
  // Minimal CSV parser for demo: comma-separated, first line header
  const lines = text.split(/\r?\n/).filter(Boolean);
  const header = lines.shift()?.split(",").map((s) => s.trim()) ?? [];
  const rows = lines.map((line) => {
    const cols = line.split(",").map((s) => s.trim());
    const obj: Record<string, string> = {};
    header.forEach((h, i) => obj[h] = cols[i] ?? "");
    return obj;
  });
  return rows;
}

export async function POST(req: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get("aioo_admin")?.value;
  if (!token) return NextResponse.json({ error: "NO_AUTH" }, { status: 401 });
  try { await verifyAdminToken(token); } catch { return NextResponse.json({ error: "BAD_AUTH" }, { status: 401 }); }

  const body = await req.json().catch(() => null);
  const schema = z.object({ csvText: z.string().min(10) });
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "BAD_REQUEST" }, { status: 400 });

  const rawRows = parseCSV(parsed.data.csvText);
  let ok = 0;
  let failed = 0;

  for (const r of rawRows) {
    const pr = RowSchema.safeParse(r);
    if (!pr.success) { failed++; continue; }

    const tags = (pr.data.tags ?? "")
      .split("|")
      .map((t) => t.trim())
      .filter(Boolean);

    const embedInput = [
      pr.data.name,
      pr.data.institution,
      pr.data.city,
      pr.data.level,
      pr.data.duration,
      pr.data.description,
      tags.join(" "),
      pr.data.prerequisites ?? "",
      pr.data.outcomes ?? ""
    ].join("\n");

    try {
      const emb = await embedText(embedInput);

      await upsertProgram({
        ...pr.data,
        tags,
        prerequisites: pr.data.prerequisites ?? null,
        outcomes: pr.data.outcomes ?? null,
        url: pr.data.url ?? null,
        embedding: emb
      });

      ok++;
    } catch {
      failed++;
    }
  }

  return NextResponse.json({ ok, failed });
}
