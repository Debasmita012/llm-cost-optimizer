
import { describe, it, expect } from "vitest";
import { AIIntakeResponseSchema } from "./ai-intake-schema";

const validWorkload = {
  provider: "OpenAI",
  model: "gpt-4o",
  requestsPerMonth: 10000,
  inputTokens: 500,
  outputTokens: 200,
  taskType: "chat",
  qualityRequirement: "good_enough",
  repeatedPrefixPercentage: 40,
  batchEligiblePercentage: 20,
  inferredFields: ["inputTokens"],
};

describe("AIIntakeResponseSchema", () => {
  it("accepts a valid AI-generated workload", () => {
    const result = AIIntakeResponseSchema.safeParse({
      workloads: [validWorkload],
      clarification: "Please review the inferred input token count.",
    });

    expect(result.success).toBe(true);
  });

  it("rejects an unsupported provider", () => {
    const result = AIIntakeResponseSchema.safeParse({
      workloads: [
        { ...validWorkload, provider: "UnsupportedProvider" },
      ],
      clarification: "",
    });

    expect(result.success).toBe(false);
  });

  it("rejects an invalid task type", () => {
    const result = AIIntakeResponseSchema.safeParse({
      workloads: [
        { ...validWorkload, taskType: "unknown_task" },
      ],
      clarification: "",
    });

    expect(result.success).toBe(false);
  });

  it("rejects a non-numeric token count", () => {
    const result = AIIntakeResponseSchema.safeParse({
      workloads: [
        { ...validWorkload, inputTokens: "five hundred" },
      ],
      clarification: "",
    });

    expect(result.success).toBe(false);
  });

  it("accepts null for unknown workload fields", () => {
    const result = AIIntakeResponseSchema.safeParse({
      workloads: [
        {
          ...validWorkload,
          model: null,
          requestsPerMonth: null,
          inputTokens: null,
          outputTokens: null,
        },
      ],
      clarification: "Some information is missing.",
    });

    expect(result.success).toBe(true);
  });

  it("rejects a missing inferredFields array", () => {
   const incompleteWorkload = {
  ...validWorkload,
  inferredFields: undefined,
};

    const result = AIIntakeResponseSchema.safeParse({
      workloads: [incompleteWorkload],
      clarification: "",
    });

    expect(result.success).toBe(false);
  });

  it("accepts an empty workloads array when clarification is provided", () => {
    const result = AIIntakeResponseSchema.safeParse({
      workloads: [],
      clarification: "Please provide your monthly request volume.",
    });

    expect(result.success).toBe(true);
  });
});
