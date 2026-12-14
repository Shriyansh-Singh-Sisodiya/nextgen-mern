export default function Header() {
  return (
    <header>
      <a className="brand" href="#" aria-label="NextGen home">
        Next<span>Gen</span>
        <small>BUSINESS TRANSFORMATION CONSULTING</small>
      </a>
      <nav>
        <a href="#approach">Our approach</a>
        <a href="#services">What we do</a>
        <a className="button" href="#connect">
          Let’s talk <span>↗</span>
        </a>
      </nav>
    </header>
  );
}
