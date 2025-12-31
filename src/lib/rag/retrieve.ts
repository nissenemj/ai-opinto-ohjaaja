import { db } from "@/lib/db";

export async function retrieveTopPrograms(embedding: number[], topK = 8) {
  // Use cosine distance: smaller is closer (with vector_cosine_ops)
  const sql = `
    SELECT id, name, institution, city, level, duration, description, tags, prerequisites, outcomes, url
    FROM "Program"
    WHERE embedding IS NOT NULL
    ORDER BY embedding <=> $1::vector
    LIMIT $2;
  `;

  const { rows } = await db.query(sql, [`[${embedding.join(",")}]`, topK]);
  return rows.map((r: Record<string, unknown>) => ({
    id: Number(r.id),
    name: String(r.name),
    institution: String(r.institution),
    city: String(r.city),
    level: String(r.level),
    duration: String(r.duration),
    description: String(r.description),
    tags: Array.isArray(r.tags) ? r.tags.map(String) : [],
    prerequisites: r.prerequisites ? String(r.prerequisites) : null,
    outcomes: r.outcomes ? String(r.outcomes) : null,
    url: r.url ? String(r.url) : null
  }));
}
