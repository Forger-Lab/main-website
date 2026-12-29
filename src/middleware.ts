import { defineMiddleware } from "astro:middleware";
import { extractTurnstileToken, getClientIp, verifyTurnstileToken } from "@/lib/turnstile";

/** Every /api request must carry a valid Turnstile token before its route runs. */
export const onRequest = defineMiddleware(async ({ request, url, locals }, next) => {
  if (!url.pathname.startsWith("/api/") || request.method === "OPTIONS") return next();

  const token = await extractTurnstileToken(request);
  if (!token) {
    return Response.json(
      {
        error: "Security verification is required. Please complete the Turnstile check and try again.",
        code: "TURNSTILE_MISSING",
      },
      { status: 400 },
    );
  }

  const result = await verifyTurnstileToken(token, getClientIp(request));
  if (!result.success) {
    return Response.json(
      {
        error: "Security verification failed. Please refresh the check and try again.",
        code: "TURNSTILE_FAILED",
      },
      { status: 403 },
    );
  }

  locals.turnstileVerified = true;
  return next();
});
