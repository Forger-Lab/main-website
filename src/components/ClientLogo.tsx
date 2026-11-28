import type { Logo } from "@/lib/cases";

/** Real logo image, or a generated wordmark fallback, presented with clean spacing and optical balance. */
export default function ClientLogo({ logo, scale = 1 }: { logo: Logo; scale?: number }) {
  const h = Math.round(logo.h * scale);
  if (logo.src && !logo.text?.sub) {
    return (
      <span className="clogo-box">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="clogo" src={logo.src} alt={logo.alt} loading="lazy" decoding="async" style={{ height: h }} />
      </span>
    );
  }
  if (logo.src && logo.text?.sub) {
    return (
      <span className="clogo-box">
        <span className="clogo combo" role="img" aria-label={logo.alt}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo.src} alt="" loading="lazy" decoding="async" style={{ height: h }} />
          <small>{logo.text.sub}</small>
        </span>
      </span>
    );
  }
  const t = logo.text!;
  return (
    <span className="clogo-box">
      <span className={`clogo wordmark-logo${t.serif ? " serif" : ""}`} role="img" aria-label={logo.alt} style={{ fontSize: h * 0.95 }}>
        <b>{t.main}</b>
        {t.sub && <small>{t.sub}</small>}
      </span>
    </span>
  );
}
