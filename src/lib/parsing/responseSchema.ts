import { z } from "zod";

export const ModelResponseSchema = z.object({
  final_answer: z.string().min(1),
  summary_json: z.any(),
  uncertainty: z.array(z.string()).default([]),
  citations: z.array(z.object({
    id: z.number(),
    name: z.string(),
    institution: z.string(),
    city: z.string()
  })).default([])
});

export type ModelResponse = z.infer<typeof ModelResponseSchema>;
