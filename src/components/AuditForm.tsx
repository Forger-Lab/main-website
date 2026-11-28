"use client";
import { useEffect, type FormEvent } from "react";
import { AUDIT_EMAIL } from "@/lib/site";
import Button from "./Button";

// Opens the visitor's mail app with the request prefilled until a CRM webhook endpoint is wired.
export default function AuditForm() {
  useEffect(() => {
    try {
      const v = sessionStorage.getItem("sl-site");
      const el = document.getElementById("audit-site") as HTMLInputElement | null;
      if (v && el && !el.value) el.value = v;
    } catch {}
  }, []);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const body = [
      `Name: ${d.get("name")}`,
      `Company: ${d.get("business")}`,
      `Email: ${d.get("email")}`,
      `Website: ${d.get("site") || "none yet"}`,
      `Primary constraint: ${d.get("focus")}`,
    ].join("\n");
    window.location.href = `mailto:${AUDIT_EMAIL}?subject=${encodeURIComponent("SolvoLab System Audit Request")}&body=${encodeURIComponent(body)}`;
  };

  return (
    <form className="aform glass card-accent" onSubmit={submit}>
      <div className="two">
        <label>Your name<input id="audit-name" name="name" required autoComplete="name" /></label>
        <label>Company<input name="business" required autoComplete="organization" /></label>
      </div>
      <label>Work email<input name="email" type="email" required autoComplete="email" /></label>
      <label>Website<input id="audit-site" name="site" placeholder="https:// or “none yet”" /></label>
      <label>
        What is holding growth back most?
        <select name="focus" defaultValue="Fragmented reporting / not sure yet">
          <option>Getting found in search &amp; AI</option>
          <option>A website that converts visitors</option>
          <option>Responding to leads faster</option>
          <option>Connecting CRM &amp; follow-up</option>
          <option>Automating repetitive operations</option>
          <option>Fragmented reporting / not sure yet</option>
        </select>
      </label>
      <Button type="submit">Start a conversation</Button>
      <span className="note">We review every request directly and respond within one business day.</span>
    </form>
  );
}
