import { BookingForm } from "@/components/BookingForm";
import { PassShell } from "@/components/PassShell";

export default function NewBookingPage() {
  return (
    <PassShell eyebrow="GENERADOR MANUAL" title="Nuevo Malink Pass">
      <BookingForm />
    </PassShell>
  );
}
