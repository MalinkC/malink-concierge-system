import { CatalogServiceForm } from "@/components/CatalogServiceForm";
import { PassShell } from "@/components/PassShell";

export default function EditServicePage({ params }: { params: { id: string } }) {
  return (
    <PassShell eyebrow="PUBLICACION" title="Editar servicio">
      <CatalogServiceForm serviceId={params.id} />
    </PassShell>
  );
}
