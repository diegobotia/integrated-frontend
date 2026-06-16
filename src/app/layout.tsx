import type { Metadata } from "next";
import "../index.css";
import { AppProviders } from "@/components/layout/AppProviders";
import { Navbar } from "@/components/layout/Navbar";

export const metadata: Metadata = {
    title: "Centir — Sistema Integral de Gestión",
    description: "Plataforma unificada IPS Centir: facturación, historias clínicas, admisiones y más",
    icons: {
        icon: "/favicon.svg",
    },
    openGraph: {
        title: "Centir — Sistema Integral de Gestión",
        description: "Plataforma unificada IPS Centir: facturación, historias clínicas, admisiones y más",
        type: "website",
    }
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
    <html lang="es">
            <body className="flex flex-col h-screen overflow-hidden">
              <AppProviders>
                <Navbar />
                <div className="flex-1 min-h-0 overflow-y-auto">{children}</div>
              </AppProviders>
            </body>
    </html>
    );
}