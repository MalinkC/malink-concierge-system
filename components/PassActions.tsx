"use client";

import { Copy, Download, ExternalLink, Link as LinkIcon, MessageCircle } from "lucide-react";
import { useState } from "react";
import type { Booking } from "@/lib/types";
import { buildClientMessage, buildDriverMessage, buildPartnerMessage, whatsappUrl } from "@/lib/pass-messages";
import { publicPassUrl } from "@/lib/voucher";

export function PassActions({ booking }: { booking: Booking }) {
  const [message, setMessage] = useState("");
  const firstPartner = booking.extra.partners.find((partner) => partner.enabled);
  const passUrl = publicPassUrl(booking.secureToken);

  async function copy(text: string, label: string) {
    await navigator.clipboard.writeText(text);
    setMessage(`${label} copiado.`);
  }

  async function exportLocal() {
    setMessage("Guardando paquete local...");
    const response = await fetch("/api/export-pass", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ booking })
    });
    const result = await response.json();
    if (!response.ok) {
      setMessage(result.error || "No se pudo exportar.");
      return;
    }
    setMessage(`Exportado en: ${result.folder}`);
  }

  return (
    <div className="action-panel">
      {passUrl ? <a className="button" href={passUrl} target="_blank" rel="noreferrer"><ExternalLink size={16} /> Abrir pass</a> : null}
      {passUrl ? <button className="button button-ghost" type="button" onClick={() => copy(passUrl, "Enlace del pass")}><LinkIcon size={16} /> Copiar enlace</button> : null}
      <button className="button button-ghost" type="button" onClick={() => copy(buildClientMessage(booking), "Mensaje cliente")}><Copy size={16} /> Copiar mensaje cliente</button>
      <button className="button button-ghost" type="button" onClick={() => copy(buildDriverMessage(booking), "Mensaje chofer")}><Copy size={16} /> Copiar mensaje chofer</button>
      {firstPartner ? <button className="button button-ghost" type="button" onClick={() => copy(buildPartnerMessage(booking, firstPartner), "Mensaje aliado")}><Copy size={16} /> Copiar mensaje aliado</button> : null}
      <a className="button button-ghost" href={whatsappUrl(booking.client.phone, buildClientMessage(booking))} target="_blank" rel="noreferrer"><MessageCircle size={16} /> WhatsApp cliente</a>
      <a className="button button-ghost" href={whatsappUrl(booking.extra.taxi.driverWhatsapp, buildDriverMessage(booking))} target="_blank" rel="noreferrer"><MessageCircle size={16} /> WhatsApp chofer</a>
      {firstPartner ? <a className="button button-ghost" href={whatsappUrl(firstPartner.partnerWhatsapp, buildPartnerMessage(booking, firstPartner))} target="_blank" rel="noreferrer"><MessageCircle size={16} /> WhatsApp aliado</a> : null}
      <button className="button" type="button" onClick={exportLocal}><Download size={16} /> Guardar en carpeta exports</button>
      {message ? <span>{message}</span> : null}
    </div>
  );
}
