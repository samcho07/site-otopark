import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Site Otopark Sistemi",
  description: "Otopark araç kayıt sistemi",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}