import "server-only";
import type { InquiryRequest } from "@/lib/inquiry";
import { sendWithResend } from "./resend";

export type Lead = Omit<InquiryRequest, "website" | "startedAt"> & {
  reference: string;
  receivedAt: string;
};

export type DeliveryResult = { mode: "email" | "demo" };

/**
 * Delivers a lead. With RESEND_API_KEY and LEAD_TO_EMAIL set, the lead is emailed
 * through Resend. Without them the site runs in demo mode: the lead is only logged.
 */
export async function deliverLead(lead: Lead): Promise<DeliveryResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.LEAD_TO_EMAIL;

  if (!apiKey || !to) {
    console.info("[leads] demo mode, lead not sent:", JSON.stringify(lead));
    return { mode: "demo" };
  }

  await sendWithResend(lead, {
    apiKey,
    to,
    from: process.env.LEAD_FROM_EMAIL || "Huurbaken <onboarding@resend.dev>",
  });
  return { mode: "email" };
}
