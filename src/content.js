// All copy lives here as { en, id } pairs. Facts come from CV.pdf.

export const profile = {
  name: 'M Dicky Affandi',
  email: 'dckyaff@gmail.com',
  phone: '+62 851-6261-2525',
  phoneHref: 'https://wa.me/6285162612525',
  linkedin: 'https://www.linkedin.com/in/dicky-affandi-741a89343',
  efset: 'https://cert.efset.org/en/cLj3jc',
  cv: '/CV.pdf',
}

export const ui = {
  role: { en: 'Information Technology Technician', id: 'Information Technology Technician' },
  nav: {
    work: { en: 'Work', id: 'Kasus' },
    skills: { en: 'Skills', id: 'Keahlian' },
    experience: { en: 'Experience', id: 'Pengalaman' },
    certs: { en: 'Certifications', id: 'Sertifikasi' },
    contact: { en: 'Contact', id: 'Kontak' },
  },
  menu: { en: 'Menu', id: 'Menu' },
  cv: { en: 'CV', id: 'CV' },
  theme: { en: 'Switch theme', id: 'Ganti tema' },
  lang: { en: 'Bahasa Indonesia', id: 'English' },
  status: {
    en: 'Open to remote, on-site, consulting & project work',
    id: 'Tersedia untuk kerja remote, on-site, konsultasi & proyek',
  },
  place: { en: 'Boja, Central Java', id: 'Boja, Jawa Tengah' },
  h1: {
    en: 'I keep IT operations, networks and work devices running without interruptions',
    id: 'Saya menjaga operasional IT, jaringan, dan perangkat kerja tetap berjalan tanpa hambatan',
  },
  sub: {
    en: 'IT technician and remote support specialist working since 2016. Multi-site infrastructure, hardware and software repair, ERP administration, and websites for business clients and individuals.',
    id: 'Teknisi IT dan spesialis dukungan jarak jauh sejak 2016. Infrastruktur multi-lokasi, perbaikan perangkat keras dan lunak, administrasi ERP, serta website untuk klien bisnis dan individu.',
  },
  copyEmail: { en: 'Copy email', id: 'Salin email' },
  copied: { en: 'Copied', id: 'Tersalin' },
  downloadCv: { en: 'Download CV', id: 'Unduh CV' },
  linkedin: { en: 'LinkedIn', id: 'LinkedIn' },
  overview: { en: 'Overview', id: 'Ringkasan' },
  stats: [
    {
      value: '102',
      label: { en: 'workstations maintained in one 9-month contract', id: 'workstation dirawat dalam satu kontrak 9 bulan' },
    },
    { value: '6', label: { en: 'roles since 2016', id: 'peran sejak 2016' } },
    { value: '82/100', label: { en: 'EF SET English, level C2', id: 'EF SET Bahasa Inggris, level C2' } },
  ],
  env: { en: 'Environment', id: 'Lingkungan kerja' },
  envTags: ['Windows', 'macOS', 'LAN / Wi-Fi', 'Remote desktop', 'ERP', 'Inventory'],
  orgs: { en: 'Worked with', id: 'Pernah bekerja di' },
  orgList: ['PT Rehobat', 'Hometech Mart', 'PT Bumi Alam Rejeki', 'AvanPay', 'KPPBC TMP A Semarang'],
  work: {
    title: { en: 'Selected work', id: 'Pekerjaan pilihan' },
    problem: { en: 'Problem', id: 'Masalah' },
    action: { en: 'Action', id: 'Tindakan' },
    scope: { en: 'Scope', id: 'Cakupan' },
  },
  skills: { title: { en: 'Technical skills', id: 'Keahlian teknis' } },
  experience: {
    title: { en: 'Experience', id: 'Pengalaman' },
    now: { en: 'now', id: 'sekarang' },
    education: { en: 'Education', id: 'Pendidikan' },
  },
  certs: { title: { en: 'Certifications', id: 'Sertifikasi' }, verify: { en: 'Verify', id: 'Verifikasi' } },
  contact: {
    title: { en: 'Contact', id: 'Kontak' },
    lead: {
      en: 'Available for remote or on-site IT support, technical consultation, and project work.',
      id: 'Tersedia untuk dukungan IT remote maupun on-site, konsultasi teknis, dan kerja berbasis proyek.',
    },
    phone: { en: 'WhatsApp', id: 'WhatsApp' },
  },
  clock: { en: 'WIB (UTC+7)', id: 'WIB (UTC+7)' },
  shortcuts: { en: 'Shortcuts', id: 'Pintasan' },
  dock: {
    work: { en: 'Work', id: 'Kasus' },
    skills: { en: 'Skills', id: 'Skill' },
    experience: { en: 'Career', id: 'Karier' },
    certs: { en: 'Certs', id: 'Sertif' },
    contact: { en: 'Contact', id: 'Kontak' },
  },
}

