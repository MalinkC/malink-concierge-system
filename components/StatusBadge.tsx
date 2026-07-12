import type { BookingStatus } from "@/lib/types";

const labels: Record<BookingStatus, string> = {
  draft: "Nueva solicitud",
  preconfirmed: "En confirmacion",
  pending_driver: "Buscando taxi",
  pending_partner: "Con aliado",
  confirmed: "Positivo",
  pass_issued: "Pass generado",
  sent: "Pass enviado",
  in_progress: "En servicio",
  completed: "Completada",
  cancelled: "Rechazada",
  incident: "Incidencia"
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  return <span className={`status-badge status-${status}`}>{labels[status]}</span>;
}
