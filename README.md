# Portal Pembelajaran & Makmal Maya Kipas Paksi (FYP HVAC)

Portal kejuruteraan interaktif untuk pelajar Projek Tahun Akhir (FYP) yang merangkumi:
1. **Laluan Pembelajaran (9 Modul)** — Pendekatan *See → Explain → Model → Design → Validate → Reflect* dengan kipas rujukan HVAC Industri 400 mm (1450 RPM, NACA 4412).
2. **Penjana Kipas Paksi 3D & CAD Workbench** — Visualisasi 3D interaktif, *Auto-Twist (Free Vortex)*, keratan rentas aerofoil & *Velocity Triangle* masa nyata, serta eksport CSV stesen bilah untuk SolidWorks/ANSYS dan fail 3D `.STL`.
3. **Makmal Maya (Validasi Duktus 400 mm)** — Rig ujian duktus 3D dengan kawalan *damper*, enjin fizik realistik (*tip leakage*, *stall drop*, ralat sensor), perbandingan *Fan Curve* BEMT vs Eksperimen Maya, dan eksport data CSV.

## Cara Muat Naik ke GitHub & Terbitkan di Vercel
1. Ekstrak fail ZIP ini.
2. Cipta repositori baharu di GitHub dan muat naik semua fail di dalam folder ini.
3. Log masuk ke [Vercel](https://vercel.com), klik **Add New Project**, dan import repositori GitHub anda.
4. Klik **Deploy** (Vercel akan mengesan Next.js secara automatik).

## Pembangunan Tempatan (Local)
```bash
npm install
npm run dev
```
Buka `http://localhost:3000` di pelayar web anda.
