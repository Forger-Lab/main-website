import {
  AUDIT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_TEL,
  LINKEDIN,
  SITE_URL,
  WHATSAPP_URL,
} from "@/lib/site";

export type SubmissionType = "contact" | "inline-audit";

export type FormSubmission = {
  formType: SubmissionType;
  sourcePage: string;
  name?: string;
  business?: string;
  email: string;
  phone?: string;
  message?: string;
  site?: string;
  focus?: string;
  submittedAt: string;
};

type EmailPayload = {
  from: string;
  to: string[];
  reply_to?: string;
  subject: string;
  html: string;
  text: string;
};

const RESEND_ENDPOINT = "https://api.resend.com/emails";

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function stripHeaderBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export function safeHref(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed || /^none\s*yet$/i.test(trimmed)) return null;

  const lower = trimmed.toLowerCase();
  if (lower.startsWith("javascript:") || lower.startsWith("data:") || lower.startsWith("vbscript:")) {
    return null;
  }

  let candidate = trimmed;
  if (!/^https?:\/\//i.test(candidate)) {
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(candidate)) {
      return null;
    }
    if (!/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/.*)?$/.test(candidate)) {
      return null;
    }
    candidate = `https://${candidate}`;
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toUTCString().replace("GMT", "UTC");
}

function escapeHtmlWithBreaks(value: string): string {
  return escapeHtml(value).replace(/\r\n|\r|\n/g, "<br />");
}

function getFromAddress(): string {
  return process.env.RESEND_FROM_EMAIL?.trim() || "SolvoLab <hello@contact.solvolab.com>";
}

function buildRow(label: string, valueHtml: string): string {
  return `
    <tr>
      <td style="padding:10px 14px;border-bottom:1px solid #EAE2EC;width:36%;font-size:13px;font-weight:700;color:#4E455C;vertical-align:top;">${escapeHtml(label)}</td>
      <td style="padding:10px 14px;border-bottom:1px solid #EAE2EC;font-size:14px;color:#1A1328;vertical-align:top;word-break:break-word;">${valueHtml}</td>
    </tr>
  `;
}

