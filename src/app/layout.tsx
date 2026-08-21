import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { getSession } from "@/lib/auth";
import AppShell from "@/components/AppShell";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Comunidad",
  description: "Espacio privado para compartir videos de tecnología con gente de confianza.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  return (
    <html lang="es" className={inter.variable}>
      <body className="font-sans antialiased">
        <AppShell user={session ? { username: session.username, isAdmin: session.isAdmin } : null}>
          {children}
        </AppShell>
      </body>
    </html>
  );
}
