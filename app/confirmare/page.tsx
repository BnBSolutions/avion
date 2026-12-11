import type { Metadata } from "next";
import Confirmation from "@/components/Confirmation";

export const metadata: Metadata = { title: "Rezervare confirmată" };

export default function Page() {
  return <Confirmation />;
}
