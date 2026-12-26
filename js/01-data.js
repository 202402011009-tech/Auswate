/* =========================================================
   //* FILE: js/01-data.js
   //* FUNGSI: Pusat data bawaan platform terbuka AuWaste (B2B & B2C).
   //*         - Kondisi BERSIH (Clean State: 0 transaksi).
   //*         - Gambar material memakai path lokal (assets/materials/...)
   //*           agar anti-error offline & mudah diganti lewat codingan.
   //*         - PIN Admin default: '1234' (ubah di ADMIN_PIN di bawah).
   ========================================================= */

//* PIN akses masuk ke Mode Admin (ubah sesuka Anda lewat codingan)
const ADMIN_PIN = '1234';

//* Password khusus Admin yang WAJIB dimasukkan setiap kali ingin Reset Data
const ADMIN_RESET_PASSWORD = 'admin123';

//* Skema estimasi biaya layanan platform & Media Pengiriman Lalamove / Deliveree / Mandiri
const PLATFORM_FEE_CONFIG = {
  b2bTransactionRate: 0.015, // 1.5% untuk transaksi skala bisnis (B2B)
  b2cTransactionRate: 0.025, // 2.5% untuk transaksi individu/UMKM (B2C)
  featuredListingFee: 25000, // Biaya promosi opsional agar listing tampil menonjol di atas
  logisticsOptions: {
    // === LALAMOVE ===
    lalamove_motor: {
      id: 'lalamove_motor',
      provider: 'Lalamove',
      vehicleType: 'Motor',
      icon: '🏍️',
      maxKg: 20,
      label: 'Lalamove — Motor (Maks. 20 KG · B2C Cepat)',
      fee: 18000,
      fleet: 'Lalamove Motor · L 4821 KLM',
      driver: 'Rizky Pratama (Mitra Lalamove)',
      eta: '30 – 60 menit'
    },
    lalamove_sedan: {
      id: 'lalamove_sedan',
      provider: 'Lalamove',
      vehicleType: 'Mobil / Sedan',
      icon: '🚗',
      maxKg: 200,
      label: 'Lalamove — Mobil / Sedan (Maks. 200 KG · UMKM)',
      fee: 45000,
      fleet: 'Lalamove Mobil Sedan · L 1842 AB',
      driver: 'Dedi Kurniawan (Mitra Lalamove)',
      eta: '1 – 2 jam'
    },
    lalamove_mpv: {
      id: 'lalamove_mpv',
      provider: 'Lalamove',
      vehicleType: 'MPV / Blind Van',
      icon: '🚐',
      maxKg: 600,
      label: 'Lalamove — MPV / Blind Van (Maks. 600 KG)',
      fee: 78000,
      fleet: 'Lalamove Blind Van · L 7710 MV',
      driver: 'Fajar Hidayat (Mitra Lalamove)',
      eta: '1 – 2 jam'
    },
    lalamove_pickup: {
      id: 'lalamove_pickup',
      provider: 'Lalamove',
      vehicleType: 'Pick-up Bak / Box',
      icon: '🛻',
      maxKg: 1000,
      label: 'Lalamove — Pick-up Bak / Box (Maks. 1.000 KG)',
      fee: 115000,
      fleet: 'Lalamove Pick-up Box · L 8320 PU',
      driver: 'Slamet Riyadi (Mitra Lalamove)',
      eta: '2 – 3 jam'
    },
    lalamove_engkel: {
      id: 'lalamove_engkel',
      provider: 'Lalamove',
      vehicleType: 'Truk Engkel (CDE)',
      icon: '🚚',
      maxKg: 2000,
      label: 'Lalamove — Truk Engkel CDE (Maks. 2.000 KG)',
      fee: 225000,
      fleet: 'Lalamove Engkel CDE · L 9104 CD',
      driver: 'Budi Santoso (Mitra Lalamove)',
      eta: '2 – 4 jam'
    },
    lalamove_cdd: {
      id: 'lalamove_cdd',
      provider: 'Lalamove',
      vehicleType: 'Truk CDD Box',
      icon: '🚛',
      maxKg: 4000,
      label: 'Lalamove — Truk CDD Box (Maks. 4.000 KG · B2B)',
      fee: 380000,
      fleet: 'Lalamove Truk CDD · L 9482 UX',
      driver: 'Agus Setiawan (Mitra Lalamove)',
      eta: '3 – 5 jam'
    },

    // === DELIVEREE ===
    deliveree_citycar: {
      id: 'deliveree_citycar',
      provider: 'Deliveree',
      vehicleType: 'Mobil Ekonomi / City Car',
      icon: '🚗',
      maxKg: 150,
      label: 'Deliveree — Mobil Ekonomi / City Car (Maks. 150 KG)',
      fee: 42000,
      fleet: 'Deliveree Ekonomi · L 1529 DV',
      driver: 'Hendra Gunawan (Mitra Deliveree)',
      eta: '1 – 2 jam'
    },
    deliveree_van: {
      id: 'deliveree_van',
      provider: 'Deliveree',
      vehicleType: 'Van / Blind Van',
      icon: '🚐',
      maxKg: 600,
      label: 'Deliveree — Van / Blind Van (Maks. 600 KG)',
      fee: 85000,
      fleet: 'Deliveree Van · L 7290 DV',
      driver: 'Yusuf Maulana (Mitra Deliveree)',
      eta: '1 – 3 jam'
    },
    deliveree_pickup: {
      id: 'deliveree_pickup',
      provider: 'Deliveree',
      vehicleType: 'Pick-up Kecil / Box',
      icon: '🛻',
      maxKg: 1000,
      label: 'Deliveree — Pick-up Box (Maks. 1.000 KG)',
      fee: 120000,
      fleet: 'Deliveree Pick-up · L 8841 DV',
      driver: 'Andi Saputra (Mitra Deliveree)',
      eta: '2 – 3 jam'
    },
    deliveree_engkel: {
      id: 'deliveree_engkel',
      provider: 'Deliveree',
      vehicleType: 'Truk Engkel Box (CDE)',
      icon: '🚚',
      maxKg: 2200,
      label: 'Deliveree — Truk Engkel Box CDE (Maks. 2.200 KG)',
      fee: 235000,
      fleet: 'Deliveree Engkel Box · L 9215 DV',
      driver: 'Wahyu Nugroho (Mitra Deliveree)',
      eta: '2 – 4 jam'
    },
    deliveree_cdd: {
      id: 'deliveree_cdd',
      provider: 'Deliveree',
      vehicleType: 'Truk Double Engkel (CDD)',
      icon: '🚛',
      maxKg: 4500,
      label: 'Deliveree — Truk Double Engkel CDD (Maks. 4.500 KG)',
      fee: 410000,
      fleet: 'Deliveree CDD Long · L 9640 DV',
      driver: 'Sutrisno (Mitra Deliveree)',
      eta: '3 – 5 jam'
    },
    deliveree_fuso: {
      id: 'deliveree_fuso',
      provider: 'Deliveree',
      vehicleType: 'Truk Fuso / Tronton (B2B Besar)',
      icon: '🚛',
      maxKg: 8000,
      label: 'Deliveree — Truk Fuso / Tronton (Maks. 8.000 KG · Industri)',
      fee: 680000,
      fleet: 'Deliveree Fuso Heavy · L 9901 TR',
      driver: 'M. Sholeh (Mitra Deliveree)',
      eta: 'Terjadwal · Hari ini'
    },

    // === ANTAR / JEMPUT MANDIRI ===
    self: {
      id: 'self',
      provider: 'Mandiri',
      vehicleType: 'Kendaraan Pribadi / Internal',
      icon: '🏠',
      maxKg: 99999,
      label: 'Antar / Jemput Mandiri (Tanpa Ongkir Ekspedisi · Rp 0)',
      fee: 0,
      fleet: 'Armada Internal / Kendaraan Pribadi',
      driver: 'Serah Terima Mandiri',
      eta: 'Sesuai kesepakatan kedua pihak'
    }
  }
};