export function buildAdminNotificationEmail(submission: FormSubmission): {
  subject: string;
  html: string;
  text: string;
} {
  const safeName = submission.name?.trim();
  const safeBusiness = submission.business?.trim();
  const safePhone = submission.phone?.trim();
  const safeMessage = submission.message?.trim();
  const safeSite = submission.site?.trim();
  const safeFocus = submission.focus?.trim();
  const safeSource = submission.sourcePage.trim() || "/";
  const formattedTime = formatTimestamp(submission.submittedAt);
  const formLabel =
    submission.formType === "contact" ? "Contact Form" : "Homepage Inline Audit Form";

  const subject =
    submission.formType === "contact"
      ? stripHeaderBreaks(
          safeName && safeBusiness
            ? `New Contact Message — ${safeName} (${safeBusiness})`
            : safeBusiness
              ? `New Contact Inquiry — ${safeBusiness}`
              : safeName
                ? `New Contact Message — ${safeName}`
                : `New Contact Inquiry — ${submission.email}`
        )
      : stripHeaderBreaks(`New Free Audit Request — ${submission.email}`);

  const siteLink = safeHref(safeSite);
  const siteValueHtml = siteLink
    ? `<a href="${escapeHtml(siteLink)}" style="color:#5E3FD1;text-decoration:underline;">${escapeHtml(safeSite || siteLink)}</a>`
    : escapeHtml(safeSite || "");

  const rows: string[] = [
    buildRow("Form", escapeHtml(formLabel)),
    buildRow("Source page", escapeHtml(safeSource)),
    buildRow("Submitted at", escapeHtml(formattedTime)),
  ];

  if (safeName) rows.push(buildRow("Name", escapeHtml(safeName)));
  if (safeBusiness) rows.push(buildRow("Company", escapeHtml(safeBusiness)));
  rows.push(
    buildRow(
      "Email",
      `<a href="mailto:${escapeHtml(submission.email)}" style="color:#5E3FD1;font-weight:600;text-decoration:underline;">${escapeHtml(submission.email)}</a>`
    )
  );
  if (safePhone) {
    rows.push(
      buildRow(
        "Phone",
        `<a href="tel:${escapeHtml(safePhone.replace(/[^+\d]/g, "") || safePhone)}" style="color:#5E3FD1;font-weight:600;text-decoration:underline;">${escapeHtml(safePhone)}</a>`
      )
    );
  }
  if (safeSite) {
    rows.push(buildRow("Website", siteValueHtml));
  }
  if (safeFocus) {
    rows.push(buildRow("Primary constraint", escapeHtml(safeFocus)));
  }
  if (safeMessage) {
    rows.push(buildRow("Message", escapeHtmlWithBreaks(safeMessage)));
  }

  const replyLabel = safeName || safeBusiness || submission.email;

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#F7F3EE;font-family:Aptos,Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#1A1328;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F7F3EE;padding:28px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;width:100%;background-color:#FFFFFF;border:1px solid #E5DDE8;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="height:4px;background-color:#C92EAE;background-image:linear-gradient(90deg,#C92EAE 0%,#5E3FD1 100%);font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td style="background-color:#140B1E;padding:26px 28px;">
              <p style="margin:0 0 8px 0;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#F488E1;">NEW FORM SUBMISSION</p>
              <h1 style="margin:0;font-size:22px;line-height:1.25;font-weight:700;color:#FFFFFF;">${escapeHtml(formLabel)}</h1>
              <p style="margin:8px 0 0 0;font-size:14px;line-height:1.5;color:#D8D0E3;">Submitted on solvolab.com. A branded confirmation email was also sent to the visitor.</p>
            </td>
          </tr>
          <tr>
            <td style="padding:26px 28px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border:1px solid #EAE2EC;border-radius:12px;border-collapse:separate;overflow:hidden;background-color:#FFFFFF;">
                ${rows.join("")}
              </table>
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-top:24px;">
                <tr>
                  <td style="border-radius:12px;background-color:#140B1E;">
                    <a href="mailto:${escapeHtml(submission.email)}?subject=${encodeURIComponent(`Re: ${subject}`)}" style="display:inline-block;padding:13px 22px;font-size:14px;font-weight:600;color:#FFFFFF;text-decoration:none;border-radius:12px;">Reply to ${escapeHtml(replyLabel)} &rarr;</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const textLines = [
    `NEW FORM SUBMISSION — ${formLabel}`,
    `Source page: ${safeSource}`,
    `Submitted at: ${formattedTime}`,
    safeName ? `Name: ${safeName}` : null,
    safeBusiness ? `Company: ${safeBusiness}` : null,
    `Email: ${submission.email}`,
    safePhone ? `Phone: ${safePhone}` : null,
    safeSite ? `Website: ${safeSite}` : null,
    safeFocus ? `Primary constraint: ${safeFocus}` : null,
    safeMessage ? `Message:\n${safeMessage}` : null,
  ].filter((line): line is string => Boolean(line));

  return {
    subject,
    html,
    text: textLines.join("\n"),
  };
}

