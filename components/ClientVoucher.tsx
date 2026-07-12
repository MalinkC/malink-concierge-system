import Image from "next/image";
import { CalendarDays, Car, CheckCircle2, MapPin, Sparkles, Users, WalletCards, XCircle } from "lucide-react";
import type { Booking } from "@/lib/types";
import { buildQrValidationPayload, money } from "@/lib/voucher";
import { QRCodeBlock } from "./QRCodeBlock";
import { StatusBadge } from "./StatusBadge";

export function ClientVoucher({ booking }: { booking: Booking }) {
  const item = booking.items[0];
  const taxi = booking.extra.taxi;
  const partners = booking.extra.partners.filter((partner) => partner.enabled);
  const selectedExtras = taxi.extras.filter((extra) => extra.selected);
  const qrValue = buildQrValidationPayload(booking);
  const serviceTitle = taxi.serviceName || item.title || "Servicio Malink Concierge";

  return (
    <article className="voucher client-voucher">
      <div className="voucher-hero">
        <Image className="voucher-hero-bg" src="/assets/hero-playa-del-carmen.jpg" alt="" fill priority />
        <div className="voucher-hero-overlay" />
        <div className="voucher-hero-content">
          <div className="pass-brand-lockup">
            <Image className="pass-logo" src="/assets/malink-logo-clean.png" alt="Malink Concierge" width={260} height={104} priority />
            <div>
              <p className="pass-eyebrow">Tu pase de experiencia</p>
              <h2>Malink Pass</h2>
            </div>
          </div>
          <div className="pass-code-card">
            <span>Folio</span>
            <strong>{booking.voucherCode}</strong>
            <small>{booking.extra.passType} - {booking.extra.city || "Riviera Maya"}</small>
            <StatusBadge status={booking.status} />
          </div>
        </div>
      </div>

      <div className="voucher-status-strip">
        <span>Servicio coordinado</span>
        <b>{serviceTitle}</b>
      </div>

      <section className="voucher-body">
        <div className="voucher-main">
          <p className="muted">Pass emitido para</p>
          <h3>{booking.client.fullName || "Cliente por confirmar"}</h3>
          <p className="voucher-lead">{serviceTitle}</p>

          <div className="info-grid">
            <Info icon={<CalendarDays />} label="Fecha y hora" value={`${taxi.serviceDate || item.serviceDate} - ${taxi.pickupTime || item.pickupTime}`} />
            <Info icon={<Users />} label="Pasajeros" value={`${taxi.pax || item.pax} pax`} />
            <Info icon={<MapPin />} label="Hotel / direccion" value={booking.client.hotelOrAddress} />
            <Info icon={<MapPin />} label="Habitacion" value={booking.client.roomNumber} />
            <Info icon={<MapPin />} label="Pickup" value={taxi.pickupLocation || item.pickupLocation} />
            <Info icon={<MapPin />} label="Destino" value={taxi.dropoffLocation || item.dropoffLocation} />
            <Info icon={<WalletCards />} label="Pago taxi" value={`${money(taxi.pendingPayment || taxi.clientPrice, booking.currency)} - cobra ${taxi.chargeBy}`} />
          </div>

          <div className="service-list pass-section">
            <strong><Car size={16} /> Taxi / anfitrion asignado</strong>
            <div className="service-line">
              <span>{taxi.driverName || "Chofer por confirmar"}</span>
              <small>{taxi.carType || "Vehiculo por confirmar"} · Taxi {taxi.taxiNumber || "N/D"} · Placas {taxi.plates || "N/D"}</small>
              <b>Capacidad: {taxi.capacity || "Por confirmar"}</b>
              {taxi.locationDescription ? <em>{taxi.locationDescription}</em> : null}
            </div>
          </div>

          {buildItinerary(booking).length ? (
            <div className="service-list pass-section">
              <strong>Itinerario sugerido</strong>
              {buildItinerary(booking).map((step, index) => (
                <div className="itinerary-line" key={`${step.title}-${index}`}>
                  <span>{step.time || `Paso ${index + 1}`}</span>
                  <b>{step.title}</b>
                  <small>{step.note}</small>
                </div>
              ))}
            </div>
          ) : null}

          {partners.length ? (
            <div className="service-list pass-section">
              <strong><Sparkles size={16} /> Aliados y servicios confirmados</strong>
              {partners.map((partner, index) => (
                <div className="service-line" key={`${partner.establishmentName}-${index}`}>
                  <span><Sparkles size={15} /> {partner.establishmentName || partner.providerName || "Aliado Malink"}</span>
                  <small>{partner.serviceName || partner.requestedServices}</small>
                  {partner.receivingPerson ? <small>Anfitrion: {partner.receivingPerson}</small> : null}
                  {partner.locationDescription ? <em>{partner.locationDescription}</em> : null}
                  {partner.includes ? <small>Debe recibir: {lineList(partner.includes).join(", ")}</small> : null}
                  <b>{money(partner.clientPrice, booking.currency)} - {partner.paymentMethod}</b>
                  {partner.benefit ? <em>{partner.benefit}</em> : null}
                </div>
              ))}
            </div>
          ) : null}

          {(taxi.includes || taxi.excludes || selectedExtras.length) ? (
            <div className="includes-panel">
              {taxi.includes ? <ListBlock icon={<CheckCircle2 />} title="Incluye" lines={lineList(taxi.includes)} /> : null}
              {taxi.excludes ? <ListBlock icon={<XCircle />} title="No incluye" lines={lineList(taxi.excludes)} /> : null}
              {selectedExtras.length ? <ListBlock icon={<Sparkles />} title="Extras seleccionados" lines={selectedExtras.map((extra) => `${extra.name}${extra.price ? ` - ${money(extra.price, booking.currency)}` : ""}`)} /> : null}
            </div>
          ) : null}

          {booking.client.visibleNotes || item.publicNotes ? (
            <div className="note-box"><strong>Notas para el cliente</strong><p>{booking.client.visibleNotes || item.publicNotes}</p></div>
          ) : null}
          <div className="note-box legal-note">
            <p>Este Malink Pass acredita la coordinacion del servicio con aliados locales. Los pagos indicados se realizan directamente con cada proveedor, salvo que se indique lo contrario.</p>
          </div>
        </div>

        <aside className="voucher-aside">
          <QRCodeBlock value={qrValue} />
          <div className="mini-panel">
            <strong>Contacto Malink</strong>
            <a href="https://wa.me/529841536885" target="_blank" rel="noreferrer">+52 984 153 6885</a>
            <span>Presenta este pass al iniciar tu servicio.</span>
          </div>
        </aside>
      </section>
    </article>
  );
}

