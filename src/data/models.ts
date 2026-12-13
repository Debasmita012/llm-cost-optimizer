import type { TaskType } from "@/types/workload";
export type Provider =
  | "OpenAI"
  | "Anthropic"
  | "Google Gemini"
  | "Mistral"
  | "DeepSeek"
  | "Groq";

export type ModelTier = "flagship" | "mid" | "small";

export interface Model {
  id: string;
  name: string;
  provider: Provider;
  tier: ModelTier;
  // Optional task suitability classification.
  // Only populate when supported by evidence; not a benchmark score.
  supportedTasks?: TaskType[];
  // USD per 1 million text tokens.
  inputPrice: number;
  outputPrice: number;

  // Cache storage price in USD per 1 million tokens per hour.
  cacheStoragePricePerMillionPerHour?: number;

  // Whether the provider supports the relevant batch discount.
  batchSupported?: boolean;

  // Cache pricing, USD per 1 million tokens.
  cachedInputPrice?: number;
  cacheWritePrice5m?: number;
  cacheWritePrice1h?: number;
  cacheWritePrice30m?: number;
  cacheWritePrice12h?: number;

  // Percentage discount on eligible input/output batch tokens.
  batchDiscount?: number;

  available: boolean;
  note?: string;
  sourceUrl: string;
  checkedAt: string;
}

const CHECKED_AT = "2026-12-13";

