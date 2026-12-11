"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CITY, eur, rng, seedOf } from "@/lib/data";
import { CABIN_OPTS, EXTRA_OPTS, HOLD_OPTS, INSURANCE_PER_PAX, PROMO } from "@/lib/booking";
import { BOOKING_KEY, StepActions, useBooking } from "./BookingProvider";
import { contactValid, paxValid } from "./Travellers";

const METHODS = [
  { k: "card", n: "Card bancar", sub: "Visa, Mastercard, Maestro" },
  { k: "apple", n: "Apple Pay", sub: "Confirmi cu Face ID sau Touch ID" },
  { k: "google", n: "Google Pay", sub: "Confirmi din telefon" },
  { k: "transfer", n: "Transfer bancar", sub: "Pentru companii, factură în 24 de ore" },
] as const;

export default function Payment() {
  const { st, set, s, it, types, price, qs } = useBooking();
  const router = useRouter();
  const [err, setErr] = useState("");
  const [promoIn, setPromoIn] = useState(st.promo);
  const [promoMsg, setPromoMsg] = useState("");
  const travellersOk = st.pax.every(paxValid) && contactValid(st.mail, st.tel);

  const applyPromo = () => {
    const code = promoIn.trim().toUpperCase();
    if (PROMO[code]) { set({ promo: code, promoOk: true }); setPromoMsg(`Codul ${code} a fost aplicat.`); }
    else { set({ promo: "", promoOk: false }); setPromoMsg("Codul nu este valid."); }
  };

  const pay = () => {
    setErr("");
    if (!travellersOk) return setErr("Datele călătorilor nu sunt complete. Întoarce-te la pasul 3.");
    if (st.billing.type === "pj" && (!st.billing.company.trim() || !/^\d{13}$/.test(st.billing.idno))) return setErr("Completează denumirea companiei și IDNO-ul (13 cifre).");
    if (!st.terms) return setErr("Bifează acceptarea condițiilor ca să continui.");
    const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const r = rng(seedOf(st.mail + Date.now()));
    const pnr = Array.from({ length: 6 }, () => A[Math.floor(r() * 32)]).join("");
    try {
      sessionStorage.setItem(BOOKING_KEY, JSON.stringify({ pnr, s, it, pax: st.pax, mail: st.mail, total: price.total, fareName: price.pkg.n, pay: st.pay }));
    } catch {}
    router.push("/confirmare");
  };

  const bagsLine = (pi: number) => {
    const b = st.bags[pi][0];
    const parts = [CABIN_OPTS.find((o) => o.k === b.cabin)!.n];
    if (b.hold !== "none") parts.push(`cală ${HOLD_OPTS.find((o) => o.k === b.hold)!.n}`);
    for (const e of b.extras) parts.push(EXTRA_OPTS.find((o) => o.k === e)!.n.toLowerCase());
    return parts.join(", ");
  };

  return (
    <>
      <div className="box">
        <h2>Verifică și plătește</h2>
        <div className="review">
          <div><small className="mut">Zbor</small>{CITY[s.from].name} — {CITY[s.to].name}, {it.al.name}</div>
          <div><small className="mut">Pachet</small>{price.pkg.n}</div>
          {types.map((t, i) => (
            <div key={i}><small className="mut">Călătorul {i + 1}</small>{st.pax[i].fn || st.pax[i].ln ? `${st.pax[i].fn} ${st.pax[i].ln}` : <span className="err" style={{ margin: 0 }}>necompletat</span>}{t !== "Bebeluș" && <span className="mut" style={{ display: "block", fontSize: 14 }}>{bagsLine(i)}</span>}</div>
          ))}
        </div>
        {!travellersOk && <p className="err">Lipsesc date despre călători. <Link className="lnk" href={`/rezervare/calatori?${qs}`}>Completează-le</Link></p>}
      </div>

      <div className="box">
        <h3 style={{ marginBottom: 14 }}>Metoda de plată</h3>
        <div className="pm">
          {METHODS.map((m) => (
            <label key={m.k}>
              <input type="radio" name="pay" checked={st.pay === m.k} onChange={() => set({ pay: m.k })} />
              <span>{m.n}<br /><small className="mut">{m.sub}</small></span>
            </label>
          ))}
        </div>
        {st.pay === "card" && (
          <div className="cardbox" aria-label="Formular securizat al băncii (previzualizare)">
            <div className="cf wide"><small>Numărul cardului</small><span>•••• •••• •••• ••••</span></div>
            <div className="cf"><small>Expiră</small><span>LL / AA</span></div>
            <div className="cf"><small>CVV</small><span>•••</span></div>
            <p className="note" style={{ gridColumn: "1/-1", margin: 0 }}>Aceste câmpuri le afișează procesatorul de plăți al băncii, într-un formular securizat 3-D Secure. În prototip nu se introduc date de card.</p>
          </div>
        )}
        {st.pay === "transfer" && <p className="note" style={{ marginTop: 12 }}>Locurile se rezervă 24 de ore. Biletele se emit după ce primim plata.</p>}
      </div>

      <div className="box">
        <h3 style={{ marginBottom: 14 }}>Date de facturare</h3>
        <div className="seg2" role="group" aria-label="Tip factură">
          <button aria-pressed={st.billing.type === "pf"} onClick={() => set((o) => ({ billing: { ...o.billing, type: "pf" } }))}>Persoană fizică</button>
          <button aria-pressed={st.billing.type === "pj"} onClick={() => set((o) => ({ billing: { ...o.billing, type: "pj" } }))}>Companie</button>
        </div>
        {st.billing.type === "pj" ? (
          <div className="grid2">
            <label className="in">Denumirea companiei<input value={st.billing.company} onChange={(e) => set((o) => ({ billing: { ...o.billing, company: e.target.value } }))} /></label>
            <label className="in">IDNO<input inputMode="numeric" maxLength={13} value={st.billing.idno} onChange={(e) => set((o) => ({ billing: { ...o.billing, idno: e.target.value.replace(/\D/g, "") } }))} /></label>
            <label className="in" style={{ gridColumn: "1/-1" }}>Adresa juridică<input value={st.billing.address} onChange={(e) => set((o) => ({ billing: { ...o.billing, address: e.target.value } }))} /></label>
          </div>
        ) : (
          <p className="mut" style={{ margin: 0 }}>Factura vine pe numele primului călător, la {st.mail || "adresa de email"}.</p>
        )}
      </div>

      <div className="box">
        <label className="ck" style={{ alignItems: "flex-start" }}>
          <input type="checkbox" checked={st.insurance} onChange={(e) => set({ insurance: e.target.checked })} style={{ marginTop: 4 }} />
          <span>Asigurare de călătorie<br /><small className="mut">Anulare din motive medicale, bagaj pierdut și întârzieri peste 4 ore. Prețul e de persoană.</small></span>
          <span>+{eur(INSURANCE_PER_PAX)}</span>
        </label>
        <div className="promo">
          <label className="in" style={{ flex: 1 }}>Cod promoțional<input value={promoIn} placeholder="Ex: AVION10" onChange={(e) => setPromoIn(e.target.value)} /></label>
          <button className="btn out" onClick={applyPromo}>Aplică</button>
        </div>
        {promoMsg && <p className={st.promoOk ? "note" : "err"} style={{ marginTop: 8 }}>{promoMsg}</p>}
      </div>

      <div className="box">
        <label className="ck"><input type="checkbox" checked={st.terms} onChange={(e) => set({ terms: e.target.checked })} /><span>Accept condițiile pachetului, regulile companiei aeriene și politica de confidențialitate</span></label>
        <p className="note" style={{ marginTop: 10 }}>Prototip: nu se procesează nicio plată.</p>
        {err && <p className="err" role="alert">{err}</p>}
      </div>
      <StepActions back="/rezervare/calatori" nextLabel={`Plătește ${eur(price.total)}`} onNext={pay} />
    </>
  );
}
