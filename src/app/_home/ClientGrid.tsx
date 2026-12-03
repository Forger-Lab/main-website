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

function ClientCardBody({ card }: { card: ClientCard }) {
  return (
    <>
      <ClientCardHead card={card} />
      <h3>{card.name}</h3>
      <strong className="client-stat">{card.stat}</strong>
      <p>{card.summary}</p>
    </>
  );
}

/** "Who we work for": a fixed grid. Client cards open their case study. */
export default function ClientGrid() {
  return (
    <>
      <ul className="client-grid" aria-label="Clients SolvoLab works with">
        {CLIENT_CARDS.map((c) => (
          <li key={c.id}>
            {c.slug ? (
              <Link href={`/work/${c.slug}`} className="feature-card client-card is-link">
                <ClientCardBody card={c} />
              </Link>
            ) : (
              <div className="feature-card client-card">
                <ClientCardBody card={c} />
              </div>
            )}
          </li>
        ))}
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
