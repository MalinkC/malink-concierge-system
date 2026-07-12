import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import type { Booking } from "@/lib/types";
import { buildClientMessage, buildDriverMessage, buildPartnerMessage } from "@/lib/pass-messages";
import { buildQrValidationPayload, money } from "@/lib/voucher";

export async function POST(request: Request) {
  try {
    const { booking } = await request.json() as { booking: Booking };
    if (!booking?.voucherCode) {
      return NextResponse.json({ error: "Pass invalido." }, { status: 400 });
    }

    const safeCode = booking.voucherCode.replace(/[^a-z0-9-]/gi, "_");
    const folder = path.join(process.cwd(), "exports", safeCode);
    await mkdir(folder, { recursive: true });

    const partnerMessages = activePartners(booking)
      .map((partner, index) => `ALIADO ${index + 1}\n${buildPartnerMessage(booking, partner)}`)
      .join("\n\n---\n\n");

    await Promise.all([
      writeFile(path.join(folder, "datos.json"), JSON.stringify(booking, null, 2), "utf8"),
      writeFile(path.join(folder, "mensajes.txt"), [
        "MENSAJE CLIENTE",
        buildClientMessage(booking),
        "\n---\nMENSAJE CHOFER",
        buildDriverMessage(booking),
        "\n---\n",
        partnerMessages
      ].join("\n\n"), "utf8"),
      writeFile(path.join(folder, "pass-cliente.html"), renderClientHtml(booking), "utf8"),
      writeFile(path.join(folder, "pass-operativo.html"), renderDriverHtml(booking), "utf8")
    ]);

    return NextResponse.json({ ok: true, folder });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "No se pudo exportar." }, { status: 500 });
  }
}

function renderClientHtml(booking: Booking) {
  const taxi = booking.extra.taxi;
  const partners = activePartners(booking);
  const mainTitle = taxi.serviceName || partners[0]?.serviceName || "Malink Pass";
  const totalToPay = (taxi.pendingPayment || taxi.clientPrice || 0) + partners.reduce((sum, partner) => sum + Number(partner.clientPrice || 0), 0);
  const selectedExtras = taxi.extras.filter((extra) => extra.selected);

  return baseHtml("Malink Pass Cliente", "client", `
    <div class="pass-wrap visible">
      ${header("Tu pase de experiencia", "Malink", "Concierge", "Malink Pass", labelPassType(booking.extra.passType), mainTitle, `${booking.extra.city || "Riviera Maya"} · ${taxi.serviceDate || "Fecha por confirmar"}`)}
      <div class="status-bar"><span class="status-dot">Confirmado</span><span class="voucher-code-small">${escapeHtml(booking.voucherCode)}</span></div>
      <div class="pass-body">
        <div class="info-grid">
          ${cell("Pasajero principal", booking.client.fullName)}
          ${cell("Personas", `${taxi.pax || booking.items[0]?.pax || 1} pax`)}
          ${cell("Fecha", taxi.serviceDate)}
          ${cell("Hora", taxi.pickupTime)}
          ${cell("Hotel / direccion", booking.client.hotelOrAddress)}
          ${cell("Habitacion", booking.client.roomNumber)}
          ${cell("Total a pagar directo", money(totalToPay, booking.currency), "big")}
          ${cell("Asistencia", "+52 984 153 6885")}
        </div>
        ${tear()}
        <div>
          <p class="itin-title">Servicios confirmados</p>
          <div class="itinerary">
            ${taxi.serviceName ? itin("TX", "Taxi anfitrion", taxi.serviceName, `${taxi.driverName || "Chofer por confirmar"} · ${taxi.carType || "Vehiculo"} · Taxi ${taxi.taxiNumber || "N/D"} · ${taxi.plates || "sin placas"} · Capacidad ${taxi.capacity || "N/D"}`) : ""}
            ${partners.map((partner, index) => itin(partner.itineraryTime || `A${index + 1}`, partner.establishmentName || partner.providerName || "Aliado Malink", partner.serviceName || partner.requestedServices, `${partner.receivingPerson ? `Anfitrion: ${partner.receivingPerson}. ` : ""}${partner.locationDescription || partner.benefit || partner.clientNotes}`)).join("")}
          </div>
        </div>
        ${tear()}
        <div>
          <p class="itin-title">Incluye / no incluye</p>
          <div class="includes-grid">
            ${lineList(taxi.includes).map((line) => includeItem(line)).join("")}
            ${partners.flatMap((partner) => lineList(partner.includes).map((line) => includeItem(`${partner.establishmentName || partner.serviceName}: ${line}`))).join("")}
            ${lineList(taxi.excludes).map((line) => includeItem(`No incluye: ${line}`)).join("")}
            ${partners.flatMap((partner) => lineList(partner.excludes).map((line) => includeItem(`No incluye ${partner.establishmentName || partner.serviceName}: ${line}`))).join("")}
          </div>
        </div>
        ${tear()}
        <div>
          <p class="itin-title">Pagos indicados</p>
          <div class="includes-grid">
            ${taxi.clientPrice || taxi.pendingPayment ? includeItem(`Taxi: ${money(taxi.pendingPayment || taxi.clientPrice, booking.currency)} · cobra ${labelChargeBy(taxi.chargeBy)}`) : ""}
            ${partners.map((partner) => includeItem(`${partner.serviceName || partner.establishmentName}: ${money(partner.clientPrice, booking.currency)} · ${labelPaymentMethod(partner.paymentMethod)}`)).join("")}
            ${selectedExtras.map((extra) => includeItem(`Extra ${extra.name}: ${money(extra.price, booking.currency)}`)).join("")}
          </div>
        </div>
        ${tear()}
        ${qrSection(booking)}
        <div class="policy-row"><span class="policy-icon">i</span><span>Este Malink Pass acredita la coordinacion del servicio con aliados locales. Los pagos indicados se realizan directamente con cada proveedor, salvo que se indique lo contrario.</span></div>
      </div>
      ${footer("© 2026 Malink Concierge · Riviera Maya")}
    </div>
  `);
}

