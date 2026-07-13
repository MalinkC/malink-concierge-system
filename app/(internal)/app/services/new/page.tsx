import { CatalogServiceForm } from "@/components/CatalogServiceForm";
import { PassShell } from "@/components/PassShell";

export default function NewServicePage() {
  return (
    <PassShell eyebrow="PUBLICACION" title="Nuevo servicio">
      <CatalogServiceForm />
    </PassShell>
  );
}
