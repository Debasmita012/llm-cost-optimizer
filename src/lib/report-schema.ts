
import { z } from "zod";

const nonNegativeNumber = z.number().finite().min(0);

const recommendedModelSchema = z.object({
  name: z.string().min(1).max(150),
  provider: z.string().min(1).max(80),
  estimatedMonthlyCost: nonNegativeNumber,
  estimatedMonthlySavings: z.number().finite(),
}).strict();

const cachingSchema = z.object({
  workloadId: z.string().min(1).max(100),
  normalInputCost: nonNegativeNumber,
  cacheReadCost: nonNegativeNumber,
  cacheWriteCost: nonNegativeNumber,
  cacheStorageCost: nonNegativeNumber,
  totalInputCostWithCaching: nonNegativeNumber,
  monthlySavings: nonNegativeNumber,
  isScenario: z.literal(true),
  assumption: z.string().max(1000),
}).strict();

const routingSchema = z.object({
  routedModel: z.string().max(150),
  routePercentage: z.number().finite().min(0).max(100),
  monthlyCost: nonNegativeNumber,
  monthlySavings: z.number().finite(),
}).strict();

export const publicReportSchema = z.array(
  z.object({
    taskType: z.string().min(1).max(80),
    provider: z.string().min(1).max(80),
    currentModel: z.string().min(1).max(150),
    currentMonthlyCost: nonNegativeNumber,
    inputCost: nonNegativeNumber,
    outputCost: nonNegativeNumber,
    recommendedModel: recommendedModelSchema.nullable(),
    cachingScenarioSavings: cachingSchema,
    routing: routingSchema,
  }).strict()
).min(1).max(50);

export type PublicReportData = z.infer<typeof publicReportSchema>;
