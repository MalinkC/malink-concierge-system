import type { Booking } from "./types";

const pad = (value: number) => String(value).padStart(2, "0");
const padSequence = (value: number) => String(value).padStart(4, "0");

export function todayVoucherPrefix(date = new Date()) {
  const yy = String(date.getFullYear()).slice(-2);
  const mm = pad(date.getMonth() + 1);
  const dd = pad(date.getDate());
  return `MLK-${yy}${mm}${dd}`;
}

export function generateVoucherCode(existing: Pick<Booking, "voucherCode">[] = [], date = new Date()) {
  const prefix = todayVoucherPrefix(date);
  const sequence = existing
    .map((booking) => booking.voucherCode)
    .filter((code) => code.startsWith(prefix))
    .map((code) => Number(code.split("-").at(-1)))
    .filter(Number.isFinite)
    .reduce((max, value) => Math.max(max, value), 0) + 1;

  return `${prefix}-${padSequence(sequence)}`;
}

export function generateSecureToken() {
  const random = crypto.getRandomValues(new Uint8Array(18));
  return Array.from(random, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function publicPassUrl(token: string) {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return `${base.replace(/\/$/, "")}/p/${token}`;
}

export function money(value: number, currency: string) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency,
    maximumFractionDigits: 0
  }).format(value || 0);
}

export function buildQrValidationPayload(booking: import("./types").Booking) {
  const taxi = booking.extra.taxi;
  const service = taxi.serviceName || booking.extra.partners.find((partner) => partner.enabled)?.serviceName || booking.items[0]?.title || "Servicio Malink";
  const date = taxi.serviceDate || booking.items[0]?.serviceDate || "";

  return [
    "MALINK PASS",
    `Folio: ${booking.voucherCode}`,
    `Cliente: ${booking.client.fullName}`,
    `Tipo: ${booking.extra.passType}`,
    `Fecha: ${date}`,
    `Ciudad: ${booking.extra.city}`,
    `Servicio: ${service}`
  ].join("\n");
}

export function getFutureValidationUrl(booking: import("./types").Booking) {
  return `https://malinkconcierge.com/pass/${encodeURIComponent(booking.voucherCode)}`;
}
