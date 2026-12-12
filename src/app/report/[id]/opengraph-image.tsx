
import { ImageResponse } from "next/og";
import { supabase } from "@/lib/supabase";



export const alt = "TokenWise AI usage cost report";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

interface ReportItem {
  currentMonthlyCost?: number;
  recommendedModel?: {
    estimatedMonthlySavings?: number;
  } | null;
}

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const validId =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  let monthlyCost = 0;
  let potentialSavings = 0;
  let reportFound = false;

  if (validId.test(id)) {
    const { data, error } = await supabase
      .from("reports")
      .select("report_data")
      .eq("id", id)
      .maybeSingle();

    if (!error && data && Array.isArray(data.report_data)) {
      reportFound = true;

      const items = data.report_data as ReportItem[];

      monthlyCost = items.reduce(
        (sum, item) =>
          sum +
          (typeof item.currentMonthlyCost === "number"
            ? item.currentMonthlyCost
            : 0),
        0
      );

      potentialSavings = items.reduce(
        (sum, item) =>
          sum +
          (typeof item.recommendedModel?.estimatedMonthlySavings === "number"
            ? item.recommendedModel.estimatedMonthlySavings
            : 0),
        0
      );
    }
  }

  const money = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(value);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "65px",
          background: "#07111f",
          color: "white",
          fontFamily: "Arial",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              fontSize: 38,
              fontWeight: 800,
              color: "#22d3ee",
            }}
          >
            TokenWise
          </div>
          <div
            style={{
              marginLeft: "auto",
              border: "1px solid #164e63",
              borderRadius: 30,
              padding: "12px 22px",
              color: "#67e8f9",
              fontSize: 18,
            }}
          >
            AI COST OPTIMIZATION
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              color: "#22d3ee",
              fontSize: 22,
              letterSpacing: 4,
              marginBottom: 15,
            }}
          >
            SHARED AI USAGE REPORT
          </div>

          <div
            style={{
              fontSize: 58,
              fontWeight: 800,
              marginBottom: 35,
            }}
          >
            Optimize your AI costs.
          </div>

          {reportFound ? (
            <div style={{ display: "flex", gap: 25 }}>
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  padding: 25,
                  borderRadius: 18,
                  background: "#132337",
                  border: "1px solid #263b50",
                }}
              >
                <div style={{ color: "#94a3b8", fontSize: 19 }}>
                  Monthly baseline cost
                </div>
                <div
                  style={{
                    fontSize: 43,
                    fontWeight: 800,
                    color: "#ffffff",
                    marginTop: 12,
                  }}
                >
                  {money(monthlyCost)}
                </div>
              </div>

              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  padding: 25,
                  borderRadius: 18,
                  background: "#132337",
                  border: "1px solid #164e63",
                }}
              >
                <div style={{ color: "#94a3b8", fontSize: 19 }}>
                  Potential model savings
                </div>
                <div
                  style={{
                    fontSize: 43,
                    fontWeight: 800,
                    color: "#22d3ee",
                    marginTop: 12,
                  }}
                >
                  {money(potentialSavings)}
                </div>
              </div>
            </div>
          ) : (
            <div style={{ fontSize: 28, color: "#94a3b8" }}>
              AI workload cost analysis and optimization
            </div>
          )}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "1px solid #263449",
            paddingTop: 22,
            color: "#94a3b8",
            fontSize: 18,
          }}
        >
          <div>Smarter model choices. Lower API costs.</div>
          <div style={{ color: "#22d3ee" }}>TokenWise</div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
