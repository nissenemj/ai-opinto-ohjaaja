import { db } from "@/lib/db";

export async function upsertProgram(p: {
  name: string;
  institution: string;
  city: string;
  level: string;
  duration: string;
  description: string;
  tags: string[];
  prerequisites: string | null;
  outcomes: string | null;
  url: string | null;
  embedding: number[];
}) {
  const embeddingVec = `[${p.embedding.join(",")}]`;

  // Check if program exists by name + institution + city
  const existing = await db.query(
    `SELECT id FROM "Program" WHERE name=$1 AND institution=$2 AND city=$3`,
    [p.name, p.institution, p.city]
  );

  if (existing.rows.length > 0) {
    // Update existing
    await db.query(
      `
      UPDATE "Program"
      SET level=$4, duration=$5, description=$6, tags=$7, prerequisites=$8, outcomes=$9, url=$10, embedding=$11::vector, updated_at=NOW()
      WHERE name=$1 AND institution=$2 AND city=$3
      `,
      [p.name, p.institution, p.city, p.level, p.duration, p.description, p.tags, p.prerequisites, p.outcomes, p.url, embeddingVec]
    );
  } else {
    // Insert new
    await db.query(
      `
      INSERT INTO "Program"(name,institution,city,level,duration,description,tags,prerequisites,outcomes,url,embedding,updated_at)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::vector,NOW())
      `,
      [p.name, p.institution, p.city, p.level, p.duration, p.description, p.tags, p.prerequisites, p.outcomes, p.url, embeddingVec]
    );
  }
}
