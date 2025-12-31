import { NextResponse } from "next/server";
import { z } from "zod";
import { SYSTEM_PROMPT, buildUserPrompt } from "@/lib/rag/prompt";
import { embedText } from "@/lib/rag/embed";
import { retrieveTopPrograms } from "@/lib/rag/retrieve";
import { env } from "@/lib/env";
import { OpenAIClient } from "@/lib/llm/OpenAIClient";
import { ModelResponseSchema } from "@/lib/parsing/responseSchema";
import { appendMessage, getRecentMessages } from "@/server/repositories/sessionsRepo";
import { logger } from "@/lib/logging/logger";

const BodySchema = z.object({
  sessionId: z.string().uuid(),
  message: z.string().min(1).max(4000),
  profile: z.any().optional()
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = BodySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "BAD_REQUEST" }, { status: 400 });

  const { sessionId, message, profile } = parsed.data;

  // Privacy: store anonymous chat configurable
  if (env.STORE_ANON_CHAT) {
    try { await appendMessage(sessionId, "user", message); } catch { /* ignore */ }
  }

  const stream = new ReadableStream({
    async start(controller) {
      const enc = new TextEncoder();
      const sendLine = (line: string) => controller.enqueue(enc.encode(line + "\n"));

      try {
        // RAG
        const qEmbed = await embedText(message);
        const programs = await retrieveTopPrograms(qEmbed, 10);

        // Short conversation memory (last N messages)
        const recent = await getRecentMessages(sessionId, 10).catch(() => []);

        const llm = new OpenAIClient();
        const userPrompt = buildUserPrompt({
          userMessage: message,
          profile: profile ?? null,
          retrievedPrograms: programs
        });

        // Compose messages: system + brief memory + user
        const llmMessages = [
          { role: "system" as const, content: SYSTEM_PROMPT },
          ...recent
            .filter((m: { role: string }) => m.role === "user" || m.role === "assistant")
            .map((m: { role: string; content: string }) => ({ role: "user" as const, content: `Keskusteluhistoria (${m.role}): ${m.content}` })),
          { role: "user" as const, content: userPrompt }
        ];

        // Stream raw JSON text; also stream "DATA:" so UI can show typing.
        let raw = "";
        let draftAssistant = "";
        for await (const token of llm.streamChatJSON({ messages: llmMessages })) {
          raw += token;
          draftAssistant += token;
          sendLine("DATA:" + token);
        }

        // Validate and persist assistant message
        let structured: unknown;
        try {
          structured = JSON.parse(raw);
        } catch {
          // Last-resort: try to salvage by finding first/last braces
          const a = raw.indexOf("{");
          const b = raw.lastIndexOf("}");
          if (a >= 0 && b > a) structured = JSON.parse(raw.slice(a, b + 1));
          else throw new Error("MODEL_OUTPUT_NOT_JSON");
        }

        const validated = ModelResponseSchema.parse(structured);

        if (env.STORE_ANON_CHAT) {
          await appendMessage(sessionId, "assistant", validated.final_answer).catch(() => { /* ignore */ });
        }

        sendLine("FINALJSON:" + JSON.stringify(validated));
        controller.close();
      } catch (e: unknown) {
        const errorMessage = e instanceof Error ? e.message : String(e);
        logger.error("chat_stream_failed", { msg: errorMessage });
        sendLine("ERROR:" + (errorMessage ?? "LLM/DB virhe"));
        controller.close();
      }
    }
  });

  return new NextResponse(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "Connection": "keep-alive"
    }
  });
}
