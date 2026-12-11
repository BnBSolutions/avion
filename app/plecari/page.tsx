import type { Metadata } from "next";
import Board from "@/components/Board";

export const metadata: Metadata = { title: "Plecări și sosiri" };

export default function Plecari() {
  return (
    <div className="wrap band">
      <p className="kick">Aeroportul Internațional Chișinău</p>
      <h1 style={{ marginBottom: 32 }}>Plecări și sosiri azi</h1>
      <Board full />
      <p className="note" style={{ marginTop: 14 }}>Prototip: orare demonstrative. Versiunea reală se conectează la datele live ale aeroportului.</p>
    </div>
  );
}
