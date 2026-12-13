# TokenWise — Build Log

## Day 1 — 2026-12-11

**Hours worked:** 6

**Shipped today:**
- Started development of TokenWise, an LLM Cost Optimizer.
- Set up the Next.js, React, TypeScript, and Tailwind CSS project.
- Developed the initial workload configuration and cost optimization functionality.
- Worked on model pricing data and deterministic cost calculations.
- Started implementing AI-powered plain-English workload intake.

**Learned:**
- How to structure an LLM cost optimization application.
- Why deterministic calculations are preferable to using an LLM for financial estimates.
- How workload characteristics affect model costs and optimization opportunities.

**Stuck on:**
- Integrating AI-generated workload extraction with structured application data.
- Handling model pricing and interactions between optimization strategies.

**Tomorrow:**
- Complete and test the AI intake workflow.
- Improve API security and usage-budget accounting.
- Verify report generation, lead capture, and deployment.

## Day 2 — 2026-12-12

**Hours worked:** 6

**Shipped today:**
- Improved server-side AI intake validation and usage-budget accounting.
- Added seven AI response schema validation tests.
- Expanded the automated test suite to 40 passing tests.
- Configured GitHub Actions for linting, type checking, testing, and production builds.
- Resolved CI configuration issues and achieved a successful workflow run.
- Improved SEO metadata and indexing configuration.
- Completed a mobile Lighthouse audit on the production deployment.

**Learned:**
- How to validate LLM-generated JSON using Zod.
- How to use GitHub Actions for continuous integration.
- How environment variables and repository secrets work in CI.
- How Lighthouse evaluates performance, accessibility, best practices, and SEO.

**Stuck on:**
- Git synchronization conflicts between local and remote commits.
- Missing environment variables during the initial GitHub Actions build.
- YAML syntax errors while configuring the CI workflow.
- Initial SEO indexing restrictions on the preview deployment.

**Tomorrow:**
- Complete the remaining assignment documentation.
- Review pricing sources and model quality-tier justifications.
- Perform a final security and functionality review.
- Prepare screenshots and a demonstration video.

## Day 3 — 2026-12-13

**Hours worked:** 3hrs

**Shipped today:**
- Hardened IP hashing using a dedicated server-side secret.
- Improved request-size validation for public report creation.
- Integrated strict Zod schema validation into the public report creation endpoint.
- Reviewed Supabase rate limiting and public report storage.
- Verified public report creation and anonymous report access.
- Re-ran linting, TypeScript checks, automated tests, and production build.

**Learned:**
- How strict schema validation protects public API boundaries.
- Why public reports should accept only explicitly approved fields.
- How to separate private lead information from public report data.
- Why security checks need to be tested alongside normal application functionality.

**Stuck on:**
- Resolving duplicate validation declarations and unused imports during schema integration.
- Ensuring the strict public report schema matched the actual report payload.

**Tomorrow:** Not applicable. This is the final recorded development day for this submission.

---

**Recorded development time:** 12 hours across the first two days, plus the actual hours entered for Day 3.

**Note:** This log records the work described for these dates. It should not be interpreted as a six-day development history.