import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { SHOP_NAME } from "@/lib/config";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans-body" });
const serif = Playfair_Display({ subsets: ["latin"], variable: "--font-serif-display" });

export const metadata: Metadata = {
  title: { default: SHOP_NAME, template: `%s · ${SHOP_NAME}` },
  description: `${SHOP_NAME} — mode et accessoires, livrés chez vous.`,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className={`${sans.variable} ${serif.variable} font-sans antialiased`}>{children}</body>
    </html>
  );
}
