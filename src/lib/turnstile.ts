import { createHmac, timingSafeEqual } from "node:crypto";

export const TURNSTILE_HEADER = "x-turnstile-token";
export const TURNSTILE_VERIFIED_HEADER = "x-turnstile-verified";

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export type TurnstileVerifyResult = {
  success: boolean;
  errorCodes: string[];
  hostname?: string;
  action?: string;
};

export function getClientIp(request: Request): string | undefined {
  const cfIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || undefined;
}

export async function extractTurnstileToken(request: Request): Promise<string | null> {
  const headerToken = request.headers.get(TURNSTILE_HEADER)?.trim();
  if (headerToken) return headerToken;

  if (request.method === "GET" || request.method === "HEAD" || request.method === "OPTIONS") {
    return null;
  }

  const contentType = request.headers.get("content-type")?.toLowerCase() || "";

  try {
    const cloned = request.clone();

    if (contentType.includes("application/json")) {
      const body = (await cloned.json()) as Record<string, unknown> | null;
      if (body && typeof body === "object") {
        const candidate = body.turnstileToken ?? body["cf-turnstile-response"];
        if (typeof candidate === "string" && candidate.trim()) {
          return candidate.trim();
        }
      }
      return null;
    }

    if (
      contentType.includes("application/x-www-form-urlencoded") ||
      contentType.includes("multipart/form-data")
    ) {
      const formData = await cloned.formData();
      const candidate = formData.get("cf-turnstile-response") ?? formData.get("turnstileToken");
      if (typeof candidate === "string" && candidate.trim()) {
        return candidate.trim();
      }
    }
  } catch {
    return null;
  }

  return null;
}

export async function verifyTurnstileToken(
  token: string,
  remoteIp?: string
): Promise<TurnstileVerifyResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    console.error("[turnstile] TURNSTILE_SECRET_KEY is not configured.");
    return { success: false, errorCodes: ["missing-input-secret"] };
  }

  const trimmedToken = token.trim();
  if (!trimmedToken) {
    return { success: false, errorCodes: ["missing-input-response"] };
  }

  const body = new URLSearchParams({
    secret,
    response: trimmedToken,
  });
  if (remoteIp) {
    body.set("remoteip", remoteIp);
  }

  try {
    const response = await fetch(SITEVERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      console.error(`[turnstile] siteverify returned HTTP ${response.status}`);
      return { success: false, errorCodes: ["verification-request-failed"] };
    }

    const data = (await response.json()) as {
      success?: boolean;
      "error-codes"?: unknown;
      hostname?: string;
      action?: string;
    };

    const errorCodes = Array.isArray(data["error-codes"])
      ? data["error-codes"].filter((c): c is string => typeof c === "string")
      : [];

    return {
      success: data.success === true,
      errorCodes,
      hostname: typeof data.hostname === "string" ? data.hostname : undefined,
      action: typeof data.action === "string" ? data.action : undefined,
    };
  } catch (err) {
    console.error("[turnstile] siteverify request error:", err);
    return { success: false, errorCodes: ["verification-request-failed"] };
  }
}

export function signTurnstileVerification(token: string): string | null {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  const trimmedToken = token.trim();
  if (!secret || !trimmedToken) return null;

  return createHmac("sha256", secret).update(trimmedToken).digest("hex");
}

export function hasValidProxyVerification(request: Request): boolean {
  const token = request.headers.get(TURNSTILE_HEADER)?.trim();
  const signature = request.headers.get(TURNSTILE_VERIFIED_HEADER)?.trim();
  if (!token || !signature) return false;

  const expected = signTurnstileVerification(token);
  if (!expected) return false;

  const sigBuf = Buffer.from(signature, "utf8");
  const expBuf = Buffer.from(expected, "utf8");
  if (sigBuf.length !== expBuf.length) return false;

  return timingSafeEqual(sigBuf, expBuf);
}

export async function ensureTurnstileVerified(request: Request): Promise<TurnstileVerifyResult> {
  if (hasValidProxyVerification(request)) {
    return { success: true, errorCodes: [] };
  }

  const token = await extractTurnstileToken(request);
  if (!token) {
    return { success: false, errorCodes: ["missing-input-response"] };
  }

  return verifyTurnstileToken(token, getClientIp(request));
}
