const SERVICES = [
  ['01', 'Governance & succession', 'Family governance, decision rights, organisational structure and succession planning.'],
  ['02', 'Financial & business performance', 'Profitability analysis, working capital, management information and KPI dashboards.'],
  ['03', 'Processes & operational excellence', 'SOPs, process mapping, quality improvement, productivity and delivery discipline.'],
  ['04', 'People, technology & growth', 'Leadership development, ERP selection, digital and AI adoption, and growth planning.'],
];

// The original page keeps the transformation process inside this same <section id="services">,
// so it is passed in as children to keep the DOM structure identical.
export default function Services({ children }) {
  return (
    <section className="wrap section" id="services">
      <div className="heading">
        <div>
          <div className="eyebrow">How we help</div>
          <h2>Practical support.<br />Across the business.</h2>
        </div>
        <p>Choose focused advisory or work with us through roadmap development and execution.</p>
      </div>
      <div className="services">
        {SERVICES.map(([num, title, text]) => (
          <article className="service" key={num}>
            <span className="num">{num}</span>
            <div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          </article>
        ))}
      </div>
      {children}
    </section>
  );
}
