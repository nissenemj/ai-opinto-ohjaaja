import { env } from "@/lib/env";
import type { LLMClient, ChatMessage } from "./LLMClient";

/**
 * Streaming wrapper that yields raw text tokens.
 * Uses OpenAI Chat Completions streaming compatible endpoint.
 */
export class OpenAIClient implements LLMClient {
  async *streamChatJSON(opts: { messages: ChatMessage[] }) {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: env.OPENAI_MODEL,
        temperature: 0.2,
        stream: true,
        messages: opts.messages
      })
    });

    if (!res.ok || !res.body) {
      const t = await res.text().catch(() => "");
      throw new Error(`LLM_DOWN: ${t || res.statusText}`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();

    let buf = "";
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });

      // Parse SSE: lines like "data: {...}\n\n"
      const parts = buf.split("\n\n");
      buf = parts.pop() ?? "";

      for (const part of parts) {
        const line = part.split("\n").find((l) => l.startsWith("data:"));
        if (!line) continue;
        const data = line.slice(5).trim();
        if (data === "[DONE]") return;

        try {
          const json = JSON.parse(data);
          const delta = json.choices?.[0]?.delta?.content;
          if (typeof delta === "string" && delta.length) {
            yield delta;
          }
        } catch {
          // ignore malformed chunk
        }
      }
    }
  }
}
