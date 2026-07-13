import { AlertTriangle, Car, CircleDollarSign, HandCoins, MessageSquareText, ShieldCheck } from "lucide-react";
import type { Booking } from "@/lib/types";
import { money, publicPassUrl } from "@/lib/voucher";
import { ClientVoucher } from "./ClientVoucher";

export function OperationalVoucher({ booking }: { booking: Booking }) {
  const item = booking.items[0];
  const taxi = booking.extra.taxi;
  const partners = booking.extra.partners.filter((partner) => partner.enabled);
  const margin = booking.totalSale - booking.totalCost - booking.commissions.reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="operation-layout">
      <ClientVoucher booking={booking} />
      <aside className="operation-panel">
        <section className="panel-section">
          <h3><ShieldCheck /> Datos internos</h3>
          <dl>
            <dt>Link publico</dt>
            <dd><a href={publicPassUrl(booking.secureToken)} target="_blank" rel="noreferrer">{publicPassUrl(booking.secureToken)}</a></dd>
            <dt>Telefono cliente</dt>
            <dd>{booking.extra.showClientWhatsappToDriver ? booking.client.phone || "Sin telefono" : "Oculto para chofer"}</dd>
            <dt>Email</dt>
            <dd>{booking.client.email || "Sin email"}</dd>
            <dt>Direccion/hotel</dt>
            <dd>{booking.client.hotelOrAddress || "Sin dato"}</dd>
            <dt>Habitacion</dt>
            <dd>{booking.client.roomNumber || "Sin dato"}</dd>
            <dt>Tipo / ciudad</dt>
            <dd>{booking.extra.passType} · {booking.extra.city || "Sin ciudad"}</dd>
          </dl>
        </section>

        <section className="panel-section">
          <h3><Car /> Taxi / operador</h3>
          <dl>
            <dt>Chofer</dt>
            <dd>{taxi.driverName || booking.driver.name || "Pendiente"}</dd>
            <dt>Telefono</dt>
            <dd>{taxi.driverWhatsapp || booking.driver.phone || "Pendiente"}</dd>
            <dt>Numero taxi</dt>
            <dd>{taxi.taxiNumber || "Pendiente"}</dd>
            <dt>Unidad</dt>
            <dd>{taxi.carType || booking.driver.vehicle || "Pendiente"}</dd>
            <dt>Placas</dt>
            <dd>{taxi.plates || booking.driver.plates || "Pendiente"}</dd>
            <dt>Ruta</dt>
            <dd>{taxi.pickupLocation || item.pickupLocation} → {taxi.dropoffLocation || item.dropoffLocation}</dd>
          </dl>
        </section>

        <section className="panel-section">
          <h3><CircleDollarSign /> Precio y pagos</h3>
          <dl>
            <dt>Venta</dt>
            <dd>{money(booking.totalSale, booking.currency)}</dd>
            <dt>Costo taxi / aliado</dt>
            <dd>{money(taxi.partnerCost || booking.totalCost, booking.currency)}</dd>
            <dt>Deposito</dt>
            <dd>{money(booking.depositAmount, booking.currency)}</dd>
            <dt>Balance</dt>
            <dd>{money(booking.balanceDue, booking.currency)}</dd>
            <dt>Margen estimado</dt>
            <dd>{money(margin, booking.currency)}</dd>
          </dl>
        </section>

        <section className="panel-section">
          <h3><HandCoins /> Aliados y comisiones</h3>
          <dl>
            {partners.length ? partners.map((partner, index) => (
              <dd key={`${partner.serviceName}-${index}`}>{partner.establishmentName || partner.providerName || "Aliado"}: {partner.serviceName || partner.requestedServices} · {money(partner.clientPrice, booking.currency)} · {partner.paymentStatus}</dd>
            )) : <dd>Sin aliados activos</dd>}
            {booking.commissions.map((commission) => (
              <dd key={commission.id}>{commission.allyName}: {money(commission.amount, booking.currency)} · {commission.status}</dd>
            ))}
          </dl>
        </section>

        <section className="panel-section">
          <h3><MessageSquareText /> Notas operativas</h3>
          <p>{taxi.operationalNotes || item.internalNotes || "Sin notas del servicio."}</p>
          {partners.map((partner, index) => partner.partnerNotes ? <p key={index}>{partner.establishmentName || "Aliado"}: {partner.partnerNotes}</p> : null)}
          <p>{booking.privateNotes || "Sin notas privadas."}</p>
        </section>

        {booking.incidentNotes ? (
          <section className="panel-section incident">
            <h3><AlertTriangle /> Incidencia</h3>
            <p>{booking.incidentNotes}</p>
          </section>
        ) : null}
      </aside>
    </div>
  );
}
