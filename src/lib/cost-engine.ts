
import type { Workload } from "@/types/workload";
import { getModelById } from "@/data/models";

const TOKENS_PER_MILLION = 1_000_000;

export interface CurrentCostResult {
  workloadId: string;
  provider: string;
  model: string;
  inputCost: number;
  outputCost: number;
  totalMonthlyCost: number;
}

export interface CachingScenarioOptions {
  cacheHitRate: number;
  cacheWriteRate: number;
  cacheTtl: "5m" | "1h" | "30m" | "12h";
  cacheStorageTokenHours?: number;
}

export interface CachingCostResult {
  workloadId: string;
  normalInputCost: number;
  cacheReadCost: number;
  cacheWriteCost: number;
  cacheStorageCost: number;
  totalInputCostWithCaching: number;
  monthlySavings: number;
  isScenario: true;
  assumption: string;
}

export interface BatchCostResult {
  workloadId: string;
  costBeforeBatch: number;
  batchSavings: number;
  costAfterBatch: number;
  isScenario: true;
  assumption: string;
}

export interface OptimizedCostResult {
  workloadId: string;
  currentCost: number;
  cachingSavings: number;
  batchSavings: number;
  committedCapacitySavings: number;
  optimizedCost: number;
  totalSavings: number;
  isScenario: false;
}

export interface ScenarioOptions {
  caching?: CachingScenarioOptions;
  enableBatchScenario?: boolean;
  batchEligiblePercentage?: number;
  enableCommittedCapacityScenario?: boolean;
  committedCapacityDiscount?: number;
}

function validatePercentage(value: number, label: string): void {
  if (!Number.isFinite(value) || value < 0 || value > 100) {
    throw new Error(`${label} must be between 0 and 100.`);
  }
}

function validateNonNegative(value: number, label: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`${label} must be a finite, non-negative number.`);
  }
}

function validateWorkload(workload: Workload): void {
  if (
    !Number.isFinite(workload.requestsPerMonth) ||
    workload.requestsPerMonth <= 0
  ) {
    throw new Error("Requests per month must be greater than zero.");
  }

  validateNonNegative(workload.inputTokens, "Input tokens");
  validateNonNegative(workload.outputTokens, "Output tokens");

  validatePercentage(
    workload.repeatedPrefixPercentage,
    "Repeated prefix percentage"
  );

  validatePercentage(
    workload.batchEligiblePercentage,
    "Batch eligible percentage"
  );
}

function getModel(workload: Workload) {
  const model = getModelById(workload.model);

  if (!model) {
    throw new Error(`Model not found: ${workload.model}`);
  }

  return model;
}

export function calculateCurrentCost(
  workload: Workload
): CurrentCostResult {
  validateWorkload(workload);

  const model = getModel(workload);

  const totalInputTokens =
    workload.requestsPerMonth * workload.inputTokens;

  const totalOutputTokens =
    workload.requestsPerMonth * workload.outputTokens;

  const inputCost =
    (totalInputTokens / TOKENS_PER_MILLION) * model.inputPrice;

  const outputCost =
    (totalOutputTokens / TOKENS_PER_MILLION) * model.outputPrice;

  return {
    workloadId: workload.id,
    provider: model.provider,
    model: model.name,
    inputCost,
    outputCost,
    totalMonthlyCost: inputCost + outputCost,
  };
}

export function calculateTotalCurrentCost(
  workloads: Workload[]
): number {
  return workloads.reduce(
    (total, workload) =>
      total + calculateCurrentCost(workload).totalMonthlyCost,
    0
  );
}

export function calculateCachingSavings(
  workload: Workload,
  options?: CachingScenarioOptions
): CachingCostResult {
  validateWorkload(workload);

  const current = calculateCurrentCost(workload);
  const model = getModel(workload);

  const noSavings = (assumption: string): CachingCostResult => ({
    workloadId: workload.id,
    normalInputCost: current.inputCost,
    cacheReadCost: 0,
    cacheWriteCost: 0,
    cacheStorageCost: 0,
    totalInputCostWithCaching: current.inputCost,
    monthlySavings: 0,
    isScenario: true,
    assumption,
  });

  if (!options) {
    return noSavings(
      "No cache hit, write and retention assumptions were provided."
    );
  }

  validatePercentage(options.cacheHitRate, "Cache hit rate");
  validatePercentage(options.cacheWriteRate, "Cache write rate");

  if (options.cacheHitRate + options.cacheWriteRate > 100) {
    throw new Error(
      "Cache hit rate plus cache write rate cannot exceed 100%."
    );
  }

  const cacheReadPrice = model.cachedInputPrice;

  const cacheWritePrice =
    options.cacheTtl === "5m"
      ? model.cacheWritePrice5m
      : options.cacheTtl === "1h"
        ? model.cacheWritePrice1h
        : options.cacheTtl === "30m"
          ? model.cacheWritePrice30m
          : model.cacheWritePrice12h;

  if (
  (options.cacheHitRate > 0 && cacheReadPrice === undefined) ||
  (options.cacheWriteRate > 0 && cacheWritePrice === undefined)
) {
    return noSavings(
      "This model does not have configured cache-read and selected cache-write prices."
    );
  }

  const totalInputTokens =
    workload.requestsPerMonth * workload.inputTokens;

  const repeatedTokens =
    totalInputTokens * (workload.repeatedPrefixPercentage / 100);

  const cacheHitTokens =
    repeatedTokens * (options.cacheHitRate / 100);

  const cacheWriteTokens =
    repeatedTokens * (options.cacheWriteRate / 100);

  const regularTokens =
    totalInputTokens - cacheHitTokens - cacheWriteTokens;

  const normalInputCost =
    (regularTokens / TOKENS_PER_MILLION) * model.inputPrice;

  const cacheReadCost =
  (cacheHitTokens / TOKENS_PER_MILLION) * (cacheReadPrice ?? 0);

const cacheWriteCost =
  (cacheWriteTokens / TOKENS_PER_MILLION) * (cacheWritePrice ?? 0);

  const storageTokenHours = options.cacheStorageTokenHours ?? 0;

  validateNonNegative(storageTokenHours, "Cache storage token-hours");

  const storageRate = model.cacheStoragePricePerMillionPerHour;

  if (storageTokenHours > 0 && storageRate === undefined) {
    return noSavings(
      "Cache storage was supplied, but this model has no configured storage price."
    );
  }

  const cacheStorageCost =
  (storageTokenHours / TOKENS_PER_MILLION) * (storageRate ?? 0);

  const totalInputCostWithCaching =
    normalInputCost +
    cacheReadCost +
    cacheWriteCost +
    cacheStorageCost;

  return {
    workloadId: workload.id,
    normalInputCost,
    cacheReadCost,
    cacheWriteCost,
    cacheStorageCost,
    totalInputCostWithCaching,
    monthlySavings: Math.max(
      0,
      current.inputCost - totalInputCostWithCaching
    ),
    isScenario: true,
    assumption:
      "Scenario based on explicitly supplied cache hit rate, write rate, TTL and storage token-hours. Actual cache behavior must be measured from provider usage data.",
  };
}

