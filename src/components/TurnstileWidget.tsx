"use client";

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";

type TurnstileTheme = "light" | "dark" | "auto";
type TurnstileAppearance = "always" | "execute" | "interaction-only";
type TurnstileSize = "normal" | "compact" | "flexible";

type TurnstileRenderOptions = {
  sitekey: string;
  theme?: TurnstileTheme;
  appearance?: TurnstileAppearance;
  size?: TurnstileSize;
  action?: string;
  "refresh-expired"?: "auto" | "manual" | "never";
  callback?: (token: string) => void;
  "expired-callback"?: () => void;
  "error-callback"?: (errorCode?: string) => void;
};

type TurnstileApi = {
  render: (container: HTMLElement, options: TurnstileRenderOptions) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId?: string) => void;
  execute: (container: HTMLElement | string, options?: TurnstileRenderOptions) => void;
  getResponse: (widgetId?: string) => string | undefined;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export type TurnstileWidgetHandle = {
  reset: () => void;
};

type Props = {
  ref?: Ref<TurnstileWidgetHandle>;
  onVerify: (token: string) => void;
  onExpire?: () => void;
  onError?: (code?: string) => void;
  enabled?: boolean;
  theme?: TurnstileTheme;
  appearance?: TurnstileAppearance;
  size?: TurnstileSize;
  action?: string;
  className?: string;
};

const TURNSTILE_SCRIPT_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

let scriptPromise: Promise<TurnstileApi> | null = null;

function loadTurnstileScript(): Promise<TurnstileApi> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Turnstile can only run in the browser."));
  }

  if (window.turnstile) {
    return Promise.resolve(window.turnstile);
  }

  if (scriptPromise) {
    return scriptPromise;
  }

  scriptPromise = new Promise<TurnstileApi>((resolve, reject) => {
    const waitForGlobal = () => {
      if (window.turnstile) {
        resolve(window.turnstile);
      } else {
        scriptPromise = null;
        reject(new Error("Turnstile API did not initialize."));
      }
    };

    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${TURNSTILE_SCRIPT_SRC}"]`
    );

    if (existing) {
      if (window.turnstile) {
        resolve(window.turnstile);
        return;
      }
      existing.addEventListener("load", waitForGlobal, { once: true });
      existing.addEventListener(
        "error",
        () => {
          scriptPromise = null;
          reject(new Error("Failed to load Cloudflare Turnstile script."));
        },
        { once: true }
      );
      return;
    }

    const script = document.createElement("script");
    script.src = TURNSTILE_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.addEventListener("load", waitForGlobal, { once: true });
    script.addEventListener(
      "error",
      () => {
        scriptPromise = null;
        reject(new Error("Failed to load Cloudflare Turnstile script."));
      },
      { once: true }
    );
    document.head.appendChild(script);
  });

  return scriptPromise;
}

export default function TurnstileWidget({
  ref,
  onVerify,
  onExpire,
  onError,
  enabled = true,
  theme = "light",
  appearance = "always",
  size = "normal",
  action,
  className,
}: Props) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);

  const onVerifyRef = useRef(onVerify);
  const onExpireRef = useRef(onExpire);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onVerifyRef.current = onVerify;
    onExpireRef.current = onExpire;
    onErrorRef.current = onError;
  }, [onVerify, onExpire, onError]);

  useImperativeHandle(
    ref,
    () => ({
      reset: () => {
        if (widgetIdRef.current && window.turnstile) {
          window.turnstile.reset(widgetIdRef.current);
        }
      },
    }),
    []
  );

  useEffect(() => {
    if (!siteKey || !enabled) return;

    let cancelled = false;

    loadTurnstileScript()
      .then((turnstile) => {
        if (cancelled || !containerRef.current) return;
        setLoadFailed(false);

        const containerWidth = containerRef.current.clientWidth;
        const resolvedSize: TurnstileSize =
          size === "normal" && containerWidth > 0 && containerWidth < 304 ? "compact" : size;

        const widgetId = turnstile.render(containerRef.current, {
          sitekey: siteKey,
          theme,
          appearance,
          size: resolvedSize,
          ...(action ? { action } : {}),
          "refresh-expired": "auto",
          callback: (token) => {
            onVerifyRef.current(token);
          },
          "expired-callback": () => {
            onExpireRef.current?.();
          },
          "error-callback": (code) => {
            onErrorRef.current?.(code);
          },
        });

        widgetIdRef.current = widgetId;
      })
      .catch(() => {
        if (!cancelled) {
          setLoadFailed(true);
          onErrorRef.current?.("script-load-failed");
        }
      });

    return () => {
      cancelled = true;
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // Ignore cleanup errors if DOM node was already detached
        }
        widgetIdRef.current = null;
      }
    };
  }, [siteKey, enabled, theme, appearance, size, action]);

  if (!siteKey) {
    return (
      <p className="turnstile-notice" role="status">
        Security verification is unavailable: Turnstile site key is not configured.
      </p>
    );
  }

  return (
    <div className={className ? `turnstile-slot ${className}` : "turnstile-slot"}>
      <div ref={containerRef} />
      {loadFailed ? (
        <p className="turnstile-notice" role="alert">
          Could not load the security check. Please disable blockers or refresh the page.
        </p>
      ) : null}
    </div>
  );
}
