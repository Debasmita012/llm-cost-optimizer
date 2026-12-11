
import type {
  Provider,
  TaskType,
  QualityRequirement,
} from "@/types/workload";

export const PROVIDERS: Provider[] = [
  "OpenAI",
  "Anthropic",
  "Google Gemini",
  "Mistral",
  "DeepSeek",
  "Groq",
];

export const TASK_TYPES: {
  value: TaskType;
  label: string;
}[] = [
  { value: "chat", label: "Chat" },
  {
    value: "classification_extraction",
    label: "Classification / Extraction",
  },
  { value: "summarization", label: "Summarization" },
  { value: "code_generation", label: "Code Generation" },
  { value: "rag_qa", label: "RAG / Q&A" },
  { value: "agentic", label: "Agentic / Multi-step" },
];

export const QUALITY_REQUIREMENTS: {
  value: QualityRequirement;
  label: string;
}[] = [
  {
    value: "must_stay_frontier",
    label: "Must stay frontier",
  },
  {
    value: "good_enough",
    label: "Good enough is fine",
  },
  {
    value: "cheapest_that_works",
    label: "Cheapest that works",
  },
];
