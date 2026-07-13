import { PassShell } from "@/components/PassShell";
import { TemplateForm } from "@/components/TemplateForm";

export default function NewTemplatePage() {
  return (
    <PassShell eyebrow="GESTION DE PLANTILLAS" title="Nueva plantilla">
      <TemplateForm templateId="new" />
    </PassShell>
  );
}
