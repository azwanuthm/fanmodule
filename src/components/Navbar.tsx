"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Fan, FlaskConical, Compass, Gauge } from "lucide-react";

const navItems = [
  { href: "/", label: "Utama", icon: Compass },
  { href: "/modul", label: "Laluan Modul (M1–M9)", icon: BookOpen },
  { href: "/penjana", label: "Penjana 3D & CAD", icon: Fan },
  { href: "/makmal", label: "Makmal Maya", icon: FlaskConical },
  { href: "/lengkung", label: "Lengkung & Tenaga (FEI)", icon: Gauge },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm">
            <Fan className="h-4 w-4" />
          </div>
          <div className="leading-tight">
            <span className="block text-sm font-bold tracking-tight text-slate-900">
              AxialFan<span className="text-blue-600">Lab</span>
            </span>
            <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-500">
              Portal FYP HVAC 400mm
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all sm:px-3 sm:text-sm ${
                  isActive
                    ? "bg-blue-50 text-blue-700 ring-1 ring-blue-200"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="hidden lg:inline">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
