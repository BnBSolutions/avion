"use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { CITY, eur, fmtDate, fromQuery, generate, hm, photo, type Itinerary, type Search } from "@/lib/data";
import { initialState, paxTypes, priceBreakdown, type BookingState } from "@/lib/booking";

export const BOOKING_KEY = "avion-booking";

type Ctx = {
  s: Search;
  it: Itinerary;
  st: BookingState;
  set: (p: Partial<BookingState> | ((o: BookingState) => Partial<BookingState>)) => void;
  qs: string;
  types: string[];
  price: ReturnType<typeof priceBreakdown>;
};
const BookingCtx = createContext<Ctx | null>(null);
export const useBooking = () => useContext(BookingCtx)!;

export const STEPS = [
  { href: "/rezervare", label: "Pachet" },
  { href: "/rezervare/bagaje", label: "Bagaje" },
  { href: "/rezervare/calatori", label: "Călători" },
  { href: "/rezervare/plata", label: "Plată" },
];

export default function BookingProvider({ children }: { children: React.ReactNode }) {
  const q = useSearchParams();
  const path = usePathname().replace(/\/$/, "");
  const qs = q.toString();
  const s = useMemo(() => fromQuery(new URLSearchParams(qs)), [qs]);
  const it = useMemo(() => generate(s).find((x) => x.id === Number(q.get("f"))) ?? null, [s, q]);
  const key = `avion-bk:${qs}`;
  const [st, setSt] = useState<BookingState | null>(null);

  useEffect(() => {
    if (!it) return;
    let saved: BookingState | null = null;
    try { saved = JSON.parse(sessionStorage.getItem(key) || "null"); } catch {}
    setSt(saved ?? initialState(s, it.legs.length));
  }, [key, it, s]);
  useEffect(() => {
    if (st) try { sessionStorage.setItem(key, JSON.stringify(st)); } catch {}
  }, [st, key]);

  if (!it) {
    return (
      <div className="wrap band">
        <h1>Zborul nu mai este disponibil</h1>
        <p className="mut">Întoarce-te la căutare și alege alt zbor.</p>
        <Link className="btn" href="/">Caută zboruri</Link>
      </div>
    );
  }
  if (!st) return <div className="skip" />;

  const price = priceBreakdown(it, s, st);
  const set: Ctx["set"] = (p) => setSt((o) => (o ? { ...o, ...(typeof p === "function" ? p(o) : p) } : o));
  const types = paxTypes(s);
  const idx = Math.max(0, STEPS.findIndex((x) => x.href === path));

  return (
    <BookingCtx.Provider value={{ s, it, st, set, qs, types, price }}>
      <div className="wrap">
        <nav className="steps" aria-label="Pașii rezervării">
          {STEPS.map((x, i) => (
            <span key={x.href} style={{ display: "contents" }}>
              {i > 0 && <em />}
              {i < idx ? (
                <Link className="dn" href={`${x.href}?${qs}`}>{i + 1}. {x.label}</Link>
              ) : (
                <span className={i === idx ? "on" : ""} aria-current={i === idx ? "step" : undefined}>{i + 1}. {x.label}</span>
              )}
            </span>
          ))}
        </nav>
        <div className="bk">
          <div>{children}</div>
          <Summary />
        </div>
      </div>
    </BookingCtx.Provider>
  );
}

function Summary() {
  const { s, it, price, types, st } = useBooking();
  return (
    <aside className="box sum">
      <div className="ph"><Image src={photo(s.to)} alt="" fill sizes="360px" /></div>
      <h3>{CITY[s.from].name} — {CITY[s.to].name}</h3>
      <p className="mut" style={{ margin: "8px 0 16px", fontSize: 15 }}>
        {it.legs.map((l) => <span key={l.fn + l.date} style={{ display: "block" }}>{fmtDate(l.date)}, {hm(l.dep)}–{hm(l.arr)} · {l.fn}</span>)}
        {it.al.name}{it.legs[0].via ? `, escală în ${CITY[it.legs[0].via].name}` : ", zbor direct"}
      </p>
      <div className="r"><span>Bilete, {types.length} călători</span><span className="nw">{eur(price.tickets)}</span></div>
      <div className="r"><span>Pachet {price.pkg.n}</span><span className="nw">{price.pkgSum ? eur(price.pkgSum) : "inclus"}</span></div>
      <div className="r"><span>Bagaje suplimentare</span><span className="nw">{price.bags ? eur(price.bags) : "–"}</span></div>
      {st.insurance && <div className="r"><span>Asigurare de călătorie</span><span className="nw">{eur(price.insurance)}</span></div>}
      <div className="r"><span>Taxă de serviciu</span><span className="nw">{eur(price.fee)}</span></div>
      {price.discount > 0 && <div className="r" style={{ color: "var(--ok)" }}><span>Cod {st.promo.toUpperCase()}</span><span className="nw">−{eur(price.discount)}</span></div>}
      <div className="r tot"><span>Total</span><b className="nw">{eur(price.total)}</b></div>
      <p className="note" style={{ margin: "8px 0 0" }}>Include toate taxele aeroportuare.</p>
    </aside>
  );
}

// Bara de jos pe telefon + butoanele de navigare între pași.
export function StepActions({ back, next, nextLabel, onNext }: { back?: string; next?: string; nextLabel: string; onNext?: () => boolean | void }) {
  const { qs, price } = useBooking();
  const go = (e: React.MouseEvent) => {
    if (onNext && onNext() === false) e.preventDefault();
  };
  const Next = next ? (
    <Link className="btn" href={`${next}?${qs}`} onClick={go}>{nextLabel}</Link>
  ) : (
    <button className="btn" onClick={() => onNext?.()}>{nextLabel}</button>
  );
  return (
    <>
      <div className="acts">
        {back ? <Link className="btn out" href={back.startsWith("/zboruri") ? back : `${back}?${qs}`}>Înapoi</Link> : <span />}
        {Next}
      </div>
      <div className="mbar">
        <div><small className="mut">Total</small><br /><b>{eur(price.total)}</b></div>
        {next ? <Link className="btn" href={`${next}?${qs}`} onClick={go}>Continuă</Link> : <button className="btn" onClick={() => onNext?.()}>Plătește</button>}
      </div>
    </>
  );
}
