import type { Booking, PartnerService } from "./types";
import { money, publicPassUrl } from "./voucher";

export function buildClientMessage(booking: Booking) {
  const taxi = booking.extra.taxi;
  const partners = booking.extra.partners.filter((partner) => partner.enabled);
  const services = [
    taxi.serviceName,
    ...partners.map((partner) => `${partner.establishmentName || partner.providerName}: ${partner.serviceName || partner.requestedServices}`)
  ].filter(Boolean).map((item) => `- ${item}`).join("\n");
  const payments = [
    taxi.clientPrice ? `- Taxi: ${money(taxi.pendingPayment || taxi.clientPrice, booking.currency)} · cobra ${taxi.chargeBy}` : "",
    ...partners.map((partner) => `- ${partner.serviceName || partner.establishmentName}: ${money(partner.clientPrice, booking.currency)} · ${partner.paymentMethod}`)
  ].filter(Boolean).join("\n");

  const passUrl = publicPassUrl(booking.secureToken);

  return `Hola ${booking.client.fullName}, tu Malink Pass ha sido confirmado.

Folio: ${booking.voucherCode}
Servicio: ${booking.extra.passType}
Fecha: ${taxi.serviceDate}
Hora: ${taxi.pickupTime}
Pickup: ${taxi.pickupLocation}
Destino/Actividad: ${taxi.dropoffLocation || partners[0]?.serviceName || ""}
Personas: ${taxi.pax}

Servicios confirmados:
${services || "- Servicio Malink Concierge"}

Pagos indicados:
${payments || "- Por confirmar"}

Link del pass: ${passUrl}

Este pase contiene la informacion de los aliados y servicios que te recibiran durante tu experiencia.

Para cualquier asistencia, responde a este mensaje.

Malink Concierge`;
}

export function buildDriverMessage(booking: Booking) {
  const taxi = booking.extra.taxi;
  const partners = booking.extra.partners.filter((partner) => partner.enabled);
  const clientPhone = booking.extra.showClientWhatsappToDriver ? `\nWhatsApp cliente: ${booking.client.phone}` : "";

  return `Nuevo servicio Malink Pass

Folio: ${booking.voucherCode}
Cliente: ${booking.client.fullName}${clientPhone}
Hotel/Direccion: ${booking.client.hotelOrAddress}
Habitacion: ${booking.client.roomNumber}
Fecha: ${taxi.serviceDate}
Hora pickup: ${taxi.pickupTime}
Pickup: ${taxi.pickupLocation}
Destino: ${taxi.dropoffLocation}
Pax: ${taxi.pax}

Servicios/aliados involucrados:
${partners.map((partner) => `- ${partner.establishmentName || partner.providerName}: ${partner.serviceName || partner.requestedServices}`).join("\n") || "- Sin aliados"}

Notas operativas:
${taxi.operationalNotes || booking.privateNotes || "Sin notas adicionales."}`;
}

export function buildPartnerMessage(booking: Booking, partner: PartnerService) {
  const taxi = booking.extra.taxi;
  return `Hola, compartimos informacion de un cliente Malink Concierge.

Folio: ${booking.voucherCode}
Cliente: ${booking.client.fullName}
Servicio solicitado: ${partner.serviceName || partner.requestedServices}
Fecha: ${taxi.serviceDate}
Hora estimada: ${taxi.pickupTime || partner.providerArrivalTime}
Pax: ${taxi.pax}
Beneficio/servicio incluido: ${partner.benefit}
Forma de pago: ${partner.paymentMethod}
Precio a pagar en caja: ${money(partner.clientPrice, booking.currency)}

El cliente presentara su Malink Pass al llegar. Favor de validar que el folio, nombre y servicio coincidan.

Malink Concierge`;
}

export function whatsappUrl(phone: string, message: string) {
  const clean = phone.replace(/\D/g, "");
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}
