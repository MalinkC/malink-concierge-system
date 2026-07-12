"use client";

import { Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { createBookingSeed, saveBooking } from "@/lib/bookings-repository";
import { defaultBookingExtra, visiblePartnerIndexes, usesTaxi } from "@/lib/booking-defaults";
import { bookingStatuses, type Booking, type PartnerService } from "@/lib/types";
import { parseWhatsAppMessage } from "@/lib/whatsapp-parser";

type BookingFormProps = {
  booking?: Booking;
};

export function BookingForm({ booking }: BookingFormProps) {
  const router = useRouter();
  const [form, setForm] = useState<Booking | null>(booking ?? null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [whatsappText, setWhatsappText] = useState("");
  const [showParser, setShowParser] = useState(false);

  useEffect(() => {
    if (booking) {
      setForm(booking);
      return;
    }

    createDefaultBooking()
      .then(setForm)
      .catch((err) => setError(err.message));
  }, [booking]);

  function handleParseWhatsApp() {
    if (!whatsappText.trim() || !form) return;
    const parsed = parseWhatsAppMessage(whatsappText);
    
    const updated = {
      ...form,
      currency: parsed.currency ?? form.currency,
      totalSale: parsed.totalSale ?? form.totalSale,
      totalCost: parsed.totalCost ?? form.totalCost,
      depositAmount: parsed.depositAmount ?? form.depositAmount,
      paymentMethod: parsed.paymentMethod ?? form.paymentMethod,
      client: {
        ...form.client,
        ...parsed.client
      },
      items: [
        {
          ...form.items[0],
          ...parsed.items?.[0]
        }
      ],
      driver: {
        ...form.driver,
        ...parsed.driver
      },
      commissions: [
        {
          ...form.commissions[0],
          ...parsed.commissions?.[0]
        }
      ],
      extra: {
        ...form.extra,
        city: parsed.items?.[0]?.pickupLocation?.includes("Aeropuerto") || parsed.items?.[0]?.pickupLocation?.includes("Cancun") ? "Riviera Maya" : form.extra.city,
        passType: mapItemCategoryToPassType(parsed.items?.[0]?.category, form.extra.passType),
        taxi: {
          ...form.extra.taxi,
          serviceName: parsed.items?.[0]?.title ?? form.extra.taxi.serviceName,
          category: mapItemCategoryToTaxiCategory(parsed.items?.[0]?.category),
          serviceDate: parsed.items?.[0]?.serviceDate ?? form.extra.taxi.serviceDate,
          pickupTime: parsed.items?.[0]?.pickupTime ?? form.extra.taxi.pickupTime,
          pickupLocation: parsed.items?.[0]?.pickupLocation ?? form.extra.taxi.pickupLocation,
          dropoffLocation: parsed.items?.[0]?.dropoffLocation ?? form.extra.taxi.dropoffLocation,
          pax: parsed.items?.[0]?.pax ?? form.extra.taxi.pax,
          driverName: parsed.driver?.name ?? form.extra.taxi.driverName,
          driverWhatsapp: parsed.driver?.phone ?? form.extra.taxi.driverWhatsapp,
          plates: parsed.driver?.plates ?? form.extra.taxi.plates,
          carType: parsed.driver?.vehicle ?? form.extra.taxi.carType,
          clientPrice: parsed.items?.[0]?.salePrice ?? form.extra.taxi.clientPrice,
          partnerCost: parsed.items?.[0]?.partnerCost ?? form.extra.taxi.partnerCost
        }
      }
    };
    
    const sale = Number(updated.extra.taxi.clientPrice || updated.items[0].salePrice || 0);
    const cost = Number(updated.extra.taxi.partnerCost || updated.items[0].partnerCost || 0);
    const deposit = Number(updated.depositAmount || 0);
    updated.totalSale = sale;
    updated.totalCost = cost;
    updated.balanceDue = Math.max(sale - deposit, 0);

    setForm(updated);
    setWhatsappText("");
    setShowParser(false);
  }

  function update(path: string, value: string | number | boolean) {
    setForm((current) => current ? setByPath(current, path, value) : current);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form) return;

    const validation = validatePass(form);
    if (validation) {
      setError(validation);
      return;
    }

    setSaving(true);
    setError("");

    const taxi = form.extra.taxi;
    const partnersTotal = form.extra.partners.reduce((sum, partner) => sum + Number(partner.enabled ? partner.clientPrice : 0), 0);
    const sale = Number(taxi.clientPrice || form.items[0].salePrice || 0) + partnersTotal;
    const cost = Number(taxi.partnerCost || form.items[0].partnerCost || 0);
    const deposit = Number(form.depositAmount || 0);
    const next: Booking = {
      ...form,
      totalSale: sale,
      totalCost: cost,
      balanceDue: Math.max(sale - deposit, 0),
      paymentStatus: mapServicePaymentStatus(taxi.paymentStatus),
      items: [{
        ...form.items[0],
        title: taxi.serviceName || form.extra.partners.find((partner) => partner.enabled)?.serviceName || form.items[0].title,
        category: mapPassTypeToItemCategory(form.extra.passType),
        serviceDate: taxi.serviceDate || form.items[0].serviceDate,
        pickupTime: taxi.pickupTime || form.items[0].pickupTime,
        pickupLocation: taxi.pickupLocation || form.items[0].pickupLocation,
        dropoffLocation: taxi.dropoffLocation || form.items[0].dropoffLocation,
        pax: taxi.pax || form.items[0].pax,
        internalNotes: taxi.operationalNotes || form.items[0].internalNotes,
        salePrice: sale,
        partnerCost: cost
      }],
      driver: {
        ...form.driver,
        name: taxi.driverName,
        phone: taxi.driverWhatsapp,
        vehicle: taxi.carType,
        plates: taxi.plates
      },
      updatedAt: new Date().toISOString()
    };

    try {
      const saved = await saveBooking(next);
      router.push(`/app/bookings/${saved.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar el pass.");
    } finally {
      setSaving(false);
    }
  }

  if (!form) {
    return <div className="empty-state"><p>Preparando generador de pass...</p></div>;
  }

  const visiblePartners = visiblePartnerIndexes(form.extra.passType);
  const taxiVisible = usesTaxi(form.extra.passType);

  return (
    <div className="booking-form-container">
      <div className="whatsapp-import-box" style={{ marginBottom: "1.5rem", padding: "1.25rem", borderRadius: "10px", background: "rgba(255,255,255,0.05)", border: "1px dashed rgba(255,255,255,0.15)" }}>
        <button
          type="button"
          onClick={() => setShowParser(!showParser)}
          className="button"
          style={{ width: "100%", justifyContent: "space-between", background: "rgba(37, 211, 102, 0.15)", color: "#25D366", border: "1px solid rgba(37, 211, 102, 0.3)" }}
        >
          <span>💬 Importar datos desde WhatsApp</span>
          <span>{showParser ? "▲ Colapsar" : "▼ Expandir"}</span>
        </button>
        
        {showParser && (
          <div style={{ marginTop: "1rem" }}>
            <textarea
              placeholder="Pega el mensaje o chat de WhatsApp aquí... (Ejemplo:&#10;Nombre: Juan Perez&#10;Hotel: Paradisus&#10;Servicio: Traslado Aeropuerto&#10;Fecha: 15/07/2026&#10;Hora: 14:30&#10;Pax: 3)"
              rows={6}
              value={whatsappText}
              onChange={(e) => setWhatsappText(e.target.value)}
              style={{ width: "100%", padding: "0.75rem", borderRadius: "6px", background: "rgba(0,0,0,0.2)", color: "#fff", border: "1px solid rgba(255,255,255,0.1)", fontFamily: "monospace", fontSize: "0.9rem", resize: "vertical" }}
            />
            <button
              type="button"
              onClick={handleParseWhatsApp}
              className="button"
              style={{ marginTop: "0.5rem", background: "#25D366", color: "#000", fontWeight: "bold" }}
            >
              Completar Formulario Automáticamente
            </button>
          </div>
        )}
      </div>

      <form className="booking-form" onSubmit={onSubmit}>
      <section>
        <h2>Reserva</h2>
        <div className="form-grid">
          <Field label="Codigo voucher" value={form.voucherCode} readOnly />
          <label><span>Estado</span><select value={form.status} onChange={(event) => update("status", event.target.value)}>
            {bookingStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
          </select></label>
          <label><span>Moneda</span><select value={form.currency} onChange={(event) => update("currency", event.target.value)}>
            <option>MXN</option><option>USD</option>
          </select></label>
          <label><span>Metodo de pago general</span><input value={form.paymentMethod} onChange={(event) => update("paymentMethod", event.target.value)} /></label>
          <label><span>Ciudad del servicio</span><input value={form.extra.city} onChange={(event) => update("extra.city", event.target.value)} /></label>
          <label><span>Tipo de Malink Pass</span><select value={form.extra.passType} onChange={(event) => update("extra.passType", event.target.value)}>
            <option value="transfer">Traslado</option>
            <option value="activity">Actividad</option>
            <option value="tour">Tour</option>
            <option value="in_house">In-house</option>
          </select></label>
          <label><span>Canal de origen</span><select value={form.extra.sourceChannel} onChange={(event) => update("extra.sourceChannel", event.target.value)}>
            <option value="whatsapp">WhatsApp</option><option value="messenger">Messenger</option><option value="email">Email</option><option value="manual">Manual</option><option value="partner">Aliado</option><option value="hotel">Hotel</option>
          </select></label>
          <label><span>Responsable interno</span><input value={form.extra.internalOwner} onChange={(event) => update("extra.internalOwner", event.target.value)} /></label>
          <Field label="Fecha de creacion" value={new Date(form.createdAt).toLocaleString("es-MX")} readOnly />
        </div>
      </section>

      <section>
        <h2>Cliente</h2>
        <div className="form-grid">
          <label><span>Nombre completo</span><input required value={form.client.fullName} onChange={(event) => update("client.fullName", event.target.value)} /></label>
          <label><span>WhatsApp</span><input value={form.client.phone} onChange={(event) => update("client.phone", event.target.value)} /></label>
          <label><span>Email</span><input type="email" value={form.client.email} onChange={(event) => update("client.email", event.target.value)} /></label>
          <label><span>Hotel / direccion</span><input value={form.client.hotelOrAddress} onChange={(event) => update("client.hotelOrAddress", event.target.value)} /></label>
          <label><span>Habitacion</span><input value={form.client.roomNumber} onChange={(event) => update("client.roomNumber", event.target.value)} /></label>
          <label><span>Idioma</span><select value={form.client.language} onChange={(event) => update("client.language", event.target.value)}>
            <option value="es">Espanol</option><option value="en">English</option>
          </select></label>
          <label><span>Pais</span><input value={form.client.country} onChange={(event) => update("client.country", event.target.value)} /></label>
          <label className="check-field"><input type="checkbox" checked={form.extra.showClientWhatsappToDriver} onChange={(event) => update("extra.showClientWhatsappToDriver", event.target.checked)} /><span>Mostrar WhatsApp del cliente al chofer</span></label>
        </div>
        <div className="form-grid two">
          <label><span>Notas visibles para cliente</span><textarea rows={3} value={form.client.visibleNotes} onChange={(event) => update("client.visibleNotes", event.target.value)} /></label>
          <label><span>Notas privadas</span><textarea rows={3} value={form.privateNotes} onChange={(event) => update("privateNotes", event.target.value)} /></label>
        </div>
      </section>

      {taxiVisible ? (
        <section>
          <h2>Servicio 1 · Taxi / Taxista anfitrion</h2>
          <div className="form-grid">
            <label><span>Nombre del servicio</span><input value={form.extra.taxi.serviceName} onChange={(event) => update("extra.taxi.serviceName", event.target.value)} /></label>
            <label><span>Categoria</span><select value={form.extra.taxi.category} onChange={(event) => update("extra.taxi.category", event.target.value)}>
              <option value="airport">Aeropuerto</option><option value="city">Ciudad</option><option value="tour">Tour</option><option value="activity">Actividad</option><option value="in_house">In-house</option><option value="special">Especial</option>
            </select></label>
            <label><span>Fecha</span><input type="date" value={form.extra.taxi.serviceDate} onChange={(event) => update("extra.taxi.serviceDate", event.target.value)} /></label>
            <label><span>Hora pickup</span><input type="time" value={form.extra.taxi.pickupTime} onChange={(event) => update("extra.taxi.pickupTime", event.target.value)} /></label>
            <label><span>Pickup</span><input value={form.extra.taxi.pickupLocation} onChange={(event) => update("extra.taxi.pickupLocation", event.target.value)} /></label>
            <label><span>Destino</span><input value={form.extra.taxi.dropoffLocation} onChange={(event) => update("extra.taxi.dropoffLocation", event.target.value)} /></label>
            <label><span>Ciudad</span><input value={form.extra.taxi.city} onChange={(event) => update("extra.taxi.city", event.target.value)} /></label>
            <label><span>Pax</span><input type="number" min="1" value={form.extra.taxi.pax} onChange={(event) => update("extra.taxi.pax", Number(event.target.value))} /></label>
            <label><span>Chofer</span><input value={form.extra.taxi.driverName} onChange={(event) => update("extra.taxi.driverName", event.target.value)} /></label>
            <label><span>WhatsApp chofer</span><input value={form.extra.taxi.driverWhatsapp} onChange={(event) => update("extra.taxi.driverWhatsapp", event.target.value)} /></label>
            <label><span>Numero taxi</span><input value={form.extra.taxi.taxiNumber} onChange={(event) => update("extra.taxi.taxiNumber", event.target.value)} /></label>
            <label><span>Placas</span><input value={form.extra.taxi.plates} onChange={(event) => update("extra.taxi.plates", event.target.value)} /></label>
            <label><span>Tipo de auto</span><input value={form.extra.taxi.carType} onChange={(event) => update("extra.taxi.carType", event.target.value)} /></label>
            <label><span>Capacidad</span><input value={form.extra.taxi.capacity} onChange={(event) => update("extra.taxi.capacity", event.target.value)} /></label>
            <label><span>Precio cliente</span><input type="number" value={form.extra.taxi.clientPrice} onChange={(event) => update("extra.taxi.clientPrice", Number(event.target.value))} /></label>
            <label><span>Costo taxista</span><input type="number" value={form.extra.taxi.partnerCost} onChange={(event) => update("extra.taxi.partnerCost", Number(event.target.value))} /></label>
            <label><span>Pago pendiente</span><input type="number" value={form.extra.taxi.pendingPayment} onChange={(event) => update("extra.taxi.pendingPayment", Number(event.target.value))} /></label>
            <label><span>Quien cobra</span><select value={form.extra.taxi.chargeBy} onChange={(event) => update("extra.taxi.chargeBy", event.target.value)}>
              <option value="driver">Chofer</option><option value="establishment">Establecimiento</option><option value="malink">Malink</option><option value="already_paid">Ya pagado</option><option value="pending">Pendiente</option>
            </select></label>
            <label><span>Estado pago</span><select value={form.extra.taxi.paymentStatus} onChange={(event) => update("extra.taxi.paymentStatus", event.target.value)}>
              <option value="pending">Pendiente</option><option value="paid">Pagado</option><option value="partial">Parcial</option><option value="courtesy">Cortesia</option>
            </select></label>
            <label><span>Metodo pago</span><select value={form.extra.taxi.paymentMethod} onChange={(event) => update("extra.taxi.paymentMethod", event.target.value)}>
              <option value="cash">Efectivo</option><option value="card">Tarjeta</option><option value="transfer">Transferencia</option><option value="already_paid">Ya pagado</option><option value="courtesy">Cortesia</option><option value="pending">Pendiente</option>
            </select></label>
          </div>
          <div className="extras-grid">
            {form.extra.taxi.extras.map((extra, index) => (
              <label className="extra-option" key={extra.name}>
                <input type="checkbox" checked={extra.selected} onChange={(event) => update(`extra.taxi.extras.${index}.selected`, event.target.checked)} />
                <span>{extra.name}</span>
                <input type="number" min="0" placeholder="Precio" value={extra.price} onChange={(event) => update(`extra.taxi.extras.${index}.price`, Number(event.target.value))} />
              </label>
            ))}
          </div>
          <div className="form-grid two">
            <label><span>Notas operativas taxi</span><textarea rows={4} value={form.extra.taxi.operationalNotes} onChange={(event) => update("extra.taxi.operationalNotes", event.target.value)} /></label>
            <label><span>Descripcion para ubicar al turista</span><textarea rows={4} value={form.extra.taxi.locationDescription} onChange={(event) => update("extra.taxi.locationDescription", event.target.value)} /></label>
            <label><span>Incluye traslado</span><textarea rows={4} value={form.extra.taxi.includes} onChange={(event) => update("extra.taxi.includes", event.target.value)} /></label>
            <label><span>No incluye traslado</span><textarea rows={4} value={form.extra.taxi.excludes} onChange={(event) => update("extra.taxi.excludes", event.target.value)} /></label>
            <label><span>Incidencias / seguimiento</span><textarea rows={4} value={form.incidentNotes} onChange={(event) => update("incidentNotes", event.target.value)} /></label>
          </div>
        </section>
      ) : null}

      {visiblePartners.map((partnerIndex) => (
        <PartnerFields
          key={partnerIndex}
          index={partnerIndex}
          partner={form.extra.partners[partnerIndex]}
          isInHouse={form.extra.passType === "in_house" || partnerIndex === 3}
          update={update}
        />
      ))}

      {error ? <div className="form-error">{error}</div> : null}
      <button className="button sticky-save" type="submit" disabled={saving}><Save size={16} /> {saving ? "Guardando..." : "Guardar pass"}</button>
      </form>
    </div>
  );
}

function PartnerFields({ index, partner, isInHouse, update }: { index: number; partner: PartnerService; isInHouse: boolean; update: (path: string, value: string | number | boolean) => void }) {
  const base = `extra.partners.${index}`;
  return (
    <section>
      <h2>Servicio {index + 2} · {isInHouse ? "In-house / proveedor" : `Aliado / establecimiento ${index + 1}`}</h2>
      <div className="form-grid">
        <label className="check-field"><input type="checkbox" checked={partner.enabled} onChange={(event) => update(`${base}.enabled`, event.target.checked)} /><span>Activar modulo</span></label>
        <label><span>{isInHouse ? "Proveedor" : "Establecimiento"}</span><input value={partner.establishmentName} onChange={(event) => update(`${base}.establishmentName`, event.target.value)} /></label>
        <label><span>Servicio / experiencia</span><input value={partner.serviceName} onChange={(event) => update(`${base}.serviceName`, event.target.value)} /></label>
        <label><span>Servicios solicitados</span><input value={partner.requestedServices} onChange={(event) => update(`${base}.requestedServices`, event.target.value)} /></label>
        <label><span>Ubicacion / referencia</span><input value={partner.locationReference} onChange={(event) => update(`${base}.locationReference`, event.target.value)} /></label>
        <label><span>Persona que recibe</span><input value={partner.receivingPerson} onChange={(event) => update(`${base}.receivingPerson`, event.target.value)} /></label>
        <label><span>WhatsApp aliado</span><input value={partner.partnerWhatsapp} onChange={(event) => update(`${base}.partnerWhatsapp`, event.target.value)} /></label>
        <label><span>Beneficio cliente</span><input value={partner.benefit} onChange={(event) => update(`${base}.benefit`, event.target.value)} /></label>
        <label><span>Precio cliente/caja</span><input type="number" value={partner.clientPrice} onChange={(event) => update(`${base}.clientPrice`, Number(event.target.value))} /></label>
        <label><span>Hora sugerida / itinerario</span><input value={partner.itineraryTime} onChange={(event) => update(`${base}.itineraryTime`, event.target.value)} /></label>
        <label><span>Forma de pago</span><select value={partner.paymentMethod} onChange={(event) => update(`${base}.paymentMethod`, event.target.value)}>
          <option value="cash">Efectivo</option><option value="card">Tarjeta</option><option value="transfer">Transferencia</option><option value="cashier">Pago en caja</option><option value="already_paid">Ya pagado</option><option value="courtesy">Cortesia</option>
        </select></label>
        <label><span>Estado pago</span><select value={partner.paymentStatus} onChange={(event) => update(`${base}.paymentStatus`, event.target.value)}>
          <option value="pending">Pendiente</option><option value="paid">Pagado</option><option value="partial">Parcial</option><option value="courtesy">Cortesia</option>
        </select></label>
        {isInHouse ? (
          <>
            <label><span>Direccion cliente</span><input value={partner.clientAddress} onChange={(event) => update(`${base}.clientAddress`, event.target.value)} /></label>
            <label><span>Hora llegada proveedor</span><input type="time" value={partner.providerArrivalTime} onChange={(event) => update(`${base}.providerArrivalTime`, event.target.value)} /></label>
            <label><span>Contacto responsable</span><input value={partner.responsibleContact} onChange={(event) => update(`${base}.responsibleContact`, event.target.value)} /></label>
          </>
        ) : null}
      </div>
      <div className="form-grid two">
        <label><span>Notas para aliado</span><textarea rows={4} value={partner.partnerNotes} onChange={(event) => update(`${base}.partnerNotes`, event.target.value)} /></label>
        <label><span>Descripcion / ubicacion para turista</span><textarea rows={4} value={partner.locationDescription} onChange={(event) => update(`${base}.locationDescription`, event.target.value)} /></label>
        <label><span>Servicios que debe recibir / incluye</span><textarea rows={4} value={partner.includes} onChange={(event) => update(`${base}.includes`, event.target.value)} /></label>
        <label><span>No incluye / extras opcionales</span><textarea rows={4} value={partner.excludes} onChange={(event) => update(`${base}.excludes`, event.target.value)} /></label>
        <label><span>Notas visibles cliente</span><textarea rows={4} value={partner.clientNotes} onChange={(event) => update(`${base}.clientNotes`, event.target.value)} /></label>
      </div>
    </section>
  );
}

function Field({ label, value, readOnly }: { label: string; value: string; readOnly?: boolean }) {
  return <label><span>{label}</span><input value={value} readOnly={readOnly} /></label>;
}

async function createDefaultBooking(): Promise<Booking> {
  const seed = await createBookingSeed();
  const extra = defaultBookingExtra("transfer");

  return {
    ...seed,
    status: "draft",
    currency: "MXN",
    totalSale: 0,
    totalCost: 0,
    depositAmount: 0,
    balanceDue: 0,
    paymentStatus: "pending",
    paymentMethod: "",
    incidentNotes: "",
    privateNotes: "",
    client: {
      id: `client-${Date.now()}`,
      fullName: "",
      phone: "",
      email: "",
      language: "es",
      hotelOrAddress: "",
      roomNumber: "",
      country: "",
      visibleNotes: ""
    },
    items: [{
      id: `item-${Date.now()}`,
      title: "",
      category: "transfer",
      serviceDate: "",
      pickupTime: "",
      pickupLocation: "",
      dropoffLocation: "",
      pax: 1,
      publicNotes: "",
      internalNotes: "",
      partnerName: "",
      partnerPhone: "",
      partnerCost: 0,
      salePrice: 0
    }],
    driver: {
      id: `driver-${Date.now()}`,
      name: "",
      phone: "",
      vehicle: "",
      plates: ""
    },
    commissions: [{
      id: `commission-${Date.now()}`,
      allyName: "",
      allyType: "referral",
      amount: 0,
      status: "pending",
      notes: ""
    }],
    extra
  };
}

function validatePass(form: Booking) {
  const taxiRequired = usesTaxi(form.extra.passType);
  if (!form.client.fullName.trim()) return "Agrega el nombre completo del cliente.";
  if (!form.extra.passType) return "Selecciona el tipo de Malink Pass.";
  if (!form.extra.city.trim()) return "Agrega la ciudad del servicio.";
  if (taxiRequired) {
    if (!form.extra.taxi.serviceDate) return "Agrega la fecha del servicio de taxi.";
    if (!form.extra.taxi.serviceName.trim()) return "Agrega el servicio principal de taxi.";
    if (!form.extra.taxi.pickupLocation.trim()) return "Agrega el pickup del taxi.";
    if (!form.extra.taxi.pax || form.extra.taxi.pax < 1) return "Agrega el numero de pasajeros.";
  }
  if (form.extra.passType === "in_house") {
    const inHouse = form.extra.partners[3];
    if (!inHouse.serviceName.trim() && !inHouse.requestedServices.trim()) return "Agrega el servicio in-house principal.";
  }
  return "";
}

function mapServicePaymentStatus(status: string) {
  if (status === "paid") return "paid";
  if (status === "partial") return "partial";
  return "pending";
}

function mapPassTypeToItemCategory(passType: Booking["extra"]["passType"]) {
  if (passType === "activity") return "experience";
  if (passType === "in_house") return "in_house";
  if (passType === "tour") return "tour";
  return "transfer";
}

function mapItemCategoryToPassType(category: string | undefined, fallback: Booking["extra"]["passType"]) {
  if (category === "transfer") return "transfer";
  if (category === "experience") return "activity";
  if (category === "tour") return "tour";
  if (category === "in_house") return "in_house";
  return fallback;
}

function mapItemCategoryToTaxiCategory(category: string | undefined): Booking["extra"]["taxi"]["category"] {
  if (category === "transfer") return "airport";
  if (category === "experience") return "activity";
  if (category === "in_house") return "in_house";
  if (category === "tour") return "tour";
  return "special";
}

function setByPath<T>(source: T, path: string, value: string | number | boolean): T {
  const clone = structuredClone(source);
  const parts = path.split(".");
  let cursor: any = clone;
  parts.slice(0, -1).forEach((part) => {
    cursor = Array.isArray(cursor) ? cursor[Number(part)] : cursor[part];
  });
  cursor[parts.at(-1) as string] = value;
  return clone;
}
