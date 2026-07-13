import Image from "next/image";
import type { ReactNode } from "react";
import { SignOutButton } from "./SignOutButton";

type PassShellProps = {
  eyebrow: string;
  title: string;
  actions?: ReactNode;
  children: ReactNode;
};

export function PassShell({ eyebrow, title, actions, children }: PassShellProps) {
  return (
    <main className="pass-shell">
      <header className="topbar">
        <a className="brand" href="/app">
          <Image src="/assets/malink-logo-mark.png" alt="" width={42} height={42} />
          <span>MALINK <small>PASS</small></span>
        </a>
        <nav className="topnav">
          <a href="/app">Reservas</a>
          <a href="/app/services">Servicios</a>
          <a href="/app/allies">Aliados</a>
          <a href="/app/templates">Plantillas de Tours</a>
          <a href="/catalog" target="_blank" rel="noreferrer">Catálogo Web</a>
          <a href="/app/new">Nuevo pass</a>
          <SignOutButton />
        </nav>
      </header>
      <section className="page-heading">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
        </div>
        {actions ? <div className="heading-actions">{actions}</div> : null}
      </section>
      {children}
    </main>
  );
}
