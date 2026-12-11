import type { Metadata } from "next";
import Packages from "@/components/booking/Packages";

export const metadata: Metadata = { title: "Alege pachetul" };
export default function Page() { return <Packages />; }
