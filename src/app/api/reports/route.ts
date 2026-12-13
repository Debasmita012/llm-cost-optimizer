
import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { randomUUID, createHmac } from "crypto";
import { publicReportSchema } from "@/lib/report-schema";

const MAX_BODY_BYTES = 50_000;

function getIpHash(request: NextRequest): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const ip =
    forwardedFor?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip");

  const secret = process.env.IP_HASH_SECRET;

  if (!secret || !ip || ip === "unknown") {
    throw new Error("IP hashing is not configured correctly.");
  }

  return createHmac("sha256", secret).update(ip).digest("hex");
}

export async function POST(request: NextRequest) {
  try {
    // Check declared request size.
    const contentLength = Number(
      request.headers.get("content-length") || 0
    );

    if (contentLength > MAX_BODY_BYTES) {
      return NextResponse.json(
        { success: false, message: "Request is too large." },
        { status: 413 }
      );
    }

    // Read the body with a strict size limit.
    const reader = request.body?.getReader();

    if (!reader) {
      return NextResponse.json(
        { success: false, message: "Request body is missing." },
        { status: 400 }
      );
    }

    const chunks: Uint8Array[] = [];
    let totalBytes = 0;

    try {
      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        totalBytes += value.byteLength;

        if (totalBytes > MAX_BODY_BYTES) {
          await reader.cancel();

          return NextResponse.json(
            { success: false, message: "Request is too large." },
            { status: 413 }
          );
        }

        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }

    const rawBody = new TextDecoder().decode(
      Buffer.concat(chunks)
    );

    // Parse JSON.
    let body: unknown;

    try {
      body = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON." },
        { status: 400 }
      );
    }

    // Validate the request structure.
    if (
      body === null ||
      typeof body !== "object" ||
      !("reportData" in body)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid report data." },
        { status: 400 }
      );
    }

    const reportData = (body as { reportData: unknown }).reportData;

    // Strict Zod validation: rejects unexpected fields and invalid values.
    const parsedReport = publicReportSchema.safeParse(reportData);

    if (!parsedReport.success) {
      return NextResponse.json(
        { success: false, message: "Invalid report data." },
        { status: 400 }
      );
    }

    const safeReportData = parsedReport.data;

    // Check the validated data size.
    if (
      Buffer.byteLength(JSON.stringify(safeReportData), "utf8") >
      MAX_BODY_BYTES
    ) {
      return NextResponse.json(
        { success: false, message: "Report data is too large." },
        { status: 413 }
      );
    }

    // Hash IP using a dedicated server-side secret.
    const ipHash = getIpHash(request);

    // Apply report creation rate limit.
    const { data: allowed, error: limitError } = await supabase.rpc(
      "reserve_report_request",
      { p_ip_hash: ipHash }
    );

    if (limitError) {
      console.error("Report rate limit failed:", limitError.message);

      return NextResponse.json(
        {
          success: false,
          message: "Could not process report request.",
        },
        { status: 503 }
      );
    }

    if (allowed !== true) {
      return NextResponse.json(
        {
          success: false,
          message: "Daily report limit reached. Try again tomorrow.",
        },
        { status: 429 }
      );
    }

    // Generate a unique public report ID.
    const id = randomUUID();

    // Store only schema-approved public report data.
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
      { success: false, message: "Could not process report request." },
      { status: 500 }
    );
  }
}
