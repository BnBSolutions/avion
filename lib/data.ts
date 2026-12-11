// Date demonstrative. În producție se înlocuiesc cu răspunsul API-ului de zboruri.

export type City = { code: string; name: string; country: string; minutes: number; img?: string };
export type Airline = { code: string; name: string; lowCost?: boolean; hub?: string };
export type Cabin = "e" | "p" | "b";
export type Search = {
  trip: "rt" | "ow";
  from: string;
  to: string;
  dep: string;
  ret: string;
  adt: number;
  chd: number;
  inf: number;
  cab: Cabin;
};
export type Leg = {
  a: string;
  b: string;
  date: string;
  dep: number;
  arr: number;
  d: number;
  via: string | null;
  lay: number;
  fn: string;
};
export type Itinerary = {
  id: number;
  al: Airline;
  legs: Leg[];
  price: number;
  bag: boolean;
  stops: number;
  tot: number;
};

const RAW: [string, string, string, number, string?][] = [
  ["KIV", "Chișinău", "Moldova", 0],
  ["LON", "Londra", "Marea Britanie", 215, "london"],
  ["PAR", "Paris", "Franța", 200, "paris"],
  ["ROM", "Roma", "Italia", 150, "rome"],
  ["IST", "Istanbul", "Turcia", 105, "istanbul"],
  ["JTR", "Santorini", "Grecia", 125, "santorini"],
  ["DXB", "Dubai", "Emiratele Arabe Unite", 260, "dubai"],
  ["BCN", "Barcelona", "Spania", 225, "barcelona"],
  ["VCE", "Veneția", "Italia", 140, "venice"],
  ["PRG", "Praga", "Cehia", 130, "prague"],
  ["OPO", "Porto", "Portugalia", 295, "porto"],
  ["TLV", "Tel Aviv", "Israel", 150, "telaviv"],
  ["JMK", "Mykonos", "Grecia", 120, "mykonos"],
  ["BUH", "București", "România", 70],
  ["MIL", "Milano", "Italia", 165],
  ["FRA", "Frankfurt", "Germania", 165],
  ["BER", "Berlin", "Germania", 150],
  ["WAW", "Varșovia", "Polonia", 105],
  ["VIE", "Viena", "Austria", 115],
  ["ATH", "Atena", "Grecia", 120],
  ["AYT", "Antalya", "Turcia", 115],
  ["MUC", "München", "Germania", 145],
];

export const CITIES: City[] = RAW.map(([code, name, country, minutes, img]) => ({ code, name, country, minutes, img }));
export const CITY: Record<string, City> = Object.fromEntries(CITIES.map((c) => [c.code, c]));

export const AIRLINES: Airline[] = [
  { code: "W6", name: "Wizz Air", lowCost: true },
  { code: "H4", name: "HiSky" },
  { code: "5F", name: "FlyOne", lowCost: true },
  { code: "TK", name: "Turkish Airlines", hub: "IST" },
  { code: "LO", name: "LOT", hub: "WAW" },
  { code: "RO", name: "TAROM", hub: "BUH" },
  { code: "OS", name: "Austrian", hub: "VIE" },
  { code: "LH", name: "Lufthansa", hub: "FRA" },
];

export const DEALS: { code: string; price: number; note: string }[] = [
  { code: "PAR", price: 96, note: "Weekend lung, 3 nopți" },
  { code: "LON", price: 79, note: "Zboruri directe zilnic" },
  { code: "IST", price: 64, note: "Sub 2 ore de zbor" },
  { code: "JTR", price: 139, note: "Sezonul începe în mai" },
  { code: "ROM", price: 88, note: "Direct, de 4 ori pe săptămână" },
  { code: "DXB", price: 219, note: "Soare garantat iarna" },
  { code: "BCN", price: 112, note: "Cu o escală scurtă" },
  { code: "VCE", price: 94, note: "Ideal primăvara" },
  { code: "PRG", price: 84, note: "Târguri de Crăciun" },
];
export const MORE_DEALS = [
  { code: "OPO", price: 129, note: "Pe malul râului Douro" },
  { code: "TLV", price: 149, note: "Direct, zilnic" },
  { code: "JMK", price: 149, note: "Insule și apusuri" },
];

export const FARES = [
  { k: "basic", n: "Basic", add: 0, inc: ["Geantă mică sub scaun"], no: ["Troller 10 kg", "Schimbare de dată"] },
  { k: "std", n: "Standard", add: 32, inc: ["Geantă mică", "Troller 10 kg", "Loc ales gratuit"], no: ["Schimbare gratuită"] },
  { k: "flex", n: "Flex", add: 69, inc: ["Troller 10 kg", "Bagaj de cală 23 kg", "Schimbare gratuită", "Anulare cu 80% înapoi"], no: [] },
] as const;
export type FareKey = (typeof FARES)[number]["k"];

export const CABIN_LABEL: Record<Cabin, string> = { e: "Economic", p: "Premium economic", b: "Business" };

export const photo = (code: string) => `/img/${CITY[code]?.img ?? "wing"}.jpg`;

