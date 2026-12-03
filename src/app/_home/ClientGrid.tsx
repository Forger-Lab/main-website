import Image from "next/image";
import Link from "next/link";
import { CLIENT_CARDS, type ClientCard } from "./data";

function ClientCardHead({ card }: { card: ClientCard }) {
  if (!card.logo) return <span className="client-badge">{card.badge}</span>;
  return (
    <div className="client-logo-row">
      {card.logo.src ? (
        <Image src={card.logo.src} alt={card.logo.alt} width={88} height={22} sizes="110px" className="client-logo-img" />
      ) : (
        <span className="client-wordmark">{card.logo.text?.main}</span>
      )}
      <span className="client-badge">{card.market}</span>
    </div>
  );
}

/** Where each card leads: a client's case study, all work, or a conversation. */
function linkFor(card: ClientCard): { href: string; label: string } {
  if (card.slug) return { href: `/work/${card.slug}`, label: "Read the case study" };
  if (card.id === "markets") return { href: "/work", label: "See all case studies" };
  return { href: "/contact", label: "Start a conversation" };
}

function ClientCardBody({ card, label }: { card: ClientCard; label: string }) {
  return (
    <>
      <ClientCardHead card={card} />
      <h3>{card.name}</h3>
      <strong className="client-stat">{card.stat}</strong>
      <p>{card.summary}</p>
      <span className="client-more">
        {label}
        <span aria-hidden="true"> →</span>
      </span>
    </>
  );
}

/** "Who we work for": a fixed grid. Every card is a link (see linkFor). */
export default function ClientGrid() {
  return (
    <>
      <ul className="client-grid" aria-label="Clients SolvoLab works with">
        {CLIENT_CARDS.map((c) => {
          const link = linkFor(c);
          return (
            <li key={c.id}>
              <Link href={link.href} className="feature-card client-card is-link">
                <ClientCardBody card={c} label={link.label} />
              </Link>
            </li>
          );
        })}
      </ul>

      <div id="clients-answers" className="mobile-faq-list" role="region" aria-label="Clients SolvoLab works with" tabIndex={0}>
        {CLIENT_CARDS.map((c) => (
          <details key={c.id}>
            <summary>
              <span>
                {c.name} · <small className="mobile-client-badge">{c.stat}</small>
              </span>
            </summary>
            <p>
              {c.summary}{" "}
              {c.slug && (
                <Link href={`/work/${c.slug}`} className="mobile-client-link">
                  View case study →
                </Link>
              )}
            </p>
          </details>
        ))}
      </div>
    </>
  );
}
