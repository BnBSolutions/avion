import { Suspense } from "react";
import BookingProvider from "@/components/booking/BookingProvider";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="skip" />}>
      <BookingProvider>{children}</BookingProvider>
    </Suspense>
  );
}
