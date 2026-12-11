"use client";
import { useToast } from "./Toast";

export default function PriceAlert() {
  const toast = useToast();
  return (
    <form
      className="inrow"
      onSubmit={(e) => {
        e.preventDefault();
        const f = e.currentTarget;
        const mail = (f.elements.namedItem("mail") as HTMLInputElement).value.trim();
        if (!/^\S+@\S+\.\S+$/.test(mail)) return toast("Scrie o adresă de email validă");
        toast("Alerta este activă. Îți scriem când scade prețul (demo).");
        f.reset();
      }}
    >
      <label className="in">Ruta<input name="route" placeholder="Chișinău – Londra" /></label>
      <label className="in">Email<input name="mail" type="email" placeholder="nume@exemplu.md" /></label>
      <button className="btn" style={{ marginTop: 6 }}>Activează alerta</button>
    </form>
  );
}
