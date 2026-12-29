import Sweep from "./Sweep";
import { useRef, useState, type FormEvent } from "react";
import { AUDIT_EMAIL } from "@/lib/site";
import SuccessCheck from "./SuccessCheck";
import TurnstileWidget, { type TurnstileWidgetHandle } from "./TurnstileWidget";

export default function AuditForm() {
  const formRef = useRef<HTMLFormElement | null>(null);
  const turnstileRef = useRef<TurnstileWidgetHandle | null>(null);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "submitting") return;

    if (!turnstileToken) {
      setError("Please complete the security check below before submitting.");
      return;
    }

    const d = new FormData(e.currentTarget);
    const name = String(d.get("name") ?? "").trim();
    const business = String(d.get("business") ?? "").trim();
    const email = String(d.get("email") ?? "").trim();
    const message = String(d.get("message") ?? "").trim();

    setError(null);
    setStatus("submitting");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-turnstile-token": turnstileToken,
        },
        body: JSON.stringify({
          formType: "contact",
          sourcePage: "/contact",
          name,
          business,
          email,
          message,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as { error?: string };

      if (!response.ok) {
        setStatus("idle");
        setTurnstileToken("");
        turnstileRef.current?.reset();
        setError(data.error || "Something went wrong. Please try again.");
        return;
      }

      setStatus("success");
      setTurnstileToken("");
      formRef.current?.reset();
    } catch {
      setStatus("idle");
      setTurnstileToken("");
      turnstileRef.current?.reset();
      setError("Network error while sending your request. Please try again.");
    }
  };

  if (status === "success") {
    return (
      <div className="aform-success" role="status" aria-live="polite">
        <SuccessCheck size={60} />
        <p className="aform-success-msg">Keep an eye out for our email!!</p>
      </div>
    );
  }

  return (
    <form ref={formRef} className="cform" onSubmit={submit}>
      <label className="cform-line">
        <span className="cform-prompt">I&apos;m</span>
        <input
          className="cform-input"
          name="name"
          placeholder="Your Name"
          autoComplete="name"
          disabled={status === "submitting"}
        />
      </label>

      <label className="cform-line">
        <span className="cform-prompt">I&apos;m from</span>
        <input
          className="cform-input"
          name="business"
          placeholder="Enter your company name"
          autoComplete="organization"
          disabled={status === "submitting"}
        />
      </label>

      <label className="cform-line">
        <span className="cform-prompt">Here is my email</span>
        <input
          className="cform-input"
          name="email"
          type="email"
          required
          placeholder="Enter your email"
          autoComplete="email"
          disabled={status === "submitting"}
        />
      </label>

      <label className="cform-line">
        <span className="cform-prompt">And message</span>
        <input
          className="cform-input"
          name="message"
          placeholder="Enter your message (optional)"
          disabled={status === "submitting"}
        />
      </label>

      <TurnstileWidget
        ref={turnstileRef}
        className="cform-turnstile"
        theme="light"
        appearance="always"
        action="contact_audit"
        onVerify={(token) => {
          setTurnstileToken(token);
          setError(null);
        }}
        onExpire={() => {
          setTurnstileToken("");
        }}
        onError={() => {
          setTurnstileToken("");
          setError("Security check failed to load or verify. Please refresh and try again.");
        }}
      />

      {error ? (
        <p className="aform-error" role="alert">
          {error} You can also email us directly at{" "}
          <a href={`mailto:${AUDIT_EMAIL}`}>{AUDIT_EMAIL}</a>.
        </p>
      ) : null}

      <button type="submit" className="cform-submit sweep" data-lean="0.4" disabled={status === "submitting"}>
        <Sweep>
          <span>{status === "submitting" ? "Sending…" : "Submit"}</span>
          <span className="cform-submit-badge" aria-hidden="true">
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 15L15 5M7.5 5H15V12.5" />
            </svg>
          </span>
        </Sweep>
      </button>
    </form>
  );
}
