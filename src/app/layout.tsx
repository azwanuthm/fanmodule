import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AxialFanLab — Portal FYP Kipas Paksi HVAC Industri",
  description:
    "Portal pembelajaran bersepadu, penjana kipas paksi 3D & CAD, serta makmal maya untuk pelajar FYP kejuruteraan mekanikal.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ms">
      <body className={`${inter.className} min-h-screen flex flex-col`}>
        <Navbar />
        <main className="flex-1">{children}</main>
      </body>
    </html>
  );
}
