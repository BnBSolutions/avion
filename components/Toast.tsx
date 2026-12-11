"use client";
// Notificare scurtă, fără context global: adaugă un element temporar în pagină.
export function useToast() {
  return (text: string) => {
    const d = document.createElement("div");
    d.className = "toast";
    d.setAttribute("role", "status");
    d.textContent = text;
    document.body.append(d);
    setTimeout(() => d.remove(), 2800);
  };
}
