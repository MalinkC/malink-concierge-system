"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Edit, Plus } from "lucide-react";
import { PassShell } from "@/components/PassShell";
import { listAllies } from "@/lib/allies-repository";
import type { Ally } from "@/lib/types";

export default function AlliesPage() {
  const [items, setItems] = useState<Ally[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    listAllies().then(setItems).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, []);

  return (
    <PassShell eyebrow="RED LOCAL" title="Aliados">
      <div className="list-card">
        <div className="list-toolbar">
          <div><strong>{items.length} aliados</strong><span>Vitrina publica y operacion local.</span></div>
          <Link className="button" href="/app/allies/new"><Plus size={16} /> Nuevo aliado</Link>
        </div>
        {error ? <div className="form-error">{error}</div> : null}
        {loading ? <div className="empty-state"><p>Cargando aliados...</p></div> : (
          <div className="booking-table">
            {items.map((item) => (
              <Link className="booking-row" key={item.id} href={`/app/allies/${item.id}`}>
                <div><strong>{item.name}</strong><small>{item.city || "Sin ciudad"} · {item.location || "Sin ubicacion"}</small></div>
                <div><span className={`status-badge status-${item.editorialStatus}`}>{item.editorialStatus}</span></div>
                <div>{item.category || "Sin categoria"}<small>{item.subcategory || "Sin subcategoria"}</small></div>
                <div>{item.allyType}</div>
                <div>Nivel {item.level}</div>
                <Edit size={16} />
              </Link>
            ))}
            {!items.length ? <div className="empty-state"><p>No hay aliados todavia.</p></div> : null}
          </div>
        )}
      </div>
    </PassShell>
  );
}