function renderDriverHtml(booking: Booking) {
  const taxi = booking.extra.taxi;
  const partners = activePartners(booking);
  const mainTitle = taxi.serviceName || partners[0]?.serviceName || "Operacion Malink Pass";

  return baseHtml("Malink Pass Operativo", "operative", `
    <div class="pass-wrap visible">
      ${header("Panel interno", "Malink", "Ops", "Operativo", "Voucher maestro", booking.voucherCode, `${mainTitle} · ${taxi.serviceDate || "Fecha por confirmar"} · ${taxi.pickupTime || ""}`, true)}
      <div class="status-bar op"><span class="status-dot">Operacion</span><span class="voucher-code-small">${labelPassType(booking.extra.passType)} · ${escapeHtml(booking.extra.city)}</span></div>
      <div class="pass-body">
        <p class="op-section-title">Datos del cliente</p>
        <div class="op-grid">
          ${opField("Cliente", booking.client.fullName)}
          ${opField("WhatsApp cliente", booking.extra.showClientWhatsappToDriver ? booking.client.phone : "Oculto por politica operativa")}
          ${opField("Hotel / direccion", booking.client.hotelOrAddress)}
          ${opField("Habitacion", booking.client.roomNumber)}
          ${opField("Pax", String(taxi.pax || booking.items[0]?.pax || 1))}
          ${opField("Canal", booking.extra.sourceChannel)}
        </div>
        <hr class="op-divider">
        <p class="op-section-title">Taxi / responsable de traslado</p>
        <div class="op-grid">
          ${opField("Chofer", taxi.driverName)}
          ${opField("WhatsApp chofer", taxi.driverWhatsapp)}
          ${opField("Taxi / auto", `${taxi.taxiNumber || "-"} · ${taxi.carType || "-"}`)}
          ${opField("Placas", taxi.plates)}
          ${opField("Pickup", `${taxi.pickupTime || ""} · ${taxi.pickupLocation || ""}`)}
          ${opField("Destino", taxi.dropoffLocation)}
          ${opField("Costo interno", money(taxi.partnerCost, booking.currency))}
          ${opField("Cobro al cliente", `${money(taxi.pendingPayment || taxi.clientPrice, booking.currency)} · ${labelChargeBy(taxi.chargeBy)}`)}
        </div>
        <hr class="op-divider">
        <p class="op-section-title">Aliados / proveedores</p>
        <div class="op-grid">
          ${partners.map((partner, index) => opField(`Aliado ${index + 1}`, `${partner.establishmentName || partner.providerName || "Aliado"} · ${partner.serviceName || partner.requestedServices} · ${money(partner.clientPrice, booking.currency)}`)).join("") || opField("Aliados", "Sin aliados activos")}
        </div>
        <hr class="op-divider">
        <p class="op-section-title">Notas operativas</p>
        <div class="incident-box"><p>${escapeHtml(taxi.operationalNotes || booking.privateNotes || "Sin notas operativas.")}</p></div>
        ${qrSection(booking, true)}
      </div>
      ${footer("Uso interno · Malink Concierge Ops")}
    </div>
  `);
}

