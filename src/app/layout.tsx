import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SettingsProvider } from "@/context/SettingsContext";
import PixelManager from "@/components/PixelManager";

const playfair = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800", "900"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Christaline Shop • Maison de Précommandes Shein & Temu au Bénin",
  description: "Passez vos commandes sur Shein et Temu facilement au Bénin. Obtenez votre ticket officiel, consultez votre devis en FCFA et suivez votre colis en temps réel. Voie aérienne (au plus 1 mois) ou maritime (2 à 3 mois). WhatsApp : 0154072488.",
  keywords: ["Christaline Shop", "Shein Bénin", "Temu Bénin", "précommande", "devis", "suivi colis", "Cotonou", "Bénin", "Calavi", "Mobile Money"],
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
