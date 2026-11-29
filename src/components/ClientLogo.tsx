import Image from "next/image";
import type { Logo } from "@/lib/cases";

/** Real logo image, or a generated wordmark fallback, presented with clean spacing and optical balance. */
export default function ClientLogo({ logo, scale = 1 }: { logo: Logo; scale?: number }) {
  const h = Math.round(logo.h * scale);
  const w = Math.round(h * 3);
  if (logo.src && !logo.text?.sub) {
    return (
      <span className="clogo-box">
        <Image
          className="clogo"
          src={logo.src}
          alt={logo.alt}
          width={w}
          height={h}
          sizes={`${Math.round(h * 3.5)}px`}
          style={{ width: "auto", height: h }}
        />
      </span>
    );
  }
  if (logo.src && logo.text?.sub) {
    return (
      <span className="clogo-box">
        <span className="clogo combo" role="img" aria-label={logo.alt}>
          <Image
            src={logo.src}
            alt=""
            width={w}
            height={h}
            sizes={`${Math.round(h * 3.5)}px`}
            style={{ width: "auto", height: h }}
          />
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
