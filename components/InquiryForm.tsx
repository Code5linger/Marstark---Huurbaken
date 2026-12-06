"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Dictionary, Locale } from "@/lib/i18n";
import { format } from "@/lib/i18n";
import {
  contactMethods,
  emptyValues,
  occupancies,
  ownerRoles,
  propertyTypes,
  validateStep,
  yesNo,
  type FieldErrors,
  type InquiryResponse,
  type InquiryValues,
} from "@/lib/inquiry";

const STORAGE_KEY = "huurbaken-inquiry";

type Status =
  | { kind: "editing" }
  | { kind: "submitting" }
  | { kind: "error"; reason: keyof Dictionary["form"]["server"] }
  | { kind: "success"; reference: string; mode: "email" | "demo" };

type Props = {
  locale: Locale;
  t: Dictionary["form"];
  typeLabels: Record<(typeof propertyTypes)[number], string>;
  privacyHref: string;
  homeHref: string;
  initialUnits?: string;
  initialType?: string;
};

type Stored = { values: InquiryValues; step: number; startedAt: number };

function readStored(): Stored | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Stored) : null;
  } catch {
    return null;
  }
}

export function InquiryForm({ locale, t, typeLabels, privacyHref, homeHref, initialUnits, initialType }: Props) {
  const [values, setValues] = useState<InquiryValues>(() => ({ ...emptyValues, units: initialUnits ?? "", propertyType: initialType ?? "" }));
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "editing" });
  const [hydrated, setHydrated] = useState(false);
  const startedAt = useRef<number>(0);
  const honeypot = useRef<HTMLInputElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  // Restore an unfinished inquiry from this tab's session.
  useEffect(() => {
    const stored = readStored();
    startedAt.current = stored?.startedAt ?? Date.now();
    if (stored) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from sessionStorage after hydration
      setValues({
        ...emptyValues,
        ...stored.values,
        ...(initialUnits ? { units: initialUnits } : {}),
        ...(initialType ? { propertyType: initialType } : {}),
      });
      setStep(Math.min(Math.max(stored.step, 0), 2));
    }
    setHydrated(true);
  }, [initialUnits, initialType]);

  useEffect(() => {
    if (!hydrated || status.kind === "success") return;
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ values, step, startedAt: startedAt.current } satisfies Stored));
  }, [values, step, hydrated, status.kind]);

  // Move focus to the step heading when the step changes (not on first load).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step, status.kind]);

  const set = <K extends keyof InquiryValues>(key: K, value: InquiryValues[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const errorText = (key: keyof InquiryValues) => {
    const code = errors[key];
    return code ? (t.errors[code as keyof typeof t.errors] ?? t.errors.required) : undefined;
  };

  const focusFirstError = (errs: FieldErrors) => {
    const first = Object.keys(errs)[0];
    if (first) requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus());
  };

  const next = () => {
    const errs = validateStep(step, values);
    setErrors(errs);
    if (Object.keys(errs).length) return focusFirstError(errs);
    setStep((s) => s + 1);
  };

  const submit = async () => {
    if (status.kind === "submitting") return;
    const errs = validateStep(2, values);
    setErrors(errs);
    if (Object.keys(errs).length) return focusFirstError(errs);

    setStatus({ kind: "submitting" });
    const { propertyType, location, units, area, occupancy, ownerRole, inherited, managed, notes, name, email, phone, contactMethod, consent } = values;
    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale,
          property: { propertyType, location, units, area, occupancy },
          situation: { ownerRole, inherited, managed, notes },
          contact: { name, email, phone, contactMethod, consent },
          website: honeypot.current?.value ?? "",
          startedAt: startedAt.current,
        }),
      });
      const data = (await res.json().catch(() => null)) as InquiryResponse | null;
      if (data?.ok) {
        sessionStorage.removeItem(STORAGE_KEY);
        setStatus({ kind: "success", reference: data.reference, mode: data.mode });
      } else {
        setStatus({ kind: "error", reason: data && !data.ok ? data.error : "delivery" });
      }
    } catch {
      setStatus({ kind: "error", reason: "network" });
    }
  };

  const restart = () => {
    setValues({ ...emptyValues });
    setErrors({});
    setStep(0);
    startedAt.current = Date.now();
    setStatus({ kind: "editing" });
  };

  if (status.kind === "success") {
    const demo = status.mode === "demo";
    return (
      <div className="-mx-5 border-t-4 border-sockel bg-emaille p-5 sm:mx-0 sm:p-10" role="status">
        <h2 ref={headingRef} tabIndex={-1} className="text-3xl outline-none sm:text-4xl">
          {demo ? t.success.demoTitle : t.success.title}
        </h2>
        <p className="measure mt-4 text-lg">{demo ? t.success.demoBody : t.success.body}</p>
        <div className="mt-8 inline-block border border-tinte/30 bg-putz px-5 py-4">
          <p className="text-sm text-tinte-soft">{t.success.reference}</p>
          <p className="mt-1 font-mono text-2xl tracking-wider">{status.reference}</p>
          <p className="mt-2 text-sm text-tinte-soft">{t.success.referenceHint}</p>
        </div>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link href={homeHref} className="btn btn-primary">
            {t.success.home}
          </Link>
          <button type="button" onClick={restart} className="btn btn-quiet">
            {t.success.again}
          </button>
        </div>
      </div>
    );
  }

  const submitting = status.kind === "submitting";
  const hasErrors = Object.values(errors).some(Boolean);

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (step < 2) next();
        else void submit();
      }}
      className="-mx-5 bg-emaille p-5 sm:mx-0 sm:p-8 md:p-10"
    >
      {/* Progress */}
      <div>
        <p className="text-sm text-tinte-soft">{format(t.stepOf, { current: step + 1, total: 3 })}</p>
        <ol className="mt-3 grid grid-cols-3 gap-2">
          {t.steps.map((label, i) => (
            <li key={label} aria-current={i === step ? "step" : undefined} className="text-sm">
              <span className={`block h-1.5 ${i <= step ? "bg-sockel" : "bg-rule"}`} />
              <span className={`mt-2 block ${i === step ? "font-semibold" : "text-tinte-soft"}`}>{label}</span>
            </li>
          ))}
        </ol>
      </div>

      <h2 ref={headingRef} tabIndex={-1} className="mt-8 text-3xl outline-none">
        {t.steps[step]}
      </h2>

      {hasErrors ? (
        <p role="alert" className="mt-4 border-l-4 border-linoleum bg-linoleum/8 px-4 py-3 text-[0.95rem]">
          {t.errors.summary}
        </p>
      ) : null}

      <div className="mt-6 space-y-6">
        {step === 0 ? (
          <>
            <Field id="propertyType" label={t.fields.propertyType} error={errorText("propertyType")}>
              {(props) => (
                <select {...props} value={values.propertyType} onChange={(e) => set("propertyType", e.target.value)} className={`select ${inputClass(props)}`}>
                  <option value="">{t.choose}</option>
                  {propertyTypes.map((k) => (
                    <option key={k} value={k}>
                      {typeLabels[k]}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <Field id="location" label={t.fields.location} hint={t.fields.locationHint} error={errorText("location")}>
              {(props) => (
                <input {...props} type="text" autoComplete="address-level2" value={values.location} onChange={(e) => set("location", e.target.value)} className={inputClass(props)} />
              )}
            </Field>
            <div className={pairClass}>
              <Field id="units" pair label={t.fields.units} error={errorText("units")}>
                {(props) => (
                  <input {...props} type="text" inputMode="numeric" maxLength={4} value={values.units} onChange={(e) => set("units", e.target.value.replace(/\D/g, ""))} className={inputClass(props)} />
                )}
              </Field>
              <Field id="area" pair label={t.fields.area} optional={t.optional} error={errorText("area")}>
                {(props) => (
                  <input {...props} type="text" inputMode="numeric" maxLength={6} value={values.area} onChange={(e) => set("area", e.target.value.replace(/\D/g, ""))} className={inputClass(props)} />
                )}
              </Field>
            </div>
            <Choice name="occupancy" legend={t.fields.occupancy} options={occupancies.map((k) => [k, t.fields.occupancyOptions[k]])} value={values.occupancy} onChange={(v) => set("occupancy", v)} error={errorText("occupancy")} />
          </>
        ) : null}

        {step === 1 ? (
          <>
            <Choice name="ownerRole" legend={t.fields.ownerRole} options={ownerRoles.map((k) => [k, t.fields.ownerRoleOptions[k]])} value={values.ownerRole} onChange={(v) => set("ownerRole", v)} error={errorText("ownerRole")} />
            <Choice name="inherited" legend={t.fields.inherited} inline options={yesNo.map((k) => [k, t[k]])} value={values.inherited} onChange={(v) => set("inherited", v)} error={errorText("inherited")} />
            <Choice name="managed" legend={t.fields.managed} inline options={yesNo.map((k) => [k, t[k]])} value={values.managed} onChange={(v) => set("managed", v)} error={errorText("managed")} />
            <Field id="notes" label={t.fields.notes} optional={t.optional} hint={t.fields.notesHint} error={errorText("notes")}>
              {(props) => <textarea {...props} rows={4} maxLength={2000} value={values.notes} onChange={(e) => set("notes", e.target.value)} className={inputClass(props)} />}
            </Field>
          </>
        ) : null}

        {step === 2 ? (
          <>
            <Field id="name" label={t.fields.name} error={errorText("name")}>
              {(props) => <input {...props} type="text" autoComplete="name" autoCapitalize="words" value={values.name} onChange={(e) => set("name", e.target.value)} className={inputClass(props)} />}
            </Field>
            <div className={pairClass}>
              <Field id="email" pair label={t.fields.email} error={errorText("email")}>
                {(props) => (
                  <input
                    {...props}
                    type="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={values.email}
                    onChange={(e) => set("email", e.target.value)}
                    className={inputClass(props)}
                  />
                )}
              </Field>
              <Field id="phone" pair label={t.fields.phone} optional={values.contactMethod === "phone" ? undefined : t.optional} error={errorText("phone")}>
                {(props) => <input {...props} type="tel" autoComplete="tel" value={values.phone} onChange={(e) => set("phone", e.target.value)} className={inputClass(props)} />}
              </Field>
            </div>
            <Choice name="contactMethod" legend={t.fields.contactMethod} inline options={contactMethods.map((k) => [k, t.fields.contactMethodOptions[k]])} value={values.contactMethod} onChange={(v) => set("contactMethod", v)} error={errorText("contactMethod")} />
            <div>
              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  data-field="consent"
                  checked={values.consent}
                  onChange={(e) => set("consent", e.target.checked)}
                  aria-invalid={errors.consent ? true : undefined}
                  aria-describedby={errors.consent ? "consent-error" : undefined}
                  className="mt-1 h-5 w-5 flex-none accent-sockel aria-invalid:outline-2 aria-invalid:outline-offset-2 aria-invalid:outline-linoleum"
                />
                <span className="text-[0.95rem]">
                  {t.fields.consentBefore}
                  <Link href={privacyHref} className="link" target="_blank">
                    {t.fields.consentLink}
                  </Link>
                  {t.fields.consentAfter}
                </span>
              </label>
              {errors.consent ? (
                <p id="consent-error" className="mt-2 text-[0.95rem] font-semibold text-linoleum">
                  {errorText("consent")}
                </p>
              ) : null}
            </div>
          </>
        ) : null}

        {/* Honeypot: hidden from people and assistive tech, attractive to bots. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor="website">{t.fields.honeypot}</label>
          <input ref={honeypot} id="website" name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
        </div>
      </div>

      {status.kind === "error" ? (
        <div role="alert" className="mt-8 border-l-4 border-linoleum bg-putz p-4">
          <p className="font-semibold">{t.server.title}</p>
          <p className="mt-1 text-[0.95rem]">{t.server[status.reason]}</p>
          {status.reason === "invalid" ? null : (
            <button type="button" onClick={() => void submit()} className="link mt-2 font-semibold">
              {t.server.retry}
            </button>
          )}
        </div>
      ) : null}

      <div className="mt-10 flex flex-col-reverse gap-3 border-t border-rule pt-6 sm:flex-row sm:justify-between">
        {step > 0 ? (
          <button
            type="button"
            onClick={() => {
              setErrors({});
              setStatus({ kind: "editing" });
              setStep((s) => s - 1);
            }}
            className="btn btn-quiet"
            disabled={submitting}
          >
            {t.back}
          </button>
        ) : (
          <span />
        )}
        <button type="submit" className="btn btn-primary" disabled={submitting} aria-busy={submitting}>
          {step < 2 ? (
            <>
              <span>{t.next}</span> <span aria-hidden="true">→</span>
            </>
          ) : submitting ? (
            t.submitting
          ) : (
            t.submit
          )}
        </button>
      </div>
    </form>
  );
}

type ControlProps = {
  id: string;
  name: string;
  "data-field": string;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
};

/**
 * Invalid fields stay red while focused, so the field the error summary sends you to
 * still reads as the one to fix. The extra inset line avoids a 1px layout jump.
 */
function inputClass(props: ControlProps) {
  return `block w-full min-h-12 rounded-[2px] border bg-white px-3 py-2.5 text-base focus:outline-2 focus:outline-offset-2 ${
    props["aria-invalid"]
      ? "border-linoleum shadow-[inset_0_0_0_1px_var(--color-linoleum)] focus:outline-linoleum"
      : "border-tinte/40 focus:border-sockel focus:outline-sockel"
  }`;
}

/**
 * Two fields side by side share rows (subgrid), so their inputs line up even when one
 * label wraps to two lines. On phones they stack.
 */
const pairClass = "grid gap-x-6 sm:grid-cols-2 [&>*+*]:max-sm:mt-6";

function Field({
  id,
  label,
  hint,
  optional,
  error,
  pair = false,
  children,
}: {
  id: keyof InquiryValues;
  label: string;
  hint?: string;
  optional?: string;
  error?: string;
  pair?: boolean;
  children: (props: ControlProps) => ReactNode;
}) {
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className={pair ? "row-span-3 grid grid-rows-subgrid" : undefined}>
      <div className={pair ? "self-end" : undefined}>
        <label htmlFor={id} className="block font-semibold">
          {label}
          {optional ? <span className="ml-2 text-sm font-normal text-tinte-soft">({optional})</span> : null}
        </label>
        {hint ? (
          <p id={`${id}-hint`} className="mt-0.5 text-sm text-tinte-soft">
            {hint}
          </p>
        ) : null}
      </div>
      <div className="mt-2">{children({ id, name: id, "data-field": id, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy })}</div>
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-[0.95rem] font-semibold text-linoleum">
          {error}
        </p>
      ) : pair ? (
        <span />
      ) : null}
    </div>
  );
}

function Choice({
  name,
  legend,
  options,
  value,
  onChange,
  error,
  inline,
}: {
  name: keyof InquiryValues;
  legend: string;
  options: [string, string][];
  value: string;
  onChange: (value: string) => void;
  error?: string;
  inline?: boolean;
}) {
  return (
    <fieldset aria-describedby={error ? `${name}-error` : undefined}>
      <legend className="font-semibold">{legend}</legend>
      <div className={`mt-2 grid gap-2 ${inline ? "grid-cols-2 sm:flex sm:flex-wrap" : ""}`}>
        {options.map(([key, label], i) => (
          <label
            key={key}
            className={`flex min-h-12 cursor-pointer items-center gap-3 border px-4 py-2.5 has-[:checked]:border-sockel has-[:checked]:bg-sockel/8 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-linoleum ${
              error ? "border-linoleum" : "border-tinte/30"
            } ${inline ? "sm:min-w-32" : ""}`}
          >
            <input
              type="radio"
              name={name}
              value={key}
              checked={value === key}
              onChange={() => onChange(key)}
              data-field={i === 0 ? name : undefined}
              className="h-4 w-4 flex-none accent-sockel"
            />
            <span>{label}</span>
          </label>
        ))}
      </div>
      {error ? (
        <p id={`${name}-error`} className="mt-2 text-[0.95rem] font-semibold text-linoleum">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