//* =========================================================
//* PENGATURAN GAMBAR MATERIAL LOKAL (UPLOAD SENDIRI LEWAT CODINGAN)
//* Taruh foto Anda ke folder: assets/materials/
//* lalu ganti nama filenya di bawah ini agar 100% bebas error offline!
//* =========================================================
const MATERIAL_LOCAL_IMAGES = {
  PP: 'assets/materials/pp-plastic.svg',
  PET: 'assets/materials/pet-botol.svg',
  PE: 'assets/materials/pet-botol.svg',
  PP_B2C: 'assets/materials/pp-bank-sampah.svg',
  LDPE: 'assets/materials/ldpe-umkm.svg',
  LD: 'assets/materials/ldpe-umkm.svg',
  HDPE: 'assets/materials/hdpe-regrind.svg',
  HD: 'assets/materials/hdpe-regrind.svg',
  ABS: 'assets/materials/abs-elektronik.svg',
  AB: 'assets/materials/abs-elektronik.svg',
  PS: 'assets/materials/ps-foam.svg'
};

//* Data awal indeks harga pasar polimer harian (bisa di-update oleh Admin kapan saja)
const MARKET_TICKER_DATA = [
  { code: 'PP', name: 'PP Plastic Grade A', price: 8100, change: '+0.0%', up: true },
  { code: 'PET', name: 'PET Botol Bersih', price: 9200, change: '+0.0%', up: true },
  { code: 'HDPE', name: 'HDPE Regrind', price: 7400, change: '+0.0%', up: true },
  { code: 'LDPE', name: 'LDPE Film Kemasan', price: 5600, change: '+0.0%', up: true },
  { code: 'ABS', name: 'ABS Scrap Elektronik', price: 11400, change: '+0.0%', up: true },
  { code: 'PVC', name: 'PVC Pipe Offcut', price: 6200, change: '+0.0%', up: true },
  { code: 'PS', name: 'PS Foam Compacted', price: 4800, change: '+0.0%', up: true }
];

