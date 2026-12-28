import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Seja 21 Go | Plataforma do Consultor",
  description: "Sua presença digital profissional na 21 Go.",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