export function buildUserConfirmationEmail(submission: FormSubmission): {
  subject: string;
  html: string;
  text: string;
} {
  const safeName = submission.name?.trim();
  const firstName = safeName ? safeName.split(/\s+/)[0] : "";
  const greeting = firstName ? `Hi ${firstName},` : "Hi there,";
  const safeBusiness = submission.business?.trim();
  const safePhone = submission.phone?.trim();
  const safeMessage = submission.message?.trim();
  const safeSite = submission.site?.trim();
  const safeFocus = submission.focus?.trim();
  const subject = "We've received your request — SolvoLab";

  const summaryItems: Array<{ label: string; value: string; href?: string | null; multiline?: boolean }> = [];
  if (safeName) summaryItems.push({ label: "Name", value: safeName });
  if (safeBusiness) summaryItems.push({ label: "Company", value: safeBusiness });
  summaryItems.push({ label: "Email", value: submission.email });
  if (safePhone) summaryItems.push({ label: "Phone", value: safePhone });
  if (safeSite) summaryItems.push({ label: "Website", value: safeSite, href: safeHref(safeSite) });
  if (safeFocus) summaryItems.push({ label: "Primary constraint", value: safeFocus });
  if (safeMessage) summaryItems.push({ label: "Message", value: safeMessage, multiline: true });

  const summaryRowsHtml = summaryItems
    .map((item) => {
      const valueHtml = item.href
        ? `<a href="${escapeHtml(item.href)}" style="color:#5E3FD1;text-decoration:underline;">${escapeHtml(item.value)}</a>`
        : item.multiline
          ? escapeHtmlWithBreaks(item.value)
          : escapeHtml(item.value);
      return `
        <tr>
          <td style="padding:5px 0;width:38%;font-size:13px;font-weight:700;color:#6B617A;vertical-align:top;">${escapeHtml(item.label)}</td>
          <td style="padding:5px 0;font-size:14px;color:#1A1328;vertical-align:top;word-break:break-word;">${valueHtml}</td>
        </tr>
      `;
    })
    .join("");

  const logoSrc = `${SITE_URL}/brand/original/mark.png`;

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#F7F3EE;font-family:Aptos,Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#4E455C;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">We review every request directly and respond within one business day.</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F7F3EE;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;width:100%;background-color:#FFFFFF;border:1px solid #E5DDE8;border-radius:18px;overflow:hidden;">
          <tr>
            <td style="height:3px;background-color:#C92EAE;background-image:linear-gradient(90deg,#C92EAE 0%,#5E3FD1 100%);font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td style="background-color:#140B1E;padding:28px 32px 30px 32px;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:22px;">
                <tr>
                  <td style="vertical-align:middle;padding-right:10px;">
                    <img src="${escapeHtml(logoSrc)}" alt="SolvoLab" width="28" height="28" style="display:block;border:0;width:28px;height:28px;" />
                  </td>
                  <td style="vertical-align:middle;">
                    <span style="font-size:15px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#FFFFFF;">SOLVOLAB</span>
                  </td>
                </tr>
              </table>
              <p style="margin:0 0 8px 0;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#F488E1;">REQUEST RECEIVED</p>
              <h1 style="margin:0;font-size:28px;line-height:1.15;letter-spacing:-0.03em;font-weight:700;color:#FFFFFF;">We&rsquo;ve received your request.</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <p style="margin:0 0 14px 0;font-size:16px;line-height:1.6;font-weight:600;color:#1A1328;">${escapeHtml(greeting)}</p>
              <p style="margin:0 0 22px 0;font-size:15px;line-height:1.65;color:#4E455C;">
                Thank you for reaching out to SolvoLab. We review every request directly and will respond within <strong style="color:#1A1328;">one business day</strong> with what we&rsquo;d fix first &mdash; plain English, no pitch deck, no obligation.
              </p>

              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 24px 0;">
                <tr>
                  <td style="width:112px;height:2px;background-color:#C92EAE;font-size:0;line-height:0;">&nbsp;</td>
                </tr>
              </table>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F7F3EE;border:1px solid #EAE2EC;border-radius:12px;margin-bottom:26px;">
                <tr>
                  <td style="padding:18px 20px;">
                    <p style="margin:0 0 10px 0;font-size:12px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#A61F8E;">Your submission summary</p>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                      ${summaryRowsHtml}
                    </table>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 14px 0;font-size:15px;font-weight:700;color:#1A1328;">What happens next</p>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:26px;">
                <tr>
                  <td style="padding:0 0 12px 0;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td style="width:34px;vertical-align:top;padding-top:1px;">
                          <span style="display:inline-block;padding:4px 7px;border-radius:6px;background-color:#ECE2FA;color:#5E3FD1;font-size:11px;font-weight:700;">01</span>
                        </td>
                        <td style="font-size:14px;line-height:1.55;color:#4E455C;">
                          <strong style="color:#1A1328;">Diagnose</strong> &mdash; We look at your website, search visibility, and lead handling.
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td style="padding:0 0 12px 0;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td style="width:34px;vertical-align:top;padding-top:1px;">
                          <span style="display:inline-block;padding:4px 7px;border-radius:6px;background-color:#ECE2FA;color:#5E3FD1;font-size:11px;font-weight:700;">02</span>
                        </td>
                        <td style="font-size:14px;line-height:1.55;color:#4E455C;">
                          <strong style="color:#1A1328;">Prioritize</strong> &mdash; We send back what is holding growth back and what to fix first.
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td style="padding:0;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td style="width:34px;vertical-align:top;padding-top:1px;">
                          <span style="display:inline-block;padding:4px 7px;border-radius:6px;background-color:#ECE2FA;color:#5E3FD1;font-size:11px;font-weight:700;">03</span>
                        </td>
                        <td style="font-size:14px;line-height:1.55;color:#4E455C;">
                          <strong style="color:#1A1328;">Decide</strong> &mdash; You decide what happens next, with zero pressure.
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:22px;">
                <tr>
                  <td style="border-radius:12px;background-color:#140B1E;">
                    <a href="${escapeHtml(`${SITE_URL}/work`)}" style="display:inline-block;padding:13px 22px;font-size:14px;font-weight:600;color:#FFFFFF;text-decoration:none;border-radius:12px;">Explore our case studies &rarr;</a>
                  </td>
                </tr>
              </table>

              <p style="margin:0;font-size:13px;line-height:1.6;color:#6B617A;">
                Want to add extra context? Reply to this email, write to <a href="mailto:${escapeHtml(AUDIT_EMAIL)}" style="color:#5E3FD1;text-decoration:underline;">${escapeHtml(AUDIT_EMAIL)}</a>, or reach us on <a href="tel:${escapeHtml(CONTACT_PHONE_TEL)}" style="color:#5E3FD1;text-decoration:underline;">${escapeHtml(CONTACT_PHONE_DISPLAY)}</a> (<a href="${escapeHtml(WHATSAPP_URL)}" style="color:#5E3FD1;text-decoration:underline;">WhatsApp</a>).
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color:#F7F3EE;padding:22px 32px;border-top:1px solid #EAE2EC;">
              <p style="margin:0 0 6px 0;font-size:13px;font-weight:700;color:#1A1328;">SOLVOLAB &middot; Reliable systems for business growth.</p>
              <p style="margin:0 0 8px 0;font-size:12px;line-height:1.6;color:#6B617A;">
                <a href="${escapeHtml(SITE_URL)}" style="color:#5E3FD1;text-decoration:underline;">solvolab.com</a>
                &nbsp;&middot;&nbsp;
                <a href="${escapeHtml(`${SITE_URL}/work`)}" style="color:#5E3FD1;text-decoration:underline;">Case Studies</a>
                &nbsp;&middot;&nbsp;
                <a href="${escapeHtml(`${SITE_URL}/services`)}" style="color:#5E3FD1;text-decoration:underline;">Services</a>
                &nbsp;&middot;&nbsp;
                <a href="${escapeHtml(LINKEDIN)}" style="color:#5E3FD1;text-decoration:underline;">LinkedIn</a>
              </p>
              <p style="margin:0;font-size:12px;color:#6B617A;">Serving UK &amp; Ireland &middot; Saudi Arabia &middot; UAE &middot; Pakistan</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const textLines = [
    greeting,
    "",
    "Thank you for reaching out to SolvoLab. We have received your request and will review it directly, then respond within one business day with what we'd fix first — plain English, no pitch deck, no obligation.",
    "",
    "Your submission summary:",
    ...summaryItems.map((item) => `- ${item.label}: ${item.value}`),
    "",
    "What happens next:",
    "01 Diagnose — We look at your website, search visibility, and lead handling.",
    "02 Prioritize — We send back what is holding growth back and what to fix first.",
    "03 Decide — You decide what happens next, with zero pressure.",
    "",
    `Explore our case studies: ${SITE_URL}/work`,
    `Need to add anything? Reply to this email, write to ${AUDIT_EMAIL}, or call/WhatsApp ${CONTACT_PHONE_DISPLAY}.`,
    "",
    "SolvoLab — Reliable systems for business growth.",
  ];

  return {
    subject,
    html,
    text: textLines.join("\n"),
  };
}