//* Katalog AI untuk klasifikasi plastik, faktor CO2, & gambar lokal anti-error
const AI_PRICE_CATALOG = {
  PP: {
    title: 'PP (Polypropylene)',
    range: 'Rp 7.800 – 8.400 / kg',
    avg: 8100,
    code: 'PP',
    tickerCode: 'PP',
    name: 'Limbah PP Plastic',
    co2Factor: 1.85,
    purity: '96.8%',
    moisture: '< 1.2%',
    image: MATERIAL_LOCAL_IMAGES.PP,
    fallbackImg: MATERIAL_LOCAL_IMAGES.PP
  },
  HDPE: {
    title: 'HDPE Regrind / Jerigen',
    range: 'Rp 7.100 – 7.700 / kg',
    avg: 7400,
    code: 'HD',
    tickerCode: 'HDPE',
    name: 'HDPE Regrind',
    co2Factor: 1.62,
    purity: '94.2%',
    moisture: '< 1.5%',
    image: MATERIAL_LOCAL_IMAGES.HDPE,
    fallbackImg: MATERIAL_LOCAL_IMAGES.HDPE
  },
  PET: {
    title: 'PET Botol Bersih (B2B & B2C)',
    range: 'Rp 8.900 – 9.500 / kg',
    avg: 9200,
    code: 'PE',
    tickerCode: 'PET',
    name: 'PET Botol Bersih',
    co2Factor: 2.29,
    purity: '98.1%',
    moisture: '< 0.8%',
    image: MATERIAL_LOCAL_IMAGES.PET,
    fallbackImg: MATERIAL_LOCAL_IMAGES.PET
  },
  LDPE: {
    title: 'LDPE Film / Plastik Kemasan',
    range: 'Rp 5.300 – 5.900 / kg',
    avg: 5600,
    code: 'LD',
    tickerCode: 'LDPE',
    name: 'LDPE Film Kemasan',
    co2Factor: 1.48,
    purity: '91.5%',
    moisture: '< 2.0%',
    image: MATERIAL_LOCAL_IMAGES.LDPE,
    fallbackImg: MATERIAL_LOCAL_IMAGES.LDPE
  },
  ABS: {
    title: 'ABS Scrap Elektronik',
    range: 'Rp 10.900 – 11.900 / kg',
    avg: 11400,
    code: 'AB',
    tickerCode: 'ABS',
    name: 'ABS Scrap Elektronik',
    co2Factor: 2.55,
    purity: '95.4%',
    moisture: '< 0.9%',
    image: MATERIAL_LOCAL_IMAGES.ABS,
    fallbackImg: MATERIAL_LOCAL_IMAGES.ABS
  }
};

