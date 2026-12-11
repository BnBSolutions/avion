"use client";
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AIRLINES, CITY, addDays, dur, eur, fmtDate, fromQuery, generate, hm, parseDate, photo, today, toQuery, ymd, type Itinerary, type Leg } from "@/lib/data";

const TOD = [
  { k: "m", l: "Dimineața", a: 300, b: 720 },
  { k: "z", l: "Ziua", a: 720, b: 1080 },
  { k: "s", l: "Seara", a: 1080, b: 1440 },
  { k: "n", l: "Noaptea", a: 0, b: 300 },
];
type Sort = "best" | "cheap" | "fast";
type Filters = { stops: number[]; als: string[]; tod: string[]; max: number | null; bag: boolean };
const fresh = (): Filters => ({ stops: [], als: [], tod: [], max: null, bag: false });
const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

function LegRow({ l, it }: { l: Leg; it: Itinerary }) {
  const nd = Math.floor(l.arr / 1440);
  return (
    <div className="leg">
      <div className="al"><b>{it.al.name}</b>{l.fn}</div>
      <div className="ln">
        <div className="tm">{hm(l.dep)}<small>{CITY[l.a].name}</small></div>
        <div className="mid">{dur(l.d)}<div className="bar">{l.via && <i />}</div>{l.via ? `escală ${CITY[l.via].name}` : "direct"}</div>
        <div className="tm" style={{ textAlign: "right" }}>{hm(l.arr)}{nd > 0 && <sup> +{nd}</sup>}<small>{CITY[l.b].name}</small></div>
      </div>
    </div>
  );
}

