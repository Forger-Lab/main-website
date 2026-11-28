export default function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="faq">
      {items.map((f) => (
        <details key={f.q} className="glass">
          <summary>{f.q}<i aria-hidden="true">+</i></summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}
