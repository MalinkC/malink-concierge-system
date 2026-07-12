import Link from "next/link";
import { SignOutButton } from "@/components/SignOutButton";

export default function UnauthorizedPage() {
  return (
    <main className="public-page">
      <section className="empty-state">
        <p className="eyebrow">ACCESO NO AUTORIZADO</p>
        <h1>Tu usuario no esta en la lista interna de Malink Pass.</h1>
        <p>Agrega el email en la tabla `internal_users` de Supabase y vuelve a iniciar sesion.</p>
        <div className="heading-actions">
          <SignOutButton />
          <Link className="button button-ghost" href="/login">Volver al login</Link>
        </div>
      </section>
    </main>
  );
}
