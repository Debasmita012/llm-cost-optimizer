
import type { Workload, QualityRequirement } from "@/types/workload";
import { models, getModelById } from "@/data/models";
import type { Model } from "@/data/models";

const TOKENS_PER_MILLION = 1_000_000;

export interface ModelCostOption {
  modelId: string;
  modelName: string;
  provider: string;
  tier: string;
  monthlyCost: number;
  monthlySavings: number;
  savingsPercentage: number;
}

export interface ModelOptimizationResult {
  currentModel: ModelCostOption;
  cheapestEligibleModel: ModelCostOption | null;
  recommendedModel: ModelCostOption | null;
  alternatives: ModelCostOption[];
  qualityRule: string;
  warning: string;
}

function getMinimumEligibleTier(
  requirement: QualityRequirement
): "flagship" | "mid" | "small" {
  switch (requirement) {
    case "must_stay_frontier":
      return "flagship";
    case "good_enough":
      return "mid";
    case "cheapest_that_works":
      return "small";
    default:
      return "flagship";
  }
}

function getTierRank(tier: string): number {
  const ranks: Record<string, number> = {
    small: 1,
    mid: 2,
    flagship: 3,
  };

  return ranks[tier] ?? 0;
}

function getQualityRule(requirement: QualityRequirement): string {
  switch (requirement) {
    case "must_stay_frontier":
      return "Only flagship models are eligible.";
    case "good_enough":
      return "Mid-tier and flagship models are eligible.";
    case "cheapest_that_works":
      return "Small, mid-tier, and flagship models are eligible.";
    default:
      return "Only flagship models are eligible.";
  }
}

function calculateModelMonthlyCost(
  workload: Workload,
  model: Model
): number {
  const totalInputTokens =
    workload.requestsPerMonth * workload.inputTokens;

  const totalOutputTokens =
    workload.requestsPerMonth * workload.outputTokens;

  const inputCost =
    (totalInputTokens / TOKENS_PER_MILLION) * model.inputPrice;

  const outputCost =
    (totalOutputTokens / TOKENS_PER_MILLION) * model.outputPrice;

  return inputCost + outputCost;
}

function createOption(
  workload: Workload,
  model: Model,
  currentCost: number
): ModelCostOption {
  const monthlyCost = calculateModelMonthlyCost(workload, model);
  const monthlySavings = Math.max(0, currentCost - monthlyCost);

  return {
    modelId: model.id,
    modelName: model.name,
    provider: model.provider,
    tier: model.tier,
    monthlyCost,
    monthlySavings,
    savingsPercentage:
      currentCost > 0 ? (monthlySavings / currentCost) * 100 : 0,
  };
}

export function optimizeModel(
  workload: Workload
): ModelOptimizationResult {
  if (
    !Number.isFinite(workload.requestsPerMonth) ||
    workload.requestsPerMonth <= 0
  ) {
    throw new Error("Requests per month must be greater than zero.");
  }

  if (!Number.isFinite(workload.inputTokens) || workload.inputTokens < 0) {
    throw new Error("Input tokens must be a valid non-negative number.");
  }

  if (!Number.isFinite(workload.outputTokens) || workload.outputTokens < 0) {
    throw new Error("Output tokens must be a valid non-negative number.");
  }

  const currentModel = getModelById(workload.model);

  if (!currentModel) {
    throw new Error(
      `Current model "${workload.model}" was not found or is unavailable.`
    );
  }

  const currentCost = calculateModelMonthlyCost(workload, currentModel);
  const currentOption = createOption(workload, currentModel, currentCost);

  const minimumTier = getMinimumEligibleTier(
    workload.qualityRequirement
  );
  const minimumRank = getTierRank(minimumTier);

  // If supportedTasks is defined, enforce that task mapping.
  // If absent, retain the model but disclose that suitability is unverified.
  const eligibleModels = models
    .filter((model) => {
      const meetsTier =
        model.available && getTierRank(model.tier) >= minimumRank;

      const meetsTask =
        !model.supportedTasks ||
        model.supportedTasks.includes(workload.taskType);

      return meetsTier && meetsTask;
    })
    .map((model) => createOption(workload, model, currentCost))
    .sort((a, b) => a.monthlyCost - b.monthlyCost);

  const cheapestEligibleModel = eligibleModels[0] ?? null;

  const recommendedModel =
    cheapestEligibleModel &&
    cheapestEligibleModel.modelId !== currentModel.id &&
    cheapestEligibleModel.monthlyCost < currentCost
      ? cheapestEligibleModel
      : null;

  const alternatives = eligibleModels
    .filter((model) => model.modelId !== currentModel.id)
    .slice(0, 3);

  const unclassifiedModels = eligibleModels.filter((option) => {
    const model = models.find((item) => item.id === option.modelId);
    return !model?.supportedTasks;
  });

  let warning = "";

  if (!cheapestEligibleModel) {
    warning = "No available models meet the selected quality and task requirements.";
  } else if (!recommendedModel) {
    warning =
      "No cheaper eligible model was found. The current model may already be cost-efficient.";
  }

  if (unclassifiedModels.length > 0) {
    warning +=
      " Task suitability has not been explicitly classified for some candidates. Cost comparisons do not establish equivalent output quality.";
  }

  return {
    currentModel: currentOption,
    cheapestEligibleModel,
    recommendedModel,
    alternatives,
    qualityRule: getQualityRule(workload.qualityRequirement),
    warning,
  };
}
