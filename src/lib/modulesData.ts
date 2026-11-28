export interface WorkedExample {
  title: string;
  given: string[];
  steps: string[];
  result: string;
}

export interface VivaQuestion {
  question: string;
  guidance: string;
}

export interface ModuleItem {
  id: string;
  code: string;
  layer: "Lapisan A: Memahami" | "Lapisan B: Mereka Bentuk" | "Lapisan C: Menilai & FYP";
  week: string;
  title: string;
  keyQuestion: string;
  openingPhenomenon: string;
  physicsExplanation: string[];
  concepts: string[];
  equations: { label: string; formula: string; note: string }[];
  workedExample: WorkedExample;
  commonPitfalls: string[];
  vivaQuestions: VivaQuestion[];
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
    openingPhenomenon:
      "Bayangkan dua situasi: sebuah kipas meja di ruang tamu dan sebuah kipas paksi 400 mm di dalam duktus Unit Pengendalian Udara (AHU) kilang. Jika anda meletakkan sekeping kadbod menutupi separuh salur masuk kipas meja, bunyinya serta-merta berubah lebih kasar, aliran udara merosot, dan motor terasa lebih panas. Mengapa kipas tidak mampu mengekalkan aliran yang sama?",
    physicsExplanation: [
      "Secara fizikal, tugas utama kipas paksi ialah memindahkan tenaga mekanikal daripada aci motor kepada udara dalam bentuk kenaikan tekanan jumlah (ΔPt). Kenaikan tekanan ini terdiri daripada dua komponen: tekanan statik (ΔPs) untuk mengatasi geseran duktus, penapis dan selekoh, serta tekanan dinamik (½ρV²) yang mewakili tenaga kinetik aliran udara.",
      "Kesilapan paling biasa dalam kalangan pelajar baharu ialah menyangka kipas mempunyai satu kadar aliran tetap (contohnya 'kipas ini sentiasa memberi 1.0 m³/s'). Hakikatnya, kipas tidak menentukan kadar aliran secara bersendirian. Kadar aliran sebenar ialah titik keseimbangan (titik operasi) di mana tenaga tekanan yang mampu dijana oleh kipas betul-betul sama dengan jumlah kehilangan tekanan (system resistance) yang dikenakan oleh sistem duktus.",
      "Dalam pengkelasan turbomachinery, kipas (fan) beroperasi pada nisbah tekanan sangat rendah (< 1.11, lazimnya kenaikan beberapa ratus Pascal sahaja) berbanding blower dan compressor. Kerana perubahan ketumpatan udara adalah di bawah 1%, udara boleh dianggap sebagai bendalir tak boleh mampat (incompressible fluid)."
    ],
    concepts: [
      "Beza Fan (nisbah tekanan < 1.11), Blower (1.11–1.20) dan Compressor (> 1.20)",
      "Tekanan statik (ΔPs), tekanan dinamik (½ρV²) dan tekanan jumlah (ΔPt)",
      "Kipas rujukan HVAC Industri: Tube-Axial 400 mm, 1450 RPM, 6 bilah NACA 4412",
      "Titik operasi sebagai persilangan Fan Curve dan System Curve (ΔP = K·Q²)"
    ],
    equations: [
      {
        label: "Tekanan Jumlah Merentasi Kipas",
        formula: "ΔPt = ΔPs + ½ ρ Vz²",
        note: "Bagi sistem duktus dengan luas keratan masuk dan keluar yang sama, ΔPt ≈ ΔPs."
      },
      {
        label: "Lengkung Rintangan Sistem",
        formula: "ΔP_system = K · Q²",
        note: "Jika kadar aliran Q digandakan 2 kali, rintangan duktus meningkat 4 kali ganda."
      }
    ],
    workedExample: {
      title: "Menentukan Halaju Paksi & Tekanan Dinamik Kipas Rujukan 400 mm",
      given: [
        "Diameter rotor D = 0.40 m (jejari tip r_tip = 0.20 m)",
        "Nisbah hub-to-tip = 0.35 → diameter hab D_hub = 0.14 m (r_hub = 0.07 m)",
        "Kadar aliran sasaran Q = 1.0 m³/s (3600 CMH), ketumpatan udara ρ = 1.184 kg/m³"
      ],
      steps: [
        "1. Kira luas kawasan sapuan anulus (A): A = π (r_tip² − r_hub²) = π (0.20² − 0.07²) = 0.1103 m².",
        "2. Kira halaju paksi purata (Vz): Vz = Q / A = 1.0 / 0.1103 = 9.07 m/s.",
        "3. Kira tekanan dinamik (Pd): Pd = 0.5 × 1.184 × (9.07)² = 48.7 Pa.",
        "4. Jika rintangan duktus memerlukan ΔPs = 160 Pa, maka tekanan jumlah ΔPt = 160 + 48.7 = 208.7 Pa."
      ],
      result: "Halaju paksi reka bentuk Vz ≈ 9.1 m/s dengan tekanan dinamik 48.7 Pa."
    },
    commonPitfalls: [
      "Mengira luas aliran menggunakan π·r_tip² sahaja tanpa menolak luas hab (π·r_hub²), menyebabkan anggaran Vz terlalu rendah.",
      "Keliru antara tekanan statik (yang menentang rintangan duktus) dengan tekanan jumlah ketika menetapkan matlamat (Goals) dalam SolidWorks Flow Simulation."
    ],
    vivaQuestions: [
      {
        question: "Mengapa anda menganggap udara sebagai aliran tak boleh mampat (incompressible) dalam simulasi CFD anda?",
        guidance: "Nyatakan bahawa kenaikan tekanan kipas HVAC ini hanyalah ~160–200 Pa (< 0.2% tekanan atmosfera) dan kelajuan hujung bilah ~30.4 m/s (Nombor Mach < 0.1, jauh di bawah had 0.3)."
      },
      {
        question: "Apakah yang berlaku jika penapis (filter) dalam duktus HVAC menjadi tersumbat?",
        guidance: "Pekali rintangan K meningkat, menyebabkan lengkung sistem menjadi lebih curam. Titik operasi bergerak ke kiri pada Fan Curve: aliran Q menurun dan tekanan statik meningkat sehingga berisiko memasuki zon stall."
      }
    ],
    fypBridge:
      "Menjadi asas terus kepada penulisan Pernyataan Masalah, Objektif Kuantitatif (Q = 1.0 m³/s, ΔPs ≈ 160 Pa) dan Skop Andaian Fizikal dalam Bab 1 tesis FYP.",
    activity:
      "Buka Penjana 3D dan bandingkan pratetap 'HVAC Duct 400mm' dengan 'Aliran Bebas'. Perhatikan bagaimana kord dan bilangan bilah berubah mengikut beban tekanan.",
    ctaLink: "/penjana",
    ctaLabel: "Buka Penjana 3D"
  },
  {
    id: "m2",
    code: "M2",
    layer: "Lapisan A: Memahami",
    week: "Minggu 1",
    title: "Dari Hukum Fizik kepada Persamaan Euler",
    keyQuestion: "Bagaimanakah bilah yang berputar memindahkan tenaga kepada udara?",
    openingPhenomenon:
      "Ramai menyangka bilah kipas berfungsi seperti dayung sampan yang menolak udara lurus ke belakang. Namun, jika anda meletakkan benang halus di belakang kipas paksi, benang itu tidak berkibar lurus—ia berpusing membentuk pusaran (swirl). Pusaran inilah bukti fizikal bagaimana tenaga dipindahkan.",
    physicsExplanation: [
      "Apabila udara masuk secara paksi ke dalam rotor (tanpa pusaran awal, Vθ₁ = 0), bilah yang berputar mengenakan daya tangen ke atas udara. Mengikut Hukum Pemuliharaan Momentum Sudut, tork aci motor yang dikenakan pada rotor mestilah sama dengan kadar perubahan momentum sudut bendalir yang melaluinya.",
      "Daripada prinsip ini lahirnya Persamaan Euler Turbomachinery: kerja spesifik yang dipindahkan kepada setiap kilogram udara ialah Δh₀ = U₂Vθ₂ − U₁Vθ₁. Bagi kipas paksi, zarah udara bergerak pada jejari yang hampir malar dari masuk ke keluar (r₁ ≈ r₂), maka U₁ = U₂ = U. Persamaan diringkaskan kepada Δh₀ = U · ΔVθ.",
      "Ini membawa satu implikasi reka bentuk yang sangat penting: kenaikan tekanan kipas paksi berkadar langsung dengan halaju bilah U dan jumlah pusaran (swirl) yang mampu dijana oleh bilah. Namun, pusaran berlebihan di bahagian keluar merupakan tenaga kinetik yang terbazir jika tiada bilah pemandu (stator) untuk memulihkannya kepada tekanan statik."
    ],
    concepts: [
      "Pemuliharaan jisim: kadar aliran jisim ṁ = ρ · A · Vz adalah malar merentasi rotor",
      "Pemuliharaan momentum sudut: Tork = ṁ · r · (Vθ₂ − Vθ₁)",
      "Persamaan Euler bagi kipas paksi pada jejari malar: Δh₀ = U · (Vθ₂ − Vθ₁)",
      "Swirl sebagai pembawa tenaga dan punca kehilangan tenaga kinetik di salur keluar"
    ],
    equations: [
      {
        label: "Persamaan Euler Turbomachinery",
        formula: "Δh₀ = U · (Vθ₂ − Vθ₁)  [J/kg]",
        note: "Untuk aliran masuk paksi tulen (Vθ₁ = 0), Δh₀ = U · Vθ₂."
      },
      {
        label: "Kenaikan Tekanan Ideal Euler",
        formula: "ΔPt_ideal = ρ · U · Vθ₂",
        note: "Kenaikan tekanan sebenar lebih rendah disebabkan kecekapan hidraulik/aerodinamik (< 100%)."
      }
    ],
    workedExample: {
      title: "Menganggar Halaju Pusaran (Vθ₂) Diperlukan pada Jejari Tengah Kipas 400 mm",
      given: [
        "Kelajuan putaran N = 1450 RPM → ω = 2π(1450)/60 = 151.84 rad/s",
        "Jejari tengah (mid-span) r_mid = (0.07 + 0.20)/2 = 0.135 m",
        "Sasaran kenaikan tekanan jumlah ΔPt = 200 Pa, kecekapan aerodinamik anggaran η = 0.80"
      ],
      steps: [
        "1. Kira halaju bilah pada jejari tengah: U_mid = ω · r_mid = 151.84 × 0.135 = 20.50 m/s.",
        "2. Kira tekanan ideal Euler yang diperlukan: ΔPt_ideal = ΔPt / η = 200 / 0.80 = 250 Pa.",
        "3. Menggunakan ΔPt_ideal = ρ · U · Vθ₂: Vθ₂ = 250 / (1.184 × 20.50) = 10.30 m/s."
      ],
      result: "Bilah pada jejari tengah perlu membelokkan udara sehingga menghasilkan komponen pusaran Vθ₂ ≈ 10.3 m/s."
    },
    commonPitfalls: [
      "Menggunakan unit RPM secara terus dalam persamaan U = ωr tanpa menukarnya kepada rad/s (ω = 2πN/60).",
      "Menganggap halaju bilah U adalah sama di seluruh panjang bilah, sedangkan U berubah secara linear dari pangkal (10.6 m/s) ke hujung (30.4 m/s)."
    ],
    vivaQuestions: [
      {
        question: "Mengapa kita perlu menggunakan motor 1450 RPM (4-kutub) dan bukannya 2900 RPM (2-kutub) untuk kipas 400 mm ini?",
        guidance: "Pada 2900 RPM, kelajuan hujung bilah melonjak ke ~60.7 m/s, menghasilkan bunyi aerodinamik yang sangat bising (kuasa bunyi meningkat mengikut kuasa 5–6 halaju) dan penggunaan kuasa meningkat 8 kali ganda."
      }
    ],
    fypBridge:
      "Memberi asas teori untuk Bab 2 (Kajian Literatur) bagi menerangkan bagaimana tenaga dipindahkan dalam turbomachinery paksi sebelum memperkenalkan BEMT.",
    activity:
      "Di Penjana 3D, tukar kelajuan motor daripada 1450 RPM kepada 1800 RPM dan perhatikan perubahan drastik pada Tekanan Statik dan Kuasa Aci.",
    ctaLink: "/penjana",
    ctaLabel: "Uji RPM di Penjana 3D"
  },
  {
    id: "m3",
    code: "M3",
    layer: "Lapisan A: Memahami",
    week: "Minggu 2",
    title: "Velocity Triangle & Bilah Sebagai Aerofoil",
    keyQuestion: "Mengapakah bilah kipas paksi wajib mempunyai twist dari pangkal ke hujung?",
    openingPhenomenon:
      "Perhatikan bilah kipas industri atau kipas radiator kereta: pangkal bilah berhampiran hab sentiasa berdiri lebih curam (hampir selari dengan arah aliran), manakala hujung bilah kelihatan lebih mendatar. Mengapa jurutera tidak membuat bilah rata sahaja supaya lebih murah dikilang?",
    physicsExplanation: [
      "Setiap keratan rentas bilah kipas paksi sebenarnya ialah sebuah sayap kapal terbang (aerofoil, seperti NACA 4412) yang bergerak dalam bulatan. Udara yang 'dirasai' oleh bilah bukanlah halaju paksi Vz semata-mata, tetapi gabungan vektor antara aliran masuk Vz dengan pergerakan bilah U. Gabungan ini membentuk halaju relatif W dan Segi Tiga Halaju (Velocity Triangle).",
      "Sudut aliran relatif φ ditakrifkan oleh tan(φ) = Vz / U. Di bahagian pangkal (hub), jejari r kecil, maka halaju bilah U kecil → sudut φ menjadi besar (curam). Di bahagian hujung (tip), jejari r besar, maka U sangat laju → sudut φ menjadi kecil (landai).",
      "Untuk menghasilkan daya angkatan (Lift) yang optimum tanpa mengalami pemisahan aliran (Stall), aerofoil NACA 4412 perlu beroperasi pada sudut serangan α sekitar 4° hingga 7° (jauh di bawah sudut stall ~13.5°). Memandangkan sudut bilah (pitch/twist) ialah β = φ + α, maka sudut β wajib dipintal (twisted) daripada curam di pangkal kepada landai di hujung supaya α kekal optimum di sepanjang span."
    ],
    concepts: [
      "Vektor halaju mutlak (Vz), halaju bilah (U = ωr), dan halaju relatif (W = √(U² + Vz²))",
      "Hubungan sudut kritikal: Sudut Bilah (β) = Sudut Aliran (φ) + Sudut Serangan (α)",
      "Daya angkatan (L) dan seretan (D) bergantung kepada W² dan pekali CL, CD",
      "Fenomena Stall apabila α > 13.5°: CL menjunam, CD melonjak, aliran terpisah"
    ],
    equations: [
      {
        label: "Sudut Aliran Relatif & Sudut Twist",
        formula: "φ = arctan(Vz / U)   |   β = φ + α",
        note: "Dalam reka bentuk Free Vortex (Auto-Twist), α dikekalkan malar ~5° di sepanjang bilah."
      },
      {
        label: "Daya Aerodinamik Per Unit Span",
        formula: "L = ½ ρ W² c CL   |   D = ½ ρ W² c CD",
        note: "Kerana W jauh lebih besar di hujung bilah, bahagian luar bilah menyumbang kerja paling besar."
      }
    ],
    workedExample: {
      title: "Membuktikan Mengapa Bilah Tanpa Twist Akan Stall (30% vs 90% Jejari)",
      given: [
        "Kipas 400 mm, N = 1450 RPM (ω = 151.84 rad/s), Vz = 9.1 m/s",
        "Bandingkan stesen Pangkal (r = 0.08 m) dengan stesen Hujung (r = 0.19 m)"
      ],
      steps: [
        "1. Di Pangkal (r = 0.08 m): U = 151.84 × 0.08 = 12.15 m/s → φ = arctan(9.1 / 12.15) = 36.8°.",
        "2. Di Hujung (r = 0.19 m): U = 151.84 × 0.19 = 28.85 m/s → φ = arctan(9.1 / 28.85) = 17.5°.",
        "3. Jika kita menggunakan sudut bilah seragam β = 25° (tanpa twist):",
        "   • Di Pangkal: α = 25° − 36.8° = −11.8° (menghasilkan daya angkatan negatif / menyekat aliran!).",
        "   • Di Hujung: α = 25° − 17.5° = +7.5° (beroperasi baik).",
        "4. Dengan Auto-Twist (sasaran α = 5°): β_pangkal = 41.8° dan β_hujung = 22.5°."
      ],
      result: "Perbezaan sudut twist sebanyak ~19.3° dari pangkal ke hujung diperlukan untuk operasi stabil."
    },
    commonPitfalls: [
      "Terbalik menakrifkan Leading Edge dan Trailing Edge ketika melukis profil aerofoil pada satah CAD SolidWorks.",
      "Mengukur sudut twist β daripada paksi paksi (axial axis) dan bukannya daripada satah putaran (tangential plane) seperti konvensyen BEMT."
    ],
    vivaQuestions: [
      {
        question: "Apa yang berlaku kepada sudut serangan α jika kadar aliran Vz berkurang secara tiba-tiba?",
        guidance: "Apabila Vz berkurang (contohnya damper ditutup), sudut aliran φ = arctan(Vz/U) mengecil. Memandangkan sudut bilah β adalah tetap, sudut serangan α = β − φ meningkat dengan mendadak sehingga melepasi had stall (~13.5°)."
      }
    ],
    fypBridge:
      "Menjelaskan secara langsung mengapa geometri bilah 3D dalam SolidWorks mesti dibina menggunakan ciri Loft merentasi beberapa satah jejari dengan sudut putaran berbeza.",
    activity:
      "Di Penjana 3D, nyahtanda kotak 'Mod Auto-Twist (Free Vortex)'. Kemudian tukar pilihan stesen di panel kanan (Pangkal, Tengah, Hujung) dan perhatikan amaran stall yang muncul.",
    ctaLink: "/penjana",
    ctaLabel: "Eksperimen Auto-Twist 3D"
  },
  {
    id: "m4",
    code: "M4",
    layer: "Lapisan B: Mereka Bentuk",
    week: "Minggu 3",
    title: "Fan Curve, System Curve & Fan Laws",
    keyQuestion: "Mengapa kipas terbesar atau paling berkuasa bukan semestinya pilihan terbaik?",
    openingPhenomenon:
      "Sebuah sistem duktus HVAC memerlukan aliran 1.0 m³/s pada tekanan 160 Pa. Seorang jurutera baharu sering terjerumus ke dalam dua perangkap klasik: (1) memasang kipas berdiameter terlebih besar (contohnya 600 mm) ke dalam duktus kecil kerana menyangka 'lebih besar lebih selamat'—akibatnya kipas masuk ke zon stall dan bergetar kuat; atau (2) memaksa kipas sedia ada berpusing pada RPM lebih tinggi sehingga bil elektrik melonjak hampir dua kali ganda. Di modul inilah anda membina gerak hati jurutera untuk mengelakkan kedua-dua perangkap ini.",
    physicsExplanation: [
      "1. Memahami Anatomi Fan Curve & BEP (Tab 1): Fan Curve ialah 'kad pengenalan prestasi' sesebuah kipas pada kelajuan (RPM) tetap. Ia memplot Tekanan Statik (ΔPs) melawan Kadar Aliran (Q). Di hujung kiri (Q = 0) ialah Shut-off (duktus tertutup penuh), manakala di hujung kanan (ΔPs = 0) ialah Free Delivery (tiada duktus). Jika anda tindihkan lengkung Kecekapan (η%, garis hijau putus-putus), anda akan melihat kecekapan memuncak pada satu titik di sebelah kanan puncak tekanan—inilah Best Efficiency Point (BEP), sasaran utama setiap reka bentuk FYP.",
      "2. Bagaimana Titik Operasi Terbentuk (System Curve): Kipas tidak pernah bekerja bersendirian. Rintangan duktus, penapis dan selekoh membentuk System Curve (ΔP = K·Q², garis oren). Apabila kipas dipasang pada duktus tersebut, sistem akan secara semula jadi 'mengunci' operasinya tepat pada titik persilangan antara Fan Curve dan System Curve.",
      "3. Mengapa Kipas Berdiameter Terlebih Besar Mengalami Stall? (Tab 2 — Kaitan dengan M3): Kipas 600 mm direka untuk aliran tinggi (~2.1 m³/s). Apabila dipaksa meniup ke dalam duktus 400 mm yang sempit, aliran udara tercekik (Q jatuh) sehingga halaju paksi Vz merentasi bilah menjadi terlalu perlahan. Ingat kembali Segi Tiga Halaju di M3: apabila Vz jatuh sedangkan bilah masih berpusing laju (U tinggi), sudut aliran relatif φ = arctan(Vz/U) mengecil secara drastik. Kerana sudut bilah β adalah tetap, sudut serangan α = β − φ melonjak melepasi had 13.5°! Aliran udara terpisah daripada permukaan bilah (aerodynamic stall), menyebabkan kipas memukul udara yang sama berulang kali—inilah punca getaran kuat, bunyi berdengung, dan pembaziran tenaga.",
      "4. Hukum Keserupaan Kipas / Fan Laws (Tab 3): Bagaimana pula jika kita mengekalkan kipas dan duktus yang sama, tetapi menaikkan RPM untuk mengejar aliran lebih tinggi? Titik operasi akan bergerak ke atas-kanan mengikut landasan System Curve. Aliran hanya bertambah secara linear (Q ∝ N), tetapi tekanan meningkat mengikut kuasa dua (ΔP ∝ N²) dan kuasa motor melonjak mengikut kuasa tiga (P ∝ N³). Sebaliknya, inilah juga rahsia penjimatan tenaga penyongsang frekuensi (VFD): memperlahankan kipas 20% sahaja sudah menjimatkan hampir 50% tenaga elektrik!"
    ],
    concepts: [
      "Anatomi Fan Curve: Shut-off (Q=0), Zon Stall (tak stabil), Zon BEP (η maks) & Free Delivery",
      "Titik Operasi: Persilangan mutlak antara Fan Curve kipas dengan System Curve (ΔP = K·Q²)",
      "Mekanisme Stall Kipas Besar: Aliran tercekik → Vz jatuh → φ mengecil → α > 13.5° (Stall)",
      "Fan Laws (N₁ → N₂): Q ∝ N, ΔP ∝ N², P ∝ N³ — asas kawalan penjimatan tenaga VFD"
    ],
    equations: [
      {
        label: "Hukum Keserupaan Kipas (Diameter Tetap)",
        formula: "Q₂/Q₁ = (N₂/N₁)  |  ΔP₂/ΔP₁ = (N₂/N₁)²  |  P₂/P₁ = (N₂/N₁)³",
        note: "Menaikkan aliran 25% melalui RPM memerlukan tambahan kuasa elektrik sebanyak +95%!"
      },
      {
        label: "Kaitan Stall dengan Sudut Serangan (M3)",
        formula: "α = β − arctan(Vz / U)  >  13.5° (Stall)",
        note: "Berlaku apabila aliran Q tercekik di sebelah kiri puncak Fan Curve."
      }
    ],
    workedExample: {
      title: "Menggunakan Fan Laws untuk Menaikkan Aliran Sebanyak 15%",
      given: [
        "Keadaan asal kipas 400 mm: N₁ = 1450 RPM, Q₁ = 1.0 m³/s, ΔP₁ = 160 Pa, P₁ = 280 W",
        "Keperluan baharu: Q₂ = 1.15 m³/s pada duktus yang sama"
      ],
      steps: [
        "1. Cari RPM baharu: N₂ = N₁ × (Q₂ / Q₁) = 1450 × 1.15 = 1667.5 RPM.",
        "2. Kira tekanan baharu: ΔP₂ = 160 × (1.15)² = 211.6 Pa (+32%).",
        "3. Kira kuasa baharu: P₂ = 280 × (1.15)³ = 425.8 W (+52%)."
      ],
      result: "Menaikkan aliran hanya 15% memerlukan tambahan kuasa elektrik sebanyak 52%!"
    },
    commonPitfalls: [
      "Menyangka kipas berdiameter lebih besar sentiasa lebih selamat—hakikatnya ia mudah terperangkap di Zon Stall jika duktus terlalu sempit.",
      "Menggunakan Fan Laws untuk membandingkan dua kipas yang berbeza bentuk bilah atau nisbah hub-to-tip (Fan Laws hanya sah bagi kipas serupa secara geometri)."
    ],
    vivaQuestions: [
      {
        question: "Bagaimanakah anda memastikan kipas reka bentuk FYP anda tidak beroperasi dalam zon stall?",
        guidance: "Dengan memplot keseluruhan Fan Curve (dari 20% hingga 100% aliran) dan memastikan titik reka bentuk (BEP) berada sekurang-kurangnya 15–20% di sebelah kanan puncak tekanan stall."
      },
      {
        question: "Terangkan secara fizik mengapa kipas yang terlebih besar boleh mengalami stall apabila dipasang pada duktus kecil.",
        guidance: "Duktus kecil menyekat kadar aliran Q, menyebabkan halaju paksi Vz merentasi bilah besar menjadi sangat rendah. Ini mengecilkan sudut aliran φ = arctan(Vz/U), lalu menolak sudut serangan α = β − φ melepasi had stall 13.5°."
      }
    ],
    fypBridge:
      "Membantu pelajar merancang julat simulasi berbilang titik (multi-point CFD runs) untuk membina Fan Curve lengkap dalam SWSF/ANSYS serta membuktikan titik operasi mereka berada di Zon BEP.",
    activity:
      "Terokai ketiga-tiga Tab pada Makmal Graf M4 di atas (Anatomi → Kipas Terlebih Besar → Fan Laws), kemudian uji sendiri di Makmal Maya dengan menutup damper dari 100% ke 20%.",
    ctaLink: "/makmal",
    ctaLabel: "Uji Fan Curve di Makmal Maya"
  },
  {
    id: "m5",
    code: "M5",
    layer: "Lapisan B: Mereka Bentuk",
    week: "Minggu 3",
    title: "Falsafah Reka Bentuk & Kompromi (Trade-offs)",
    keyQuestion: "Apakah yang dimaksudkan dengan 'kipas yang baik' dalam kejuruteraan?",
    openingPhenomenon:
      "Mengapa kipas siling hanya ada 3 bilah panjang yang berputar perlahan, sedangkan kipas penyejuk pelayan (server) ada 9 bilah pendek yang berputar pada 5000 RPM? Kedua-duanya adalah 'kipas yang baik'—tetapi untuk objektif dan kekangan yang sama sekali berbeza.",
    physicsExplanation: [
      "Falsafah teras reka bentuk kejuruteraan ialah: tiada satu geometri yang 'sempurna' untuk semua kriteria. Setiap keputusan geometri adalah satu kompromi (trade-off). Menambah bilangan bilah meningkatkan keupayaan menjana tekanan statik (solidity tinggi), tetapi serentak meningkatkan luas permukaan geseran (drag), sekatan aliran (blockage) dan interaksi wake yang menambah bunyi.",
      "Nisbah Hub-to-Tip (ν = D_hub / D_tip) pula menentukan keupayaan tekanan kipas. Jika hab terlalu kecil, bahagian pangkal bilah bergerak terlalu perlahan (U kecil) dan gagal menjana tekanan, menyebabkan aliran berpatah balik di tengah rotor (hub recirculation). Bagi kipas HVAC 400 mm, nisbah 0.35 (hab 140 mm) adalah titik manis industri.",
      "Aspek bunyi dalam HVAC pula sangat dikawal oleh kelajuan hujung bilah (Tip Speed). Sebagai peraturan praktikal kejuruteraan, mengekalkan tip speed sekitar 30–40 m/s menghasilkan operasi yang selesa untuk bangunan dan kilang, manakala melebihi 55 m/s memerlukan peredam bunyi (silencer) yang mahal."
    ],
    concepts: [
      "Solidity (σ = B·c / 2πr): mengimbangi beban tekanan dengan kehilangan seretan",
      "Nisbah Hub-to-Tip (0.30–0.45 bagi HVAC) untuk kestabilan pangkal & ruang motor",
      "Tip Clearance (0.5%–1.0% D): kompromi antara kebocoran hujung vs risiko geseran dinding",
      "Sapuan bilah (Forward Sweep): mengurangkan bunyi interaksi wake dan melambatkan stall"
    ],
    equations: [
      {
        label: "Solidity Tempatan (Local Solidity)",
        formula: "σ(r) = (B · c) / (2π · r)",
        note: "Jika σ > 1.0 di pangkal, interaksi antara bilah bersebelahan (cascade effect) menjadi ketara."
      },
      {
        label: "Kelajuan Hujung Bilah (Penunjuk Bunyi)",
        formula: "U_tip = (π · D · N) / 60",
        note: "Untuk D = 0.40 m dan N = 1450 RPM, U_tip = 30.37 m/s (sangat senyap & cekap)."
      }
    ],
    workedExample: {
      title: "Menilai Solidity pada Jejari Tengah Kipas Rujukan 400 mm",
      given: [
        "Bilangan bilah B = 6, kord tengah c_mid = 0.060 m, jejari tengah r_mid = 0.135 m"
      ],
      steps: [
        "1. Kira lilitan pada jejari tengah: L = 2π × 0.135 = 0.848 m.",
        "2. Kira jumlah panjang kord semua bilah: B · c = 6 × 0.060 = 0.360 m.",
        "3. Kira Solidity: σ = 0.360 / 0.848 = 0.424."
      ],
      result: "Solidity 0.42 berada dalam julat ideal (0.35–0.65) untuk aerofoil terasing (isolated airfoil assumption) dalam BEMT."
    },
    commonPitfalls: [
      "Menambah terlalu banyak bilah (contoh: 12 bilah berkord lebar) sehingga solidity melebihi 1.2, menyebabkan blockage teruk dan menjatuhkan kecekapan.",
      "Tidak dapat menjelaskan kepada panel Viva mengapa bilangan bilah 6 dipilih berbanding 5 atau 7."
    ],
    vivaQuestions: [
      {
        question: "Mengapa anda memilih 6 bilah dan bukan 3 bilah atau 10 bilah?",
        guidance: "3 bilah memerlukan kord terlalu lebar atau RPM terlalu tinggi untuk mencapai 160 Pa. 10 bilah menambah seretan dan kos. 6 bilah memberikan solidity optimum (~0.42) dan simetri yang kemas untuk kajian CFD."
      }
    ],
    fypBridge:
      "Menyediakan Jadual Matriks Keputusan Reka Bentuk (Design Trade-off Matrix) yang sangat bernilai untuk Bab 3 dan sesi pertahanan Viva.",
    activity:
      "Di Penjana 3D, ubah bilangan bilah daripada 4 ke 9 dan laras Sapuan Sabit (Sweep). Perhatikan perubahan pada Tekanan Statik dan Kuasa Aci.",
    ctaLink: "/penjana",
    ctaLabel: "Uji Kompromi di Penjana 3D"
  },
  {
    id: "m6",
    code: "M6",
    layer: "Lapisan B: Mereka Bentuk",
    week: "Minggu 4",
    title: "Blade Element Momentum Theory (BEMT) ke Jadual CAD",
    keyQuestion: "Bagaimana menukar pengiraan aerodinamik kepada dimensi bilah untuk SolidWorks?",
    openingPhenomenon:
      "Anda kini faham Segi Tiga Halaju pada satu titik jejari. Tetapi bilah kipas ialah objek 3D yang berterusan dari hab (70 mm) hingga ke hujung (200 mm). Bagaimanakah kita mengira jumlah tekanan dan kuasa keseluruhan rotor, lalu menterjemahkannya kepada model CAD?",
    physicsExplanation: [
      "Blade Element Theory (BET) menyelesaikan masalah ini dengan menghiris bilah kepada beberapa elemen jejari nipis (dalam modul ini kita gunakan 7 stesen dari Pangkal ke Hujung). Pada setiap stesen berketebalan dr, kita mengira halaju relatif W, sudut aliran φ, sudut serangan α, serta daya angkatan dL dan seretan dD menggunakan data polar NACA 4412.",
      "Daya dL dan dD ini kemudiannya diuraikan kepada dua arah fizikal utama: arah paksi yang menghasilkan Tujahan (dT, punca kenaikan tekanan statik ΔPs = ΣdT / A) dan arah tangen yang menghasilkan Tork (dQ, punca penggunaan kuasa aci P = ω · ΣdQ).",
      "Untuk mengelakkan kod menjadi 'kotak hitam', pelajar sangat digalakkan membina jadual 7 stesen ini di dalam Excel terlebih dahulu. Apabila angka sudah disahkan, Jadual Stesen Bilah (r, Chord, Twist) yang dieksport daripada Penjana 3D boleh digunakan terus untuk mencipta 7 satah selari (Reference Planes) dan melukis profil NACA 4412 menggunakan ciri Loft di SolidWorks."
    ],
    concepts: [
      "Pembahagian span bilah kepada 7 stesen jejari (dr = (r_tip − r_hub) / 7)",
      "Penguraian daya aerodinamik kepada komponen Tujahan (dT) dan Tork (dQ)",
      "Faktor kehilangan hujung (Prandtl tip loss) yang mengurangkan daya angkatan berhampiran hujung bilah",
      "Aliran kerja eksport CSV Stesen Bilah → Satah Loft SolidWorks"
    ],
    equations: [
      {
        label: "Sumbangan Tujahan & Tork Elemen",
        formula: "dT = B (dL cos φ − dD sin φ)  |  dQ = B·r (dL sin φ + dD cos φ)",
        note: "Perhatikan bahawa seretan (dD) mengurangkan tujahan tetapi menambah tork (membazir kuasa)."
      },
      {
        label: "Prestasi Keseluruhan Rotor",
        formula: "ΔPs = (Σ dT) / A   |   P_shaft = ω · (Σ dQ)",
        note: "Integrasi ringkas hasil tambah kesemua 7 stesen jejari."
      }
    ],
    workedExample: {
      title: "Mengira Sumbangan Satu Elemen (Stesen Tengah) dalam Excel",
      given: [
        "r = 0.135 m, dr = 0.0186 m, c = 0.060 m, W = 22.4 m/s, φ = 23.9°, CL = 0.94, CD = 0.018, B = 6"
      ],
      steps: [
        "1. Kira tekanan dinamik relatif: q = 0.5 × 1.184 × (22.4)² = 297.0 Pa.",
        "2. Kira dL = q · c · CL · dr = 297.0 × 0.060 × 0.94 × 0.0186 = 0.3116 N (per bilah).",
        "3. Kira dD = q · c · CD · dr = 297.0 × 0.060 × 0.018 × 0.0186 = 0.0060 N (per bilah).",
        "4. Kira dT = 6 × (0.3116 cos 23.9° − 0.0060 sin 23.9°) = 1.695 N.",
        "5. Kira dQ = 6 × 0.135 × (0.3116 sin 23.9° + 0.0060 cos 23.9°) = 0.1066 N·m."
      ],
      result: "Stesen tengah ini menyumbang 1.70 N tujahan dan 0.107 N·m tork (≈ 16.2 W kuasa)."
    },
    commonPitfalls: [
      "Lupa menukar sudut φ daripada darjah kepada radian ketika menggunakan fungsi COS() dan SIN() dalam Microsoft Excel.",
      "Menggunakan fail .STL secara terus untuk simulasi ANSYS tanpa pembersihan geometri (lebih baik bina permukaan Loft bersih di SolidWorks daripada CSV stesen)."
    ],
    vivaQuestions: [
      {
        question: "Mengapa anda membina pengiraan BEMT dahulu sebelum terus melukis di SolidWorks?",
        guidance: "BEMT membolehkan kita mengoptimumkan taburan chord dan twist dalam masa beberapa saat secara analitikal, berbanding kaedah cuba-jaya (trial-and-error) dalam CFD yang memakan masa berjam-jam."
      }
    ],
    fypBridge:
      "Menghasilkan Jadual Stesen Bilah (CSV) dan model rujukan .STL yang menjadi input terus ke fasa pemodelan CAD SolidWorks.",
    activity:
      "Klik butang 'CSV Stesen' dan 'Eksport .STL' di Penjana 3D. Buka fail CSV tersebut dalam Excel dan semak taburan sudut twist dari Stesen 1 hingga Stesen 7.",
    ctaLink: "/penjana",
    ctaLabel: "Eksport Jadual CAD"
  },
  {
    id: "m7",
    code: "M7",
    layer: "Lapisan C: Menilai & FYP",
    week: "Minggu 5",
    title: "Realiti vs Model Ideal (Punca Ralat & Kehilangan)",
    keyQuestion: "Mengapakah keputusan CFD atau eksperimen sentiasa berbeza daripada teori BEMT?",
    openingPhenomenon:
      "Ramai pelajar FYP panik apabila simulasi CFD mereka memberi tekanan statik 148 Pa sedangkan pengiraan Excel BEMT mereka meramal 165 Pa (ralat ~10%). Mereka menyangka simulasi mereka 'gagal'. Hakikatnya, perbezaan itu sangat normal dan mempunyai penjelasan fizik yang tepat.",
    physicsExplanation: [
      "Model BEMT 1D dibina atas andaian ideal: aliran dianggap dua dimensi pada setiap stesen jejari, tiada aliran jejari (radial flow) merentasi span, dan tiada kebocoran di hujung bilah. Dalam dunia sebenar (dan dalam simulasi CFD 3D), bendalir mengalami pelbagai fenomena tiga dimensi yang mengurangkan prestasi.",
      "Punca kehilangan terbesar dalam kipas berduktus ialah Tip Leakage Vortex. Kerana tekanan di belakang bilah lebih tinggi daripada di hadapan, udara akan memintas melalui celahan sempit (tip clearance 2.5 mm) antara hujung bilah dan dinding duktus. Semakin besar kelegaan hujung, semakin teruk kejatuhan tekanan statik.",
      "Selain itu, terdapat kehilangan geseran pada dinding hab dan duktus, interaksi wake daripada tupang penyokong motor (struts), serta kecekapan motor elektrik (~82%) yang membezakan antara kuasa aci (shaft power) dengan kuasa elektrik yang dibaca pada wattmeter."
    ],
    concepts: [
      "Tip Leakage Vortex: kebocoran tekanan melalui celahan hujung bilah",
      "Aliran sekunder 3D (radial outflow) akibat daya empar pada lapisan sempadan bilah",
      "Blockage oleh perumah motor dan tupang penyokong (struts)",
      "Perbezaan Kuasa Udara (Air Power), Kuasa Aci (Shaft Power) dan Kuasa Elektrik"
    ],
    equations: [
      {
        label: "Peratusan Ralat Validasi",
        formula: "Ralat (%) = |ΔP_BEMT − ΔP_CFD/Exp| / ΔP_BEMT × 100%",
        note: "Ralat 5%–15% berhampiran BEP adalah sangat boleh diterima untuk validasi 1D vs 3D."
      }
    ],
    workedExample: {
      title: "Menilai Kesan Kelegaan Hujung (Tip Clearance) ke atas Tekanan",
      given: [
        "Ramalan BEMT ideal pada BEP = 168 Pa",
        "Bacaan Makmal Maya pada tip clearance 2.5 mm = 152 Pa",
        "Bacaan Makmal Maya pada tip clearance 7.0 mm = 135 Pa"
      ],
      steps: [
        "1. Ralat pada 2.5 mm = |168 − 152| / 168 × 100% = 9.5%.",
        "2. Ralat pada 7.0 mm = |168 − 135| / 168 × 100% = 19.6%.",
        "3. Peningkatan kelegaan hujung sebanyak 4.5 mm menyebabkan kehilangan tekanan tambahan sebanyak 17 Pa."
      ],
      result: "Mengawal tip clearance di bawah 1% diameter (< 4 mm) adalah kritikal untuk prestasi HVAC."
    },
    commonPitfalls: [
      "Membandingkan Kuasa Aci (daripada tork CFD) secara terus dengan Kuasa Elektrik (daripada katalog motor) tanpa mengambil kira kecekapan motor.",
      "Melukis kipas di dalam duktus CFD tanpa sebarang tip clearance (melekat pada dinding), yang tidak realistik secara mekanikal."
    ],
    vivaQuestions: [
      {
        question: "Mengapakah keputusan CFD anda 10% lebih rendah daripada pengiraan teori BEMT?",
        guidance: "Jelaskan bahawa BEMT 1D mengabaikan kehilangan 3D seperti tip leakage vortex, aliran sekunder pada hab, dan kesan gelora (turbulence) dinding duktus yang berjaya ditangkap oleh CFD 3D."
      }
    ],
    fypBridge:
      "Memberikan kosa kata kejuruteraan dan hujah analisis ralat yang matang untuk penulisan Bab 4 (Keputusan & Perbincangan).",
    activity:
      "Di Makmal Maya, ubah slider 'Kelegaan Hujung (Tip Clearance)' daripada 1.0 mm kepada 8.0 mm dan perhatikan jurang antara garis BEMT dan garis Makmal Maya.",
    ctaLink: "/makmal",
    ctaLabel: "Analisis Ralat di Makmal"
  },
  {
    id: "m8",
    code: "M8",
    layer: "Lapisan C: Menilai & FYP",
    week: "Minggu 5",
    title: "Makmal Maya & Pengujian Duktus 400 mm",
    keyQuestion: "Bagaimanakah prosedur sistematik untuk mendapatkan Fan Curve yang sah?",
    openingPhenomenon:
      "Dalam piawaian pengujian kipas antarabangsa (seperti ISO 5801 atau AMCA 210), anda tidak boleh sekadar memegang anemometer di depan kipas terbuka untuk mengukur prestasi. Aliran yang berpusing dan tidak seragam akan merosakkan ketepatan bacaan.",
    physicsExplanation: [
      "Rig ujian duktus standard memerlukan beberapa komponen penting: salur masuk yang lancar, kipas ujian 400 mm, pelurus aliran (flow straightener) untuk membuang pusaran swirl sebelum bacaan tekanan diambil, sensor tekanan statik dinding (pressure tapping), dan damper boleh laras di hujung salur keluar.",
      "Untuk membina satu Fan Curve yang lengkap, penguji perlu melaraskan bukaan damper secara berperingkat—bermula daripada 100% terbuka (aliran maksimum, tekanan minimum) sehingga ke 15–20% terbuka (rintangan tinggi, memasuki zon stall). Pada setiap tetapan damper, bacaan Q, ΔPs, dan kuasa elektrik direkodkan.",
      "Dalam Makmal Maya portal ini, enjin fizik menyuntik kesan kehilangan dunia sebenar serta sedikit turun naik bacaan sensor (measurement noise ±1.7%) supaya pelajar merasai realiti kerja eksperimen dan belajar menafsir data yang tidak 'sempurna'."
    ],
    concepts: [
      "Fungsi Flow Straightener: menyingkirkan ralat bacaan akibat pusaran (swirl)",
      "Prosedur sapuan damper (Damper Sweep): 100%, 85%, 70%, 55%, 40%, 25%, 15%",
      "Pengiraan Kecekapan Jumlah: η = (Q · ΔPt) / P_shaft",
      "Validasi silang antara data eksperimen maya dengan ramalan BEMT"
    ],
    equations: [
      {
        label: "Kecekapan Jumlah Sistem Kipas",
        formula: "η_total = (Q · ΔPt) / P_elektrik × 100%",
        note: "Mengambil kira gabungan kecekapan aerodinamik bilah dan kecekapan motor."
      }
    ],
    workedExample: {
      title: "Merekod dan Menilai Satu Titik Operasi Makmal Maya",
      given: [
        "Bukaan Damper = 70%, RPM = 1450, Aliran Q = 0.96 m³/s",
        "Tekanan Statik ΔPs = 154 Pa, Kuasa Elektrik = 295 W"
      ],
      steps: [
        "1. Kira Kuasa Udara Statik: P_air = Q × ΔPs = 0.96 × 154 = 147.8 W.",
        "2. Kira Kecekapan Statik Keseluruhan: η_s = (147.8 / 295) × 100% = 50.1%.",
        "3. Bandingkan dengan titik bukaan 25% di mana Q menjunam dan status 'Zon Stall' aktif."
      ],
      result: "Titik 70% damper berada berhampiran BEP dengan operasi stabil tanpa stall."
    },
    commonPitfalls: [
      "Hanya mengambil 2 atau 3 titik data damper, menyebabkan bentuk lengkung stall tidak kelihatan pada graf.",
      "Mengubah RPM di tengah-tengah ujian tanpa menormalkan data menggunakan Fan Laws."
    ],
    vivaQuestions: [
      {
        question: "Mengapakah flow straightener diletakkan di antara kipas dan damper dalam rig ujian?",
        guidance: "Udara yang keluar dari kipas paksi mempunyai pusaran (swirl) yang kuat. Tanpa flow straightener, bacaan tekanan statik dan halaju pada sensor akan menjadi tidak tepat dan bergolak."
      }
    ],
    fypBridge:
      "Melatih kemahiran membina jadual eksperimen, memplot graf perbandingan teori vs eksperimen, dan mengira peratusan ralat untuk tesis FYP.",
    activity:
      "Buka Makmal Maya. Rekodkan sekurang-kurangnya 6 titik bukaan damper (100%, 85%, 70%, 55%, 40%, 20%), kemudian muat turun fail CSV keputusan anda.",
    ctaLink: "/makmal",
    ctaLabel: "Jalankan Eksperimen Maya"
  },
  {
    id: "m9",
    code: "M9",
    layer: "Lapisan C: Menilai & FYP",
    week: "Minggu 6",
    title: "Sintesis Reka Bentuk FYP & Jambatan ke SWSF/ANSYS",
    keyQuestion: "Apakah senarai semak terakhir sebelum memulakan simulasi CFD?",
    openingPhenomenon:
      "Geometri bilah 3D anda sudah siap di SolidWorks. Tetapi ramai pelajar FYP tersangkut pada fasa CFD: simulasi tidak menumpu (diverge), wujud amaran 'reversed flow at outlet', atau masa pengiraan terlalu lama kerana domain tidak disediakan dengan betul.",
    physicsExplanation: [
      "Langkah peralihan daripada modul ini ke SolidWorks Flow Simulation (SWSF) atau ANSYS Fluent memerlukan persediaan domain bendalir yang berdisiplin. Duktus maya mesti dipanjangkan sekurang-kurangnya 3 kali diameter (3D = 1.2 m) di bahagian salur masuk dan 5 kali diameter (5D = 2.0 m) di bahagian salur keluar supaya aliran pusaran sempat stabil sebelum mencapai sempadan keluar.",
      "Untuk mensimulasikan putaran rotor 1450 RPM tanpa memerlukan komputer super, gunakan pendekatan Multiple Reference Frame (MRF) di ANSYS atau Local Rotating Region (Averaging) di SWSF. Cipta satu silinder maya yang membalut rotor dengan sedikit kelegaan daripada dinding duktus.",
      "Akhir sekali, pilih model gelora (turbulence model) k-ω SST jika menggunakan ANSYS Fluent kerana ia jauh lebih tepat menangkap pemisahan aliran (stall) pada permukaan aerofoil berbanding k-ε standard. Jangan lupa menjalankan kajian kebebasan jaringan (Grid Independence Study) dengan sekurang-kurangnya 3 tahap kekasaran mesh."
    ],
    concepts: [
      "Saiz Domain Duktus CFD: Inlet ≥ 3D (1.2 m) dan Outlet ≥ 5D (2.0 m)",
      "Zon Putaran: MRF (ANSYS) / Local Rotating Region (SWSF) pada 1450 RPM",
      "Syarat Sempadan: Volume Flow Rate Inlet (0.3–1.3 m³/s) + Static Pressure Outlet (0 Pa)",
      "Validasi CFD: bandingkan ΔPs dan Tork CFD dengan ramalan BEMT & Makmal Maya"
    ],
    equations: [
      {
        label: "Pengiraan Kuasa Aci daripada Tork CFD",
        formula: "P_shaft = T_CFD · ω = T_CFD · (2π · 1450 / 60)",
        note: "Dapatkan nilai tork paksi (Torque on Blade + Hub) daripada Goals/Reports CFD."
      }
    ],
    workedExample: {
      title: "Senarai Semak Tetapan Awal SWSF / ANSYS untuk Kipas 400 mm",
      given: [
        "Model CAD 400 mm (6 bilah NACA 4412, hab 140 mm, tip clearance 2.5 mm)"
      ],
      steps: [
        "1. Bina silinder duktus berdiameter dalam 405 mm (400 mm + 2 × 2.5 mm clearance).",
        "2. Tetapkan panjang duktus: 1.2 m di depan rotor, 2.0 m di belakang rotor.",
        "3. Tetapkan Rotating Region / MRF pada kelajuan 1450 RPM (151.84 rad/s) ikut arah Leading Edge.",
        "4. Tetapkan 5 kes Volume Flow Inlet: 0.4, 0.7, 1.0 (BEP), 1.2, 1.4 m³/s pada Outlet 0 Pa gauge.",
        "5. Pantau penumpuan (convergence) bagi ΔPs dan Tork sehingga nilai stabil (< 1% perubahan)."
      ],
      result: "Pelajar bersedia menghasilkan Fan Curve CFD 3D lengkap untuk dibandingkan dengan BEMT."
    },
    commonPitfalls: [
      "Menetapkan arah putaran MRF/Rotating Region terbalik daripada arah Leading Edge bilah CAD (sentiasa semak arah putaran sebelum menekan Run!).",
      "Membuat duktus salur keluar terlalu pendek (< 1D), menyebabkan amaran 'reversed flow' yang merosakkan bacaan tekanan."
    ],
    vivaQuestions: [
      {
        question: "Mengapakah anda menggunakan MRF (steady-state) dan bukannya Sliding Mesh (transient)?",
        guidance: "MRF memberikan keseimbangan terbaik antara ketepatan ramalan Fan Curve dan kos pengiraan komputer untuk skala FYP, terutamanya apabila tiada stator berdekatan yang menghasilkan interaksi transient kuat."
      }
    ],
    fypBridge:
      "Menjadi panduan langkah demi langkah bagi Bab 3 (Metodologi Simulasi CFD) dan senarai semak akhir sebelum pembentangan FYP.",
    activity:
      "Lakukan semakan akhir geometri kipas 400 mm anda di Penjana 3D, pastikan tiada risiko stall, dan muat turun CSV Stesen untuk memulakan lukisan SolidWorks.",
    ctaLink: "/penjana",
    ctaLabel: "Semakan Akhir Geometri 3D"
  }
];
