import type { Metadata } from "next";
import Payment from "@/components/booking/Payment";

export const metadata: Metadata = { title: "Plată" };
export default function Page() { return <Payment />; }