export default function Results() {
  const q = useSearchParams();
  const router = useRouter();
  const s = useMemo(() => fromQuery(new URLSearchParams(q.toString())), [q]);
  const [F, setF] = useState<Filters>(fresh);
  const [sort, setSort] = useState<Sort>("best");
  const [open, setOpen] = useState(false);
  const [t, setT] = useState<Date | null>(null);
  useEffect(() => setT(today()), []);
  useEffect(() => setF(fresh()), [q]);

  const ret = s.trip === "rt" ? s.ret : null;
  const all = useMemo(() => generate(s), [s]);
  const n = s.adt + s.chd + s.inf;
  const minP = Math.floor(Math.min(...all.map((x) => x.price)) / 10) * 10;
  const maxP = Math.ceil(Math.max(...all.map((x) => x.price)) / 10) * 10;
  const max = F.max ?? maxP;

  const days = useMemo(() => {
    if (!t) return [];
    const gap = ret ? Math.round((parseDate(s.ret).getTime() - parseDate(s.dep).getTime()) / 864e5) : 0;
    const list = [-3, -2, -1, 0, 1, 2, 3].map((k) => ymd(addDays(parseDate(s.dep), k))).filter((d) => parseDate(d) >= t);
    const mins = list.map((d) => Math.min(...generate(s, d, ret ? ymd(addDays(parseDate(d), gap)) : null).map((x) => x.price)));
    const lo = Math.min(...mins);
    return list.map((d, i) => ({ d, p: mins[i], lo: mins[i] === lo, ret: ret ? ymd(addDays(parseDate(d), gap)) : s.ret }));
  }, [s, ret, t]);

  const list = all.filter(
    (x) =>
      (!F.stops.length || F.stops.includes(x.stops)) &&
      (!F.als.length || F.als.includes(x.al.code)) &&
      (!F.tod.length || TOD.some((o) => F.tod.includes(o.k) && x.legs[0].dep >= o.a && x.legs[0].dep < o.b)) &&
      x.price <= max + 0.5 &&
      (!F.bag || x.bag),
  );
  const mp = list.length ? Math.min(...list.map((x) => x.price)) : 1;
  const mt = list.length ? Math.min(...list.map((x) => x.tot)) : 1;
  const score = (x: Itinerary) => x.price / mp + (x.tot / mt) * 0.8 - (x.bag ? 0.15 : 0);
  const by: Record<Sort, (a: Itinerary, b: Itinerary) => number> = {
    best: (a, b) => score(a) - score(b),
    cheap: (a, b) => a.price - b.price,
    fast: (a, b) => a.tot - b.tot,
  };
  const top = (k: Sort) => (list.length ? [...list].sort(by[k])[0] : null);
  const cheapest = top("cheap"), fastest = top("fast");
  const airlines = AIRLINES.filter((a) => all.some((x) => x.al.code === a.code));
  const count = (f: (x: Itinerary) => boolean) => all.filter(f).length;

  return (
    <>
      <div className="rhead">
        <Image src={photo(s.to)} alt="" fill priority sizes="100vw" />
        <div className="wrap">
          <div>
            <h1 style={{ fontSize: "clamp(36px,5vw,60px)" }}>{CITY[s.from].name} — {CITY[s.to].name}</h1>
            <p suppressHydrationWarning>
              {fmtDate(s.dep, { weekday: "long", day: "numeric", month: "long" })}
              {ret ? ` până ${fmtDate(ret, { weekday: "long", day: "numeric", month: "long" })}` : ", doar dus"} · {n} {n === 1 ? "călător" : "călători"}
            </p>
          </div>
          <Link className="btn w" href="/">Modifică căutarea</Link>
        </div>
      </div>
      <div className="wrap">
        <div className="strip" role="group" aria-label="Prețuri pe zile">
          {days.map((d) => (
            <button key={d.d} aria-pressed={d.d === s.dep} onClick={() => router.replace(`/zboruri?${toQuery({ ...s, dep: d.d, ret: d.ret })}`, { scroll: false })}>
              <small>{fmtDate(d.d)}</small><b className={d.lo ? "lo" : ""}>{eur(d.p)}</b>
            </button>
          ))}
        </div>
        <div className="res">
          <aside className={`filters${open ? " open" : ""}`} aria-label="Filtre">
            <div>
              <h4>Escale</h4>
              {[[0, "Direct"], [1, "O escală"]].map(([v, l]) => (
                <label className="ck" key={v}>
                  <input type="checkbox" checked={F.stops.includes(v as number)} onChange={() => setF({ ...F, stops: toggle(F.stops, v as number) })} />
                  <span>{l}</span><span>{count((x) => x.stops === v)}</span>
                </label>
              ))}
            </div>
            <div>
              <h4>Ora plecării</h4>
              <div className="tchips">
                {TOD.map((o) => <button key={o.k} aria-pressed={F.tod.includes(o.k)} onClick={() => setF({ ...F, tod: toggle(F.tod, o.k) })}>{o.l}</button>)}
              </div>
            </div>
            <div>
              <h4>Preț maxim: {eur(max)}</h4>
              <input type="range" min={minP} max={maxP} step={10} value={max} aria-label="Preț maxim" onChange={(e) => setF({ ...F, max: Number(e.target.value) })} />
            </div>
            <div>
              <label className="ck"><input type="checkbox" checked={F.bag} onChange={(e) => setF({ ...F, bag: e.target.checked })} /><span>Bagaj de cală inclus</span></label>
            </div>
            <div>
              <h4>Companii</h4>
              {airlines.map((a) => (
                <label className="ck" key={a.code}>
                  <input type="checkbox" checked={F.als.includes(a.code)} onChange={() => setF({ ...F, als: toggle(F.als, a.code) })} />
                  <span>{a.name}</span><span>{count((x) => x.al.code === a.code)}</span>
                </label>
              ))}
            </div>
            <button className="btn out" onClick={() => setF(fresh())}>Resetează filtrele</button>
          </aside>
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 8, flexWrap: "wrap" }}>
              <span className="mut">{list.length} din {all.length} zboruri</span>
              <button className="btn out ftog" aria-expanded={open} style={{ minHeight: 44 }} onClick={() => setOpen(!open)}>Filtre</button>
            </div>
            <div className="sorts">
              {([["best", "Recomandat"], ["cheap", "Cel mai ieftin"], ["fast", "Cel mai rapid"]] as [Sort, string][]).map(([k, l]) => {
                const x = top(k);
                return (
                  <button key={k} aria-pressed={sort === k} onClick={() => setSort(k)}>
                    {l}<small>{x ? `${eur(x.price)} · ${dur((x.tot / x.legs.length) | 0)}` : "–"}</small>
                  </button>
                );
              })}
            </div>
            {list.length ? (
              [...list].sort(by[sort]).map((x) => (
                <article className="fl" key={x.id}>
                  <div className="legs">
                    {x.legs.map((l, i) => <LegRow key={i} l={l} it={x} />)}
                    <div className="meta">
                      <span>{x.bag ? "Bagaj de mână și cală 23 kg incluse" : "Geantă mică inclusă, troller contra cost"}</span>
                      {x.legs[0].via && <span>Escală de {dur(x.legs[0].lay)}</span>}
                    </div>
                  </div>
                  <div className="buy">
                    {x === cheapest ? <span className="tag">Cel mai ieftin</span> : x === fastest ? <span className="tag">Cel mai rapid</span> : null}
                    <div><div className="p">{eur(x.price)}</div><small className="mut">{n > 1 ? `total pentru ${n} călători` : "preț final"}</small></div>
                    <Link className="btn" href={`/rezervare?${toQuery(s, { f: String(x.id) })}`}>Alege</Link>
                  </div>
                </article>
              ))
            ) : (
              <div className="empty">
                <h3>Niciun zbor nu se potrivește filtrelor</h3>
                <p className="mut">Încearcă să renunți la unul dintre filtre.</p>
                <button className="btn out" onClick={() => setF(fresh())}>Resetează filtrele</button>
              </div>
            )}
            <p className="note" style={{ margin: "20px 0 80px" }}>Prototip: zborurile și prețurile sunt date demonstrative.</p>
          </div>
        </div>
      </div>
    </>
  );
}
