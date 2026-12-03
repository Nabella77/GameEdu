export const NAV_ITEMS = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'bank-soal', label: 'Bank soal' },
  { id: 'sesi-game', label: 'Sesi game' },
  { id: 'kelas-siswa', label: 'Kelas & siswa' },
  { id: 'laporan', label: 'Laporan' },
  { id: 'pengaturan', label: 'Pengaturan' },
];

export const INITIAL_GAME_MODES = [
  {
    id: 'speed-clash',
    code: 'SC',
    name: 'Speed Clash',
    description: 'Adu cepat menjawab benar. Cocok untuk pemanasan.',
    badgeColor: '#FDBA74',
    badgeTextColor: '#1E293B',
  },
  {
    id: 'territory-grid',
    code: 'TG',
    name: 'Territory Grid',
    description: 'Tim merebut petak. Petak sulit bernilai lebih tinggi.',
    badgeColor: '#98A9F8',
    badgeTextColor: '#1E293B',
  },
];

export const INITIAL_QUESTIONS = [
  {
    id: 'q-1',
    level: 'C2',
    question: 'Suku ke-5 barisan aritmetika 3, 7, 11, ... adalah?',
    type: 'Pilihan ganda',
    duration: 20,
    chapter: 'Bab 3',
  },
  {
    id: 'q-2',
    level: 'C3',
    question: 'Jumlah 10 suku pertama deret 2 + 4 + 6 + ... adalah?',
    type: 'Pilihan ganda',
    duration: 30,
    chapter: 'Bab 3',
  },
  {
    id: 'q-3',
    level: 'C4',
    question: 'Tabungan naik Rp5.000 per minggu dari Rp20.000. ...',
    type: 'Isian singkat',
    duration: 45,
    chapter: 'Bab 3',
  },
];

export const INITIAL_IMPORT = {
  id: 'imp-1',
  fileName: 'bank_soal_bab3_barisan_deret.csv',
  percent: 65,
  processed: 13,
  total: 20,
};

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'n-1',
    kind: 'success',
    title: 'Sesi selesai',
    subtitle: 'Speed Clash · XI IPA 2',
  },
  {
    id: 'n-2',
    kind: 'warning',
    title: '6 soal perlu review',
    subtitle: 'Hasil impor CSV Bab 3',
  },
  {
    id: 'n-3',
    kind: 'info',
    title: 'Smartboard terhubung',
    subtitle: 'Ruang XI IPA 2',
  },
];

export const INITIAL_INVITATIONS = [
  {
    id: 'inv-1',
    initials: 'GM',
    badgeColor: '#F9A8D4',
    sender: '[Guru Matematika]',
    message: 'Membagikan 30 soal Bab 2 Fungsi',
    accepted: false,
  },
  {
    id: 'inv-2',
    initials: 'GF',
    badgeColor: '#4CE0C5',
    sender: '[Guru Fisika]',
    message: 'Mengajak menyusun soal lintas mapel',
    accepted: false,
  },
];

export const TEAM_STYLES = {
  Komering: { bg: '#98A9F8', color: '#1E293B' },
  Ogan: { bg: '#FDBA74', color: '#1E293B' },
  Lematang: { bg: '#4CE0C5', color: '#1E293B' },
  Musi: { bg: '#F9A8D4', color: '#1E293B' },
};

export const TEAM_OPTIONS = Object.keys(TEAM_STYLES);

export const CLASS_LIST = [
  {
    id: 'c-2',
    name: 'XI IPA 2',
    subject: 'Matematika',
    students: 32,
    joinCode: 'KLS-7Q2',
    avgScore: 88,
    lastGame: 'Speed Clash',
    roster: [
      { id: 's-1', name: 'Rara Anggraini', nis: '20261040', team: 'Komering', status: 'Aktif' },
      { id: 's-2', name: 'Dimas Saputra', nis: '20261041', team: 'Ogan', status: 'Aktif' },
      { id: 's-3', name: 'Salsabila Putri', nis: '20261042', team: 'Lematang', status: 'Aktif' },
      { id: 's-4', name: 'Fajar Ramadhan', nis: '20261043', team: 'Musi', status: 'Belum login' },
      { id: 's-5', name: 'Nadia Kusuma', nis: '20261044', team: 'Komering', status: 'Aktif' },
      { id: 's-6', name: 'Bagas Pratama', nis: '20261045', team: 'Ogan', status: 'Aktif' },
      { id: 's-7', name: 'Intan Permata', nis: '20261046', team: 'Lematang', status: 'Aktif' },
      { id: 's-8', name: 'Rizky Maulana', nis: '20261047', team: 'Musi', status: 'Aktif' },
    ],
  },
  {
    id: 'c-1',
    name: 'XI IPA 1',
    subject: 'Matematika',
    students: 30,
    joinCode: 'KLS-4M8',
    avgScore: 84,
    lastGame: 'Territory Grid',
    roster: [
      { id: 's-101', name: 'Alya Nabila', nis: '20261001', team: 'Komering', status: 'Aktif' },
      { id: 's-102', name: 'Bima Pratama', nis: '20261002', team: 'Ogan', status: 'Aktif' },
      { id: 's-103', name: 'Citra Lestari', nis: '20261003', team: 'Lematang', status: 'Aktif' },
      { id: 's-104', name: 'Daffa Kurniawan', nis: '20261004', team: 'Musi', status: 'Aktif' },
      { id: 's-105', name: 'Eka Wulandari', nis: '20261005', team: 'Komering', status: 'Belum login' },
      { id: 's-106', name: 'Farhan Hidayat', nis: '20261006', team: 'Ogan', status: 'Aktif' },
    ],
  },
  {
    id: 'c-3',
    name: 'XII IPA 1',
    subject: 'Matematika',
    students: 31,
    joinCode: 'KLS-9T5',
    avgScore: 86,
    lastGame: 'Speed Clash',
    roster: [
      { id: 's-201', name: 'Gita Maharani', nis: '20251011', team: 'Komering', status: 'Aktif' },
      { id: 's-202', name: 'Hendra Wijaya', nis: '20251012', team: 'Ogan', status: 'Aktif' },
      { id: 's-203', name: 'Indah Permatasari', nis: '20251013', team: 'Lematang', status: 'Belum login' },
      { id: 's-204', name: 'Joko Santoso', nis: '20251014', team: 'Musi', status: 'Aktif' },
      { id: 's-205', name: 'Karina Putri', nis: '20251015', team: 'Komering', status: 'Aktif' },
      { id: 's-206', name: 'Luthfi Hakim', nis: '20251016', team: 'Lematang', status: 'Aktif' },
    ],
  },
];