export const cases = [
  {
    visual: 'network',
    title: { en: 'Multi-site IT operations', id: 'Operasional IT multi-lokasi' },
    org: 'PT Rehobat',
    period: { en: 'Feb 2025 – now', id: 'Feb 2025 – sekarang' },
    metric: { value: 'Multi-site', label: { en: 'network, devices and users', id: 'jaringan, perangkat, dan pengguna' } },
    summary: {
      en: 'Day-to-day IT for several operating locations, from the network to the machine on the desk.',
      id: 'IT harian untuk beberapa lokasi operasional, dari jaringan sampai komputer di meja kerja.',
    },
    rows: [
      {
        k: 'problem',
        v: {
          en: 'Multiple operational units, farm layers, and office systems rely on continuous connectivity across segmented networks.',
          id: 'Beberapa unit operasional, layer kandang, dan sistem kantor bergantung pada konektivitas yang selalu aktif di jaringan tersegmentasi.',
        },
      },
      {
        k: 'action',
        v: {
          en: 'Manage MikroTik core routing, HTB fiber links, PtP wireless relays, local server uptime, and end-user devices across sites.',
          id: 'Mengelola routing inti MikroTik, jalur fiber HTB, relay wireless PtP, uptime server lokal, dan perangkat pengguna di seluruh lokasi.',
        },
      },
      {
        k: 'scope',
        v: {
          en: 'MikroTik · HTB Fiber · PtP Radio · Server & Support',
          id: 'MikroTik · Fiber HTB · Radio PtP · Server & Dukungan',
        },
      },
    ],
  },
  {
    visual: 'workstations',
    title: { en: 'Scheduled upkeep of 102 workstations', id: 'Perawatan terjadwal 102 workstation' },
    org: 'KPPBC TMP A Semarang · via CV. Sinar Raya',
    period: { en: 'Mar – Dec 2016', id: 'Mar – Des 2016' },
    metric: { value: '102', label: { en: 'workstations, 9-month contract', id: 'workstation, kontrak 9 bulan' } },
    summary: {
      en: 'Preventive maintenance and repair for a Ministry of Finance customs office.',
      id: 'Perawatan preventif dan perbaikan untuk kantor bea cukai di bawah Kementerian Keuangan.',
    },
    rows: [
      {
        k: 'problem',
        v: {
          en: 'A government office needed 102 workstations kept in working order for the full contract.',
          id: 'Kantor pemerintah membutuhkan 102 workstation tetap berfungsi selama masa kontrak.',
        },
      },
      {
        k: 'action',
        v: {
          en: 'Preventive maintenance, OS and Office setup, hardware repair and malware removal.',
          id: 'Perawatan preventif, instalasi OS dan Office, perbaikan perangkat keras, dan pembersihan malware.',
        },
      },
      {
        k: 'scope',
        v: { en: '102 workstations · 9 months', id: '102 workstation · 9 bulan' },
      },
    ],
  },
  {
    visual: 'services',
    title: {
      en: 'PC, network and web services',
      id: 'Layanan PC, jaringan, dan website',
    },
    org: 'Hometech Mart · AvanPay',
    period: { en: '2019 – 2022, 2026 – now', id: '2019 – 2022, 2026 – sekarang' },
    metric: { value: '4', label: { en: 'service lines, one person', id: 'lini layanan, satu orang' } },
    summary: {
      en: 'Technical services for business clients and individuals, from choosing the machine to keeping the website online.',
      id: 'Layanan teknis untuk klien bisnis dan individu, dari memilih perangkat sampai menjaga website tetap online.',
    },
    rows: [
      {
        k: 'problem',
        v: {
          en: 'Clients wanted one person who could handle the machine, the network and the website.',
          id: 'Klien membutuhkan satu orang yang bisa menangani perangkat, jaringan, dan website.',
        },
      },
      {
        k: 'action',
        v: {
          en: 'Consult on and build PCs, diagnose and repair devices, install LAN and Wi-Fi, build and maintain websites.',
          id: 'Konsultasi dan perakitan PC, diagnostik dan perbaikan perangkat, instalasi LAN dan Wi-Fi, serta pembuatan dan pemeliharaan website.',
        },
      },
      {
        k: 'scope',
        v: {
          en: 'Hometech Mart (2026 – now) · AvanPay (2019 – 2022)',
          id: 'Hometech Mart (2026 – sekarang) · AvanPay (2019 – 2022)',
        },
      },
    ],
  },
]