export function calculateBatchSavings(
  workload: Workload,
  costBeforeBatch: number,
  eligiblePercentage = workload.batchEligiblePercentage,
  eligibleCost = costBeforeBatch
): BatchCostResult {
  validateWorkload(workload);
  validateNonNegative(costBeforeBatch, "Cost before batch");
  validateNonNegative(eligibleCost, "Batch-eligible cost");
  validatePercentage(eligiblePercentage, "Batch eligible percentage");

  if (eligibleCost > costBeforeBatch) {
    throw new Error(
      "Batch-eligible cost cannot exceed total cost before batch."
    );
  }

  const model = getModel(workload);

  if (
    !model.batchSupported ||
    model.batchDiscount === undefined
  ) {
    return {
      workloadId: workload.id,
      costBeforeBatch,
      batchSavings: 0,
      costAfterBatch: costBeforeBatch,
      isScenario: true,
      assumption:
        "No configured batch discount is available for this model.",
    };
  }

  validatePercentage(model.batchDiscount, "Batch discount");

  const batchSavings =
    eligibleCost *
    (eligiblePercentage / 100) *
    (model.batchDiscount / 100);

  return {
    workloadId: workload.id,
    costBeforeBatch,
    batchSavings,
    costAfterBatch: costBeforeBatch - batchSavings,
    isScenario: true,
    assumption:
      "Batch discount is applied only to the supplied eligible input/output cost, excluding cache-related charges.",
  };
}

export function calculateOptimizedCost(
  workload: Workload,
  options: ScenarioOptions = {}
): OptimizedCostResult {
  const current = calculateCurrentCost(workload);

  let remainingCost = current.totalMonthlyCost;
  let cachingSavings = 0;
  let batchSavings = 0;
  let committedCapacitySavings = 0;

  // Step 1: Apply caching savings, if the scenario is cheaper.
  let batchEligibleCost = current.inputCost + current.outputCost;

  if (options.caching) {
    const caching = calculateCachingSavings(
      workload,
      options.caching
    );

    cachingSavings = Math.min(
      current.inputCost,
      caching.monthlySavings
    );

    if (cachingSavings > 0) {
      remainingCost -= cachingSavings;

      // Batch discount excludes cache reads, writes and storage.
      batchEligibleCost =
        caching.normalInputCost + current.outputCost;
    }
  }

  // Step 2: Apply batch discount to eligible token charges only.
  if (options.enableBatchScenario) {
    const eligiblePercentage =
      options.batchEligiblePercentage ??
      workload.batchEligiblePercentage;

    const batch = calculateBatchSavings(
      workload,
      remainingCost,
      eligiblePercentage,
      Math.min(batchEligibleCost, remainingCost)
    );

    batchSavings = batch.batchSavings;
    remainingCost = batch.costAfterBatch;
  }

  // Step 3: Apply committed-capacity discount to the remaining cost.
  if (options.enableCommittedCapacityScenario) {
    const discount =
      options.committedCapacityDiscount ?? 20;

    validatePercentage(discount, "Committed-capacity discount");

    committedCapacitySavings =
      remainingCost * (discount / 100);

    remainingCost -= committedCapacitySavings;
  }

  const totalSavings =
    cachingSavings +
    batchSavings +
    committedCapacitySavings;

  return {
    workloadId: workload.id,
    currentCost: current.totalMonthlyCost,
    cachingSavings,
    batchSavings,
    committedCapacitySavings,
    optimizedCost: Math.max(0, remainingCost),
    totalSavings: Math.max(0, totalSavings),
    isScenario: false,
  };
}

export function calculateTotalOptimizedCost(
  workloads: Workload[]
): number {
  return workloads.reduce(
    (total, workload) =>
      total + calculateOptimizedCost(workload).optimizedCost,
    0
  );
}
