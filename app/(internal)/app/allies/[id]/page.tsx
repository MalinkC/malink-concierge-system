import { AllyForm } from "@/components/AllyForm";
import { PassShell } from "@/components/PassShell";

export default function EditAllyPage({ params }: { params: { id: string } }) {
  return (
    <PassShell eyebrow="RED LOCAL" title="Editar aliado">
      <AllyForm allyId={params.id} />
    </PassShell>
  );
}
