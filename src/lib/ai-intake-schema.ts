
import { z } from "zod/v4";

export const ExtractedWorkloadSchema = z.object({
  provider: z.enum([
    "OpenAI",
    "Anthropic",
    "Google Gemini",
    "Mistral",
    "DeepSeek",
    "Groq",
  ]).nullable(),

  model: z.string().nullable(),

  requestsPerMonth: z.number().nullable(),
  inputTokens: z.number().nullable(),
  outputTokens: z.number().nullable(),

  taskType: z.enum([
    "chat",
    "classification_extraction",
    "summarization",
    "code_generation",
    "rag_qa",
    "agentic",
  ]).nullable(),

  qualityRequirement: z.enum([
    "must_stay_frontier",
    "good_enough",
    "cheapest_that_works",
  ]).nullable(),

  repeatedPrefixPercentage: z.number().nullable(),
  batchEligiblePercentage: z.number().nullable(),

  inferredFields: z.array(z.string()),
});

export const AIIntakeResponseSchema = z.object({
  workloads: z.array(ExtractedWorkloadSchema),
  clarification: z.string(),
});

export type ExtractedWorkload = z.infer<
  typeof ExtractedWorkloadSchema
>;

export type AIIntakeResponse = z.infer<
  typeof AIIntakeResponseSchema
>;
