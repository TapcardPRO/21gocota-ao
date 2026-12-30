import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Seja 21 Go | Plataforma do Consultor",
  description: "Sua presença digital profissional na 21 Go.",
  applicationName: "21 Go",
  appleWebApp: {
    capable: true,
    title: "21 Go",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: "/21go-home-icon-v2.png",
    shortcut: "/21go-home-icon-v2.png",
    apple: [{ url: "/21go-home-icon-v2.png", sizes: "180x180", type: "image/png" }],
  },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
