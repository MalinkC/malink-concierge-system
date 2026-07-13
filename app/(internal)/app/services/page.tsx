"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Edit, Plus } from "lucide-react";
import { PassShell } from "@/components/PassShell";
import { listCatalogServices } from "@/lib/catalog-services-repository";
import type { CatalogService } from "@/lib/types";
import { money } from "@/lib/voucher";

export default function ServicesPage() {
  const [items, setItems] = useState<CatalogService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    listCatalogServices().then(setItems).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, []);

  return (
    <PassShell eyebrow="PUBLICACION" title="Servicios publicos">
      <div className="list-card">
        <div className="list-toolbar">
          <div><strong>{items.length} servicios</strong><span>Fuente de verdad para catalogo publico.</span></div>
          <Link className="button" href="/app/services/new"><Plus size={16} /> Nuevo servicio</Link>
        </div>
        {error ? <div className="form-error">{error}</div> : null}
        {loading ? <div className="empty-state"><p>Cargando servicios...</p></div> : (
          <div className="booking-table">
            {items.map((item) => (
              <Link className="booking-row" key={item.id} href={`/app/services/${item.id}`}>
                <div><strong>{item.name}</strong><small>{item.slug || "sin slug"} · {item.city}</small></div>
                <div><span className={`status-badge status-${item.editorialStatus}`}>{item.editorialStatus}</span></div>
                <div>{item.type}<small>{item.segment || "Sin segmento"}</small></div>
                <div>{money(item.pricePublic || item.pricePerPerson, "MXN")}</div>
                <div>{item.minPax}-{item.maxPax} pax</div>
                <Edit size={16} />
              </Link>
            ))}
            {!items.length ? <div className="empty-state"><p>No hay servicios todavia.</p></div> : null}
          </div>
        )}
      </div>
    </PassShell>
  );
}
