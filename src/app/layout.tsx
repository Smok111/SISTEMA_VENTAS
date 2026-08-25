import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space",
  subsets: ["latin"],
});

import Sidebar from "@/components/Sidebar";
import PageTransition from "@/components/PageTransition";

export const metadata: Metadata = {
  title: "Sistema de Ventas",
  description: "Dashboard premium",
};

import { prisma } from '@/lib/prisma';
import { cookies } from 'next/headers';
import { verifyJwtToken } from '@/lib/auth';

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Intentar obtener el nombre del negocio (usamos findFirst por si no existe aún)
  const config = await prisma.configuracion.findFirst();
  const nombreEmpresa = config?.nombreEmpresa || 'Mi Negocio';

  // Leer sesión actual
  const cookieStore = await cookies();
  const token = cookieStore.get('auth-token')?.value;
  let usuario = null;
  
  if (token) {
    usuario = await verifyJwtToken(token);
  }

  // Si no hay usuario (estamos en login o deslogueados), no mostrar Sidebar
  const isLogin = !usuario;

  return (
    <html
      lang="es"
      className={`${inter.variable} ${spaceGrotesk.variable}`}
    >
      <body className={isLogin ? 'login-page' : ''}>
        {!isLogin && <Sidebar nombreEmpresa={nombreEmpresa} usuario={usuario} />}
        <main className="main-content">
          <PageTransition>
            {children}
          </PageTransition>
        </main>
      </body>
    </html>
  );
}
