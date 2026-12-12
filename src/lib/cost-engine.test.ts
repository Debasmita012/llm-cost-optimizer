
import { describe, it, expect } from "vitest";
import {
  calculateCurrentCost,
  calculateCachingSavings,
  calculateBatchSavings,
  calculateOptimizedCost,
} from "./cost-engine";
import type { Workload } from "@/types/workload";

const workload: Workload = {
  id: "test-1",
  provider: "OpenAI",
  model: "gpt-6-luna",
  requestsPerMonth: 1000,
  inputTokens: 1000,
  outputTokens: 500,
  taskType: "chat",
  qualityRequirement: "good_enough",
  repeatedPrefixPercentage: 50,
  batchEligiblePercentage: 50,
};

const unsupportedBatchWorkload: Workload = {
  ...workload,
  provider: "Groq",
  model: "openai/gpt-oss-20b",
};

describe("Cost engine", () => {
  it("calculates baseline input and output costs", () => {
    const result = calculateCurrentCost(workload);

    expect(result.inputCost).toBeCloseTo(0.1);
    expect(result.outputCost).toBeCloseTo(0.25);
    expect(result.totalMonthlyCost).toBeCloseTo(0.35);
  });

  it("does not assume cache hits without explicit assumptions", () => {
    const result = calculateCachingSavings(workload);

    expect(result.monthlySavings).toBe(0);
  });

  it("calculates caching with explicit hit and write assumptions", () => {
    const result = calculateCachingSavings(workload, {
      cacheHitRate: 50,
      cacheWriteRate: 0,
      cacheTtl: "30m",
    });

    expect(result.cacheReadCost).toBeCloseTo(0.0025);
    expect(result.monthlySavings).toBeCloseTo(0.0225);
  });

  it("rejects cache rates whose sum exceeds 100%", () => {
    expect(() =>
      calculateCachingSavings(workload, {
        cacheHitRate: 80,
        cacheWriteRate: 30,
        cacheTtl: "30m",
      })
    ).toThrow();
  });

  it("rejects negative cache storage token-hours", () => {
    expect(() =>
      calculateCachingSavings(workload, {
        cacheHitRate: 50,
        cacheWriteRate: 0,
        cacheTtl: "30m",
        cacheStorageTokenHours: -10,
      })
    ).toThrow();
  });

  it("applies batch discount to eligible costs", () => {
    const result = calculateBatchSavings(workload, 0.35, 50);

    expect(result.batchSavings).toBeCloseTo(0.0875);
    expect(result.costAfterBatch).toBeCloseTo(0.2625);
  });

  it("does not apply batch discounts to unsupported models", () => {
    const result = calculateBatchSavings(
      unsupportedBatchWorkload,
      0.35,
      50
    );

    expect(result.batchSavings).toBe(0);
    expect(result.costAfterBatch).toBeCloseTo(0.35);
  });

  it("does not apply batch savings when eligibility is zero", () => {
    const result = calculateBatchSavings(workload, 0.35, 0);

    expect(result.batchSavings).toBe(0);
  });

  it("rejects negative batch costs", () => {
    expect(() =>
      calculateBatchSavings(workload, -0.35, 50)
    ).toThrow();
  });

  it("rejects batch-eligible costs greater than total cost", () => {
    expect(() =>
      calculateBatchSavings(workload, 0.35, 50, 0.5)
    ).toThrow();
  });

  it("rejects NaN batch costs", () => {
    expect(() =>
      calculateBatchSavings(workload, Number.NaN, 50)
    ).toThrow();
  });

  it("does not apply discounts in the default optimized calculation", () => {
    const result = calculateOptimizedCost(workload);

    expect(result.totalSavings).toBe(0);
    expect(result.optimizedCost).toBeCloseTo(0.35);
  });

  it("calculates combined caching and batch savings without double-counting", () => {
    const result = calculateOptimizedCost(workload, {
      caching: {
        cacheHitRate: 50,
        cacheWriteRate: 0,
        cacheTtl: "30m",
      },
      enableBatchScenario: true,
      batchEligiblePercentage: 50,
    });

    expect(result.cachingSavings).toBeCloseTo(0.0225);
    expect(result.batchSavings).toBeCloseTo(0.08125);
    expect(result.optimizedCost).toBeCloseTo(0.24625);
    expect(result.totalSavings).toBeCloseTo(0.10375);
  });

  it("applies committed-capacity discount after other savings", () => {
    const result = calculateOptimizedCost(workload, {
      caching: {
        cacheHitRate: 50,
        cacheWriteRate: 0,
        cacheTtl: "30m",
      },
      enableBatchScenario: true,
      batchEligiblePercentage: 50,
      enableCommittedCapacityScenario: true,
      committedCapacityDiscount: 20,
    });

    expect(result.cachingSavings).toBeCloseTo(0.0225);
    expect(result.batchSavings).toBeCloseTo(0.08125);
    expect(result.committedCapacitySavings).toBeCloseTo(0.04925);
    expect(result.optimizedCost).toBeCloseTo(0.197);
    expect(result.totalSavings).toBeCloseTo(0.153);
  });

  it("rejects negative monthly requests", () => {
    const invalidWorkload = {
      ...workload,
      requestsPerMonth: -100,
    };

    expect(() => calculateCurrentCost(invalidWorkload)).toThrow();
  });

  it("rejects negative input tokens", () => {
    const invalidWorkload = {
      ...workload,
      inputTokens: -100,
    };

    expect(() => calculateCurrentCost(invalidWorkload)).toThrow();
  });

  it("rejects negative output tokens", () => {
    const invalidWorkload = {
      ...workload,
      outputTokens: -100,
    };

    expect(() => calculateCurrentCost(invalidWorkload)).toThrow();
  });
});
