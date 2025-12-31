import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI-opinto-ohjaaja",
  description: "Keskustele AI-opinto-ohjaajan kanssa ja löydä sinulle sopivia koulutuspolkuja."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fi">
      <body className="min-h-screen bg-zinc-50 text-zinc-900">
        {children}
      </body>
    </html>
  );
}
