"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { ArrowLeft, Archive, Pause, Save, Send } from "lucide-react";
import { emptyCatalogService, getCatalogService, saveCatalogService } from "@/lib/catalog-services-repository";
import type { CatalogService, EditorialStatus } from "@/lib/types";

type Props = { serviceId?: string };

const lines = (value: string) => value.split("\n").map((item) => item.trim()).filter(Boolean);
const text = (value: string[]) => Array.isArray(value) ? value.join("\n") : "";

export function CatalogServiceForm({ serviceId }: Props) {
  const router = useRouter();
  const [form, setForm] = useState<CatalogService | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!serviceId || serviceId === "new") {
      setForm(emptyCatalogService());
      return;
    }
    getCatalogService(serviceId).then((data) => data ? setForm(data) : setError("Servicio no encontrado.")).catch((err) => setError(err.message));
  }, [serviceId]);

  function update<K extends keyof CatalogService>(key: K, value: CatalogService[K]) {
    setForm((current) => current ? { ...current, [key]: value } : current);
  }

  async function submit(status?: EditorialStatus) {
    if (!form) return;
    setSaving(true);
    setError("");
    try {
      await saveCatalogService({
        ...form,
        galleryUrls: lines(String(form.galleryUrls)),
        includes: lines(String(form.includes)),
        notIncludes: lines(String(form.notIncludes)),
        itinerary: lines(String(form.itinerary)),
        policies: lines(String(form.policies))
      }, status);
      router.push("/app/services");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar el servicio.");
    } finally {
      setSaving(false);
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    submit(form?.editorialStatus || "draft");
  }

  if (error) return <div className="empty-state"><p>{error}</p><Link className="button" href="/app/services">Volver</Link></div>;
  if (!form) return <div className="empty-state"><p>Cargando servicio...</p></div>;

  return (
    <div className="booking-form-container">
      <Link href="/app/services" className="link-button"><ArrowLeft size={14} /> Volver a servicios</Link>
      <form className="booking-form" onSubmit={onSubmit}>
        <section>
          <h2>Servicio publico</h2>
          <div className="form-grid">
            <label><span>Nombre</span><input required value={form.name} onChange={(e) => update("name", e.target.value)} /></label>
            <label><span>Slug</span><input value={form.slug} onChange={(e) => update("slug", e.target.value)} placeholder="cenote-tacos-locales" /></label>
            <label><span>Tipo</span><select value={form.type} onChange={(e) => update("type", e.target.value as CatalogService["type"])}><option value="transfer">Traslado</option><option value="tour">Tour</option><option value="activity">Actividad</option><option value="inhouse">In-house</option><option value="experience">Experiencia</option><option value="other">Otro</option></select></label>
            <label><span>Estado</span><select value={form.editorialStatus} onChange={(e) => update("editorialStatus", e.target.value as EditorialStatus)}><option value="draft">Borrador</option><option value="published">Publicado</option><option value="paused">Pausado</option><option value="archived">Archivado</option></select></label>
            <label><span>Ciudad</span><input value={form.city} onChange={(e) => update("city", e.target.value)} /></label>
            <label><span>Segmento</span><input value={form.segment} onChange={(e) => update("segment", e.target.value)} /></label>
            <label><span>Duracion</span><input value={form.duration} onChange={(e) => update("duration", e.target.value)} /></label>
            <label><span>Destacado</span><select value={form.isFeatured ? "yes" : "no"} onChange={(e) => update("isFeatured", e.target.value === "yes")}><option value="no">No</option><option value="yes">Si</option></select></label>
          </div>
        </section>
        <section>
          <h2>Precios y capacidad</h2>
          <div className="form-grid">
            <label><span>Precio publico</span><input type="number" min="0" value={form.pricePublic} onChange={(e) => update("pricePublic", Number(e.target.value))} /></label>
            <label><span>Precio por persona</span><input type="number" min="0" value={form.pricePerPerson} onChange={(e) => update("pricePerPerson", Number(e.target.value))} /></label>
            <label><span>Min pax</span><input type="number" min="1" value={form.minPax} onChange={(e) => update("minPax", Number(e.target.value))} /></label>
            <label><span>Max pax</span><input type="number" min="1" value={form.maxPax} onChange={(e) => update("maxPax", Number(e.target.value))} /></label>
          </div>
        </section>
        <section>
          <h2>Contenido</h2>
          <div className="form-grid two">
            <label><span>Descripcion</span><textarea rows={7} value={form.description} onChange={(e) => update("description", e.target.value)} /></label>
            <label><span>URL portada</span><textarea rows={7} value={form.coverImageUrl} onChange={(e) => update("coverImageUrl", e.target.value)} /></label>
            <label><span>Galeria, una URL por linea</span><textarea rows={7} value={text(form.galleryUrls)} onChange={(e) => update("galleryUrls", lines(e.target.value))} /></label>
            <label><span>Itinerario, una linea por punto</span><textarea rows={7} value={text(form.itinerary)} onChange={(e) => update("itinerary", lines(e.target.value))} /></label>
            <label><span>Incluye</span><textarea rows={7} value={text(form.includes)} onChange={(e) => update("includes", lines(e.target.value))} /></label>
            <label><span>No incluye</span><textarea rows={7} value={text(form.notIncludes)} onChange={(e) => update("notIncludes", lines(e.target.value))} /></label>
            <label><span>Politicas</span><textarea rows={7} value={text(form.policies)} onChange={(e) => update("policies", lines(e.target.value))} /></label>
          </div>
        </section>
        <div className="action-panel">
          <button className="button button-ghost" type="button" disabled={saving} onClick={() => submit("draft")}><Save size={16} /> Guardar borrador</button>
          <button className="button" type="button" disabled={saving} onClick={() => submit("published")}><Send size={16} /> Publicar</button>
          <button className="button button-ghost" type="button" disabled={saving} onClick={() => submit("paused")}><Pause size={16} /> Pausar</button>
          <button className="button button-ghost" type="button" disabled={saving} onClick={() => submit("archived")}><Archive size={16} /> Archivar</button>
        </div>
      </form>
    </div>
  );
}
