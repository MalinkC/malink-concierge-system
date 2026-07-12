"use client";

import Link from "next/link";
import { Printer } from "lucide-react";
import { useEffect, useState } from "react";
import { ClientVoucher } from "@/components/ClientVoucher";
import { getPublicBookingByToken } from "@/lib/bookings-repository";
import type { Booking } from "@/lib/types";

export default function PublicPassPage({ params }: { params: { token: string } }) {
  const [booking, setBooking] = useState<Booking | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getPublicBookingByToken(params.token)
      .then(setBooking)
      .catch((err) => setError(err.message));
  }, [params.token]);

  return (
    <main className="public-page">
      <div className="public-actions">
        <Link className="brand" href="/">
          <img src="/assets/malink-logo-mark.png" alt="" />
          <span>MALINK <small>PASS</small></span>
        </Link>
        <button className="button" onClick={() => window.print()}><Printer size={16} /> PDF / imprimir</button>
      </div>

      {error ? (
        <section className="empty-state">
          <p className="eyebrow">ERROR</p>
          <h1>No pudimos cargar este pass.</h1>
          <p>{error}</p>
        </section>
      ) : booking ? (
        <ClientVoucher booking={booking} />
      ) : (
        <section className="empty-state">
          <p className="eyebrow">PASS NO ENCONTRADO</p>
          <h1>Este link no esta disponible en este navegador.</h1>
          <p>En fase 1 los passes se guardan localmente. Con Supabase, esta pagina leera el token seguro desde la base de datos.</p>
        </section>
      )}
    </main>
  );
}
