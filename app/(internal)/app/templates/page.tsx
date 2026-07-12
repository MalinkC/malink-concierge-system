"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Plus, Edit, Copy, Trash } from "lucide-react";
import { PassShell } from "@/components/PassShell";
import { listTemplates, deleteTemplate, saveTemplate } from "@/lib/templates-repository";
import type { TourTemplate } from "@/lib/types";
import { money } from "@/lib/voucher";

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<TourTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadTemplates();
  }, []);

  async function loadTemplates() {
    try {
      const data = await listTemplates();
      setTemplates(data);
    } catch (err: any) {
      setError(err.message || "Error al cargar las plantillas");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Estás seguro de que deseas eliminar esta plantilla?")) return;
    try {
      await deleteTemplate(id);
      setTemplates(templates.filter((t) => t.id !== id));
    } catch (err: any) {
      alert("No se pudo eliminar la plantilla: " + err.message);
    }
  }

  async function handleDuplicate(template: TourTemplate) {
    try {
      const clone: TourTemplate = {
        ...template,
        id: "",
        title: `${template.title} (Copia)`,
        createdAt: undefined,
        updatedAt: undefined
      };
      const saved = await saveTemplate(clone);
      setTemplates([saved, ...templates]);
      alert("Plantilla duplicada con éxito");
    } catch (err: any) {
      alert("No se pudo duplicar la plantilla: " + err.message);
    }
  }

  return (
    <PassShell eyebrow="GESTIÓN DE PLANTILLAS" title="Tours y Actividades">
      <div className="list-card">
        <div className="list-toolbar">
          <div>
            <strong>{templates.length} plantillas</strong>
            <span>Estas plantillas se usan en el catálogo público para que los clientes reserven.</span>
          </div>
          <Link className="button" href="/app/templates/new"><Plus size={16} /> Nueva plantilla</Link>
        </div>

        {error ? <div className="form-error">{error}</div> : null}

        {loading ? (
          <div className="empty-state"><p>Cargando plantillas...</p></div>
        ) : templates.length === 0 ? (
          <div className="empty-state"><p>No tienes plantillas creadas.</p></div>
        ) : (
          <div className="booking-table" style={{ display: "grid", gap: "10px", padding: "20px" }}>
            {templates.map((template) => (
              <div 
                key={template.id} 
                style={{ 
                  display: "flex", 
                  justifyContent: "space-between", 
                  alignItems: "center", 
                  padding: "16px", 
                  borderRadius: "8px", 
                  background: "rgba(255,255,255,0.03)", 
                  border: "1px solid var(--line)" 
                }}
              >
                <div style={{ display: "grid", gap: "4px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                    <strong style={{ fontSize: "16px" }}>{template.title}</strong>
                    <span 
                      className={`status-badge`} 
                      style={{ 
                        fontSize: "9px", 
                        padding: "2px 8px", 
                        borderRadius: "999px",
                        background: template.category === "transfer" ? "rgba(6, 182, 212, 0.15)" : "rgba(34, 197, 94, 0.15)",
                        color: template.category === "transfer" ? "#06b6d4" : "#22c55e",
                        border: template.category === "transfer" ? "1px solid rgba(6, 182, 212, 0.25)" : "1px solid rgba(34, 197, 94, 0.25)"
                      }}
                    >
                      {template.category.toUpperCase()}
                    </span>
                    {!template.active && (
                      <span style={{ fontSize: "9px", color: "var(--danger)", background: "rgba(255, 140, 120, 0.1)", border: "1px solid rgba(255, 140, 120, 0.2)", padding: "2px 8px", borderRadius: "999px" }}>Inactivo</span>
                    )}
                  </div>
                  <span style={{ fontSize: "12px", color: "var(--muted)" }}>
                    Duración: {template.duration || "N/A"} · Capacidad: {template.capacityMin}-{template.capacityMax} pax
                  </span>
                  <span style={{ fontSize: "14px", color: "var(--turquoise)", fontWeight: "bold" }}>
                    Público: {money(template.salePrice, template.currency)} · Costo: {money(template.partnerCost, template.currency)}
                  </span>
                </div>
                
                <div style={{ display: "flex", gap: "10px" }}>
                  <Link 
                    href={`/app/templates/${template.id}`} 
                    className="button button-ghost" 
                    style={{ padding: "8px 12px", fontSize: "11px", gap: "6px" }}
                  >
                    <Edit size={14} /> Editar
                  </Link>
                  <button 
                    onClick={() => handleDuplicate(template)} 
                    className="button button-ghost" 
                    style={{ padding: "8px 12px", fontSize: "11px", gap: "6px" }}
                  >
                    <Copy size={14} /> Duplicar
                  </button>
                  <button 
                    onClick={() => handleDelete(template.id)} 
                    className="button button-ghost" 
                    style={{ padding: "8px 12px", fontSize: "11px", gap: "6px", borderColor: "rgba(255, 140, 120, 0.3)", color: "var(--danger)" }}
                  >
                    <Trash size={14} /> Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PassShell>
  );
}
