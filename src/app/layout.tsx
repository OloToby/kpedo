import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body style={{ backgroundColor: "var(--bg-cigarette)" }}>
        <Header />
        <div className="container-page py-6">{children}</div>
        <Footer />
      </body>
    </html>
  );
}

