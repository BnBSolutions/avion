"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { eur, fmtDate, hm, photo, type Itinerary, type Search } from "@/lib/data";
import { BOOKING_KEY } from "./booking/BookingProvider";
import { useToast } from "./Toast";

type Saved = { pnr: string; s: Search; it: Itinerary; pax: { fn: string; ln: string }[]; mail: string; total: number; fareName: string };

export default function Confirmation() {
  const [b, setB] = useState<Saved | null | undefined>(undefined);
  const toast = useToast();
  useEffect(() => {
    try { setB(JSON.parse(sessionStorage.getItem(BOOKING_KEY) || "null")); } catch { setB(null); }
  }, []);

  if (b === undefined) return <div className="wrap band skip" />;
  if (!b) {
    return (
      <div className="wrap band">
        <h1>Nu am găsit nicio rezervare</h1>
        <p className="mut">Începe o căutare nouă ca să rezervi un zbor.</p>
        <Link className="btn" href="/">Caută zboruri</Link>
      </div>
    );
  }
  const l = b.it.legs[0], r = b.it.legs[1];
  const copy = () => navigator.clipboard?.writeText(b.pnr).then(() => toast("Cod copiat"), () => toast(`Codul tău: ${b.pnr}`));
  return (
    <div className="wrap band">
      <p className="kick">Rezervare confirmată</p>
      <h1 style={{ marginBottom: 14 }}>Drum bun, {b.pax[0]?.fn}</h1>
      <p className="mut" style={{ margin: "0 0 36px" }}>Biletele electronice și chitanța pleacă acum către {b.mail}.</p>
      <div className="ticket">
        <div className="ph" style={{ position: "relative", minHeight: 160 }}><Image src={photo(b.s.to)} alt="" fill sizes="(max-width: 820px) 100vw, 200px" /></div>
        <div className="a">
          <div className="big"><span>{l.a}</span><i /><span>{l.b}</span></div>
          <div className="kv">
            <div><small>Plecare</small>{fmtDate(l.date)}, {hm(l.dep)}</div>
            <div><small>Zbor</small>{l.fn}</div>
            <div><small>Companie</small>{b.it.al.name}</div>
            {r && <div><small>Întoarcere</small>{fmtDate(r.date)}, {hm(r.dep)}</div>}
          </div>
          <div className="kv">
            <div><small>Călători</small>{b.pax.map((p) => `${p.fn} ${p.ln}`).join(", ")}</div>
            <div><small>Tarif</small>{b.fareName}</div>
          </div>
        </div>
        <div className="b">
          <small style={{ color: "#ffffff88" }}>Cod rezervare</small>
          <div className="pnr">{b.pnr}</div>
          <small style={{ color: "#ffffff88" }}>Total plătit</small>
          <span className="serif" style={{ fontSize: 30, fontWeight: 600 }}>{eur(b.total)}</span>
          <button className="btn" style={{ marginTop: 8 }} onClick={copy}>Copiază codul</button>
        </div>
      </div>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 32 }}>
        <Link className="btn" href="/">Caută alt zbor</Link>
        <Link className="btn out" href="/plecari">Tabloul plecărilor</Link>
      </div>
      <p className="note" style={{ marginTop: 18 }}>Prototip: rezervarea nu este reală.</p>
    </div>
  );
}