function baseHtml(title: string, mode: "client" | "operative", body: string) {
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>${styles(mode)}</style></head><body>${body}</body></html>`;
}

function styles(mode: "client" | "operative") {
  return `
    *{box-sizing:border-box;margin:0;padding:0}
    :root{--teal:#27d7ca;--ocean:#0077B6;--deep:#070a0a;--ink:#0D1117;--fog:#6B7280;--white:#fff;--sand:#f4fbfa;--success:#10B981;--warn:#F59E0B;--radius:16px;--sans:Arial,sans-serif;--mono:Consolas,monospace}
    body{background:${mode === "client" ? "#E8EFF5" : "#070a0a"};font-family:var(--sans);min-height:100vh;display:flex;justify-content:center;padding:24px 12px;color:var(--ink)}
    .pass-wrap{width:100%;max-width:500px;display:flex;flex-direction:column}
    .pass-header{background:linear-gradient(135deg,#03045E 0%,#0077B6 60%,#27d7ca 100%);border-radius:var(--radius) var(--radius) 0 0;padding:24px 28px 20px;position:relative;overflow:hidden;color:#fff}
    .pass-header.op{background:linear-gradient(135deg,#0D1117 0%,#1E293B 60%,#334155 100%)}
    .pass-header:before{content:"";position:absolute;top:-40px;right:-40px;width:180px;height:180px;border-radius:50%;background:rgba(255,255,255,.06)}
    .pass-header-top{display:flex;justify-content:space-between;gap:16px;position:relative;z-index:1}
    .brand-eyebrow,.pass-tour-label,.itin-title,.op-section-title,.info-label,.op-label{font-size:9px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:rgba(255,255,255,.55);margin-bottom:5px}
    .brand-name{font-size:20px;font-weight:800}.brand-name span{color:var(--teal)}
    .pass-type-badge{background:rgba(255,255,255,.15);border:1px solid rgba(255,255,255,.25);border-radius:20px;padding:5px 12px;font-size:10px;font-weight:700;text-transform:uppercase}
    .pass-tour-name{margin-top:18px;position:relative;z-index:1}.pass-tour-title{font-size:24px;font-weight:800;line-height:1.08}.pass-tour-sub{font-size:12px;color:rgba(255,255,255,.7);margin-top:5px}
    .status-bar{background:#0077B6;color:#fff;padding:9px 28px;display:flex;align-items:center;justify-content:space-between}.status-bar.op{background:#1E293B}
    .status-dot{display:flex;align-items:center;gap:7px;font-size:11px;font-weight:800;text-transform:uppercase}.status-dot:before{content:"";width:7px;height:7px;border-radius:50%;background:var(--success);box-shadow:0 0 0 3px rgba(16,185,129,.25)}
    .voucher-code-small{font-family:var(--mono);font-size:11px;color:rgba(255,255,255,.75)}
    .pass-body{background:#fff;padding:24px 28px;display:flex;flex-direction:column;gap:20px}
    .info-grid,.op-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.info-label,.op-label{color:var(--fog)}.info-val,.op-val{font-size:14px;font-weight:700;color:var(--ink);line-height:1.25}.info-val.big{font-size:18px;color:var(--ocean)}
    .tear-line{height:1px;border-top:1.5px dashed #D1D5DB}
    .itinerary{display:flex;flex-direction:column;gap:11px}.itin-row{display:flex;gap:12px}.itin-dot{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:#EFF6FF;color:#0077B6;font-size:11px;font-weight:800;flex-shrink:0}.itin-name{font-size:14px;font-weight:800}.itin-note{font-size:12px;color:var(--fog);line-height:1.4}
    .includes-grid{display:grid;gap:8px}.inc-item{font-size:12px;line-height:1.35;display:flex;gap:7px}.inc-icon{color:var(--success);font-weight:800}
    .qr-section{display:flex;gap:16px;align-items:center;background:var(--sand);border-radius:12px;padding:16px}.qr-box{width:112px;height:112px;border:8px solid #fff;background:#0D1117;color:#fff;display:grid;place-items:center;text-align:center;font:700 9px var(--mono);line-height:1.25;overflow:hidden}.qr-code-display{font:800 14px var(--mono);letter-spacing:1px;color:#03045E}.qr-note{font-size:11px;color:var(--fog);line-height:1.4;margin-top:5px}
    .policy-row,.incident-box{border:1px solid #E5E7EB;border-radius:10px;padding:12px;font-size:12px;color:var(--fog);line-height:1.45}.op-field{background:#F9FAFB;border:1px solid #E5E7EB;border-radius:9px;padding:11px}.op-divider{border:0;border-top:1.5px dashed #E5E7EB}.op-section-title{color:var(--fog);margin-bottom:-8px}.incident-box{min-height:58px}
    .pass-footer{background:#03045E;color:rgba(255,255,255,.55);border-radius:0 0 var(--radius) var(--radius);padding:16px 28px;font-size:11px;font-weight:700}
    @media(max-width:520px){body{padding:10px}.info-grid,.op-grid{grid-template-columns:1fr}.qr-section{align-items:flex-start;flex-direction:column}}
    @media print{body{background:#fff;padding:0}.pass-wrap{max-width:100%}}
  `;
}

function header(eyebrow: string, brand: string, accent: string, badge: string, label: string, title: string, sub: string, op = false) {
  return `<div class="pass-header${op ? " op" : ""}"><div class="pass-header-top"><div><p class="brand-eyebrow">${eyebrow}</p><p class="brand-name">${brand}<span> ${accent}</span></p></div><span class="pass-type-badge">${badge}</span></div><div class="pass-tour-name"><p class="pass-tour-label">${label}</p><p class="pass-tour-title">${escapeHtml(title)}</p><p class="pass-tour-sub">${escapeHtml(sub)}</p></div></div>`;
}

function cell(label: string, value: string, variant = "") {
  return `<div><p class="info-label">${label}</p><p class="info-val ${variant}">${escapeHtml(value || "Por confirmar")}</p></div>`;
}

function opField(label: string, value: string) {
  return `<div class="op-field"><p class="op-label">${label}</p><p class="op-val">${escapeHtml(value || "Por confirmar")}</p></div>`;
}

function itin(icon: string, name: string, title: string, note: string) {
  return `<div class="itin-row"><div class="itin-dot">${icon}</div><div><p class="itin-name">${escapeHtml(name)}</p><p class="itin-note"><b>${escapeHtml(title || "Por confirmar")}</b><br>${escapeHtml(note || "")}</p></div></div>`;
}

function includeItem(text: string) {
  return `<div class="inc-item"><span class="inc-icon">✓</span><span>${escapeHtml(text)}</span></div>`;
}

function lineList(value?: string) {
  return String(value || "").split(/\n|,/).map((item) => item.trim()).filter(Boolean);
}

function tear() {
  return `<div class="tear-line"></div>`;
}

function qrSection(booking: Booking, dark = false) {
  const payload = buildQrValidationPayload(booking);
  return `<div class="qr-section"${dark ? ' style="background:#1E293B;color:#fff"' : ""}><div class="qr-box">${escapeHtml(booking.voucherCode)}</div><div><p class="qr-code-display"${dark ? ' style="color:#27d7ca"' : ""}>${escapeHtml(booking.voucherCode)}</p><p class="qr-note"${dark ? ' style="color:rgba(255,255,255,.65)"' : ""}>Payload beta de validacion:</p><pre class="qr-note"${dark ? ' style="color:rgba(255,255,255,.8);white-space:pre-wrap"' : ' style="white-space:pre-wrap"'}>${escapeHtml(payload)}</pre></div></div>`;
}

function footer(text: string) {
  return `<div class="pass-footer">${text}</div>`;
}

function activePartners(booking: Booking) {
  return booking.extra.partners.filter((partner) => partner.enabled);
}

function labelPassType(value: string) {
  return ({ transfer: "Traslado", activity: "Actividad", tour: "Tour", in_house: "In-house" } as Record<string, string>)[value] || value;
}

function labelChargeBy(value: string) {
  return ({ driver: "chofer", partner: "aliado", establishment: "establecimiento", in_house_provider: "proveedor", malink: "Malink", already_paid: "ya pagado", pending: "pendiente" } as Record<string, string>)[value] || value;
}

function labelPaymentMethod(value: string) {
  return ({ cash: "efectivo", card: "tarjeta", transfer: "transferencia", cashier: "pago en caja", already_paid: "ya pagado", courtesy: "cortesia", pending: "pendiente" } as Record<string, string>)[value] || value;
}

function escapeHtml(value: string) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[char] || char));
}
