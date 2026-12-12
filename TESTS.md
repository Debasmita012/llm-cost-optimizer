
# Test Report

## Testing Framework
- Framework: Vitest 3.2.4
- Test file: `src/lib/cost-engine.test.ts`
- Command: `npm test`

## Cost Engine Tests

| Test | Result |
|---|---|
| Baseline input and output cost calculation | PASS |
| No automatic cache-hit assumptions | PASS |
| Caching with explicit assumptions | PASS |
| No batch discount for unsupported models | PASS |
| No discounts in default optimization | PASS |
| Invalid cache rates rejected | PASS |
| Negative monthly requests rejected | PASS |
| Negative input tokens rejected | PASS |
| Negative output tokens rejected | PASS |

## Summary
- Total tests: 31
- Passed: 31
- Failed: 0

## Notes
These tests validate baseline cost calculations, caching assumptions,
batch eligibility, default optimization behavior, and basic input validation.

Additional tests for model downgrades, discount interactions,
and double-counting are still required.
