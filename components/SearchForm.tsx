"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CITIES, CITY, CABIN_LABEL, addDays, defaultSearch, fmtDate, parseDate, today, toQuery, ymd, type Cabin, type Search } from "@/lib/data";

const KEY = "avion-search";
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export function loadSearch(): Search {
  const d = defaultSearch();
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "null");
    if (v && CITY[v.from] && CITY[v.to] && parseDate(v.dep) >= today()) return { ...d, ...v };
  } catch {}
  return d;
}
export function saveSearch(s: Search) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {}
}

function CityField({ id, label, value, onPick, children }: { id: string; label: string; value: string; onPick: (c: string) => void; children?: React.ReactNode }) {
  const [q, setQ] = useState<string | null>(null);
  const [hl, setHl] = useState(0);
  const open = q !== null;
  const items = open ? CITIES.filter((c) => !q || norm(`${c.name} ${c.code} ${c.country}`).includes(norm(q))).slice(0, 8) : [];
  const pick = (c: string) => { onPick(c); setQ(null); };
  const city = CITY[value];
  return (
    <div className="fld">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        placeholder="Oraș"
        value={open ? q : city?.name ?? ""}
        onFocus={(e) => { setQ(""); setHl(0); e.currentTarget.select(); }}
        onChange={(e) => { setQ(e.target.value); setHl(0); }}
        onBlur={() => setTimeout(() => setQ(null), 150)}
        onKeyDown={(e) => {
          if (!open || !items.length) return;
          if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setHl((h) => (h + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length); }
          else if (e.key === "Enter") { e.preventDefault(); pick(items[hl].code); }
          else if (e.key === "Escape") setQ(null);
        }}
        role="combobox"
        aria-expanded={open}
        aria-controls={`${id}-ac`}
        autoComplete="off"
      />
      <small>{city ? `${city.code}, ${city.country}` : " "}</small>
      {open && (
        <div className="ac" id={`${id}-ac`} role="listbox">
          {items.length ? items.map((c, i) => (
            <button type="button" key={c.code} className={i === hl ? "hl" : ""} onMouseDown={(e) => { e.preventDefault(); pick(c.code); }}>
              <b>{c.code}</b><span>{c.name}<br /><small className="mut">{c.country}</small></span>
            </button>
          )) : <p className="mut" style={{ padding: "14px 16px", margin: 0 }}>Niciun oraș găsit</p>}
        </div>
      )}
      {children}
    </div>
  );
}

