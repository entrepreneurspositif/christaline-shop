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
  title: "Christaline Shop • Importation Chine, France, Turquie & Monde | Devis & SaaS",
  description: "Commandez et importez facilement depuis la Chine (Shein, Temu, 1688, Alibaba), la France (Zara, Amazon, Sephora), la Turquie (Trendyol) et ailleurs. Devis en FCFA, suivi colis en direct et espace SaaS pour importateurs.",
  keywords: ["importation Bénin", "Chine Bénin", "France Bénin", "Turquie Bénin", "1688", "Alibaba", "Shein", "Temu", "Trendyol", "Zara", "précommande", "devis FCFA", "suivi colis", "SaaS import"],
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