/* ---------- date ---------- */
const pad = (n: number) => String(n).padStart(2, "0");
export const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseDate = (s: string) => {
  const [a, b, c] = s.split("-").map(Number);
  return new Date(a, b - 1, c);
};
export const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
export const today = () => {
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  return t;
};
export const fmtDate = (s: string, o: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" }) =>
  parseDate(s).toLocaleDateString("ro-RO", o);
export const hm = (m: number) => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;
export const dur = (m: number) => `${Math.floor(m / 60)}h ${pad(m % 60)}m`;
export const eur = (v: number) => "€" + Math.round(v).toLocaleString("ro-RO");

/* ---------- căutare <-> URL ---------- */
export function defaultSearch(): Search {
  const t = today();
  return { trip: "rt", from: "KIV", to: "PAR", dep: ymd(addDays(t, 14)), ret: ymd(addDays(t, 21)), adt: 2, chd: 0, inf: 0, cab: "e" };
}
export function toQuery(s: Search, extra: Record<string, string> = {}) {
  const p = new URLSearchParams({
    trip: s.trip, from: s.from, to: s.to, dep: s.dep, ret: s.ret,
    adt: String(s.adt), chd: String(s.chd), inf: String(s.inf), cab: s.cab, ...extra,
  });
  return p.toString();
}
export function fromQuery(q: URLSearchParams): Search {
  const d = defaultSearch();
  const num = (k: string, min: number, v: number) => {
    const n = Number(q.get(k));
    return Number.isFinite(n) && n >= min && n <= 9 ? n : v;
  };
  const city = (k: string, v: string) => (CITY[q.get(k) ?? ""] ? (q.get(k) as string) : v);
  const date = (k: string, v: string) => (/^\d{4}-\d{2}-\d{2}$/.test(q.get(k) ?? "") ? (q.get(k) as string) : v);
  const cab = q.get("cab");
  return {
    trip: q.get("trip") === "ow" ? "ow" : "rt",
    from: city("from", d.from),
    to: city("to", d.to),
    dep: date("dep", d.dep),
    ret: date("ret", d.ret),
    adt: num("adt", 1, d.adt),
    chd: num("chd", 0, d.chd),
    inf: num("inf", 0, d.inf),
    cab: cab === "p" || cab === "b" ? cab : "e",
  };
}

/* ---------- generator de zboruri demonstrative ---------- */
const hash = (s: string) => {
  let h = 7;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 2147483647;
  return h || 7;
};
export const rng = (seed: number) => {
  let s = seed % 2147483647 || 7;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};
export const seedOf = hash;

const fly = (a: string, b: string) => {
  const A = CITY[a].minutes, B = CITY[b].minutes;
  if (a === "KIV") return B;
  if (b === "KIV") return A;
  return Math.max(70, Math.abs(A - B) + 70);
};

function makeLeg(a: string, b: string, date: string, r: () => number, al: Airline): Leg {
  const hub = al.hub && al.hub !== a && al.hub !== b ? al.hub : null;
  const dep = (5 + Math.floor(r() * 17)) * 60 + Math.floor(r() * 12) * 5;
  const lay = hub ? 50 + Math.floor(r() * 26) * 5 : 0;
  const d = hub ? fly(a, hub) + lay + fly(hub, b) : fly(a, b) + Math.floor(r() * 4) * 5;
  return { a, b, date, dep, arr: dep + d, d, via: hub, lay, fn: `${al.code} ${100 + Math.floor(r() * 899)}` };
}

export function generate(s: Search, dep = s.dep, ret: string | null = s.trip === "rt" ? s.ret : null): Itinerary[] {
  const r = rng(hash(s.from + s.to + dep + (ret ?? "")));
  const n = 9 + Math.floor(r() * 5);
  const pax = s.adt + s.chd * 0.85 + s.inf * 0.12;
  const cm = { e: 1, p: 1.6, b: 3.2 }[s.cab];
  const out: Itinerary[] = [];
  for (let i = 0; i < n; i++) {
    let al = AIRLINES[Math.floor(r() * AIRLINES.length)];
    if (al.lowCost && s.from !== "KIV" && s.to !== "KIV" && r() < 0.6) al = AIRLINES[3];
    const legs = [makeLeg(s.from, s.to, dep, r, al)];
    if (ret) legs.push(makeLeg(s.to, s.from, ret, r, al));
    const pp = (fly(s.from, s.to) * 0.42 + 18) * (al.lowCost ? 0.78 : 1.15) * (legs[0].via ? 0.88 : 1) * (0.65 + r() * 0.9) * legs.length * cm;
    out.push({ id: i, al, legs, price: pp * pax, bag: !al.lowCost, stops: legs[0].via ? 1 : 0, tot: legs.reduce((t, l) => t + l.d, 0) });
  }
  return out;
}

export function totals(it: Itinerary, s: Search, fare: FareKey) {
  const f = FARES.find((x) => x.k === fare)!;
  const fareSum = f.add * (s.adt + s.chd) * it.legs.length;
  const fee = it.price * 0.04;
  return { base: it.price, fare: fareSum, fee, total: it.price + fareSum + fee, f };
}
