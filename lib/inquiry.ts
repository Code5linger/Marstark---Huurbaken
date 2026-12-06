import { z } from "zod";

/**
 * Shared inquiry schema. Used per step on the client and in full on the server.
 * Error messages are dictionary keys (form.errors.*), translated at render time.
 */
export const propertyTypes = ["apartment", "multifamily", "portfolio", "inherited", "renovation", "other"] as const;
export const occupancies = ["full", "partial", "vacant"] as const;
export const ownerRoles = ["owner", "coOwner", "representative"] as const;
export const yesNo = ["yes", "no"] as const;
export const contactMethods = ["email", "phone"] as const;

const choice = <T extends readonly [string, ...string[]]>(values: T) => z.enum(values, { error: "choose" });

export const propertyStep = z.object({
  propertyType: choice(propertyTypes),
  location: z.string().trim().min(2, "location").max(100, "tooLong"),
  units: z
    .string()
    .trim()
    .regex(/^\d{1,4}$/, "units")
    .refine((v) => Number(v) >= 1, "units"),
  area: z
    .string()
    .trim()
    .regex(/^\d{0,6}$/, "area"),
  occupancy: choice(occupancies),
});

export const situationStep = z.object({
  ownerRole: choice(ownerRoles),
  inherited: choice(yesNo),
  managed: choice(yesNo),
  notes: z.string().trim().max(2000, "tooLong"),
});

export const contactStep = z
  .object({
    name: z.string().trim().min(2, "name").max(120, "tooLong"),
    email: z.string().trim().max(200, "tooLong").pipe(z.email("email")),
    phone: z
      .string()
      .trim()
      .regex(/^$|^\+?[0-9 ()\-/]{6,25}$/, "phone"),
    contactMethod: choice(contactMethods),
    consent: z.literal(true, { error: "consent" }),
  })
  .refine((v) => v.contactMethod !== "phone" || v.phone.length > 0, {
    path: ["phone"],
    message: "phoneRequired",
  });

export const stepSchemas = [propertyStep, situationStep, contactStep] as const;

/** Full request body sent to /api/inquiry. */
export const inquiryRequestSchema = z.object({
  locale: z.enum(["nl", "en"]),
  property: propertyStep,
  situation: situationStep,
  contact: contactStep,
  website: z.string().max(200).optional().default(""),
  startedAt: z.number().int().positive(),
});

export type InquiryRequest = z.infer<typeof inquiryRequestSchema>;

export type InquiryValues = {
  propertyType: string;
  location: string;
  units: string;
  area: string;
  occupancy: string;
  ownerRole: string;
  inherited: string;
  managed: string;
  notes: string;
  name: string;
  email: string;
  phone: string;
  contactMethod: string;
  consent: boolean;
};

export const emptyValues: InquiryValues = {
  propertyType: "",
  location: "",
  units: "",
  area: "",
  occupancy: "",
  ownerRole: "",
  inherited: "",
  managed: "",
  notes: "",
  name: "",
  email: "",
  phone: "",
  contactMethod: "email",
  consent: false,
};

export type FieldErrors = Partial<Record<keyof InquiryValues, string>>;

export function validateStep(step: number, values: InquiryValues): FieldErrors {
  const result = stepSchemas[step].safeParse(values);
  if (result.success) return {};
  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0] as keyof InquiryValues;
    if (key && !errors[key]) errors[key] = issue.message;
  }
  return errors;
}

export type InquiryResponse =
  | { ok: true; reference: string; mode: "email" | "demo" }
  | { ok: false; error: "invalid" | "too_fast" | "rejected" | "delivery" };

/** Minimum time (ms) between form start and submit. Checked on the server. */
export const MIN_FILL_TIME_MS = 4000;
