"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CITY, DEALS, MORE_DEALS, addDays, defaultSearch, eur, parseDate, photo, seedOf, today, toQuery, ymd } from "@/lib/data";

export default function Destinations() {
  const [all, setAll] = useState(false);
  const [t, setT] = useState<Date | null>(null);
  useEffect(() => setT(today()), []);
  const list = all ? [...DEALS, ...MORE_DEALS] : DEALS;
  const href = (code: string) => {
    if (!t) return "/zboruri";
    const dep = ymd(addDays(t, 10 + (seedOf(code) % 30)));
    return `/zboruri?${toQuery({ ...defaultSearch(), from: "KIV", to: code, trip: "rt", dep, ret: ymd(addDays(parseDate(dep), 5)) })}`;
  };
  return (
    <div className="wrap band" id="destinatii">
      <div className="sh">
        <div>
          <p className="kick">Prețuri dus-întors din Chișinău, actualizate azi</p>
          <h2>Unde merită să zbori luna aceasta</h2>
        </div>
        <button className="lnk" style={{ background: "none", border: 0, borderBottom: "1px solid", padding: "0 0 2px" }} onClick={() => setAll(!all)}>
          {all ? "Mai puține" : "Toate destinațiile"}
        </button>
      </div>
      <div className="dest">
        {list.map((d, i) => (
          <Link key={d.code} href={href(d.code)} className="d">
            <Image src={photo(d.code)} alt={CITY[d.code].name} fill sizes={i === 0 ? "(max-width: 900px) 100vw, 50vw" : "(max-width: 520px) 100vw, (max-width: 900px) 50vw, 25vw"} priority={i === 0} />
            <div className="tx">
              <div>
                <h3>{CITY[d.code].name}</h3>
                <small>{CITY[d.code].country} · {d.note}</small>
              </div>
              <div className="pr">de la<b>{eur(d.price)}</b></div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
