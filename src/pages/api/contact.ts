import type { APIRoute } from "astro";
import { sendFormSubmissionEmails, type FormSubmission } from "@/lib/email";
import { AUDIT_EMAIL } from "@/lib/site";

export const prerender = false;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\0/g, "").trim().slice(0, maxLength);
}

export const POST: APIRoute = async ({ request, locals }) => {
  // Set by src/middleware.ts; refuse to run if it was ever bypassed.
  if (!locals.turnstileVerified) {
    return Response.json(
      {
        error: "Security verification failed. Please refresh the check and try again.",
        code: "TURNSTILE_FAILED",
      },
      { status: 403 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return Response.json({ error: "Invalid request payload." }, { status: 400 });
  }

  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return Response.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const body = rawBody as Record<string, unknown>;
  const formType = body.formType;
  if (formType !== "contact" && formType !== "inline-audit") {
    return Response.json({ error: "Unsupported form submission type." }, { status: 400 });
  }

  const email = cleanText(body.email, 254).replace(/[\r\n]/g, "");
  if (!email || !EMAIL_REGEX.test(email)) {
    return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  const firstName = cleanText(body.firstName, 80);
  const lastName = cleanText(body.lastName, 80);
  const name = cleanText(body.name, 160) || [firstName, lastName].filter(Boolean).join(" ").trim();
  const business = cleanText(body.business, 160);
  const phone = cleanText(body.phone, 40).replace(/[\r\n]/g, "");
  const message = cleanText(body.message, 2000);
  const site = cleanText(body.site, 300);
  const focus = cleanText(body.focus, 200);
  const sourcePage =
    cleanText(body.sourcePage, 120) || (formType === "contact" ? "/contact" : "/");

  const submission: FormSubmission = {
    formType,
    sourcePage,
    email,
    ...(name ? { name } : {}),
    ...(business ? { business } : {}),
    ...(phone ? { phone } : {}),
    ...(message ? { message } : {}),
    ...(site ? { site } : {}),
    ...(focus ? { focus } : {}),
    submittedAt: new Date().toISOString(),
  };

  try {
    await sendFormSubmissionEmails(submission);
    return Response.json(
      {
        ok: true,
        message: "Request received. A confirmation email has been sent.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[api/contact] Email delivery failed:", error);
    return Response.json(
      {
        error: `We couldn't deliver your request right now. Please try again or email ${AUDIT_EMAIL} directly.`,
      },
      { status: 502 }
    );
  }
};
