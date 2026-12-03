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

export const SESSION_TEMPLATES = [
  { id: 'speed-clash', name: 'Speed Clash', tone: 'orange' },
  { id: 'rebut-sawah', name: 'Rebut Sawah', tone: 'green' },
  { id: 'territory-grid', name: 'Territory Grid', tone: 'blue' },
];

export const CREATE_SESSION_TEMPLATES = [
  {
    id: 'speed-clash',
    name: 'Speed Clash',
    badge: 'MVP',
    description: 'Tercepat menjawab benar dapat poin terbanyak. Buzzer di HP siswa.',
    meta: 'C1–C3 · individu',
    disabled: false,
  },
  {
    id: 'territory-grid',
    name: 'Territory Grid',
    badge: 'Bonus',
    description: 'Tim merebut petak papan di smartboard. Petak sulit bernilai lebih tinggi.',
    meta: 'C2–C5 · tim',
    disabled: false,
  },
  {
    id: 'coin-wager',
    name: 'Coin Wager',
    badge: 'Semester depan',
    description: 'Siswa mempertaruhkan koin sesuai keyakinan sebelum jawaban dibuka.',
    meta: 'C4–C5 · metakognisi',
    disabled: true,
  },
];

export const CHAPTER_OPTIONS = [
  'Bab 3 · Barisan dan deret',
  'Bab 2 · Fungsi',
  'Bab 1 · Eksponen dan logaritma',
  'Sistem gerak manusia',
];

export const GAME_PLAY_MODES = [
  {
    id: 'latihan',
    name: 'Latihan',
    label: 'Latihan · semua siswa main sampai akhir',
  },
  {
    id: 'arena',
    name: 'Arena',
    label: 'Arena · eliminasi + revival',
  },
];

export const INITIAL_SESSIONS = [
  {
    id: 'ses-1',
    title: 'Pemanasan Bab 3',
    subtitle: 'Bab 3 · Barisan dan deret · mode Latihan',
    template: 'Speed Clash',
    className: 'XI IPA 2',
    schedule: 'Hari ini, 07.30',
    status: 'berlangsung',
  },
  {
    id: 'ses-2',
    title: 'Turnamen fungsi',
    subtitle: 'Bab 2 · Fungsi · mode Arena',
    template: 'Rebut Sawah',
    className: 'XI IPA 1',
    schedule: 'Kamis 3 Des, 09.00',
    status: 'terjadwal',
  },
  {
    id: 'ses-3',
    title: 'Remedial Bab 3',
    subtitle: 'Bab 3 · Barisan dan deret · mode Latihan',
    template: 'Speed Clash',
    className: 'XI IPA 2',
    schedule: 'Jumat 4 Des, 10.15',
    status: 'terjadwal',
  },
  {
    id: 'ses-4',
    title: 'Kuis gerak manusia',
    subtitle: 'Sistem gerak manusia · mode Latihan',
    template: 'Speed Clash',
    className: 'XI IPA 1',
    schedule: 'Senin 30 Nov, 08.00',
    status: 'selesai',
  },
  {
    id: 'ses-5',
    title: 'Rebut Sawah eksponen',
    subtitle: 'Bab 1 · Eksponen dan logaritma · mode Arena',
    template: 'Rebut Sawah',
    className: 'XI IPA 1',
    schedule: 'Belum dijadwalkan',
    status: 'draf',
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

export const CLASS_LIST = [
  { id: 'c-1', name: 'XI IPA 1', students: 34, avgScore: 84, lastGame: 'Territory Grid' },
  { id: 'c-2', name: 'XI IPA 2', students: 32, avgScore: 88, lastGame: 'Speed Clash' },
  { id: 'c-3', name: 'XI IPS 1', students: 30, avgScore: 79, lastGame: 'Speed Clash' },
];
