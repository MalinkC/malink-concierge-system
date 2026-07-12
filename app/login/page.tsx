import Image from "next/image";
import { Suspense } from "react";
import { LoginForm } from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <main className="login-page">
      <div className="login-visual">
        <Image src="/assets/hero-playa-del-carmen.jpg" alt="" fill priority />
        <div />
        <Image src="/assets/malink-logo-clean.png" alt="Malink Concierge" width={260} height={102} />
      </div>
      <Suspense fallback={<div className="login-card"><p>Preparando acceso...</p></div>}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
