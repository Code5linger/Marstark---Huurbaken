import "server-only";
import type { Lead } from "./index";

type ResendConfig = { apiKey: string; to: string; from: string };

const entities: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => entities[c]);
}

function rows(lead: Lead): [string, string][] {
  const { property: p, situation: s, contact: c } = lead;
  return [
    ["Reference", lead.reference],
    ["Received", lead.receivedAt],
    ["Language", lead.locale],
    ["Property type", p.propertyType],
    ["Location", p.location],
    ["Units", p.units],
    ["Area (m²)", p.area || "–"],
    ["Occupancy", p.occupancy],
    ["Owner role", s.ownerRole],
    ["Inherited", s.inherited],
    ["Managed by agent", s.managed],
    ["Notes", s.notes || "–"],
    ["Name", c.name],
    ["Email", c.email],
    ["Phone", c.phone || "–"],
    ["Preferred contact", c.contactMethod],
  ];
}

export async function sendWithResend(lead: Lead, config: ResendConfig): Promise<void> {
  const data = rows(lead);
  const text = data.map(([k, v]) => `${k}: ${v}`).join("\n");
  const html = `<table cellpadding="6" style="border-collapse:collapse;font-family:sans-serif;font-size:14px">${data
    .map(
      ([k, v]) =>
        `<tr><th align="left" style="border-bottom:1px solid #ddd">${escapeHtml(k)}</th><td style="border-bottom:1px solid #ddd;white-space:pre-wrap">${escapeHtml(v)}</td></tr>`,
    )
    .join("")}</table>`;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: config.from,
      to: config.to.split(",").map((s) => s.trim()),
      reply_to: lead.contact.email,
      subject: `New lead ${lead.reference}: ${lead.property.units} unit(s) in ${lead.property.location}`,
      text,
      html,
    }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Resend responded ${response.status}: ${detail.slice(0, 300)}`);
  }
}
