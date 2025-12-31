export type ChatMessage = { role: "system" | "user"; content: string };

export interface LLMClient {
  streamChatJSON(opts: {
    messages: ChatMessage[];
  }): AsyncGenerator<string, void, void>;
}
