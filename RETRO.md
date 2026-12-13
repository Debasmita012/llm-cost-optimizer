# TokenWise — Project Retrospective

## 1. What was the hardest bug I encountered, and how did I find it?

One of the most challenging issues I encountered was getting the production build to pass in GitHub Actions. The application built successfully on my local machine, but the CI workflow failed during the build stage.

Initially, I suspected a Next.js configuration problem or a dependency mismatch because the same code worked locally.

I inspected the GitHub Actions logs and compared the CI environment with my local environment. One important difference was that the CI runner did not automatically receive the environment variables required by the application.

I had configured repository secrets, but the workflow also needed to explicitly expose those secrets to the relevant build step. I updated the workflow to reference GitHub Secrets rather than placing credentials directly in the YAML file.

After correcting the configuration, I reran the workflow and checked the result.

The main lesson was that local success does not guarantee a reproducible build. Environment variables, build-time configuration, and CI permissions must be considered separately. I also learned to inspect exact error logs before changing application code unnecessarily.

## 2. What decision did I reverse during the week, and why?

One important change in my approach concerned model optimization recommendations.

Initially, it was tempting to treat a lower-priced model in the same general category as a straightforward replacement for a more expensive model.

However, while working on the model catalog and recommendation documentation, I realized that token price alone does not establish model suitability. Models can perform differently across coding, classification, summarization, RAG, and agentic workloads.

I therefore changed the way I presented recommendations. Instead of treating a cheaper model as a guaranteed equivalent replacement, I presented it as a potential cost-saving alternative that needs validation.

The results are estimates based on configured prices, workload assumptions, and internal model-tier classifications. Users are advised to validate quality, latency, and reliability before replacing a production model.

This decision made the product more technically honest. A cost optimizer should help users make informed decisions rather than imply that a cheaper model will always produce equivalent results.

## 3. How did my intake prompt evolve? What input exposed an early weakness?

The intake prompt needed to convert informal workload descriptions into structured data that the deterministic cost engine could process.

An important test case was:

> "We run a support bot using GPT-4-class models, around 40k chats a month, with a long system prompt. We also run a nightly job that classifies 200k support tickets."

A basic extraction prompt could incorrectly treat this as one workload, assume exact token counts, or invent a specific model identifier from the phrase "GPT-4-class". It could also confuse the two different request volumes.

I refined the prompt to extract multiple workload lines, convert shorthand such as `40k` into `40000`, and use null values when exact information was missing.

I also added instructions to distinguish inferred fields from explicitly provided values and to avoid calculating costs or recommending models inside the LLM.

The output is validated using a structured Zod schema before it is passed to the application. Users can review extracted values before using them. If information is missing or extraction fails, the manual input flow remains available.

This separation is important: the LLM handles language understanding, while cost calculation and optimization remain deterministic application logic.

## 4. How did I use AI coding tools? What did I not trust?

I used ChatGPT as a development assistant throughout the project. I used it to understand implementation requirements, review code, troubleshoot errors, prepare documentation, and work through issues involving Next.js, TypeScript, Supabase, GitHub Actions, and the cost engine.

It was particularly useful when I encountered unfamiliar errors or needed to understand why a build or test was failing.

However, I did not treat generated code or technical information as automatically correct. I applied suggested changes incrementally and checked the results using linting, type checking, automated tests, and production builds.

Pricing information, model availability, API identifiers, and benchmark claims required particular caution. I treated provider documentation as the source of truth rather than accepting generated pricing tables or model recommendations without verification.

I also did not rely on an LLM to perform the final cost calculations. The cost engine uses explicit formulas and automated tests because financial calculations should be predictable and reproducible.

My main learning was that AI coding tools are useful assistants for reasoning and iteration, not substitutes for testing, source verification, or engineering judgment.

## 5. How would I rate myself?

| Area | Rating | Reason |
|---|---:|---|
| Discipline | 8/10 | I maintained focused development sessions, tracked progress, and worked through implementation and deployment issues systematically. |
| Code quality | 7/10 | I used TypeScript, separated major application responsibilities, and added automated tests, although some areas still need stronger validation and coverage. |
| Design sense | 8/10 | I focused on a consistent interface, readable results, responsive layouts, and a clear workload-to-report flow. |
| Problem-solving | 8/10 | I investigated build, environment, testing, and deployment problems instead of relying only on assumptions. |
| Product thinking | 8/10 | I considered the user's cost-optimization workflow, honest recommendations, lead generation, and the business purpose of the product. |

These ratings reflect my assessment of the current project rather than a claim that every requirement is complete.

The biggest area I would improve is validation against real workloads. The application has a functioning cost-analysis flow, but model recommendations need stronger task-specific evidence, and pricing data needs continued verification.

I would also spend more time testing the complete user journey with people who regularly pay for LLM APIs.

Overall, this project helped me understand that building a useful product requires more than implementing features. It requires testing assumptions, communicating limitations, and making technical decisions users can trust.