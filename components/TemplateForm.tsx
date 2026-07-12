"use client";

import { Save, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import type { TourTemplate } from "@/lib/types";
import { getTemplateById, saveTemplate } from "@/lib/templates-repository";
import Link from "next/link";

type TemplateFormProps = {
  templateId?: string;
};

export function TemplateForm({ templateId }: TemplateFormProps) {
  const router = useRouter();
  const [form, setForm] = useState<TourTemplate | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!templateId || templateId === "new") {
      // Create default empty template
      setForm({
        id: "",
        title: "",
        category: "tour",
        description: "",
        itinerary: [],
        salePrice: 0,
        partnerCost: 0,
        currency: "MXN",
        capacityMin: 1,
        capacityMax: 10,
        whatsIncluded: [],
        whatsNotIncluded: [],
        images: ["", "", "", "", ""],
        duration: "",
        meetingPoint: "",
        languages: ["es", "en"],
        active: true
      });
      return;
    }

    getTemplateById(templateId)
      .then((data) => {
        if (data) {
          // Pad images array to exactly 5 elements
          const imgs = [...(data.images || [])];
          while (imgs.length < 5) imgs.push("");
          setForm({ ...data, images: imgs });
        } else {
          setError("No se encontró la plantilla");
        }
      })
      .catch((err) => setError(err.message));
  }, [templateId]);

  function update(field: keyof TourTemplate, value: any) {
    setForm((current) => (current ? { ...current, [field]: value } : current));
  }

  function handleImageChange(index: number, val: string) {
    if (!form) return;
    const imgs = [...form.images];
    imgs[index] = val;
    update("images", imgs);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form) return;
    setSaving(true);
    setError("");

    // Clean up empty lines/items
    const cleanItinerary = typeof form.itinerary === "string" 
      ? (form.itinerary as string).split("\n").map(s => s.trim()).filter(Boolean)
      : form.itinerary;

    const cleanIncluded = typeof form.whatsIncluded === "string"
      ? (form.whatsIncluded as string).split("\n").map(s => s.trim()).filter(Boolean)
      : form.whatsIncluded;

    const cleanNotIncluded = typeof form.whatsNotIncluded === "string"
      ? (form.whatsNotIncluded as string).split("\n").map(s => s.trim()).filter(Boolean)
      : form.whatsNotIncluded;

    const cleanImages = form.images.map(s => s.trim()).filter(Boolean);

    const next: TourTemplate = {
      ...form,
      itinerary: cleanItinerary,
      whatsIncluded: cleanIncluded,
      whatsNotIncluded: cleanNotIncluded,
      images: cleanImages,
      salePrice: Number(form.salePrice || 0),
      partnerCost: Number(form.partnerCost || 0),
      capacityMin: Number(form.capacityMin || 1),
      capacityMax: Number(form.capacityMax || 10)
    };

    try {
      await saveTemplate(next);
      router.push("/app/templates");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar la plantilla.");
    } finally {
      setSaving(false);
    }
  }

  if (error) {
    return (
      <div className="list-card" style={{ padding: "20px" }}>
        <div className="form-error">{error}</div>
        <Link href="/app/templates" className="button button-ghost" style={{ marginTop: "1rem" }}><ArrowLeft size={16} /> Volver a Plantillas</Link>
      </div>
    );
  }

  if (!form) {
    return <div className="empty-state"><p>Cargando formulario...</p></div>;
  }

  // Convert arrays to newline-separated strings for editing in textarea
  const itineraryText = Array.isArray(form.itinerary) ? form.itinerary.join("\n") : (form.itinerary || "");
  const includedText = Array.isArray(form.whatsIncluded) ? form.whatsIncluded.join("\n") : (form.whatsIncluded || "");
  const notIncludedText = Array.isArray(form.whatsNotIncluded) ? form.whatsNotIncluded.join("\n") : (form.whatsNotIncluded || "");

  return (
    <div className="booking-form-container">
      <div style={{ marginBottom: "1.5rem" }}>
        <Link href="/app/templates" className="link-button"><ArrowLeft size={14} /> Volver a Plantillas</Link>
      </div>

      <form className="booking-form" onSubmit={onSubmit}>
        <section>
          <h2>Información Básica</h2>
          <div className="form-grid">
            <label>
              <span>Título del Tour / Servicio</span>
              <input required value={form.title} onChange={(e) => update("title", e.target.value)} placeholder="Ej. Tour Privado a Chichen Itza VIP" />
            </label>
            <label>
              <span>Categoría</span>
              <select value={form.category} onChange={(e) => update("category", e.target.value)}>
                <option value="transfer">Traslado (Transfer)</option>
                <option value="tour">Tour</option>
                <option value="experience">Experiencia</option>
                <option value="in_house">Servicio In-House</option>
                <option value="other">Otro</option>
              </select>
            </label>
            <label>
              <span>Duración estimada</span>
              <input value={form.duration} onChange={(e) => update("duration", e.target.value)} placeholder="Ej. 4 horas, 1 día, 90 minutos" />
            </label>
            <label>
              <span>Punto de encuentro</span>
              <input value={form.meetingPoint} onChange={(e) => update("meetingPoint", e.target.value)} placeholder="Ej. Lobby de tu Hotel, Terminal del Aeropuerto" />
            </label>
            <label>
              <span>Activo (visible en catálogo)</span>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "8px" }}>
                <input type="checkbox" checked={form.active} onChange={(e) => update("active", e.target.checked)} style={{ width: "20px", height: "20px", cursor: "pointer" }} />
                <span>Mostrar esta plantilla en el catálogo web público</span>
              </div>
            </label>
          </div>
        </section>

        <section>
          <h2>Precios y Capacidad</h2>
          <div className="form-grid">
            <label>
              <span>Precio Venta (Cliente)</span>
              <input type="number" min="0" value={form.salePrice} onChange={(e) => update("salePrice", e.target.value)} />
            </label>
            <label>
              <span>Costo Aliado / Proveedor</span>
              <input type="number" min="0" value={form.partnerCost} onChange={(e) => update("partnerCost", e.target.value)} />
            </label>
            <label>
              <span>Moneda</span>
              <select value={form.currency} onChange={(e) => update("currency", e.target.value)}>
                <option value="MXN">MXN</option>
                <option value="USD">USD</option>
              </select>
            </label>
            <label>
              <span>Capacidad Mínima (Pax)</span>
              <input type="number" min="1" value={form.capacityMin} onChange={(e) => update("capacityMin", e.target.value)} />
            </label>
            <label>
              <span>Capacidad Máxima (Pax)</span>
              <input type="number" min="1" value={form.capacityMax} onChange={(e) => update("capacityMax", e.target.value)} />
            </label>
          </div>
        </section>

        <section>
          <h2>Descripción e Itinerario (Una parada/nota por línea)</h2>
          <div className="form-grid single" style={{ display: "grid", gap: "15px" }}>
            <label>
              <span>Descripción del servicio</span>
              <textarea rows={4} value={form.description} onChange={(e) => update("description", e.target.value)} placeholder="Escribe de qué se trata la actividad, historia, atractivos, etc." />
            </label>
            <label>
              <span>Itinerario / Ruta (Una parada por línea)</span>
              <textarea 
                rows={6} 
                value={itineraryText} 
                onChange={(e) => update("itinerary", e.target.value)} 
                placeholder="Ej:&#10;Lobby de tu Hotel (Pick up)&#10;Visita a las Ruinas de Tulum (2 horas)&#10;Nado en Cenote Sagrado (1 hora)&#10;Regreso al Hotel (Drop off)" 
              />
            </label>
          </div>
        </section>

        <section>
          <h2>Detalles de Inclusión (Un elemento por línea)</h2>
          <div className="form-grid two">
            <label>
              <span>¿Qué incluye?</span>
              <textarea 
                rows={6} 
                value={includedText} 
                onChange={(e) => update("whatsIncluded", e.target.value)} 
                placeholder="Ej:&#10;Transportación privada con A/C&#10;Guía certificado&#10;Bebidas frías de cortesía&#10;Entradas arqueológicas" 
              />
            </label>
            <label>
              <span>¿Qué NO incluye?</span>
              <textarea 
                rows={6} 
                value={notIncludedText} 
                onChange={(e) => update("whatsNotIncluded", e.target.value)} 
                placeholder="Ej:&#10;Propinas para guías y choferes&#10;Comidas o paradas adicionales&#10;Uso de cámaras de video profesionales" 
              />
            </label>
          </div>
        </section>

        <section>
          <h2>Cajón de Imágenes (4 a 5 enlaces de fotos)</h2>
          <div className="form-grid" style={{ display: "grid", gap: "10px" }}>
            {form.images.map((img, i) => (
              <label key={i}>
                <span>Enlace de Imagen {i + 1}</span>
                <input 
                  value={img} 
                  onChange={(e) => handleImageChange(i, e.target.value)} 
                  placeholder="https://images.unsplash.com/photo-..." 
                />
              </label>
            ))}
            <span style={{ fontSize: "11px", color: "var(--muted)", gridColumn: "1 / -1" }}>
              * Tip: Puedes buscar fotos en Unsplash.com, dar click derecho a la foto, copiar dirección de imagen y pegarla aquí.
            </span>
          </div>
        </section>

        <button className="button sticky-save" type="submit" disabled={saving} style={{ position: "fixed", bottom: "24px", right: "24px", zIndex: 100 }}>
          <Save size={16} /> {saving ? "Guardando..." : "Guardar plantilla"}
        </button>
      </form>
    </div>
  );
}
