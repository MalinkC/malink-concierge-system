import { PassShell } from "@/components/PassShell";
import { TemplateForm } from "@/components/TemplateForm";

export default function EditTemplatePage({ params }: { params: { id: string } }) {
  return (
    <PassShell eyebrow="GESTION DE PLANTILLAS" title="Editar plantilla">
      <TemplateForm templateId={params.id} />
    </PassShell>
  );
}
