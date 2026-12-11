// Pachete, bagaje și calculul prețului pentru fluxul de rezervare (date demonstrative).
import type { Itinerary, Search } from "./data";

export type PackageKey = "basic" | "std" | "flex";
export const PACKAGES: { k: PackageKey; n: string; add: number; tag?: string; lead: string }[] = [
  { k: "basic", n: "Basic", add: 0, lead: "Doar biletul, pentru cine călătorește ușor." },
  { k: "std", n: "Standard", add: 32, tag: "Cel mai ales", lead: "Troller la bord și locul pe care îl alegi tu." },
  { k: "flex", n: "Flex", add: 69, lead: "Bagaj de cală, schimbări gratuite și prioritate." },
];
// Rândurile tabelului comparativ: [denumire, basic, standard, flex]
export const PACKAGE_ROWS: [string, string, string, string][] = [
  ["Geantă mică sub scaun (40×30×20 cm)", "✓", "✓", "✓"],
  ["Troller la bord, 10 kg", "–", "✓", "✓"],
  ["Bagaj de cală, 23 kg", "–", "–", "✓"],
  ["Alegerea locului", "Contra cost", "Gratuit", "Gratuit"],
  ["Îmbarcare prioritară", "–", "–", "✓"],
  ["Schimbarea datei", "–", "€45 + diferența", "Gratuit"],
  ["Anulare", "Fără rambursare", "Credit 50%", "80% înapoi"],
];

export type CabinBag = "small" | "trolley";
export type HoldBag = "none" | "20" | "23" | "32";
export type Extra = "sport" | "music" | "stroller";
export type LegBags = { cabin: CabinBag; hold: HoldBag; extras: Extra[] };

export const CABIN_OPTS: { k: CabinBag; n: string; sub: string; price: number }[] = [
  { k: "small", n: "Geantă mică", sub: "40×30×20 cm, sub scaun", price: 0 },
  { k: "trolley", n: "Troller la bord", sub: "55×40×23 cm, până la 10 kg, plus geanta mică", price: 18 },
];
export const HOLD_OPTS: { k: HoldBag; n: string; sub: string; price: number }[] = [
  { k: "none", n: "Fără bagaj de cală", sub: "", price: 0 },
  { k: "20", n: "20 kg", sub: "Pentru un city break", price: 32 },
  { k: "23", n: "23 kg", sub: "Mărimea standard", price: 38 },
  { k: "32", n: "32 kg", sub: "Pentru vacanțe lungi", price: 55 },
];
export const EXTRA_OPTS: { k: Extra; n: string; sub: string; price: number }[] = [
  { k: "sport", n: "Echipament sportiv", sub: "Schiuri, bicicletă, golf, până la 20 kg", price: 45 },
  { k: "music", n: "Instrument muzical", sub: "În cală, până la 20 kg", price: 40 },
  { k: "stroller", n: "Cărucior pentru copil", sub: "Predat la poarta de îmbarcare", price: 0 },
];

export const INSURANCE_PER_PAX = 9;
export const PROMO: Record<string, number> = { AVION10: 0.1 }; // reducere aplicată taxei de serviciu și pachetului (demo)

export type Pax = {
  title: "dna" | "dl";
  fn: string;
  ln: string;
  bd: string;
  nat: string;
  doc: "pass" | "id";
  docNo: string;
  docExp: string;
  assist: boolean;
};
export type Billing = { type: "pf" | "pj"; company: string; idno: string; address: string };

export type BookingState = {
  pkg: PackageKey;
  bags: LegBags[][]; // [pasager][zbor]
  sameReturn: boolean;
  pax: Pax[];
  mail: string;
  tel: string;
  pay: "card" | "apple" | "google" | "transfer";
  billing: Billing;
  promo: string;
  promoOk: boolean;
  insurance: boolean;
  terms: boolean;
};

export const paxTypes = (s: Search) =>
  [...Array(s.adt).fill("Adult"), ...Array(s.chd).fill("Copil"), ...Array(s.inf).fill("Bebeluș")] as string[];

export function initialState(s: Search, legs: number): BookingState {
  const types = paxTypes(s);
  return {
    pkg: "std",
    bags: types.map(() => Array.from({ length: legs }, () => ({ cabin: "small" as CabinBag, hold: "none" as HoldBag, extras: [] as Extra[] }))),
    sameReturn: true,
    pax: types.map(() => ({ title: "dna", fn: "", ln: "", bd: "", nat: "Republica Moldova", doc: "pass", docNo: "", docExp: "", assist: false })),
    mail: "",
    tel: "",
    pay: "card",
    billing: { type: "pf", company: "", idno: "", address: "" },
    promo: "",
    promoOk: false,
    insurance: false,
    terms: false,
  };
}

// Ce include pachetul, ca bagajul să nu fie plătit de două ori.
export const includesTrolley = (p: PackageKey) => p !== "basic";
export const includesHold23 = (p: PackageKey) => p === "flex";

export function bagPrice(b: LegBags, pkg: PackageKey) {
  let t = 0;
  if (b.cabin === "trolley" && !includesTrolley(pkg)) t += 18;
  const hold = HOLD_OPTS.find((h) => h.k === b.hold)!;
  if (includesHold23(pkg)) {
    if (b.hold === "32") t += 55 - 38; // diferența față de 23 kg inclus
  } else t += hold.price;
  for (const e of b.extras) t += EXTRA_OPTS.find((x) => x.k === e)!.price;
  return t;
}

export function priceBreakdown(it: Itinerary, s: Search, st: BookingState) {
  const types = paxTypes(s);
  const seats = types.filter((t) => t !== "Bebeluș").length;
  const pkg = PACKAGES.find((p) => p.k === st.pkg)!;
  const pkgSum = pkg.add * seats * it.legs.length;
  const bags = st.bags.reduce((sum, perPax, i) => (types[i] === "Bebeluș" ? sum : sum + perPax.reduce((x, b) => x + bagPrice(b, st.pkg), 0)), 0);
  const insurance = st.insurance ? INSURANCE_PER_PAX * types.length : 0;
  const fee = it.price * 0.04;
  const discount = st.promoOk ? (PROMO[st.promo.toUpperCase()] ?? 0) * (fee + pkgSum) : 0;
  const total = it.price + pkgSum + bags + insurance + fee - discount;
  return { tickets: it.price, pkg, pkgSum, bags, insurance, fee, discount, total };
}
