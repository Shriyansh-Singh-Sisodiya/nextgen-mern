const ITEMS = [
  ['S', 'Systems', 'Document processes. Clarify roles. Make work repeatable.'],
  ['C', 'Cash', 'Understand profitability, working capital and cash flow.'],
  ['A', 'Accountability', 'Give teams clear ownership, targets and review rhythms.'],
  ['L', 'Leveraging Tech', 'Connect the right software, dashboards and digital tools.'],
  ['E', 'Expansion', 'Prepare your organisation for sustainable growth.'],
];

export default function ScaleFramework() {
  return (
    <section className="dark" id="approach">
      <div className="wrap section">
        <div className="eyebrow">Our transformation framework</div>
        <h2>Build the foundations.<br />Then SCALE™.</h2>
        <p style={{ maxWidth: '600px', color: '#c5d0c5' }}>
          Five connected areas that turn the owner’s ambition into a practical business transformation roadmap.
        </p>
        <div className="scale">
          {ITEMS.map(([letter, title, text]) => (
            <article key={letter}>
              <div className="letter">{letter}</div>
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
