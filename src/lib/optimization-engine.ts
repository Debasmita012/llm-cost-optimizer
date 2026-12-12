
import type { Workload } from "@/types/workload";
import { models, getModelById } from "@/data/models";
import { calculateOptimizedCost } from "@/lib/cost-engine";

export interface ModelComparison {
  modelId: string;
  modelName: string;
  provider: string;
  tier: string;
  monthlyCost: number;
  monthlySavings: number;
  qualityValidated: false;
}

export interface DowngradeResult {
  workloadId: string;
  currentModel: string;
  recommendedModel: string;
  currentOptimizedCost: number;
  recommendedOptimizedCost: number;
  monthlySavings: number;
  alternatives: ModelComparison[];
  recommendationStatus: "quality_not_validated";
}

export interface RoutingResult {
  workloadId: string;
  originalModel: string;
  routedModel: string;
  routePercentage: number;
  originalTrafficPercentage: number;
  originalModelCost: number;
  routedModelCost: number;
  monthlyCost: number;
  monthlySavings: number;
  recommendationStatus: "price_scenario_only";
}

function getModelOptimizedCost(
  workload: Workload,
  modelId: string
): number {
  const result = calculateOptimizedCost({
    ...workload,
    model: modelId,
  });

  return result.optimizedCost;
}

function validateCurrentModel(workload: Workload) {
  const model = getModelById(workload.model);

  if (!model) {
    throw new Error(`Model not found or unavailable: ${workload.model}`);
  }

  return model;
}

/**
 * Compares available models using configured token prices
 * and the existing optimization assumptions.
 *
 * This is a price comparison, not a quality benchmark.
 */
export function compareModels(
  workload: Workload
): ModelComparison[] {
  const currentModel = validateCurrentModel(workload);

  const currentCost = getModelOptimizedCost(
    workload,
    currentModel.id
  );

  const comparisons = models
    .filter((model) => model.available)
    .map((model) => {
      const monthlyCost = getModelOptimizedCost(
        workload,
        model.id
      );

      return {
        modelId: model.id,
        modelName: model.name,
        provider: model.provider,
        tier: model.tier,
        monthlyCost,
        monthlySavings: Math.max(0, currentCost - monthlyCost),
        qualityValidated: false as const,
      };
    })
    .sort((a, b) => a.monthlyCost - b.monthlyCost);

  // Always retain the current model in the comparison.
  const cheapest = comparisons.slice(0, 3);

  if (!cheapest.some((item) => item.modelId === currentModel.id)) {
    const current = comparisons.find(
      (item) => item.modelId === currentModel.id
    );

    if (current) {
      cheapest.pop();
      cheapest.push(current);
    }
  }

  return cheapest.sort(
    (a, b) => a.monthlyCost - b.monthlyCost
  );
}

/**
 * Does not automatically downgrade based on tier labels.
 * Quality must be validated independently.
 */
export function calculateDowngradeOptimization(
  workload: Workload
): DowngradeResult {
  const currentModel = validateCurrentModel(workload);

  const currentOptimizedCost = getModelOptimizedCost(
    workload,
    currentModel.id
  );

  return {
    workloadId: workload.id,
    currentModel: currentModel.name,
    recommendedModel: currentModel.name,
    currentOptimizedCost,
    recommendedOptimizedCost: currentOptimizedCost,
    monthlySavings: 0,
    alternatives: compareModels(workload),
    recommendationStatus: "quality_not_validated",
  };
}

/**
 * Simulates routing a percentage of traffic to the cheapest
 * available model that is less expensive than the current model.
 *
 * This is a price-only scenario, not a quality recommendation.
 */
export function calculateRoutingOptimization(
  workload: Workload,
  routePercentage: number
): RoutingResult {
  if (
    !Number.isFinite(routePercentage) ||
    routePercentage < 0 ||
    routePercentage > 100
  ) {
    throw new Error(
      "Route percentage must be between 0 and 100."
    );
  }

  const currentModel = validateCurrentModel(workload);

  const currentCost = getModelOptimizedCost(
    workload,
    currentModel.id
  );

  const alternatives = models
    .filter(
      (model) =>
        model.available &&
        model.id !== currentModel.id
    )
    .map((model) => ({
      model,
      cost: getModelOptimizedCost(workload, model.id),
    }))
    .filter((item) => item.cost < currentCost)
    .sort((a, b) => a.cost - b.cost);

  const cheapestAlternative = alternatives[0];

  const routedModel = cheapestAlternative?.model ?? currentModel;

  const routedModelCost =
    cheapestAlternative?.cost ?? currentCost;

  const effectiveRoutePercentage = cheapestAlternative
    ? routePercentage
    : 0;

  const originalTrafficPercentage =
    100 - effectiveRoutePercentage;

  // Weighted monthly cost of the two traffic segments.
  const monthlyCost =
    (currentCost * originalTrafficPercentage) / 100 +
    (routedModelCost * effectiveRoutePercentage) / 100;

  const monthlySavings = Math.max(
    0,
    currentCost - monthlyCost
  );

  return {
    workloadId: workload.id,
    originalModel: currentModel.name,
    routedModel: routedModel.name,
    routePercentage: effectiveRoutePercentage,
    originalTrafficPercentage,
    originalModelCost: currentCost,
    routedModelCost,
    monthlyCost,
    monthlySavings,
    recommendationStatus: "price_scenario_only",
  };
}
