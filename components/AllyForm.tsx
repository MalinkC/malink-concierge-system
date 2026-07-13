"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { Archive, ArrowLeft, Pause, Save, Send } from "lucide-react";
import { emptyAlly, getAlly, saveAlly } from "@/lib/allies-repository";
import type { Ally, EditorialStatus } from "@/lib/types";

type Props = { allyId?: string };
const lines = (value: string) => value.split("\n").map((item) => item.trim()).filter(Boolean);
const text = (value: any[]) => Array.isArray(value) ? value.map((item) => typeof item === "string" ? item : item.t || item.name || JSON.stringify(item)).join("\n") : "";

export function AllyForm({ allyId }: Props) {
  const router = useRouter();
  const [form, setForm] = useState<Ally | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!allyId || allyId === "new") {
      setForm(emptyAlly());
      return;
    }
    getAlly(allyId).then((data) => data ? setForm(data) : setError("Aliado no encontrado.")).catch((err) => setError(err.message));
  }, [allyId]);

  function update<K extends keyof Ally>(key: K, value: Ally[K]) {
    setForm((current) => current ? { ...current, [key]: value } : current);
  }

  async function submit(status?: EditorialStatus) {
    if (!form) return;
    setSaving(true);
    setError("");
    try {
      await saveAlly({
        ...form,
        galleryUrls: lines(String(form.galleryUrls)),
        includes: lines(String(form.includes)),
        services: lines(String(form.services)).map((name) => ({ name, price: 0, pricing: "per_person" }))
      }, status);
      router.push("/app/allies");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar el aliado.");
    } finally {
      setSaving(false);
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    submit(form?.editorialStatus || "draft");
  }

  if (error) return <div className="empty-state"><p>{error}</p><Link className="button" href="/app/allies">Volver</Link></div>;
  if (!form) return <div className="empty-state"><p>Cargando aliado...</p></div>;

  return (
    <div className="booking-form-container">
      <Link href="/app/allies" className="link-button"><ArrowLeft size={14} /> Volver a aliados</Link>
      <form className="booking-form" onSubmit={onSubmit}>
        <section>
          <h2>Aliado local</h2>
          <div className="form-grid">
            <label><span>Nombre</span><input required value={form.name} onChange={(e) => update("name", e.target.value)} /></label>
            <label><span>Categoria</span><input value={form.category} onChange={(e) => update("category", e.target.value)} /></label>
            <label><span>Subcategoria</span><input value={form.subcategory} onChange={(e) => update("subcategory", e.target.value)} /></label>
            <label><span>Tipo</span><input value={form.allyType} onChange={(e) => update("allyType", e.target.value)} /></label>
            <label><span>Nivel</span><input value={form.level} onChange={(e) => update("level", e.target.value)} /></label>
            <label><span>Ciudad</span><input value={form.city} onChange={(e) => update("city", e.target.value)} /></label>
            <label><span>Telefono</span><input value={form.phone} onChange={(e) => update("phone", e.target.value)} /></label>
            <label><span>Estado</span><select value={form.editorialStatus} onChange={(e) => update("editorialStatus", e.target.value as EditorialStatus)}><option value="draft">Borrador</option><option value="published">Publicado</option><option value="paused">Pausado</option><option value="archived">Archivado</option></select></label>
          </div>
        </section>
        <section>
          <h2>Vitrina</h2>
          <div className="form-grid two">
            <label><span>Ubicacion</span><textarea rows={5} value={form.location} onChange={(e) => update("location", e.target.value)} /></label>
            <label><span>Horarios</span><textarea rows={5} value={form.hours} onChange={(e) => update("hours", e.target.value)} /></label>
            <label><span>Descripcion</span><textarea rows={7} value={form.description} onChange={(e) => update("description", e.target.value)} /></label>
            <label><span>Contacto operativo</span><textarea rows={7} value={form.contactName} onChange={(e) => update("contactName", e.target.value)} /></label>
            <label><span>URL portada</span><textarea rows={5} value={form.coverImageUrl} onChange={(e) => update("coverImageUrl", e.target.value)} /></label>
            <label><span>Galeria, una URL por linea</span><textarea rows={5} value={text(form.galleryUrls)} onChange={(e) => update("galleryUrls", lines(e.target.value))} /></label>
            <label><span>Servicios reservables, uno por linea</span><textarea rows={7} value={text(form.services)} onChange={(e) => update("services", lines(e.target.value).map((name) => ({ name, price: 0, pricing: "per_person" })))} /></label>
            <label><span>Incluye / condiciones, una por linea</span><textarea rows={7} value={text(form.includes)} onChange={(e) => update("includes", lines(e.target.value))} /></label>
            <label><span>Notas internas</span><textarea rows={5} value={form.notes} onChange={(e) => update("notes", e.target.value)} /></label>
          </div>
        </section>
        <div className="action-panel">
          <button className="button button-ghost" type="button" disabled={saving} onClick={() => submit("draft")}><Save size={16} /> Guardar borrador</button>
          <button className="button" type="button" disabled={saving} onClick={() => submit("published")}><Send size={16} /> Publicar</button>
          <button className="button button-ghost" type="button" disabled={saving} onClick={() => submit("paused")}><Pause size={16} /> Despublicar</button>
          <button className="button button-ghost" type="button" disabled={saving} onClick={() => submit("archived")}><Archive size={16} /> Archivar</button>
        </div>
      </form>
    </div>
  );
}
