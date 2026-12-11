"use client";
import { useState } from "react";
import { today, ymd } from "@/lib/data";
import type { Pax } from "@/lib/booking";
import { StepActions, useBooking } from "./BookingProvider";

const NAT = ["Republica Moldova", "România", "Ucraina", "Italia", "Germania", "Marea Britanie", "Altă țară"];

export const paxValid = (p: Pax) => !!(p.fn.trim() && p.ln.trim() && p.bd && p.docNo.trim() && p.docExp);
export const contactValid = (mail: string, tel: string) => /^\S+@\S+\.\S+$/.test(mail) && tel.replace(/\D/g, "").length >= 8;

export default function Travellers() {
  const { st, set, types } = useBooking();
  const [tried, setTried] = useState(false);
  const bad = (ok: boolean) => (tried && !ok ? true : undefined);
  const setP = (i: number, p: Partial<Pax>) => set((o) => ({ pax: o.pax.map((x, j) => (j === i ? { ...x, ...p } : x)) }));
  const mailOk = /^\S+@\S+\.\S+$/.test(st.mail);
  const telOk = st.tel.replace(/\D/g, "").length >= 8;
  const valid = st.pax.every(paxValid) && mailOk && telOk;

  return (
    <>
      <div className="box">
        <h2>Cine călătorește</h2>
        <p className="mut" style={{ margin: "10px 0 0" }}>Scrie numele exact ca în documentul de călătorie. Compania aeriană poate refuza îmbarcarea dacă numele diferă.</p>
      </div>
      {st.pax.map((p, i) => (
        <div className="box" key={i}>
          <div className="bhead">
            <h3>Călătorul {i + 1} <span className="mut" style={{ fontFamily: "var(--sans)", fontSize: 15 }}>· {types[i]}</span></h3>
            {tried && !paxValid(p) && <span className="err nw" style={{ margin: 0 }}>Date incomplete</span>}
          </div>
          <div className="seg2" role="group" aria-label="Titlu">
            <button aria-pressed={p.title === "dna"} onClick={() => setP(i, { title: "dna" })}>Dna</button>
            <button aria-pressed={p.title === "dl"} onClick={() => setP(i, { title: "dl" })}>Dl</button>
          </div>
          <div className="grid2">
            <label className="in">Prenume<input value={p.fn} aria-invalid={bad(!!p.fn.trim())} autoComplete="given-name" onChange={(e) => setP(i, { fn: e.target.value })} /></label>
            <label className="in">Nume<input value={p.ln} aria-invalid={bad(!!p.ln.trim())} autoComplete="family-name" onChange={(e) => setP(i, { ln: e.target.value })} /></label>
            <label className="in">Data nașterii<input type="date" value={p.bd} max={ymd(today())} aria-invalid={bad(!!p.bd)} onChange={(e) => setP(i, { bd: e.target.value })} /></label>
            <label className="in">Cetățenie<select value={p.nat} onChange={(e) => setP(i, { nat: e.target.value })}>{NAT.map((n) => <option key={n}>{n}</option>)}</select></label>
            <label className="in">Document<select value={p.doc} onChange={(e) => setP(i, { doc: e.target.value as Pax["doc"] })}><option value="pass">Pașaport</option><option value="id">Buletin de identitate</option></select></label>
            <label className="in">Numărul documentului<input value={p.docNo} aria-invalid={bad(!!p.docNo.trim())} onChange={(e) => setP(i, { docNo: e.target.value.toUpperCase() })} /></label>
            <label className="in">Valabil până la<input type="date" value={p.docExp} min={ymd(today())} aria-invalid={bad(!!p.docExp)} onChange={(e) => setP(i, { docExp: e.target.value })} /></label>
            <label className="ck" style={{ alignSelf: "end" }}><input type="checkbox" checked={p.assist} onChange={(e) => setP(i, { assist: e.target.checked })} /><span>Are nevoie de asistență specială</span></label>
          </div>
        </div>
      ))}
      <div className="box">
        <h3 style={{ marginBottom: 16 }}>Unde trimitem biletele</h3>
        <div className="grid2">
          <label className="in">Email<input type="email" value={st.mail} aria-invalid={bad(mailOk)} autoComplete="email" onChange={(e) => set({ mail: e.target.value.trim() })} /></label>
          <label className="in">Telefon<input type="tel" value={st.tel} aria-invalid={bad(telOk)} placeholder="+373" autoComplete="tel" onChange={(e) => set({ tel: e.target.value })} /></label>
        </div>
        <p className="note" style={{ marginTop: 12 }}>Pe acest număr primești SMS dacă zborul se schimbă.</p>
        {tried && !valid && <p className="err" role="alert">Completează câmpurile marcate.</p>}
      </div>
      <StepActions back="/rezervare/bagaje" next="/rezervare/plata" nextLabel="Continuă la plată" onNext={() => { setTried(true); return valid; }} />
    </>
  );
}
