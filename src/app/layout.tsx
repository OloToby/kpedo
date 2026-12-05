import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kpedo, carnet de réduction du tabac",
  description: "Un carnet pour compter ses cigarettes et en fumer moins. Sans compte, les données restent sur l'appareil.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f3efe6" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
