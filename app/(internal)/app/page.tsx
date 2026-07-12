import { BookingList } from "@/components/BookingList";
import { PassShell } from "@/components/PassShell";

export default function InternalDashboardPage() {
  return (
    <PassShell eyebrow="PANEL INTERNO" title="Reservas y passes">
      <BookingList />
    </PassShell>
  );
}
