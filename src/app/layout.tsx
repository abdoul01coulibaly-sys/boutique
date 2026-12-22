import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { SHOP_NAME } from "@/lib/config";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans-body" });
const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-serif-display" });

export const metadata: Metadata = {
  title: { default: `${SHOP_NAME} · Montres et bijoux`, template: `%s · ${SHOP_NAME}` },
  description: `${SHOP_NAME} : montres et bijoux d'exception, livrés dans leur écrin.`,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className={`${sans.variable} ${serif.variable} font-sans antialiased`}>{children}</body>
    </html>
  );
}