async function sendResendEmail(apiKey: string, payload: EmailPayload): Promise<void> {
  const response = await fetch(RESEND_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15_000),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new Error(`Resend API error (${response.status}): ${errorText || "Unknown error"}`);
  }
}

export async function sendFormSubmissionEmails(submission: FormSubmission): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured.");
  }

  const from = getFromAddress();
  const adminEmail = buildAdminNotificationEmail(submission);
  const userEmail = buildUserConfirmationEmail(submission);

  const [adminResult, userResult] = await Promise.allSettled([
    sendResendEmail(apiKey, {
      from,
      to: [AUDIT_EMAIL],
      reply_to: submission.email,
      subject: adminEmail.subject,
      html: adminEmail.html,
      text: adminEmail.text,
    }),
    sendResendEmail(apiKey, {
      from,
      to: [submission.email],
      reply_to: AUDIT_EMAIL,
      subject: userEmail.subject,
      html: userEmail.html,
      text: userEmail.text,
    }),
  ]);

  const failures: string[] = [];
  if (adminResult.status === "rejected") {
    console.error("[email] Failed to send admin notification:", adminResult.reason);
    failures.push("admin notification");
  }
  if (userResult.status === "rejected") {
    console.error("[email] Failed to send user confirmation:", userResult.reason);
    failures.push("user confirmation");
  }

  if (failures.length > 0) {
    throw new Error(`Failed to send ${failures.join(" and ")}.`);
  }
}
