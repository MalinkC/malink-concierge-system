"use client";

import Link from "next/link";
import { Plus, Printer, Search } from "lucide-react";
import { useEffect, useState } from "react";
import type { Booking } from "@/lib/types";
import { listBookings } from "@/lib/bookings-repository";
import { money } from "@/lib/voucher";
import { StatusBadge } from "./StatusBadge";

export function BookingList() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    listBookings()
      .then(setBookings)
      .catch((err) => setError(err.message));
  }, []);
  // Get current month and year
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  // Filter bookings for the current month
  const monthlyBookings = bookings.filter((b) => {
    if (!b.items?.[0]?.serviceDate) return false;
    const date = new Date(b.items[0].serviceDate);
    return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
  });

  const totalSold = monthlyBookings.reduce((sum, b) => sum + (b.totalSale || 0), 0);
  const totalCommission = monthlyBookings.reduce((sum, b) => {
    const margin = (b.totalSale || 0) - (b.totalCost || 0);
    return sum + (margin > 0 ? margin : 0);
  }, 0);

  const activeServices = bookings.filter((b) => b.status === "confirmed" || b.status === "in_progress").length;

  const filtered = bookings.filter((booking) => {
    const text = [
      booking.voucherCode,
      booking.client.fullName,
      booking.extra?.city,
      booking.extra?.passType,
      booking.status,
      booking.items[0]?.title,
      booking.extra?.taxi?.serviceName
    ].join(" ").toLowerCase();
    return text.includes(query.toLowerCase());
  });

  return (
    <div className="list-card">
      <div className="metrics-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1.25rem", marginBottom: "2rem" }}>
        <div className="metric-card" style={{ padding: "1.5rem", borderRadius: "12px", background: "linear-gradient(135deg, rgba(6, 182, 212, 0.15) 0%, rgba(59, 130, 246, 0.15) 100%)", border: "1px solid rgba(6, 182, 212, 0.25)", display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "1px", color: "rgba(255, 255, 255, 0.6)", marginBottom: "0.5rem" }}>Total Vendido (Mes)</span>
          <strong style={{ fontSize: "2rem", fontWeight: "800", color: "#06b6d4" }}>{money(totalSold, "MXN")}</strong>
          <span style={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.4)", marginTop: "0.25rem" }}>{monthlyBookings.length} servicios este mes</span>
        </div>
        
        <div className="metric-card" style={{ padding: "1.5rem", borderRadius: "12px", background: "linear-gradient(135deg, rgba(34, 197, 94, 0.15) 0%, rgba(20, 184, 166, 0.15) 100%)", border: "1px solid rgba(34, 197, 94, 0.25)", display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "1px", color: "rgba(255, 255, 255, 0.6)", marginBottom: "0.5rem" }}>Comisión Agencia (Mes)</span>
          <strong style={{ fontSize: "2rem", fontWeight: "800", color: "#22c55e" }}>{money(totalCommission, "MXN")}</strong>
          <span style={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.4)", marginTop: "0.25rem" }}>Margen neto estimado</span>
        </div>

        <div className="metric-card" style={{ padding: "1.5rem", borderRadius: "12px", background: "linear-gradient(135deg, rgba(168, 85, 247, 0.15) 0%, rgba(236, 72, 153, 0.15) 100%)", border: "1px solid rgba(168, 85, 247, 0.25)", display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "1px", color: "rgba(255, 255, 255, 0.6)", marginBottom: "0.5rem" }}>Servicios Activos</span>
          <strong style={{ fontSize: "2rem", fontWeight: "800", color: "#a855f7" }}>{activeServices}</strong>
          <span style={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.4)", marginTop: "0.25rem" }}>Confirmados o en ruta</span>
        </div>
      </div>

      <div className="list-toolbar">
        <div>
          <strong>{filtered.length} reservas encontradas</strong>
          <span>Persistencia local activa. Guarda o edita pases.</span>
        </div>
        <label className="search-box"><Search size={15} /><input placeholder="Buscar codigo, cliente, ciudad, tipo, estado..." value={query} onChange={(event) => setQuery(event.target.value)} /></label>
        <Link className="button" href="/app/new"><Plus size={16} /> Nuevo pass</Link>
      </div>

      {error ? <div className="form-error">{error}</div> : null}

      <div className="booking-table">
        {filtered.map((booking) => (
          <Link className="booking-row" href={`/app/bookings/${booking.id}`} key={booking.id}>
            <span><strong>{booking.voucherCode}</strong><small>{booking.client.fullName || "Sin cliente"}</small></span>
            <span>{booking.extra.passType} · {booking.extra.city || "Sin ciudad"}</span>
            <span>{booking.extra.taxi.serviceName || booking.items[0]?.title || "Sin servicio"}</span>
            <span>{booking.extra.taxi.serviceDate || booking.items[0]?.serviceDate || "Sin fecha"}</span>
            <span>{money(booking.totalSale, booking.currency)}</span>
            <StatusBadge status={booking.status} />
            <Printer size={16} />
          </Link>
        ))}
      </div>
    </div>
  );
}
