import { AllyForm } from "@/components/AllyForm";
import { PassShell } from "@/components/PassShell";

export default function NewAllyPage() {
  return (
    <PassShell eyebrow="RED LOCAL" title="Nuevo aliado">
      <AllyForm />
    </PassShell>
  );
}