export const models: Model[] = [
  // OPENAI

  {
    id: "gpt-4o",
    name: "GPT-4o",
    provider: "OpenAI",
    tier: "flagship",
    inputPrice: 2.5,
    outputPrice: 10,
    cachedInputPrice: 1.25,
    available: true,
    sourceUrl: "https://platform.openai.com/pricing/",
    checkedAt: CHECKED_AT,
    note: "Legacy/deprecated model. Uses last listed standard pricing for estimation. Verify API availability and pricing before production use.",
  },

  {
    id: "gpt-6.2-astra",
    name: "GPT-6.2 Astra",
    provider: "OpenAI",
    tier: "flagship",
    inputPrice: 8,
    outputPrice: 40,
    cachedInputPrice: 0.4,
    cacheWritePrice30m: 10,
    cacheWritePrice12h: 20,
    batchSupported: true,
    batchDiscount: 50,
    available: true,
    sourceUrl: "https://developers.openai.com/api/docs/models/gpt-6.2-astra",
    checkedAt: CHECKED_AT,
    note: "Standard flagship pricing. Context and processing tier can change rates.",
  },
  {
    id: "gpt-6.2-sol",
    name: "GPT-6.2 Sol",
    provider: "OpenAI",
    tier: "mid",
    inputPrice: 2,
    outputPrice: 10,
    cachedInputPrice: 0.1,
    cacheWritePrice30m: 2.5,
    cacheWritePrice12h: 5,
    batchSupported: true,
    batchDiscount: 50,
    available: true,
    sourceUrl: "https://developers.openai.com/api/docs/models/gpt-6.2-sol",
    checkedAt: CHECKED_AT,
    note: "Standard short-context pricing. Above 272K input tokens, different rates apply.",
  },
  {
    id: "gpt-6-luna",
    name: "GPT-6 Luna",
    provider: "OpenAI",
    tier: "small",
    inputPrice: 0.1,
    outputPrice: 0.5,
    cachedInputPrice: 0.01,
    cacheWritePrice30m: 0.125,
    cacheWritePrice12h: 0.25,
    batchSupported: true,
    batchDiscount: 50,
    available: true,
    sourceUrl: "https://developers.openai.com/api/docs/models/gpt-6-luna",
    checkedAt: CHECKED_AT,
    note: "Standard pricing. Prompts above 272K input tokens have higher rates. Batch and Flex are 50% of Standard.",
  },
  {
  id: "gpt-6.1-terra",
  name: "GPT-6.1 Terra",
  provider: "OpenAI",
  tier: "mid",
  inputPrice: 1,
  outputPrice: 5,
  available: true,
  sourceUrl: "https://platform.openai.com/docs/models",
  checkedAt: CHECKED_AT,
  note: "Standard published pricing. Verify applicable rate limits and pricing conditions.",
},

  // ANTHROPIC
  {
    id: "claude-fable-5-2",
    name: "Claude Fable 5.2",
    provider: "Anthropic",
    tier: "flagship",
    inputPrice: 8,
    outputPrice: 40,
    cachedInputPrice: 0.2,
    cacheWritePrice5m: 10,
    cacheWritePrice1h: 16,
    batchSupported: true,
    batchDiscount: 50,
    available: true,
    supportedTasks: ["agentic", "rag_qa", "summarization"],
    sourceUrl: "https://platform.claude.com/docs/en/models/fable-5-2/overview",
    checkedAt: CHECKED_AT,
    note: "5-minute and 1-hour cache writes have different prices. Batch discount applies to input and output.",
  },
  {
    id: "claude-opus-5-5",
    name: "Claude Opus 5.5",
    provider: "Anthropic",
    tier: "flagship",
    inputPrice: 4,
    outputPrice: 20,
    cachedInputPrice: 0.2,
    cacheWritePrice5m: 5,
    cacheWritePrice1h: 8,
    batchSupported: true,
    batchDiscount: 50,
    available: true,

    supportedTasks: ["agentic", "code_generation", "rag_qa"],
    sourceUrl: "https://platform.claude.com/docs/en/models/opus-5-5/overview",
    checkedAt: CHECKED_AT,
  },
  {
    id: "claude-sonnet-5-5",
    name: "Claude Sonnet 5.5",
    provider: "Anthropic",
    tier: "mid",
    inputPrice: 2,
    outputPrice: 10,
    cachedInputPrice: 0.1,
    cacheWritePrice5m: 2.5,
    cacheWritePrice1h: 4,
    batchSupported: true,
    batchDiscount: 50,
    available: true,
    sourceUrl: "https://platform.claude.com/docs/en/models/sonnet-5-5/overview",
    checkedAt: CHECKED_AT,
  },
  {
    id: "claude-haiku-5-5",
    name: "Claude Haiku 5.5",
    provider: "Anthropic",
    tier: "small",
    inputPrice: 0.1,
    outputPrice: 0.5,
    batchSupported: true,
    batchDiscount: 50,
    available: true,
    supportedTasks: ["classification_extraction"],
    sourceUrl: "https://platform.claude.com/docs/en/models/haiku-5-5/overview",
    checkedAt: CHECKED_AT,
    note: "Published starting prices. Actual price can depend on prompt length and applicable pricing terms. Cache pricing not configured here.",
  },

  // GOOGLE GEMINI
  {
    id: "gemini-3.1-flash-lite",
    name: "Gemini 3.1 Flash-Lite",
    provider: "Google Gemini",
    tier: "small",
    inputPrice: 0.25,
    outputPrice: 1.5,
    cachedInputPrice: 0.025,
    cacheStoragePricePerMillionPerHour: 1,
    batchSupported: true,
    batchDiscount: 50,
    available: true,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    checkedAt: CHECKED_AT,
    note: "Text/image/video input rates. Audio has different input pricing. Cache storage is charged separately.",
  },

  // MISTRAL
  {
    id: "mistral-large-4",
    name: "Mistral Large 4",
    provider: "Mistral",
    tier: "flagship",
    inputPrice: 0.7,
    outputPrice: 2.1,
    cachedInputPrice: 0.07,
    available: true,
    sourceUrl: "https://docs.mistral.ai/inference/pricing",
    checkedAt: CHECKED_AT,
  },
  {
  id: "magistral-medium",
  name: "Magistral Medium",
  provider: "Mistral",
  tier: "mid",
  inputPrice: 2,
  outputPrice: 5,
  available: true,
  sourceUrl: "https://docs.mistral.ai/inference/pricing",
  checkedAt: CHECKED_AT,
  note: "Published text-token pricing. Tier classification is our estimate.",
},
  {
    id: "mistral-small-4",
    name: "Mistral Small 4",
    provider: "Mistral",
    tier: "small",
    inputPrice: 0.15,
    outputPrice: 0.6,
    available: true,
    sourceUrl: "https://docs.mistral.ai/inference/pricing",
    checkedAt: CHECKED_AT,
    note: "No cached-input price configured.",
  },

  // DEEPSEEK — PEAK PRICING
  {
    id: "deepseek-v4-pro",
    name: "DeepSeek V4 Pro",
    provider: "DeepSeek",
    tier: "flagship",
    inputPrice: 1.32,
    outputPrice: 3.96,
    cachedInputPrice: 0.044,
    available: true,
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
    checkedAt: CHECKED_AT,
    note: "Peak cache-miss and output prices. Peak cache-hit price. Off-peak rates are lower.",
  },
  {
    id: "deepseek-flash",
    name: "DeepSeek V4.1 Flash",
    provider: "DeepSeek",
    tier: "small",
    inputPrice: 0.3,
    outputPrice: 1.2,
    cachedInputPrice: 0.006,
    available: true,
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
    checkedAt: CHECKED_AT,
    note: "API model ID: deepseek-flash. Peak pricing; off-peak rates may be lower.",
  },

  // GROQ — HOSTED OPEN-WEIGHT MODELS
  {
    id: "openai/gpt-oss-120b",
    name: "GPT-OSS 120B",
    provider: "Groq",
    tier: "flagship",
    inputPrice: 0.33,
    outputPrice: 0.71,
    available: true,
    sourceUrl: "https://console.groq.com/docs/models",
    checkedAt: CHECKED_AT,
    note: "GroqCloud hosted inference prices. No cache or batch discount assumed.",
  },
  {
  id: "openai/gpt-oss-20b",
  name: "GPT-OSS 20B",
  provider: "Groq",
  tier: "small",
  inputPrice: 0.17,
  outputPrice: 0.36,
  available: true,
  sourceUrl: "https://console.groq.com/docs/models",
  checkedAt: CHECKED_AT,
  note: "GroqCloud hosted inference prices. No cache or batch discount assumed.",
},
  {
    id: "qwen/qwen3.8-27b",
    name: "Qwen 3.8 27B",
    provider: "Groq",
    tier: "mid",
    inputPrice: 0.8,
    outputPrice: 4,
    available: true,
    sourceUrl: "https://console.groq.com/docs/models",
    checkedAt: CHECKED_AT,
    note: "GroqCloud hosted inference prices. No cache or batch discount assumed.",
  },
];

export function getModelById(id: string): Model | undefined {
  return models.find(
    (model) => model.id === id && model.available
  );
}

export function getModelsByProvider(provider: Provider): Model[] {
  return models.filter(
    (model) => model.provider === provider && model.available
  );
}
