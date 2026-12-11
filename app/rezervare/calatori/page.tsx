import type { Metadata } from "next";
import Travellers from "@/components/booking/Travellers";

export const metadata: Metadata = { title: "Date călători" };
export default function Page() { return <Travellers />; }
