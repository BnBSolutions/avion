import type { Metadata } from "next";
import { Suspense } from "react";
import Results from "@/components/Results";

export const metadata: Metadata = { title: "Zboruri" };

export default function Page() {
  return <Suspense fallback={<div className="skip" />}><Results /></Suspense>;
}
