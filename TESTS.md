# TokenWise — Automated Tests

## 1. Overview

TokenWise uses Vitest for automated unit testing. The test suite covers cost calculations, model optimization logic, and validation of AI-generated workload data.

**Latest verified result:** 40 tests passed across 3 test files.

Run the complete test suite:

```bash
npm test
```

## 2. Test Summary

| Test file | Number of tests | Coverage |
|---|---:|---|
| `src/lib/cost-engine.test.ts` | 17 | Cost calculations and optimization savings |
| `src/lib/model-optimizer.test.ts` | 16 | Model selection and quality-tier optimization |
| `src/lib/ai-intake-schema.test.ts` | 7 | AI-generated response validation |
| **Total** | **40** | |

## 3. Cost Engine Tests

**File:** `src/lib/cost-engine.test.ts`

The cost engine tests cover:

1. Calculation of current monthly workload costs.
2. Calculation of prompt caching savings.
3. Handling of cache pricing and cache eligibility.
4. Calculation of batch processing savings.
5. Handling of models that do not support batch processing.
6. Calculation of optimized workload costs.
7. Application of committed-capacity discounts.
8. Interaction between multiple optimization strategies.
9. Prevention of double-counting savings across optimization levers.

These tests help ensure that cost estimates are consistent and that optimization strategies do not incorrectly claim the same savings more than once.

## 4. Model Optimizer Tests

**File:** `src/lib/model-optimizer.test.ts`

The model optimizer tests cover:

1. Selection of models for frontier-quality requirements.
2. Selection of models for good-enough quality requirements.
3. Selection of models for cheapest-that-works requirements.
4. Model filtering based on quality tiers.
5. Handling of provider and model availability.
6. Selection of eligible alternatives.
7. Handling of cases where no suitable alternative is available.
8. Validation of model recommendation behavior.

The optimizer uses configured model tiers and deterministic selection rules rather than asking an LLM to make cost recommendations.

## 5. AI Intake Schema Tests

**File:** `src/lib/ai-intake-schema.test.ts`

Seven tests validate the output structure using Zod.

| Test case | Expected result |
|---|---|
| Accepts a valid AI-generated workload | Pass |
| Rejects an unsupported provider | Reject |
| Rejects an invalid task type | Reject |
| Rejects a non-numeric token count | Reject |
| Accepts null for unknown workload fields | Pass |
| Rejects a missing `inferredFields` array | Reject |
| Accepts an empty workloads array when clarification is provided | Pass |

These tests ensure that malformed or unsupported AI output is not accepted as valid structured workload data.

## 6. Running Individual Test Files

Run cost engine tests:

```bash
npx vitest run src/lib/cost-engine.test.ts
```

Run model optimizer tests:

```bash
npx vitest run src/lib/model-optimizer.test.ts
```

Run AI intake schema tests:

```bash
npx vitest run src/lib/ai-intake-schema.test.ts
```

Run the entire suite:

```bash
npm test
```

## 7. Additional Quality Checks

The project also uses:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

These checks verify code quality, TypeScript correctness, and production build compatibility.

GitHub Actions executes these checks automatically on repository pushes and pull requests.

## 8. Latest Test Result

**Test runner:** Vitest 3.2.7

**Result:**
- Test files passed: 3
- Tests passed: 40
- Tests failed: 0

The test suite was executed locally on December 12, 2026.