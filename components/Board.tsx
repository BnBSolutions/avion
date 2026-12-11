"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { AIRLINES, CITIES, hm, rng, seedOf, today, ymd } from "@/lib/data";

type Row = { m: number; t: string; city: string; fn: string; al: string; place: string; st: [string, string] };

function rows(mode: "dep" | "arr", count: number, now: Date): Row[] {
  const r = rng(seedOf(ymd(today()) + mode));
  const nm = now.getHours() * 60 + now.getMinutes();
  const dests = CITIES.filter((c) => c.code !== "KIV");
  return Array.from({ length: count }, (_, i) => {
    const c = dests[Math.floor(r() * dests.length)];
    const al = AIRLINES[Math.floor(r() * AIRLINES.length)];
    const t = Math.round((nm - 20 + i * (25 + r() * 25)) / 5) * 5;
    const dt = t - nm;
    const st: [string, string] =
      dt < -5 ? ["gn", mode === "dep" ? "Decolat" : "Aterizat"]
      : dt < 25 ? ["br", mode === "dep" ? "Îmbarcare" : "Aterizează"]
      : r() < 0.15 ? ["dl", `Întârziat ${10 + Math.floor(r() * 5) * 10} min`]
      : ["ok", "La timp"];
    return {
      m: t, t: hm(((t % 1440) + 1440) % 1440), city: c.name, fn: `${al.code} ${100 + Math.floor(r() * 899)}`, al: al.name,
      place: mode === "dep" ? `Poarta ${1 + Math.floor(r() * 12)}` : `Banda ${1 + Math.floor(r() * 4)}`, st,
    };
  }).sort((x, y) => x.m - y.m);
}

export default function Board({ full = false }: { full?: boolean }) {
  const [mode, setMode] = useState<"dep" | "arr">("dep");
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);
  const list = now ? rows(mode, full ? 14 : 6, now) : [];
  return (
    <div className="board">
      <div className="top">
        <div>
          {!full && <p className="kick" style={{ color: "#ffffff90" }}>Aeroportul Chișinău, acum</p>}
          <h2>{mode === "dep" ? "Plecări" : "Sosiri"}</h2>
        </div>
        <div style={{ display: "flex", gap: 28, alignItems: "end", flexWrap: "wrap" }}>
          <div className="tabs">
            <button aria-pressed={mode === "dep"} onClick={() => setMode("dep")}>Plecări</button>
            <button aria-pressed={mode === "arr"} onClick={() => setMode("arr")}>Sosiri</button>
          </div>
          <span className="clock">{now ? hm(now.getHours() * 60 + now.getMinutes()) : " "}</span>
        </div>
      </div>
      <div className="scroll">
        <table>
          <thead>
            <tr><th>Ora</th><th>{mode === "dep" ? "Destinație" : "Din"}</th><th className="hm">Zbor</th><th className="hm">Companie</th><th>{mode === "dep" ? "Poartă" : "Bagaje"}</th><th>Stare</th></tr>
          </thead>
          <tbody>
            {list.map((r, i) => (
              <tr key={i}>
                <td className="t">{r.t}</td><td className="c">{r.city}</td><td className="hm">{r.fn}</td><td className="hm">{r.al}</td><td>{r.place}</td>
                <td><span className={`st ${r.st[0]}`}>{r.st[1]}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!full && <p style={{ margin: "22px 0 0" }}><Link className="lnk" href="/plecari" style={{ color: "#fff" }}>Tot tabloul de azi</Link></p>}
    </div>
  );
}
