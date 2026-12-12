
import { describe, it, expect } from "vitest";
import { optimizeModel } from "@/lib/model-optimizer";
import { models } from "@/data/models";
import type { Workload, QualityRequirement } from "@/types/workload";

function createWorkload(
  overrides: Partial<Workload> = {}
): Workload {
  return {
    id: "test-workload",
    provider: "OpenAI",
    model: "gpt-6.2-astra",
    requestsPerMonth: 1000,
    inputTokens: 1000,
    outputTokens: 500,
    taskType: "chat",
    qualityRequirement: "cheapest_that_works",
    repeatedPrefixPercentage: 0,
    batchEligiblePercentage: 0,
    ...overrides,
  };
}

const tierRank = {
  small: 1,
  mid: 2,
  flagship: 3,
};

describe("Model optimizer", () => {
  it("calculates the current model monthly cost correctly", () => {
    const workload = createWorkload({
      model: "gpt-6.2-astra",
      requestsPerMonth: 1000,
      inputTokens: 1000,
      outputTokens: 500,
      qualityRequirement: "must_stay_frontier",
    });

    const result = optimizeModel(workload);

   // Input: (1000 * 1000 / 1,000,000) * 8 = $8
// Output: (1000 * 500 / 1,000,000) * 40 = $20
// Total monthly cost = $28
    expect(result.currentModel.monthlyCost).toBeCloseTo(28, 5);
  });

  it("returns the current model details", () => {
    const result = optimizeModel(createWorkload());

    expect(result.currentModel.modelId).toBe("gpt-6.2-astra");
    expect(result.currentModel.modelName).toBeTruthy();
    expect(result.currentModel.provider).toBe("OpenAI");
  });

  it("finds an eligible model", () => {
    const result = optimizeModel(createWorkload());

    expect(result.cheapestEligibleModel).not.toBeNull();
  });

  it("does not recommend a more expensive model", () => {
    const result = optimizeModel(
      createWorkload({
        qualityRequirement: "must_stay_frontier",
      })
    );

    if (result.recommendedModel) {
      expect(
        result.recommendedModel.monthlyCost
      ).toBeLessThan(result.currentModel.monthlyCost);
    }
  });

  it("calculates monthly savings correctly", () => {
    const result = optimizeModel(createWorkload());

    if (result.recommendedModel) {
      expect(result.recommendedModel.monthlySavings).toBeCloseTo(
        result.currentModel.monthlyCost -
          result.recommendedModel.monthlyCost
      );
    }
  });

  it("calculates savings percentage correctly", () => {
    const result = optimizeModel(createWorkload());

    if (result.recommendedModel) {
      const expectedPercentage =
        (result.recommendedModel.monthlySavings /
          result.currentModel.monthlyCost) *
        100;

      expect(
        result.recommendedModel.savingsPercentage
      ).toBeCloseTo(expectedPercentage);
    }
  });

  it("returns at most three alternatives", () => {
    const result = optimizeModel(createWorkload());

    expect(result.alternatives.length).toBeLessThanOrEqual(3);
  });

  it("does not include the current model in alternatives", () => {
    const result = optimizeModel(createWorkload());

    expect(
      result.alternatives.some(
        (model) => model.modelId === result.currentModel.modelId
      )
    ).toBe(false);
  });

  it("throws an error for zero monthly requests", () => {
    expect(() =>
      optimizeModel(
        createWorkload({
          requestsPerMonth: 0,
        })
      )
    ).toThrow("Requests per month must be greater than zero.");
  });

  it("throws an error for negative input tokens", () => {
    expect(() =>
      optimizeModel(
        createWorkload({
          inputTokens: -100,
        })
      )
    ).toThrow("Input tokens must be a valid non-negative number.");
  });

  it("throws an error for negative output tokens", () => {
    expect(() =>
      optimizeModel(
        createWorkload({
          outputTokens: -100,
        })
      )
    ).toThrow("Output tokens must be a valid non-negative number.");
  });

  it("throws an error for an unavailable or unknown model", () => {
    expect(() =>
      optimizeModel(
        createWorkload({
          model: "unknown-model",
        })
      )
    ).toThrow('Current model "unknown-model" was not found or is unavailable.');
  });
});

describe("Model quality-tier filtering", () => {
  const flagshipModel = models.find(
    (model) => model.available && model.tier === "flagship"
  );

  const midModel = models.find(
    (model) => model.available && model.tier === "mid"
  );

  const smallModel = models.find(
    (model) => model.available && model.tier === "small"
  );

  function createTierWorkload(
    requirement: QualityRequirement
  ): Workload {
    if (!flagshipModel) {
      throw new Error("No available flagship model found in catalogue.");
    }

    return createWorkload({
      provider: flagshipModel.provider,
      model: flagshipModel.id,
      qualityRequirement: requirement,
    });
  }

  it("allows only flagship models for must_stay_frontier", () => {
    const result = optimizeModel(
      createTierWorkload("must_stay_frontier")
    );

    expect(result.cheapestEligibleModel).not.toBeNull();

    expect(
      result.cheapestEligibleModel &&
        tierRank[result.cheapestEligibleModel.tier as keyof typeof tierRank]
    ).toBe(3);

    result.alternatives.forEach((model) => {
      expect(
        tierRank[model.tier as keyof typeof tierRank]
      ).toBe(3);
    });
  });

  it("allows mid and flagship models for good_enough", () => {
    const result = optimizeModel(
      createTierWorkload("good_enough")
    );

    expect(result.cheapestEligibleModel).not.toBeNull();

    expect(
      tierRank[
        result.cheapestEligibleModel!.tier as keyof typeof tierRank
      ]
    ).toBeGreaterThanOrEqual(2);

    result.alternatives.forEach((model) => {
      expect(
        tierRank[model.tier as keyof typeof tierRank]
      ).toBeGreaterThanOrEqual(2);
    });
  });

  it("allows all tiers for cheapest_that_works", () => {
    const result = optimizeModel(
      createTierWorkload("cheapest_that_works")
    );

    expect(result.cheapestEligibleModel).not.toBeNull();

    expect(
      tierRank[
        result.cheapestEligibleModel!.tier as keyof typeof tierRank
      ]
    ).toBeGreaterThanOrEqual(1);
  });

  it("returns the correct quality rule description", () => {
    const frontier = optimizeModel(
      createTierWorkload("must_stay_frontier")
    );

    const goodEnough = optimizeModel(
      createTierWorkload("good_enough")
    );

    const cheapest = optimizeModel(
      createTierWorkload("cheapest_that_works")
    );

    expect(frontier.qualityRule).toContain("flagship");
    expect(goodEnough.qualityRule).toContain("Mid-tier");
    expect(cheapest.qualityRule).toContain("Small");
  });
});
