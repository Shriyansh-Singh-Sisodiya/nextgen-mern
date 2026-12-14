export default function Hero() {
  return (
    <section className="wrap hero">
      <div>
        <div className="eyebrow">For ambitious family-owned businesses</div>
        <h1>
          Your business.<br />Ready for its<br />
          <em>next chapter.</em>
        </h1>
        <p className="intro">
          Move from owner-dependent to system-driven. Build the systems, people and financial discipline to grow with confidence.
        </p>
        <a className="button" href="#connect">
          Discuss your business <span>↗</span>
        </a>
        <p className="micro">Growth. Succession. Professionalisation. It starts with clarity.</p>
      </div>
      <div className="visual" aria-label="The NextGen shift from owner-dependent to system-driven">
        <div className="flow">
          <small>WHERE MANY BUSINESSES START</small>
          <strong>“Everything comes to me.”</strong>
          <p>Daily firefighting · Unclear roles · Limited visibility</p>
        </div>
        <div className="arrow">↓</div>
        <div className="flow to">
          <small>WHAT WE HELP YOU BUILD</small>
          <strong>A business built to move forward.</strong>
          <p>Clear systems · Accountable teams · Better decisions</p>
        </div>
        <div className="pillars">
          <span>GOVERNANCE</span>
          <span>PERFORMANCE</span>
          <span>COMPLIANCE</span>
        </div>
      </div>
    </section>
  );
}
