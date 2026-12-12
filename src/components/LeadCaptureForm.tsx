
"use client";

import { FormEvent, useState } from "react";

interface LeadCaptureFormProps {
  reportData: Array<Record<string, unknown>>;
}

export default function LeadCaptureForm({
  reportData,
}: LeadCaptureFormProps) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [monthlySpend, setMonthlySpend] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setSuccess(false);

    try {
      // Create the unique public report first.
      const reportResponse = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportData }),
      });

      const reportResult = await reportResponse.json();

      if (
        !reportResponse.ok ||
        !reportResult.success ||
        !reportResult.reportUrl
      ) {
        throw new Error(
          reportResult.error || "Could not generate your report link."
        );
      }

      // Save the lead and send the report URL by email.
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          company,
          role,
          monthlySpend,
          reportUrl: reportResult.reportUrl,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Something went wrong.");
      }

      setSuccess(true);
      setMessage(
        result.emailSent
          ? "Your details are saved! Your report link has been sent to your email."
          : "Your details are saved, but the email could not be sent. Please try again later."
      );

      setEmail("");
      setCompany("");
      setRole("");
      setMonthlySpend("");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to submit your details."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-2xl rounded-2xl border border-white/10 bg-slate-900 p-6 md:p-8">
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-wider text-cyan-400">
          Get started
        </p>
        <h2 className="mt-2 text-2xl font-bold text-white">
          Optimize your AI spending
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Leave your details and receive your personalized cost report.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="lead-email" className="mb-2 block text-sm text-slate-300">
            Email address *
          </label>
          <input
            id="lead-email"
            type="email"
            required
            maxLength={254}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-400"
          />
        </div>

        <div>
          <label htmlFor="lead-company" className="mb-2 block text-sm text-slate-300">
            Company name
          </label>
          <input
            id="lead-company"
            type="text"
            maxLength={120}
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Your company"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-400"
          />
        </div>

        <div>
          <label htmlFor="lead-role" className="mb-2 block text-sm text-slate-300">
            Your role
          </label>
          <input
            id="lead-role"
            type="text"
            maxLength={100}
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Founder, Developer, Product Manager..."
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-400"
          />
        </div>

        <div>
          <label htmlFor="lead-spend" className="mb-2 block text-sm text-slate-300">
            Monthly AI spending
          </label>
          <select
            id="lead-spend"
            value={monthlySpend}
            onChange={(e) => setMonthlySpend(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-400"
          >
            <option value="">Select spending range</option>
            <option value="Below $50">Below $50</option>
            <option value="$50–$500">$50–$500</option>
            <option value="$500–$1,000">$500–$1,000</option>
            <option value="$1,000–$5,000">$1,000–$5,000</option>
            <option value="Above $5,000">Above $5,000</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-cyan-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Generating report and submitting..." : "Get my report by email"}
        </button>

        {message && (
          <p
            role="status"
            className={`text-sm ${
              success ? "text-green-400" : "text-red-400"
            }`}
          >
            {message}
          </p>
        )}
      </form>

      <p className="mt-4 text-xs text-slate-500">
        Your contact details are private and will not appear in public reports.
      </p>
    </section>
  );
}