//* Daftar awal mitra Smart Match & Nego (harga & batas nego bisa diubah Admin)
const BUYER_MATCHES_DATA = [
  {
    id: 'buyer-a',
    initial: 'A',
    name: 'PT Daur Prima Nusantara (Recycler B2B)',
    shortName: 'PT Daur Prima',
    segment: 'B2B',
    buyerType: 'Recycler & Pengolah Industri',
    score: 96,
    city: 'Sidoarjo (14 km dari Surabaya)',
    offerPrice: 8100,
    maxNegoBonus: 200,
    minWeight: 500,
    exampleWeight: 1000,
    totalExample: 8100000,
    capacity: '5.000 KG / minggu',
    reason: 'Material PP, volume 1.000 KG, dan kualitas Grade A sangat cocok untuk lini ekstrusi.',
    badgeClass: 'bg-emerald-100 text-auGreen',
    verified: true,
    etaPickup: 'Hari ini · 14.00 WIB'
  },
  {
    id: 'buyer-b2c-1',
    initial: 'BS',
    name: 'Bank Sampah Induk Ngagel Berseri (B2C & UMKM)',
    shortName: 'Bank Sampah Ngagel',
    segment: 'B2C',
    buyerType: 'Bank Sampah & Pengepul Mitra',
    score: 94,
    city: 'Surabaya Selatan (4 km)',
    offerPrice: 7800,
    maxNegoBonus: 150,
    minWeight: 5,
    exampleWeight: 50,
    totalExample: 390000,
    capacity: 'Terima mulai 5 KG – 500 KG',
    reason: 'Menerima setoran individu rumah tangga & UMKM terpilah dengan penjemputan cepat.',
    badgeClass: 'bg-teal-100 text-teal-900',
    verified: true,
    etaPickup: 'Hari ini · 2 jam lagi'
  },
  {
    id: 'buyer-b',
    initial: 'B',
    name: 'CV Surya Polimer Gresik (B2B & Pengepul Besar)',
    shortName: 'CV Surya Polimer',
    segment: 'B2B',
    buyerType: 'Pengepul Besar & Penggilingan',
    score: 88,
    city: 'Gresik (29 km)',
    offerPrice: 7950,
    maxNegoBonus: 250,
    minWeight: 200,
    exampleWeight: 850,
    totalExample: 6757500,
    capacity: '3.500 KG / minggu',
    reason: 'Menerima material dari pabrik maupun pengepul menengah, pembayaran cepat.',
    badgeClass: 'bg-blue-100 text-blue-800',
    verified: true,
    etaPickup: 'Besok · 09.30 WIB'
  },
  {
    id: 'buyer-umkm',
    initial: 'UK',
    name: 'Kreasi Plastik Daur Ulang Surabaya (UMKM Buyer)',
    shortName: 'UMKM Kreasi Plastik',
    segment: 'B2C',
    buyerType: 'Pelaku UMKM Pengolah Bahan Baku',
    score: 85,
    city: 'Surabaya Timur (8 km)',
    offerPrice: 8400,
    maxNegoBonus: 150,
    minWeight: 10,
    exampleWeight: 100,
    totalExample: 840000,
    capacity: '10 KG – 300 KG / minggu',
    reason: 'Membutuhkan tutup botol & cacahan PP/HDPE warna bersih untuk kerajinan & furnitur.',
    badgeClass: 'bg-amber-100 text-amber-800',
    verified: true,
    etaPickup: 'Antar Mandiri / Pick-up'
  }
];

