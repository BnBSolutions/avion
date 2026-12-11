import Link from "next/link";

export default function Footer() {
  return (
    <footer>
      <div className="wrap band">
        <div className="fcols">
          <div>
            <span className="logo" style={{ color: "#fff" }}>Avion</span>
            <p style={{ margin: "12px 0 0", maxWidth: "24em", color: "#bdb8b0" }}>
              Bilete de avion din Chișinău spre peste 900 de orașe, cu suport real înainte, în timpul și după călătorie.
            </p>
          </div>
          <div><b>Zboruri</b><Link href="/#destinatii">Destinații</Link><Link href="/plecari">Plecări și sosiri</Link><Link href="/">Caută zboruri</Link></div>
          <div><b>Ajutor</b><Link href="/#ajutor">Întrebări frecvente</Link><Link href="/#ajutor">Bagaje și check-in</Link><Link href="/#ajutor">Călătorii de afaceri</Link></div>
          <div id="contact"><b>Contact</b><span style={{ display: "block", padding: "4px 0" }}>+373 22 555 000</span><span style={{ display: "block", padding: "4px 0" }}>Chișinău, str. Exemplu 1</span><span style={{ display: "block", padding: "4px 0" }}>Zilnic, 08:00–22:00</span></div>
        </div>
        <p className="note" style={{ marginTop: 48 }}>Prototip de interfață: contactele, zborurile și prețurile sunt exemple. Fotografii: Unsplash.</p>
      </div>
    </footer>
  );
}
