import { NextResponse, type NextRequest } from "next/server";
import {
  TURNSTILE_HEADER,
  TURNSTILE_VERIFIED_HEADER,
  extractTurnstileToken,
  getClientIp,
  signTurnstileVerification,
  verifyTurnstileToken,
} from "@/lib/turnstile";

export const config = {
  matcher: ["/api/:path*"],
};

export async function proxy(request: NextRequest) {
  if (request.method === "OPTIONS") {
    return NextResponse.next();
  }

  const token = await extractTurnstileToken(request);
  if (!token) {
    return NextResponse.json(
      {
        error: "Security verification is required. Please complete the Turnstile check and try again.",
        code: "TURNSTILE_MISSING",
      },
      { status: 400 }
    );
  }

  const result = await verifyTurnstileToken(token, getClientIp(request));
  if (!result.success) {
    return NextResponse.json(
      {
        error: "Security verification failed. Please refresh the check and try again.",
        code: "TURNSTILE_FAILED",
      },
      { status: 403 }
    );
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.delete(TURNSTILE_VERIFIED_HEADER);
  requestHeaders.set(TURNSTILE_HEADER, token);

  const signature = signTurnstileVerification(token);
  if (signature) {
    requestHeaders.set(TURNSTILE_VERIFIED_HEADER, signature);
  }

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}
