export interface ModuleItem {
  id: string;
  code: string;
  layer: "Lapisan A: Memahami" | "Lapisan B: Mereka Bentuk" | "Lapisan C: Menilai & FYP";
  week: string;
  title: string;
  keyQuestion: string;
  summary: string;
  concepts: string[];
  equations: { label: string; formula: string; note: string }[];
  fypBridge: string;
  activity: string;
  ctaLink: "/penjana" | "/makmal";
  ctaLabel: string;
}

export const MODULES_DATA: ModuleItem[] = [
  {
    id: "m1",
    code: "M1",
    layer: "Lapisan A: Memahami",
    week: "Minggu 1",
    title: "Tugas Sebenar Kipas Paksi & Rintangan Sistem",
    keyQuestion: "Adakah kipas menghasilkan halaju, tekanan, aliran udara atau keselesaan?",
    summary:
      "Pelajar memahami perbezaan antara fan, blower dan compressor serta menyedari hakikat terpenting kejuruteraan HVAC: kipas tidak menentukan kadar aliran secara bersendirian—kadar aliran terhasil daripada interaksi antara kipas dan rintangan duktus (system resistance).",
    concepts: [
      "Beza Fan, Blower dan Compressor (nisbah tekanan)",
      "Tekanan statik (ΔPs), tekanan dinamik (½ρV²) dan tekanan jumlah (ΔPt)",
      "Kipas rujukan HVAC Industri: Tube-Axial 400 mm, 1450 RPM",
      "Titik operasi sebagai persilangan Fan Curve dan System Curve",
    ],
    equations: [
      {
        label: "Tekanan Jumlah",
        formula: "ΔPt = ΔPs + ½ ρ V²",
        note: "Tenaga per unit isipadu yang diterima oleh udara merentasi rotor.",
      },
      {
        label: "Lengkung Sistem (System Curve)",
        formula: "ΔP_system = K · Q²",
        note: "Rintangan duktus, penapis dan elbow meningkat secara kuadratik dengan aliran Q.",
      },
    ],
    fypBridge:
      "Membantu pelajar menulis Pernyataan Masalah dan Skop Operasi (Q dan ΔPs sasaran) dalam Bab 1 laporan FYP.",
    activity:
      "Bandingkan pratetap 'HVAC Duct 400mm' dengan 'Aliran Bebas' di Penjana 3D. Perhatikan perbezaan kelebaran kord dan bilangan bilah.",
    ctaLink: "/penjana",
    ctaLabel: "Buka Penjana 3D",
  },
  {
    id: "m2",
    code: "M2",
    layer: "Lapisan A: Memahami",
    week: "Minggu 1",
    title: "Dari Hukum Fizik kepada Persamaan Euler",
    keyQuestion: "Bagaimanakah bilah yang berputar memindahkan tenaga kepada udara?",
    summary:
      "Tekanan udara tidak muncul kerana bilah 'menolak' udara seperti dayung. Bilah menghasilkan daya aerodinamik yang mengubah momentum sudut (swirl) bendalir.",
    concepts: [
      "Pemuliharaan jisim (Q = A · Vz)",
      "Pemuliharaan momentum sudut & konsep swirl (Vθ)",
      "Persamaan Euler Turbomachinery bagi kipas paksi",
      "Hubungan antara kelajuan hujung bilah (tip speed) dengan kenaikan tekanan",
    ],
    equations: [
      {
        label: "Persamaan Euler (Jejari Malar)",
        formula: "Δh₀ = U · (Vθ₂ − Vθ₁)",
        note: "Kerja spesifik bergantung kepada halaju bilah U dan perubahan halaju tangen Vθ.",
      },
      {
        label: "Halaju Bilah",
        formula: "U = ω · r = (2πN / 60) · r",
        note: "Untuk kipas 400 mm pada 1450 RPM, kelajuan hujung ialah ~30.4 m/s (Ma < 0.1, tak boleh mampat).",
      },
    ],
    fypBridge:
      "Justifikasi mengapa andaian aliran tak boleh mampat (Incompressible Flow) sah digunakan dalam tetapan SWSF/ANSYS Fluent.",
    activity:
      "Ubah RPM daripada 1450 ke 1800 di Penjana 3D dan perhatikan bagaimana kenaikan tekanan dan kuasa aci berubah dengan pantas.",
    ctaLink: "/penjana",
    ctaLabel: "Uji RPM di Penjana 3D",
  },
  {
    id: "m3",
    code: "M3",
    layer: "Lapisan A: Memahami",
    week: "Minggu 2",
    title: "Velocity Triangle & Bilah Sebagai Aerofoil",
    keyQuestion: "Mengapakah bilah kipas paksi wajib mempunyai twist dari pangkal ke hujung?",
    summary:
      "Menghubungkan kipas paksi dengan aerodinamik aerofoil (NACA 4412). Kerana halaju bilah U = ωr meningkat dari pangkal (hub) ke hujung (tip), sudut aliran relatif φ berubah di sepanjang bilah.",
    concepts: [
      "Vektor halaju mutlak V, halaju bilah U, dan halaju relatif W",
      "Sudut aliran φ, sudut bilah (pitch/twist) β, dan sudut serangan α = β − φ",
      "Daya angkatan (Lift, CL) dan seretan (Drag, CD) bagi profil NACA 4412",
      "Fenomena Stall apabila sudut serangan α melebihi ~13.5°",
    ],
    equations: [
      {
        label: "Daya Angkatan & Seretan",
        formula: "L = ½ ρ W² c CL  |  D = ½ ρ W² c CD",
        note: "W ialah halaju relatif udara yang dirasai oleh keratan aerofoil.",
      },
      {
        label: "Sudut Aliran Relatif",
        formula: "tan(φ) = Vz / U",
        note: "Di pangkal (U kecil), φ besar; di hujung (U besar), φ kecil.",
      },
    ],
    fypBridge:
      "Pelajar memahami mengapa bilah tanpa twist akan mengalami stall di pangkal atau seretan negatif di hujung dalam simulasi CFD.",
    activity:
      "Matikan kotak 'Mod Auto-Twist (Free Vortex)' di Penjana 3D. Periksa panel kanan pada stesen Pangkal, Tengah dan Hujung untuk melihat amaran stall.",
    ctaLink: "/penjana",
    ctaLabel: "Eksperimen Auto-Twist",
  },
  {
    id: "m4",
    code: "M4",
    layer: "Lapisan B: Mereka Bentuk",
    week: "Minggu 3",
    title: "Fan Curve, System Curve & Fan Laws",
    keyQuestion: "Mengapa kipas terbesar atau paling berkuasa bukan semestinya pilihan terbaik?",
    summary:
      "Beralih daripada fizik bilah tunggal kepada prestasi keseluruhan mesin. Pelajar membaca lengkung tekanan-aliran, kuasa, kecekapan, serta menggunakan Hukum Keserupaan Kipas (Fan Laws).",
    concepts: [
      "Titik Shut-off, Free Delivery, Zon Stall dan Best Efficiency Point (BEP)",
      "Kestabilan operasi (kawasan cerun negatif pada Fan Curve)",
      "Hukum Keserupaan Kipas (Fan Laws) bagi skala RPM dan Diameter",
      "Pemadanan kipas dengan rintangan duktus HVAC",
    ],
    equations: [
      {
        label: "Fan Laws (Skala Kelajuan & Diameter)",
        formula: "Q ∝ N·D³  |  ΔP ∝ ρ·N²·D²  |  P ∝ ρ·N³·D⁵",
        note: "Menaikkan RPM sebanyak 20% menaikkan penggunaan kuasa sebanyak 73%!",
      },
    ],
    fypBridge:
      "Digunakan untuk meramal titik operasi reka bentuk sebelum menetapkan syarat sempadan (Inlet/Outlet BC) dalam CFD.",
    activity:
      "Buka Makmal Maya dan gerakkan bukaan damper dari 100% ke 20% untuk melihat titik operasi bergerak ke zon stall.",
    ctaLink: "/makmal",
    ctaLabel: "Buka Makmal Maya",
  },
  {
    id: "m5",
    code: "M5",
    layer: "Lapisan B: Mereka Bentuk",
    week: "Minggu 3",
    title: "Falsafah Reka Bentuk & Kompromi (Trade-offs)",
    keyQuestion: "Apakah yang dimaksudkan dengan 'kipas yang baik' dalam kejuruteraan?",
    summary:
      "Reka bentuk kejuruteraan bukan mencari satu geometri 'betul', tetapi mencari kompromi terbaik antara tekanan, aliran, kecekapan, bunyi (tip speed), berat dan kos pembuatan.",
    concepts: [
      "Bilangan bilah (Solidity) vs seretan dan blockage",
      "Nisbah Hub-to-Tip (0.35 untuk HVAC 400 mm) bagi ruang motor & elak root stall",
      "Kesan Tip Clearance terhadap kebocoran hujung dan sensitiviti pembuatan",
      "Had Tip Speed (~30–45 m/s) sebagai penunjuk kawalan bunyi HVAC",
    ],
    equations: [
      {
        label: "Nisbah Hub-to-Tip",
        formula: "ν = D_hub / D_tip (Julat HVAC: 0.30 – 0.45)",
        note: "Nilai terlalu kecil menyebabkan bilah pangkal mudah stall; terlalu besar mengecilkan luas aliran.",
      },
    ],
    fypBridge:
      "Membina hujah pertahanan yang kukuh untuk sesi Viva FYP apabila panel bertanya mengapa parameter tertentu dipilih.",
    activity:
      "Ubah bilangan bilah (4 hingga 9) dan kord di Penjana 3D; perhatikan trade-off antara tekanan statik dan kuasa aci.",
    ctaLink: "/penjana",
    ctaLabel: "Uji Kompromi Reka Bentuk",
  },
  {
    id: "m6",
    code: "M6",
    layer: "Lapisan B: Mereka Bentuk",
    week: "Minggu 4",
    title: "Blade Element Momentum Theory (BEMT) ke Jadual CAD",
    keyQuestion: "Bagaimana menukar pengiraan aerodinamik kepada dimensi bilah untuk SolidWorks?",
    summary:
      "Membahagikan bilah kepada 7 stesen jejari untuk mengira sumbangan tujahan (dT) dan tork (dQ), seterusnya menghasilkan Jadual Stesen Bilah (r, Chord, Twist) yang boleh diimport terus ke CAD.",
    concepts: [
      "Model purata (75% jejari) vs integrasi berbilang elemen jejari",
      "Sumbangan tujahan elemen dT dan tork elemen dQ",
      "Menjana jadual stesen bilah dalam Excel sebelum menggunakan kod",
      "Eksport CSV stesen bilah & STL sebagai rujukan pemodelan Loft SolidWorks",
    ],
    equations: [
      {
        label: "Tujahan & Tork Elemen Bilah",
        formula: "dT = B (dL cos φ − dD sin φ)  |  dQ = B·r (dL sin φ + dD cos φ)",
        note: "Integrasi sepanjang span memberikan jumlah kenaikan tekanan dan kuasa aci.",
      },
    ],
    fypBridge:
      "Hasil terus modul ini (Jadual CSV Stesen Bilah) menjadi input utama untuk melukis bilah 3D dalam SolidWorks.",
    activity:
      "Muat turun fail CSV Jadual Stesen Bilah dan fail 3D .STL bagi kipas 400 mm daripada Penjana 3D.",
    ctaLink: "/penjana",
    ctaLabel: "Eksport Jadual CAD",
  },
  {
    id: "m7",
    code: "M7",
    layer: "Lapisan C: Menilai & FYP",
    week: "Minggu 5",
    title: "Realiti vs Model Ideal (Punca Ralat & Kehilangan)",
    keyQuestion: "Mengapakah keputusan CFD atau eksperimen sentiasa berbeza daripada teori BEMT?",
    summary:
      "Perbezaan antara model 1D BEMT dan realiti bukanlah kegagalan, tetapi bahan analisis kejuruteraan. Pelajar mengenal pasti punca utama kehilangan tenaga yang diabaikan dalam model asas.",
    concepts: [
      "Tip leakage vortex akibat kelegaan hujung (tip clearance)",
      "Aliran tidak seragam, blockage hab dan interaksi wake",
      "Kehilangan mekanikal dan kecekapan motor elektrik (~82%)",
      "Perubahan data polar aerofoil pada Reynolds number rendah",
    ],
    equations: [
      {
        label: "Peratusan Ralat Validasi",
        formula: "Ralat (%) = |ΔP_model − ΔP_eksperimen| / ΔP_model × 100%",
        note: "Julat ralat 5%–15% pada titik BEP adalah lazim antara BEMT 1D dan simulasi 3D/eksperimen.",
      },
    ],
    fypBridge:
      "Menyediakan rangka perbincangan ilmiah bagi Bab 4 (Keputusan & Perbincangan) dalam tesis FYP.",
    activity:
      "Dalam Makmal Maya, bandingkan graf BEMT (garis putus-putus) dengan lengkung Eksperimen Maya pada nilai tip clearance yang berbeza.",
    ctaLink: "/makmal",
    ctaLabel: "Analisis Ralat di Makmal",
  },
  {
    id: "m8",
    code: "M8",
    layer: "Lapisan C: Menilai & FYP",
    week: "Minggu 5",
    title: "Makmal Maya & Pengujian Duktus 400 mm",
    keyQuestion: "Bagaimanakah prosedur sistematik untuk mendapatkan Fan Curve yang sah?",
    summary:
      "Pelajar menjalankan eksperimen maya secara penuh pada rig duktus 400 mm—melaraskan damper dari bukaan minimum ke maksimum, merekod bacaan sensor yang mempunyai turun naik realistik, dan memplot lengkung prestasi.",
    concepts: [
      "Komponen rig ujian: Kipas, duktus, flow straightener, damper dan sensor tekanan",
      "Prosedur pengumpulan data berperingkat (bukaan damper 20% hingga 100%)",
      "Menguruskan hingar bacaan sensor (measurement noise)",
      "Validasi silang antara Fan Law, BEMT dan data eksperimen maya",
    ],
    equations: [
      {
        label: "Kecekapan Jumlah Kipas",
        formula: "η_total = (Q · ΔPt) / P_shaft × 100%",
        note: "Kecekapan memuncak pada BEP dan menjunam apabila memasuki zon stall.",
      },
    ],
    fypBridge:
      "Melatih metodologi validasi sebelum pelajar menjalankan kajian grid independence dan perbandingan lengkung dalam SWSF/ANSYS.",
    activity:
      "Rekod sekurang-kurangnya 6 titik bukaan damper di Makmal Maya dan eksport jadual keputusan eksperimen ke format CSV.",
    ctaLink: "/makmal",
    ctaLabel: "Jalankan Eksperimen Maya",
  },
  {
    id: "m9",
    code: "M9",
    layer: "Lapisan C: Menilai & FYP",
    week: "Minggu 6",
    title: "Sintesis Reka Bentuk FYP & Jambatan ke SWSF/ANSYS",
    keyQuestion: "Apakah senarai semak terakhir sebelum memulakan simulasi CFD?",
    summary:
      "Menggabungkan semua hasil analisis menjadi satu Dokumen Justifikasi Reka Bentuk FYP, lengkap dengan pelan persediaan domain CFD bagi SolidWorks Flow Simulation (SWSF) dan ANSYS Fluent.",
    concepts: [
      "Domain duktus CFD: Panjang inlet ≥ 3D dan outlet ≥ 5D untuk elak backflow",
      "Zon putaran: Multiple Reference Frame (MRF) / Rotating Region",
      "Syarat sempadan: Mass/Volume Flow Inlet + Static Pressure Outlet (0 Pa gauge)",
      "Model gelora (Turbulence): k-ω SST disyorkan untuk menangkap pemisahan aliran/stall",
    ],
    equations: [
      {
        label: "Semakan Nombor Mach Hujung",
        formula: "Ma_tip = U_tip / a ≈ 30.4 / 346 = 0.088 < 0.3",
        note: "Mengesahkan aliran tak boleh mampat bagi keseluruhan domain simulasi.",
      },
    ],
    fypBridge:
      "Senarai semak langsung untuk Bab 3 (Metodologi CAD & CFD) serta persediaan membentangkan justifikasi reka bentuk semasa Viva.",
    activity:
      "Semak semua parameter akhir kipas 400 mm anda di Penjana 3D dan pastikan tiada risiko stall pada titik operasi sasaran.",
    ctaLink: "/penjana",
    ctaLabel: "Semakan Akhir Geometri",
  },
];
