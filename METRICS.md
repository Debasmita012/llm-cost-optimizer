# METRICS.md

## TokenWise — Product Metrics

### 1. North Star Metric

**Qualified Optimization Opportunities Generated per Month**

This measures the number of completed workload analyses that identify a meaningful potential cost-saving opportunity and produce a shareable report.

TokenWise is designed to help engineering teams understand and optimize LLM spending. Therefore, the most valuable outcome is not simply attracting visitors but helping users identify opportunities worth investigating.

A report counts toward this metric when:
- The user successfully completes a workload analysis.
- The cost engine produces a valid result.
- At least one potential optimization opportunity is identified.
- A report is successfully generated.

This metric connects product usage with Meterline's lead-generation objective.

### 2. Three Input Metrics

**1. Analysis Completion Rate**

Percentage of users who start entering workload information and successfully reach the results page.

This indicates whether the onboarding process is understandable and whether users can provide the required information.

**2. Optimization Opportunity Rate**

Percentage of completed analyses that identify at least one potential cost-saving opportunity.

This measures whether TokenWise provides useful results for the workloads users submit. A low rate may indicate that recommendations are too restrictive or that the tool attracts users whose workloads are already efficient.

**3. Qualified Lead Conversion Rate**

Percentage of generated reports that result in a qualified lead submission or consultation request.

This connects the product's value to Meterline's commercial objective. A lead should be considered qualified based on relevant LLM spending, business need, and willingness to discuss optimization.

### 3. What I Would Instrument First

I would begin with privacy-conscious event tracking for:

- `analysis_started`
- `analysis_completed`
- `optimization_found`
- `report_generated`
- `lead_submitted`
- `consultation_requested`

For each event, I would record a timestamp, anonymous session identifier, and relevant non-sensitive metadata. I would avoid collecting API keys, raw prompts, or unnecessary personal information.

I would also measure errors during AI extraction, manual workload submission, and report generation to identify technical friction.

### 4. What Would Make Me Change Direction?

If fewer than 10% of completed reports generate a qualified lead after collecting sufficient real usage data, I would investigate whether the tool is attracting users who need cost information but do not need Meterline's services.

I would interview users to understand whether they value the report, whether recommendations are actionable, and what prevents them from requesting a consultation.

If the main issue is poor recommendation quality, I would prioritize better pricing data and workload-specific evaluation. If users find the tool useful but do not need sales assistance, I would reconsider the conversion experience rather than forcing a sales CTA.

### Conclusion

TokenWise should optimize for useful cost analyses and qualified commercial opportunities, not daily activity. The metrics should help distinguish product engagement from actual business value.