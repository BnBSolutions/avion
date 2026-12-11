"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useToast } from "./Toast";

const NAV = [
  { href: "/", label: "Zboruri" },
  { href: "/#destinatii", label: "Destinații", hide: true },
  { href: "/plecari", label: "Plecări" },
  { href: "/#ajutor", label: "Ajutor", hide: true },
];
const MENU = [
  { href: "/", label: "Caută zboruri" },
  { href: "/#destinatii", label: "Destinații" },
  { href: "/plecari", label: "Plecări și sosiri" },
  { href: "/#afaceri", label: "Călătorii de afaceri" },
  { href: "/#ajutor", label: "Întrebări frecvente" },
  { href: "#contact", label: "Contact" },
];

export default function Header() {
  const path = usePathname();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [open]);
  return (
    <header className={path === "/" && !open ? "over" : ""}>
      <div className="wrap nav">
        <Link className="logo" href="/">Avion</Link>
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className={`l${n.hide ? " hide" : ""}${path === n.href ? " on" : ""}`}>
            {n.label}
          </Link>
        ))}
        <button className="lang" aria-label="Limba" onClick={() => toast("Versiunile în rusă și engleză urmează în etapa următoare")}>RO</button>
        <button className="burger" aria-label={open ? "Închide meniul" : "Deschide meniul"} aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          <span /><span />
        </button>
      </div>
      {open && (
        <nav className="menu" id="menu" aria-label="Meniu">
          <div className="wrap">
            {MENU.map((m) => (
              <Link key={m.label} href={m.href} onClick={() => setOpen(false)}>{m.label}</Link>
            ))}
            <div className="menu-foot">
              <span>+373 22 555 000</span>
              <span className="mut">Zilnic, 08:00–22:00</span>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
