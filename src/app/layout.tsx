import type { Metadata } from "next";
import { connection } from "next/server";

import "./globals.css";

export const metadata: Metadata = {
  title: { default: "GeraMedic — професійний догляд", template: "%s · GeraMedic" },
  description: "Магазин професійного домашнього догляду GeraMedic.",
  robots: { index: false, follow: false },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await connection();
  return <html lang="uk" className="h-full antialiased" data-scroll-behavior="smooth"><body className="flex min-h-full flex-col">{children}</body></html>;
}
