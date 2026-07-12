import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Malink Pass",
  description: "Panel privado para generar vouchers digitales de Malink Concierge."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
