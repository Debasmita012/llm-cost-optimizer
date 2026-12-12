
import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { randomUUID, createHmac } from "crypto";

const MAX_BODY_BYTES = 50_000;

function getIpHash(request: NextRequest): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const ip =
    forwardedFor?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";

  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!secret) {
    throw new Error("Missing server secret");
  }

  return createHmac("sha256", secret).update(ip).digest("hex");
}

// Remove private fields before storing a public report.
function sanitizePublicData(value: unknown, depth = 0): unknown {
  if (depth > 10) {
    throw new Error("Report data is too deeply nested.");
  }

  if (Array.isArray(value)) {
    if (value.length > 100) {
      throw new Error("Report contains too many items.");
    }

    return value.map((item) => sanitizePublicData(item, depth + 1));
  }

  if (value && typeof value === "object") {
    const result: Record<string, unknown> = {};

    for (const [key, item] of Object.entries(value)) {
      if (
        /^(email|company|phone|ip|ipaddress|fullname|contactemail|contact|password|secret|apikey)$/i.test(
          key.replace(/[_-]/g, "")
        )
      ) {
        continue;
      }

      result[key] = sanitizePublicData(item, depth + 1);
    }

    return result;
  }

  if (typeof value === "string" && value.length > 5000) {
    throw new Error("A report field is too long.");
  }

  return value;
}

export async function POST(request: NextRequest) {
  try {
    const contentLength = Number(
      request.headers.get("content-length") || 0
    );

    if (contentLength > MAX_BODY_BYTES) {
      return NextResponse.json(
        { success: false, message: "Request is too large." },
        { status: 413 }
      );
    }

    const rawBody = await request.text();

    if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
      return NextResponse.json(
        { success: false, message: "Request is too large." },
        { status: 413 }
      );
    }

    let body: unknown;

    try {
      body = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON." },
        { status: 400 }
      );
    }

    if (
      !body ||
      typeof body !== "object" ||
      !("reportData" in body)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid report data." },
        { status: 400 }
      );
    }

    const reportData = (body as { reportData: unknown }).reportData;

    if (
      !Array.isArray(reportData) ||
      reportData.length === 0 ||
      reportData.length > 50 ||
      !reportData.every(
        (item) =>
          item !== null &&
          typeof item === "object" &&
          !Array.isArray(item)
      )
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid report data." },
        { status: 400 }
      );
    }

    const safeReportData = sanitizePublicData(reportData);

    if (
      Buffer.byteLength(JSON.stringify(safeReportData), "utf8") >
      MAX_BODY_BYTES
    ) {
      return NextResponse.json(
        { success: false, message: "Report data is too large." },
        { status: 413 }
      );
    }

    const ipHash = getIpHash(request);

    const { data: allowed, error: limitError } = await supabase.rpc(
      "reserve_report_request",
      { p_ip_hash: ipHash }
    );

    if (limitError) {
      console.error("Report rate limit failed:", limitError.message);

      return NextResponse.json(
        { success: false, message: "Could not process report request." },
        { status: 503 }
      );
    }

    if (allowed !== true) {
      return NextResponse.json(
        { success: false, message: "Daily report limit reached. Try again tomorrow." },
        { status: 429 }
      );
    }

    const id = randomUUID();

    const { error } = await supabase.from("reports").insert({
      id,
      report_data: safeReportData,
    });

    if (error) {
      console.error("Report save failed:", error.message);

      return NextResponse.json(
        { success: false, message: "Could not save report." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        reportUrl: `/report/${id}`,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Report API error:", error);

    return NextResponse.json(
      { success: false, message: "Invalid request." },
      { status: 400 }
    );
  }
}
