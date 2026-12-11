import Image from "next/image";
import Link from "next/link";
import SearchForm from "@/components/SearchForm";
import Destinations from "@/components/Destinations";
import Board from "@/components/Board";
import PriceAlert from "@/components/PriceAlert";

const FAQ = [
  ["Ce bagaj este inclus în preț?", "Fiecare rezultat arată bagajul inclus. La companiile low-cost primești de obicei doar o geantă mică sub scaun (40×30×20 cm). Troller-ul și bagajul de cală le adaugi la rezervare, cu tarifele Standard sau Flex."],
  ["Cum plătesc și când primesc biletul?", "Plătești cu card Visa sau Mastercard, Apple Pay sau Google Pay. Biletul electronic ajunge pe email în câteva minute, de obicei în mai puțin de 15."],
  ["Pot schimba sau anula zborul?", "Depinde de tarif. Basic nu permite schimbări, Standard le permite cu taxă, iar Flex le permite gratuit, plătești doar diferența de preț, dacă există."],
  ["Ce fac dacă zborul este întârziat sau anulat?", "Te anunțăm prin SMS și email. Pentru zborurile din UE poți avea dreptul la compensație de până la 600 € conform Regulamentului (CE) 261/2004, iar noi te ajutăm cu cererea."],
  ["Când se deschide check-in-ul online?", "De regulă cu 24–48 de ore înainte de zbor, pe site-ul companiei aeriene. Îți trimitem linkul direct la momentul potrivit."],
];

export default function Home() {
  return (
    <>
      <div className="hero">
        <Image src="/img/wing.jpg" alt="Aripa unui avion deasupra norilor, în lumina apusului" fill priority sizes="100vw" />
        <div className="wrap">
          <h1>Zboruri din Chișinău, alese cu grijă</h1>
          <p>Comparăm peste 500 de companii aeriene și îți arătăm prețul final de la început, cu bagaje și taxe incluse.</p>
        </div>
      </div>
      <SearchForm />
      <Destinations />

      <div className="wrap band" style={{ paddingTop: 0 }}>
        <div className="exp">
          <div className="ph" style={{ position: "relative" }}>
            <Image src="/img/window.jpg" alt="Hublou de avion cu vedere spre nori la răsărit" fill sizes="(max-width: 860px) 100vw, 45vw" />
          </div>
          <div>
            <p className="kick">De ce să rezervi la noi</p>
            <h2>O rezervare simplă, de la căutare până la îmbarcare</h2>
            <div className="rows">
              <div><h3>Preț final</h3><p>Taxele și bagajul apar direct în rezultate. Prețul din căutare este cel pe care îl plătești.</p></div>
              <div><h3>Oameni, nu roboți</h3><p>Un consultant îți răspunde la telefon în română, rusă sau engleză, zilnic între 08:00 și 22:00.</p></div>
              <div><h3>Planuri flexibile</h3><p>Cu tariful Flex schimbi data zborului fără taxă. Plătești doar diferența de tarif, dacă există.</p></div>
            </div>
          </div>
        </div>
      </div>

      <div className="wrap"><Board /></div>

      <div className="band" style={{ paddingBottom: 0 }}>
        <div className="alert">
          <Image src="/img/beach.jpg" alt="Plajă cu ape turcoaz la apus" fill sizes="100vw" />
          <div className="wrap">
            <div className="card">
              <h2>Află primul când scade prețul</h2>
              <p>Alege ruta și îți scriem pe email sau pe Telegram imediat ce găsim un bilet mai ieftin. Un singur mesaj, doar când contează.</p>
              <PriceAlert />
              <p style={{ fontSize: 15 }}>Preferi Telegram? <a className="lnk" href="https://t.me/" rel="noopener" target="_blank">Deschide botul</a></p>
            </div>
          </div>
        </div>
      </div>

      <div className="biz" id="afaceri">
        <div className="tx">
          <p className="kick" style={{ margin: 0 }}>Pentru companii</p>
          <h2>Călătorii de afaceri, gestionate pentru tine</h2>
          <p>Un singur cont pentru toată echipa, facturare lunară, rapoarte de cheltuieli și un consultant dedicat care se ocupă de schimbări.</p>
          <div><Link className="btn out" href="/#ajutor">Solicită o ofertă</Link></div>
        </div>
        <div style={{ position: "relative", minHeight: 420 }}>
          <Image src="/img/cabin.jpg" alt="Interiorul cabinei unui avion" fill sizes="(max-width: 860px) 100vw, 50vw" />
        </div>
      </div>

      <div className="wrap band" id="ajutor">
        <div className="faq">
          <div>
            <h2>Întrebări frecvente</h2>
            <p className="mut" style={{ marginTop: 16 }}>Nu ai găsit răspunsul? Sună-ne la <span className="nw">+373 22 555 000</span> sau scrie la ajutor@avion.example.</p>
          </div>
          <div>
            {FAQ.map(([q, a], i) => (
              <details key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
