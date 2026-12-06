import { randomBytes } from "node:crypto";

/** e.g. HB-20261207-4F2A */
export function createLeadReference(now = new Date()): string {
  const date = now.toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = randomBytes(2).toString("hex").toUpperCase();
  return `HB-${date}-${suffix}`;
}
