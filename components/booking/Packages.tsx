"use client";
import { eur, toQuery } from "@/lib/data";
import { PACKAGES, PACKAGE_ROWS } from "@/lib/booking";
import { StepActions, useBooking } from "./BookingProvider";

export default function Packages() {
  const { st, set, s, types, it } = useBooking();
  const seats = types.filter((t) => t !== "Bebeluș").length;
  const col = PACKAGES.findIndex((p) => p.k === st.pkg) + 1;
  return (
    <>
      <div className="box">
        <h2>Alege pachetul</h2>
        <p className="mut" style={{ margin: "10px 0 0" }}>
          Prețul pachetului se adaugă pentru fiecare călător și fiecare zbor. Pentru {seats} {seats === 1 ? "călător" : "călători"} și {it.legs.length} {it.legs.length === 1 ? "zbor" : "zboruri"}.
        </p>
        <div className="pkgs">
          {PACKAGES.map((p) => (
            <button key={p.k} className="pkg" aria-pressed={st.pkg === p.k} onClick={() => set({ pkg: p.k })}>
              {p.tag && <span className="ptag">{p.tag}</span>}
              <span className="n">{p.n}</span>
              <span className="mut" style={{ fontSize: 15 }}>{p.lead}</span>
              <span className="pp">{p.add ? `+${eur(p.add)}` : "Inclus"}<small>{p.add ? " de persoană, pe zbor" : " în prețul biletului"}</small></span>
              <span className="pick">{st.pkg === p.k ? "Ales" : "Alege"}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="box">
        <h3 style={{ marginBottom: 14 }}>Ce include fiecare pachet</h3>
        <div className="scroll">
          <table className="cmp">
            <thead><tr><th></th>{PACKAGES.map((p, i) => <th key={p.k} className={i + 1 === col ? "on" : ""}>{p.n}</th>)}</tr></thead>
            <tbody>
              {PACKAGE_ROWS.map((r) => (
                <tr key={r[0]}><td>{r[0]}</td>{r.slice(1).map((v, i) => <td key={i} className={`${i + 1 === col ? "on" : ""}${v === "–" ? " no" : ""}`}>{v}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <StepActions back={`/zboruri?${toQuery(s)}`} next="/rezervare/bagaje" nextLabel="Continuă la bagaje" />
    </>
  );
}
