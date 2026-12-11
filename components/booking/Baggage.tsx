"use client";
import { CITY, eur } from "@/lib/data";
import { CABIN_OPTS, EXTRA_OPTS, HOLD_OPTS, bagPrice, includesHold23, includesTrolley, type LegBags } from "@/lib/booking";
import { StepActions, useBooking } from "./BookingProvider";

export default function Baggage() {
  const { st, set, it, types } = useBooking();
  const legs = st.sameReturn ? [0] : it.legs.map((_, i) => i);

  const update = (pi: number, li: number, p: Partial<LegBags>) =>
    set((o) => ({
      bags: o.bags.map((perPax, i) =>
        i !== pi ? perPax : perPax.map((b, j) => (j === li || (o.sameReturn && li === 0) ? { ...b, ...p } : b)),
      ),
    }));

  const label = (li: number) => {
    const l = it.legs[li];
    return st.sameReturn && it.legs.length > 1 ? "Dus și întors" : `${CITY[l.a].name} → ${CITY[l.b].name}`;
  };

  const optPrice = (base: number, included: boolean) => (included ? "Inclus" : base ? `+${eur(base)}` : "Gratuit");

  return (
    <>
      <div className="box">
        <h2>Bagaje</h2>
        <p className="mut" style={{ margin: "10px 0 0" }}>
          Adaugă acum bagajele: la aeroport costă de obicei de două ori mai mult. Pachetul {st.pkg === "basic" ? "Basic include doar geanta mică" : st.pkg === "std" ? "Standard include deja trollerul de 10 kg" : "Flex include trollerul și 23 kg în cală"}.
        </p>
        {it.legs.length > 1 && (
          <label className="ck" style={{ marginTop: 12 }}>
            <input type="checkbox" checked={st.sameReturn} onChange={(e) => set((o) => ({ sameReturn: e.target.checked, bags: e.target.checked ? o.bags.map((p) => p.map(() => ({ ...p[0], extras: [...p[0].extras] }))) : o.bags }))} />
            <span>Aceleași bagaje la întoarcere</span>
          </label>
        )}
      </div>

      {types.map((t, pi) =>
        t === "Bebeluș" ? null : (
          <div className="box" key={pi}>
            <div className="bhead">
              <h3>{st.pax[pi]?.fn ? `${st.pax[pi].fn} ${st.pax[pi].ln}` : `Călătorul ${pi + 1}`} <span className="mut" style={{ fontFamily: "var(--sans)", fontSize: 15 }}>· {t}</span></h3>
              <span className="mut nw">{eur(st.bags[pi].reduce((x, b) => x + bagPrice(b, st.pkg), 0))}</span>
            </div>
            {legs.map((li) => {
              const b = st.bags[pi][li];
              return (
                <div className="bleg" key={li}>
                  {legs.length > 1 || it.legs.length > 1 ? <p className="kick" style={{ margin: "18px 0 10px" }}>{label(li)}</p> : null}
                  <h4 className="bt">Bagaj de mână</h4>
                  <div className="opts two">
                    {CABIN_OPTS.map((o) => {
                      const inc = o.k === "trolley" && includesTrolley(st.pkg);
                      return (
                        <button key={o.k} className="opt" aria-pressed={b.cabin === o.k} onClick={() => update(pi, li, { cabin: o.k })}>
                          <BagIcon kind={o.k} />
                          <span className="on">{o.n}</span>
                          <small>{o.sub}</small>
                          <span className="op">{optPrice(o.price, inc || o.price === 0)}</span>
                        </button>
                      );
                    })}
                  </div>
                  <h4 className="bt">Bagaj de cală</h4>
                  <div className="opts four">
                    {HOLD_OPTS.map((o) => {
                      const inc = includesHold23(st.pkg) && (o.k === "23" || o.k === "20");
                      const extra = includesHold23(st.pkg) && o.k === "32" ? 55 - 38 : o.price;
                      return (
                        <button key={o.k} className="opt" aria-pressed={b.hold === o.k} onClick={() => update(pi, li, { hold: o.k })}>
                          <BagIcon kind={o.k === "none" ? "none" : "hold"} />
                          <span className="on">{o.n}</span>
                          {o.sub && <small>{o.sub}</small>}
                          <span className="op">{o.k === "none" ? "–" : optPrice(extra, inc)}</span>
                        </button>
                      );
                    })}
                  </div>
                  <h4 className="bt">Bagaje speciale</h4>
                  <div className="xlist">
                    {EXTRA_OPTS.map((o) => (
                      <label className="ck" key={o.k}>
                        <input type="checkbox" checked={b.extras.includes(o.k)} onChange={() => update(pi, li, { extras: b.extras.includes(o.k) ? b.extras.filter((x) => x !== o.k) : [...b.extras, o.k] })} />
                        <span>{o.n}<br /><small className="mut">{o.sub}</small></span>
                        <span>{o.price ? `+${eur(o.price)}` : "Gratuit"}</span>
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ),
      )}
      {types.includes("Bebeluș") && <p className="note" style={{ margin: "0 0 18px" }}>Pentru bebeluși, un cărucior și un scaun auto se transportă gratuit. Îi anunțăm noi pe cei de la compania aeriană.</p>}
      <StepActions back="/rezervare" next="/rezervare/calatori" nextLabel="Continuă la date călători" />
    </>
  );
}

function BagIcon({ kind }: { kind: "small" | "trolley" | "hold" | "none" }) {
  const p = { width: 34, height: 34, viewBox: "0 0 40 40", fill: "none", stroke: "currentColor", strokeWidth: 1.4, "aria-hidden": true };
  if (kind === "small") return <svg {...p}><rect x="9" y="14" width="22" height="16" rx="2" /><path d="M15 14v-3h10v3" /></svg>;
  if (kind === "trolley") return <svg {...p}><rect x="11" y="10" width="18" height="22" rx="2" /><path d="M16 10V5h8v5M15 32v3M25 32v3M15 17h10" /></svg>;
  if (kind === "hold") return <svg {...p}><rect x="8" y="9" width="24" height="25" rx="3" /><path d="M16 9V5h8v4M14 15v13M20 15v13M26 15v13" /></svg>;
  return <svg {...p}><circle cx="20" cy="20" r="11" /><path d="M12 28 28 12" /></svg>;
}
