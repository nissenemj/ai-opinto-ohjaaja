import { env } from "@/lib/env";

export const logger = {
  error: (event: string, meta?: unknown) => {
    if (!env.STORE_TECH_LOG) return;
    console.error(`[${event}]`, meta ?? {});
  },
  info: (event: string, meta?: unknown) => {
    if (!env.STORE_TECH_LOG) return;
    console.log(`[${event}]`, meta ?? {});
  }
};
