import type { Metadata } from "next";
import Baggage from "@/components/booking/Baggage";

export const metadata: Metadata = { title: "Bagaje" };
export default function Page() { return <Baggage />; }
