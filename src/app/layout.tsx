import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SettingsProvider } from "@/context/SettingsContext";
import PixelManager from "@/components/PixelManager";

const playfair = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "KargoSpace • Plateforme SaaS Importateurs & Gestion de Tarifs (Chine, France, Turquie)",
  description: "Créez votre propre espace de gestion d'importation clé en main : gérez vos tarifs (aérien, maritime, devises, marges), vos devis en FCFA, vos ventes groupées et le suivi de colis pour vos clients.",
  keywords: ["KargoSpace", "SaaS import", "importation Chine", "importation France", "importation Turquie", "personal shopper", "transitaire", "devis FCFA", "gestion tarifs", "suivi colis"],
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${playfair.variable} ${jakarta.variable} ${jetbrainsMono.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-[#FAF7F5] text-[#1C1716] font-sans selection:bg-[#9F1239] selection:text-white">
        <SettingsProvider>
          <PixelManager />
          {children}
        </SettingsProvider>
      </body>
    </html>
  );
}
