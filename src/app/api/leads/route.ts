
import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { createHmac } from "node:crypto";
import { supabase } from "@/lib/supabase";

const MAX_BODY_BYTES = 10_000;

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getIpHash(request: NextRequest, secret: string) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");

  const ip =
    forwardedFor?.split(",")[0]?.trim() || realIp || "unknown";

  return createHmac("sha256", secret).update(ip).digest("hex");
}

export async function POST(request: NextRequest) {
  try {
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!serviceKey) {
      return NextResponse.json(
        { success: false, message: "Lead service is not configured." },
        { status: 503 }
      );
    }

    // Read the body as text so the size is checked even if
    // Content-Length is missing.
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

    let body: unknown;

    try {
      body = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON request." },
        { status: 400 }
      );
    }

    if (typeof body !== "object" || body === null) {
      return NextResponse.json(
        { success: false, message: "Invalid request data." },
        { status: 400 }
      );
    }

    const input = body as Record<string, unknown>;

    const email =
      typeof input.email === "string"
        ? input.email.trim().toLowerCase()
        : "";

    const company =
      typeof input.company === "string" ? input.company.trim() : "";

    const role =
      typeof input.role === "string" ? input.role.trim() : "";

    const monthlySpend =
      typeof input.monthlySpend === "string"
        ? input.monthlySpend.trim()
        : "";

    const reportUrl =
      typeof input.reportUrl === "string"
        ? input.reportUrl.trim()
        : "";

    if (
      !email ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return NextResponse.json(
        { success: false, message: "Enter a valid email address." },
        { status: 400 }
      );
    }

    if (
      company.length > 120 ||
      role.length > 100 ||
      monthlySpend.length > 50
    ) {
      return NextResponse.json(
        { success: false, message: "One or more fields are too long." },
        { status: 400 }
      );
    }

    // Only accept an internal report path with a UUID.
    const reportMatch = reportUrl.match(/^\/report\/([0-9a-f-]{36})$/i);

    if (!reportMatch || !UUID_PATTERN.test(reportMatch[1])) {
      return NextResponse.json(
        { success: false, message: "A valid report link is required." },
        { status: 400 }
      );
    }

    const reportId = reportMatch[1];

    // Verify that the requested public report exists.
    const { data: report, error: reportError } = await supabase
      .from("reports")
      .select("id")
      .eq("id", reportId)
      .maybeSingle();

    if (reportError) {
      console.error("Report lookup failed:", reportError.message);

      return NextResponse.json(
        { success: false, message: "Could not verify the report." },
        { status: 500 }
      );
    }

    if (!report) {
      return NextResponse.json(
        { success: false, message: "The report could not be found." },
        { status: 404 }
      );
    }

    // Apply persistent rate limiting after validating the request.
    const ipSecret = process.env.IP_HASH_SECRET;

if (!ipSecret) {
  return NextResponse.json(
    { success: false, message: "Rate limiting is not configured." },
    { status: 503 }
  );
}

const ipHash = getIpHash(request, ipSecret);

    const { data: allowed, error: rateLimitError } =
      await supabase.rpc("reserve_lead_request", {
        p_ip_hash: ipHash,
      });

    if (rateLimitError) {
      console.error("Lead rate-limit error:", rateLimitError.message);

      return NextResponse.json(
        {
          success: false,
          message: "Lead submissions are temporarily unavailable.",
        },
        { status: 503 }
      );
    }

    if (allowed !== true) {
      return NextResponse.json(
        {
          success: false,
          message: "Daily submission limit reached. Please try again tomorrow.",
        },
        { status: 429 }
      );
    }

    // Save the lead before attempting email delivery.
    const { error: databaseError } = await supabase
      .from("leads")
      .insert({
        email,
        company: company || null,
        role: role || null,
        monthly_spend: monthlySpend || null,
      });

    if (databaseError) {
      console.error("Lead insertion failed:", databaseError.message);

      return NextResponse.json(
        { success: false, message: "Could not save your details." },
        { status: 500 }
      );
    }

    let emailSent = false;

    if (process.env.RESEND_API_KEY && process.env.EMAIL_FROM) {
      try {
        const resend = new Resend(process.env.RESEND_API_KEY);

        const appUrl = (
          process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
        ).replace(/\/+$/, "");

        const publicReportUrl = `${appUrl}${reportUrl}`;

        const { data, error } = await resend.emails.send({
          from: process.env.EMAIL_FROM,
          to: [email],
          subject: "Your TokenWise AI Cost Report",
          html: `
            <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px;color:#172033">
              <h1 style="color:#0891b2">Your TokenWise report is ready!</h1>
              <p>Thank you for using TokenWise.</p>
              <p>Your AI usage cost report has been generated successfully.</p>
              <p>Open your personalized report to review your current costs, model recommendations, and potential optimization scenarios.</p>
              <a href="${publicReportUrl}"
                 style="display:inline-block;background:#06b6d4;color:#06202b;padding:12px 20px;text-decoration:none;border-radius:8px;font-weight:bold">
                View my cost report
              </a>
              <p style="margin-top:24px;color:#64748b;font-size:12px">
                Your public report contains workload and cost information, not your contact details.
              </p>
              <p style="color:#64748b;font-size:12px">
                This is an automated confirmation email from TokenWise.
              </p>
            </div>
          `,
          text: `Your TokenWise report is ready!\n\nView your personalized AI usage cost report:\n${publicReportUrl}\n\nYour contact details are not included in the public report.`,
        });

        if (error) {
          console.error("Resend email failed:", error.message);
        } else {
          emailSent = true;
          console.log("Report email sent:", data?.id);
        }
      } catch (emailError) {
        console.error("Email sending error:", emailError);
      }
    }

    return NextResponse.json(
      {
        success: true,
        emailSent,
        message: emailSent
          ? "Your details were saved and your report link was emailed."
          : "Your details were saved, but the report email could not be sent.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Lead API error:", error);

    return NextResponse.json(
      { success: false, message: "Invalid request." },
      { status: 400 }
    );
  }
}