function ListBlock({ icon, title, lines }: { icon: React.ReactNode; title: string; lines: string[] }) {
  return (
    <div className="include-card">
      <strong>{icon} {title}</strong>
      <ul>{lines.map((line) => <li key={line}>{line}</li>)}</ul>
    </div>
  );
}

function lineList(value: string) {
  return value.split(/\n|,/).map((item) => item.trim()).filter(Boolean);
}

function buildItinerary(booking: Booking) {
  const taxi = booking.extra.taxi;
  const partners = booking.extra.partners.filter((partner) => partner.enabled);
  const steps = [];
  if (taxi.pickupLocation || taxi.serviceName) {
    steps.push({
      time: taxi.pickupTime,
      title: taxi.serviceName || "Traslado privado",
      note: `${taxi.pickupLocation || "Pickup"} hacia ${taxi.dropoffLocation || "destino"}`
    });
  }
  partners.forEach((partner) => {
    steps.push({
      time: partner.itineraryTime,
      title: partner.serviceName || partner.establishmentName || "Actividad confirmada",
      note: partner.clientNotes || partner.benefit || partner.locationDescription || partner.requestedServices
    });
  });
  return steps;
}

function Info({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="info-item">
      <span>{icon}</span>
      <small>{label}</small>
      <strong>{value || "Por confirmar"}</strong>
    </div>
  );
}
