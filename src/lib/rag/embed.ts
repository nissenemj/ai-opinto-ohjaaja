import { env } from "@/lib/env";

/**
 * Returns embedding vector length 1536 (text-embedding-3-small).
 */
export async function embedText(text: string): Promise<number[]> {
  const res = await fetch("https://api.openai.com/v1/embeddings", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${env.OPENAI_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: env.OPENAI_EMBED_MODEL,
      input: text
    })
  });

  if (!res.ok) {
    const t = await res.text().catch(() => "");
    throw new Error(`EMBEDDINGS_DOWN: ${t || res.statusText}`);
  }

  const data = await res.json();
  const v = data.data?.[0]?.embedding;
  if (!Array.isArray(v)) throw new Error("EMBEDDINGS_BAD_RESPONSE");
  return v as number[];
}
