import Link from "next/link";
import { BookOpen, Fan, FlaskConical, ArrowRight, Layers, Cpu, CheckCircle2 } from "lucide-react";

export default function HomePage() {
  return (
    <div className="engineering-grid min-h-[calc(100vh-3.5rem)] py-10 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl space-y-10">
        {/* Hero Card */}
        <section className="rounded-3xl border border-slate-200/90 bg-white/95 p-8 shadow-sm sm:p-12">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700 ring-1 ring-blue-200">
            <span>KIT PERSEDIAAN FYP • HVAC INDUSTRI 400 MM</span>
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Fahami Fizik, Jana Geometri CAD, dan Validasi Kipas Paksi Secara Maya.
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600">
            Dibina mengikut aliran <strong>See → Explain → Model → Design → Validate → Reflect</strong>.
            Pelajar menggunakan satu kipas rujukan HVAC Industri <strong>(400 mm, 1450 RPM, NACA 4412)</strong> dari
            modul pertama sehingga ke penyediaan fail untuk <strong>SolidWorks Flow Simulation (SWSF)</strong> dan{" "}
            <strong>ANSYS Fluent</strong>.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/modul"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <BookOpen className="h-4 w-4" />
              Mula Modul 1–9
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/penjana"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
            >
              <Fan className="h-4 w-4 text-blue-600" />
              Buka Penjana 3D & CAD
            </Link>
            <Link
              href="/makmal"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
            >
              <FlaskConical className="h-4 w-4 text-emerald-600" />
              Masuk Makmal Maya
            </Link>
          </div>
        </section>

        {/* 3 Workspaces Grid */}
        <section className="grid gap-6 md:grid-cols-3">
          <Link
            href="/modul"
            className="group rounded-2xl border border-slate-200 bg-white/95 p-6 shadow-sm transition hover:border-blue-300 hover:shadow-md"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Layers className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-blue-700">
              1. Laluan 9 Modul FYP
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Disusun dalam 3 lapisan (Memahami → Mereka Bentuk → Menilai) lengkap dengan persamaan teras, falsafah kompromi dan jambatan ke CFD.
            </p>
          </Link>

          <Link
            href="/penjana"
            className="group rounded-2xl border border-slate-200 bg-white/95 p-6 shadow-sm transition hover:border-blue-300 hover:shadow-md"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Cpu className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-blue-700">
              2. Penjana Kipas 3D & CAD
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Uji Auto-Twist (Free Vortex), pantau keratan aerofoil & segi tiga halaju masa nyata, serta eksport Jadual Stesen Bilah (CSV) dan fail .STL.
            </p>
          </Link>

          <Link
            href="/makmal"
            className="group rounded-2xl border border-slate-200 bg-white/95 p-6 shadow-sm transition hover:border-blue-300 hover:shadow-md"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <FlaskConical className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-blue-700">
              3. Makmal Maya Duktus 400 mm
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Laras bukaan damper, rekod data bacaan sensor realistik, bandingkan lengkung BEMT vs Eksperimen Maya, dan muat turun data CSV untuk tesis.
            </p>
          </Link>
        </section>

        {/* Reference Fan Spec Summary */}
        <section className="rounded-2xl border border-slate-200 bg-white/95 p-6 shadow-sm">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Spesifikasi Kipas Rujukan (Golden Thread)
          </h3>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { k: "Diameter Rotor", v: "400 mm" },
              { k: "Kelajuan Motor", v: "1450 RPM (4-Kutub)" },
              { k: "Nisbah Hub-to-Tip", v: "0.35 (Ø140 mm)" },
              { k: "Bilangan Bilah", v: "6 Bilah" },
              { k: "Profil Aerofoil", v: "NACA 4412" },
              { k: "Titik Sasaran (BEP)", v: "1.0 m³/s @ 160 Pa" },
            ].map((item) => (
              <div key={item.k} className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200/70">
                <span className="block text-[11px] font-medium text-slate-500">{item.k}</span>
                <span className="mt-0.5 block text-sm font-bold text-slate-900">{item.v}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs text-slate-600">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>
              Tip speed ≈ 30.4 m/s (Ma &lt; 0.1) — disahkan sesuai untuk andaian aliran tak boleh mampat dalam SWSF & ANSYS Fluent.
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
