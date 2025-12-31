import { z } from "zod";

const EnvSchema = z.object({
  DATABASE_URL: z.string(),
  AUTH_JWT_SECRET: z.string().min(20),

  LLM_PROVIDER: z.string().default("openai"),
  OPENAI_API_KEY: z.string().min(1),
  OPENAI_MODEL: z.string().default("gpt-4.1-mini"),
  OPENAI_EMBED_MODEL: z.string().default("text-embedding-3-small"),

  STORE_ANON_CHAT: z.string().default("true"),
  STORE_TECH_LOG: z.string().default("true")
});

const raw = {
  DATABASE_URL: process.env.DATABASE_URL,
  AUTH_JWT_SECRET: process.env.AUTH_JWT_SECRET,

  LLM_PROVIDER: process.env.LLM_PROVIDER,
  OPENAI_API_KEY: process.env.OPENAI_API_KEY,
  OPENAI_MODEL: process.env.OPENAI_MODEL,
  OPENAI_EMBED_MODEL: process.env.OPENAI_EMBED_MODEL,

  STORE_ANON_CHAT: process.env.STORE_ANON_CHAT,
  STORE_TECH_LOG: process.env.STORE_TECH_LOG
};

const parsed = EnvSchema.parse(raw);

export const env = {
  ...parsed,
  STORE_ANON_CHAT: String(parsed.STORE_ANON_CHAT).toLowerCase() === "true",
  STORE_TECH_LOG: String(parsed.STORE_TECH_LOG).toLowerCase() === "true"
};
