import { NextResponse } from "next/server";
import { inquiryRequestSchema, MIN_FILL_TIME_MS, type InquiryResponse } from "@/lib/inquiry";
import { deliverLead } from "@/lib/leads";
import { createLeadReference } from "@/lib/leads/reference";

function reply(body: InquiryResponse, status: number) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return reply({ ok: false, error: "invalid" }, 400);
  }

  const parsed = inquiryRequestSchema.safeParse(json);
  if (!parsed.success) {
    return reply({ ok: false, error: "invalid" }, 422);
  }

  const { website, startedAt, ...data } = parsed.data;

  // Honeypot: real visitors never see or fill this field.
  if (website.trim() !== "") {
    return reply({ ok: false, error: "rejected" }, 400);
  }

  // Minimum fill time: automated submissions arrive instantly.
  if (Date.now() - startedAt < MIN_FILL_TIME_MS) {
    return reply({ ok: false, error: "too_fast" }, 429);
  }

  const reference = createLeadReference();
  try {
    const { mode } = await deliverLead({ ...data, reference, receivedAt: new Date().toISOString() });
    return reply({ ok: true, reference, mode }, 200);
  } catch (error) {
    console.error(`[leads] delivery failed for ${reference}:`, error);
    return reply({ ok: false, error: "delivery" }, 502);
  }
}