export default function SearchForm() {
  const router = useRouter();
  const [s, setS] = useState<Search | null>(null);
  const [pax, setPax] = useState(false);
  const [err, setErr] = useState("");
  const paxRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setS(loadSearch()); }, []);
  useEffect(() => {
    if (!pax) return;
    const close = (e: MouseEvent) => { if (!paxRef.current?.contains(e.target as Node)) setPax(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [pax]);

  const up = (p: Partial<Search>) => setS((o) => (o ? { ...o, ...p } : o));

  const go = (next?: Search) => {
    const v = next ?? s;
    if (!v) return;
    if (v.from === v.to) return setErr("Alege orașe diferite pentru plecare și destinație.");
    if (v.trip === "rt" && v.ret < v.dep) return setErr("Data întoarcerii trebuie să fie după plecare.");
    setErr("");
    saveSearch(v);
    router.push(`/zboruri?${toQuery(v)}`);
  };

  const n = s ? s.adt + s.chd + s.inf : 0;
  const step = (k: "adt" | "chd" | "inf", d: number) => {
    if (!s) return;
    const v = s[k] + d;
    const next = { ...s, [k]: v };
    if (next.inf > next.adt) next.inf = next.adt;
    setS(next);
  };
  const can = (k: "adt" | "chd" | "inf", d: number) => {
    if (!s) return false;
    const v = s[k] + d;
    if (v < (k === "adt" ? 1 : 0) || v > 9) return false;
    if (k === "inf" && v > s.adt) return false;
    if (d > 0 && k !== "inf" && s.adt + s.chd >= 9) return false;
    return true;
  };

  return (
    <div className="wrap dock">
      <form className="search" onSubmit={(e) => { e.preventDefault(); go(); }} autoComplete="off">
        <div className="trip" role="group" aria-label="Tip călătorie">
          <button type="button" aria-pressed={s?.trip !== "ow"} onClick={() => up({ trip: "rt" })}>Dus-întors</button>
          <button type="button" aria-pressed={s?.trip === "ow"} onClick={() => up({ trip: "ow" })}>Doar dus</button>
        </div>
        <div className="fields">
          <CityField id="from" label="De unde" value={s?.from ?? ""} onPick={(c) => up({ from: c })}>
            <button type="button" className="swap" aria-label="Inversează orașele" onClick={() => s && up({ from: s.to, to: s.from })}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7" /></svg>
            </button>
          </CityField>
          <CityField id="to" label="Spre" value={s?.to ?? ""} onPick={(c) => up({ to: c })} />
          <div className="fld">
            <label htmlFor="dep">Plecare</label>
            <input type="date" id="dep" value={s?.dep ?? ""} min={s ? ymd(today()) : undefined}
              onChange={(e) => { if (!s || !e.target.value) return; const dep = e.target.value; up({ dep, ret: s.ret < dep ? ymd(addDays(parseDate(dep), 7)) : s.ret }); }} />
            <small>{s ? fmtDate(s.dep, { weekday: "long" }) : " "}</small>
          </div>
          <div className="fld" style={{ opacity: s?.trip === "ow" ? 0.35 : 1 }}>
            <label htmlFor="ret">Întoarcere</label>
            <input type="date" id="ret" value={s?.ret ?? ""} min={s?.dep} disabled={s?.trip === "ow"} onChange={(e) => e.target.value && up({ ret: e.target.value })} />
            <small>{s ? (s.trip === "ow" ? "doar dus" : fmtDate(s.ret, { weekday: "long" })) : " "}</small>
          </div>
          <div className="fld" ref={paxRef}>
            <span className="lb">Călători</span>
            <button type="button" className="val" aria-expanded={pax} onClick={() => setPax(!pax)}>{s ? `${n} ${n === 1 ? "călător" : "călători"}` : " "}</button>
            <small>{s ? CABIN_LABEL[s.cab] : " "}</small>
            {pax && s && (
              <div className="pop">
                {([["adt", "Adulți", "12+ ani"], ["chd", "Copii", "2–11 ani"], ["inf", "Bebeluși", "sub 2 ani, în brațe"]] as const).map(([k, l, sub]) => (
                  <div className="prow" key={k}>
                    <div>{l}<br /><small className="mut">{sub}</small></div>
                    <div className="step">
                      <button type="button" disabled={!can(k, -1)} onClick={() => step(k, -1)} aria-label={`Mai puțini: ${l}`}>−</button>
                      <b>{s[k]}</b>
                      <button type="button" disabled={!can(k, 1)} onClick={() => step(k, 1)} aria-label={`Mai mulți: ${l}`}>+</button>
                    </div>
                  </div>
                ))}
                <label className="in" htmlFor="cab" style={{ marginTop: 12 }}>Clasă
                  <select id="cab" value={s.cab} onChange={(e) => up({ cab: e.target.value as Cabin })}>
                    {(Object.keys(CABIN_LABEL) as Cabin[]).map((c) => <option key={c} value={c}>{CABIN_LABEL[c]}</option>)}
                  </select>
                </label>
                <button type="button" className="btn" style={{ width: "100%", marginTop: 16 }} onClick={() => setPax(false)}>Gata</button>
              </div>
            )}
          </div>
          <button className="btn go" type="submit">Caută</button>
        </div>
      </form>
      <div className="quick">
        <span className="mut">Des căutate:</span>
        {["LON", "PAR", "IST", "DXB", "JTR"].map((c) => (
          <button type="button" key={c} onClick={() => s && go({ ...s, to: c, from: s.from === c ? "KIV" : s.from })}>{CITY[c].name}</button>
        ))}
      </div>
      <p className="err" role="alert">{err}</p>
    </div>
  );
}
