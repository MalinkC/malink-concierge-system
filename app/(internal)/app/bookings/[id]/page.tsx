"use client";

import Link from "next/link";
import { Edit3, Printer } from "lucide-react";
import { useEffect, useState } from "react";
import { BookingForm } from "@/components/BookingForm";
import { OperationalVoucher } from "@/components/OperationalVoucher";
import { PassActions } from "@/components/PassActions";
import { PassShell } from "@/components/PassShell";
import { getBookingById } from "@/lib/bookings-repository";
import type { Booking } from "@/lib/types";

export default function BookingDetailPage({ params }: { params: { id: string } }) {
  const [booking, setBooking] = useState<Booking | null>(null);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getBookingById(params.id)
      .then(setBooking)
      .catch((err) => setError(err.message));
  }, [params.id]);

  if (error) {
    return (
      <PassShell eyebrow="OPERACION" title="Error al cargar">
        <div className="empty-state">
          <p>{error}</p>
          <Link className="button" href="/app">Volver al listado</Link>
        </div>
      </PassShell>
    );
  }

  if (!booking) {
    return (
      <PassShell eyebrow="OPERACION" title="Reserva no encontrada">
        <div className="empty-state">
          <p>No encontramos este pass en el almacenamiento local.</p>
          <Link className="button" href="/app">Volver al listado</Link>
        </div>
      </PassShell>
    );
  }

  return (
    <PassShell
      eyebrow="VISTA OPERATIVA"
      title={booking.voucherCode}
      actions={
        <>
          <button className="button button-ghost" onClick={() => setEditing((value) => !value)}><Edit3 size={16} /> Editar</button>
          <button className="button" onClick={() => window.print()}><Printer size={16} /> PDF / imprimir</button>
        </>
      }
    >
      {editing ? <BookingForm booking={booking} /> : (
        <>
          <PassActions booking={booking} />
          <OperationalVoucher booking={booking} />
        </>
      )}
    </PassShell>
  );
}