//* =========================================================
//* KONDISI AWAL CLEAN STATE (BERSIH SEPERTI BARU)
//* - Transaksi = [] (0 transaksi)
//* - Terjual = 0 (bersih untuk operasional baru)
//* =========================================================
const DEFAULT_APP_DATA = {
  currentFilter: 'Semua',
  currentSegment: 'Semua',
  bestSellerOnly: false,
  reportFilter: 'Semua',
  searchQuery: '',
  sortBy: 'terlaris',
  viewMode: 'grid',
  activeTrxStep: 1,
  featuredCount: 1,
  isLoggedIn: false, // Wajib Login/Daftar dulu sebelum masuk Dashboard
  systemRole: 'customer', // 'admin' atau 'customer' (Pelanggan)
  lastPriceUpdateNote: 'Harga standar awal aktif (belum diubah Admin)',
  priceHistory: [],
  statusNotifications: [], // Notifikasi update tahap transaksi dari Admin untuk Pelanggan
  marketPrices: JSON.parse(JSON.stringify(MARKET_TICKER_DATA)),
  smartMatches: JSON.parse(JSON.stringify(BUYER_MATCHES_DATA)),
  user: {
    name: 'Achmad Syafiq Nauval',
    company: 'PT Polimer Jaya Surabaya',
    accountCategory: 'Perusahaan / Pabrik (B2B)',
    segment: 'B2B',
    role: 'Supplier & Buyer'
  },
  listings: [
    {
      id: 101,
      soldCount: 0,
      totalKgSold: 0,
      code: 'PP',
      segment: 'B2B',
      sellerType: 'Perusahaan / Pabrik',
      sellerName: 'PT Polimer Jaya Surabaya',
      featured: true,
      name: 'Limbah PP Plastic Industri',
      weight: 1000,
      city: 'Surabaya',
      zone: 'Kawasan Industri Rungkut',
      grade: 'Kualitas A',
      price: 8100,
      status: 'Aktif',
      aiScore: 98,
      co2Saved: 1850,
      purity: '97.4%',
      desc: 'Sisa produksi injeksi molding Polypropylene bersih, bebas oli dan kontaminan logam. Cocok untuk recycler B2B.',
      image: MATERIAL_LOCAL_IMAGES.PP,
      fallbackImg: MATERIAL_LOCAL_IMAGES.PP
    },
    {
      id: 201,
      soldCount: 0,
      totalKgSold: 0,
      code: 'PE',
      segment: 'B2C',
      sellerType: 'Individu / Rumah Tangga',
      sellerName: 'Mitra Warga Surabaya',
      featured: false,
      name: 'Botol PET Rumah Tangga Terpilah',
      weight: 50,
      city: 'Surabaya',
      zone: 'Kelurahan Ngagel Rejo',
      grade: 'Kualitas A',
      price: 9200,
      status: 'Aktif',
      aiScore: 96,
      co2Saved: 114,
      purity: '97.0%',
      desc: 'Kumpulan botol air mineral PET bening rumah tangga yang sudah dicuci, dikeringkan, dan dilepas labelnya.',
      image: MATERIAL_LOCAL_IMAGES.PET,
      fallbackImg: MATERIAL_LOCAL_IMAGES.PET
    },
    {
      id: 202,
      soldCount: 0,
      totalKgSold: 0,
      code: 'PP',
      segment: 'B2C',
      sellerType: 'Bank Sampah / Komunitas',
      sellerName: 'Bank Sampah RW 04 Ngagel',
      featured: false,
      name: 'Gelas & Tutup PP Bank Sampah',
      weight: 120,
      city: 'Surabaya',
      zone: 'Ngagel Mulyo, Surabaya',
      grade: 'Kualitas A',
      price: 7900,
      status: 'Aktif',
      aiScore: 95,
      co2Saved: 222,
      purity: '95.5%',
      desc: 'Hasil pilahan warga RW 04 berupa gelas minuman PP bening dan tutup botol bersih siap salur.',
      image: MATERIAL_LOCAL_IMAGES.PP_B2C,
      fallbackImg: MATERIAL_LOCAL_IMAGES.PP_B2C
    },
    {
      id: 203,
      soldCount: 0,
      totalKgSold: 0,
      code: 'LD',
      segment: 'B2C',
      sellerType: 'UMKM / Usaha Kecil',
      sellerName: 'UMKM Kuliner & Kemasan',
      featured: false,
      name: 'Plastik Kemasan LDPE UMKM',
      weight: 80,
      city: 'Sidoarjo',
      zone: 'Waru, Sidoarjo',
      grade: 'Kualitas B',
      price: 5600,
      status: 'Aktif',
      aiScore: 92,
      co2Saved: 118,
      purity: '92.4%',
      desc: 'Sisa plastik bening kemasan bahan baku usaha kuliner UMKM, sudah dipilah bersih dan kering dalam karung.',
      image: MATERIAL_LOCAL_IMAGES.LDPE,
      fallbackImg: MATERIAL_LOCAL_IMAGES.LDPE
    },
    {
      id: 102,
      soldCount: 0,
      totalKgSold: 0,
      code: 'HD',
      segment: 'B2B',
      sellerType: 'Perusahaan / Pabrik',
      sellerName: 'CV Sinar Plastik Berbek',
      featured: false,
      name: 'HDPE Regrind Industri',
      weight: 850,
      city: 'Sidoarjo',
      zone: 'Kawasan Industri Berbek',
      grade: 'Kualitas B',
      price: 7400,
      status: 'Aktif',
      aiScore: 94,
      co2Saved: 1377,
      purity: '94.1%',
      desc: 'Cacahan jerigen HDPE warna biru & natural hasil gilingan mesin crusher standar industri.',
      image: MATERIAL_LOCAL_IMAGES.HDPE,
      fallbackImg: MATERIAL_LOCAL_IMAGES.HDPE
    },
    {
      id: 105,
      soldCount: 0,
      totalKgSold: 0,
      code: 'AB',
      segment: 'B2B',
      sellerType: 'Perusahaan / Pabrik',
      sellerName: 'PT Elektro Komponen Jatim',
      featured: false,
      name: 'ABS Scrap Elektronik',
      weight: 450,
      city: 'Sidoarjo',
      zone: 'Safe n Lock Industrial',
      grade: 'Kualitas A',
      price: 11400,
      status: 'Aktif',
      aiScore: 95,
      co2Saved: 1147,
      purity: '95.8%',
      desc: 'Potongan casing ABS kelas teknik dari lini perakitan elektronik, nilai jual tinggi untuk pelet daur ulang.',
      image: MATERIAL_LOCAL_IMAGES.ABS,
      fallbackImg: MATERIAL_LOCAL_IMAGES.ABS
    }
  ],
  transactions: [] // CLEAN STATE: 0 transaksi saat awal
};