export const skills = [
  {
    title: { en: 'Support and devices', id: 'Dukungan dan perangkat' },
    items: {
      en: ['Helpdesk support', 'Remote desktop support', 'Hardware and software diagnostics', 'PC, laptop and mobile repair', 'Component replacement'],
      id: ['Helpdesk', 'Dukungan remote desktop', 'Diagnostik perangkat keras dan lunak', 'Perbaikan PC, laptop, dan ponsel', 'Penggantian komponen'],
    },
  },
  {
    title: { en: 'Network and systems', id: 'Jaringan dan sistem' },
    items: {
      en: ['Local network management', 'LAN and Wi-Fi troubleshooting', 'Windows administration', 'macOS basics', 'Preventive maintenance'],
      id: ['Manajemen jaringan lokal', 'Troubleshooting LAN dan Wi-Fi', 'Administrasi Windows', 'Dasar macOS', 'Perawatan preventif'],
    },
  },
  {
    title: { en: 'Admin and web', id: 'Administrasi dan web' },
    items: {
      en: ['ERP operations', 'Inventory and logistics records', 'Technical documentation', 'Website upkeep'],
      id: ['Operasional ERP', 'Pencatatan inventaris dan logistik', 'Dokumentasi teknis', 'Pemeliharaan website'],
    },
  },
  {
    title: { en: 'Languages', id: 'Bahasa' },
    items: {
      en: ['Indonesian, native', 'English, C2 (EF SET 82/100)'],
      id: ['Indonesia, penutur asli', 'Inggris, C2 (EF SET 82/100)'],
    },
  },
]

export const experience = [
  { period: 'Feb 2025 – now', role: { en: 'IT Technician', id: 'IT Technician' }, org: 'PT Rehobat', place: 'Limbangan, Central Java' },
  { period: 'Jan 2026 – now', role: { en: 'Freelance IT and digital services', id: 'Layanan IT dan digital freelance' }, org: 'Hometech Mart', place: 'Boja, Central Java' },
  { period: 'Aug 2022 – Oct 2024', role: { en: 'Logistics administrator', id: 'Administrator logistik' }, org: 'PT Bumi Alam Rejeki', place: 'Samarinda, East Kalimantan' },
  { period: 'Nov 2019 – Jun 2022', role: { en: 'IT Technician', id: 'IT Technician' }, org: 'AvanPay', place: 'Yogyakarta' },
  { period: 'May 2017 – Feb 2019', role: { en: 'Hardware and software technician', id: 'Teknisi perangkat keras dan lunak' }, org: 'Cruiser, Semarang Cellular Trade Center', place: 'Semarang, Central Java' },
  { period: 'Mar 2016 – Dec 2016', role: { en: 'IT maintenance technician', id: 'Teknisi pemeliharaan IT' }, org: 'CV. Sinar Raya, KPPBC TMP A Semarang', place: 'Semarang, Central Java' },
]

export const education = [
  { period: '2016', name: 'PKBM Wijaya Kusuma', detail: { en: 'Package C, high school equivalent', id: 'Paket C, setara SMA' } },
  { period: '2012', name: 'LPK Gassebo', detail: { en: 'Computer course', id: 'Kursus komputer' } },
]

export const certs = [
  { name: 'EF SET English Certificate', issuer: 'EF SET', detail: { en: 'C2 Proficient, 82/100', id: 'C2 Proficient, 82/100' }, link: 'https://cert.efset.org/en/cLj3jc' },
  { name: 'Gemini Certified Educator', issuer: 'Google for Education', detail: { en: 'Valid 2025 – 2028', id: 'Berlaku 2025 – 2028' }, link: 'https://edu.google.accredible.com/547f1802-d512-4d9e-b152-dae6ed0eb4c1' },
  { name: 'IT Customer Support Basics', issuer: 'Cisco Networking Academy', link: 'https://www.credly.com/badges/302d5dae-6327-4712-91bf-9f93e7365db8' },
  { name: 'Information Technology Fundamentals', issuer: 'IBM', link: 'https://www.credly.com/badges/3c08c3f8-b82e-45bb-a94c-ef988de3ded6' },
  { name: 'IT for Business Success', issuer: 'HP LIFE', link: 'https://www.life-global.org/certificate/fb9af6df-cc9b-420b-a9c6-d8088cbbe805' },
  { name: 'Data Science and Analytics', issuer: 'HP LIFE', link: 'https://www.life-global.org/certificate/0c85edc0-5996-40ca-8988-aa25e5dfc716' },
]
