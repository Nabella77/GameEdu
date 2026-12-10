import { TIM } from '../theme/tokens';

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

export const SUBJECT_FILTERS = ['Semua', 'Matematika', 'Biologi', 'Sejarah'];

export const INITIAL_QUIZZES = [
  {
    id: 'quiz-b3',
    code: 'B3',
    badgeBg: '#FDEBD6',
    badgeColor: '#8C5828',
    title: 'Bab 3 · Barisan dan deret',
    subject: 'Matematika',
    grade: 'Kelas XI',
    status: 'Siap',
    extraCount: 20,
    bloomWeights: { low: 45, mid: 30, high: 25 },
  },
  {
    id: 'quiz-b2',
    code: 'B2',
    badgeBg: '#EBF0FE',
    badgeColor: '#2B4CB8',
    title: 'Bab 2 · Fungsi',
    subject: 'Matematika',
    grade: 'Kelas X',
    status: 'Siap',
    extraCount: 27,
    bloomWeights: { low: 38, mid: 34, high: 28 },
  },
  {
    id: 'quiz-b1',
    code: 'B1',
    badgeBg: '#DCF7F0',
    badgeColor: '#176B58',
    title: 'Bab 1 · Eksponen dan logaritma',
    subject: 'Matematika',
    grade: 'Kelas X',
    status: 'Draf',
    extraCount: 9,
    bloomWeights: { low: 58, mid: 25, high: 17 },
  },
  {
    id: 'quiz-bio',
    code: 'BIO',
    badgeBg: '#FCE7F3',
    badgeColor: '#9D174D',
    title: 'Sistem gerak manusia',
    subject: 'Biologi',
    grade: 'Kelas XI',
    status: 'Siap',
    extraCount: 15,
    bloomWeights: { low: 44, mid: 33, high: 23 },
  },
  {
    id: 'quiz-sej',
    code: 'SEJ',
    badgeBg: '#FEF3C7',
    badgeColor: '#92400E',
    title: 'Pergerakan nasional',
    subject: 'Sejarah',
    grade: 'Kelas XI',
    status: 'Draf',
    extraCount: 6,
    bloomWeights: { low: 66, mid: 22, high: 12 },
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
    quizId: 'quiz-b3',
    level: 'C2',
    question: 'Suku ke-5 barisan aritmetika 3, 7, 11, ... adalah?',
    type: 'Pilihan ganda',
    duration: 20,
    chapter: 'Bab 3',
  },
  {
    id: 'q-2',
    quizId: 'quiz-b3',
    level: 'C3',
    question: 'Jumlah 10 suku pertama deret 2 + 4 + 6 + ... adalah?',
    type: 'Pilihan ganda',
    duration: 30,
    chapter: 'Bab 3',
  },
  {
    id: 'q-3',
    quizId: 'quiz-b3',
    level: 'C1',
    question: 'Rasio barisan geometri 5, 15, 45, ... adalah 3.',
    type: 'Benar/salah',
    duration: 15,
    chapter: 'Bab 3',
  },
  {
    id: 'q-4',
    quizId: 'quiz-b3',
    level: 'C4',
    question: 'Tabungan naik Rp5.000 per minggu dari Rp20.000. Kapan mencapai Rp100.000?',
    type: 'Isian singkat',
    duration: 45,
    chapter: 'Bab 3',
  },
  {
    id: 'q-5',
    quizId: 'quiz-b2',
    level: 'C2',
    question: 'Jika f(x) = 2x + 3, berapakah nilai f(4)?',
    type: 'Pilihan ganda',
    duration: 20,
    chapter: 'Bab 2',
  },
  {
    id: 'q-6',
    quizId: 'quiz-b2',
    level: 'C3',
    question: 'Diketahui f(x) = x - 1 dan g(x) = 3x. Nilai (f o g)(2) adalah?',
    type: 'Pilihan ganda',
    duration: 30,
    chapter: 'Bab 2',
  },
  {
    id: 'q-7',
    quizId: 'quiz-b2',
    level: 'C4',
    question: 'Tentukan invers dari fungsi f(x) = (2x + 1) / (x - 3) untuk x ≠ 3.',
    type: 'Isian singkat',
    duration: 45,
    chapter: 'Bab 2',
  },
  {
    id: 'q-8',
    quizId: 'quiz-b1',
    level: 'C1',
    question: 'Nilai dari 2^5 adalah 32.',
    type: 'Benar/salah',
    duration: 15,
    chapter: 'Bab 1',
  },
  {
    id: 'q-9',
    quizId: 'quiz-b1',
    level: 'C2',
    question: 'Sederhanakan bentuk eksponen (3^2 × 3^4) / 3^3.',
    type: 'Pilihan ganda',
    duration: 25,
    chapter: 'Bab 1',
  },
  {
    id: 'q-10',
    quizId: 'quiz-b1',
    level: 'C3',
    question: 'Nilai dari 2log 16 + 2log 4 adalah?',
    type: 'Isian singkat',
    duration: 30,
    chapter: 'Bab 1',
  },
  {
    id: 'q-11',
    quizId: 'quiz-bio',
    level: 'C1',
    question: 'Tulang pipa pada tubuh manusia contohnya adalah tulang paha (femur).',
    type: 'Benar/salah',
    duration: 15,
    chapter: 'Sistem gerak manusia',
  },
  {
    id: 'q-12',
    quizId: 'quiz-bio',
    level: 'C2',
    question: 'Sendi yang memungkinkan gerakan ke segala arah disebut sendi?',
    type: 'Pilihan ganda',
    duration: 20,
    chapter: 'Sistem gerak manusia',
  },
  {
    id: 'q-13',
    quizId: 'quiz-bio',
    level: 'C4',
    question: 'Mengapa otot bisep berkontraksi saat lengan bawah ditekuk ke atas?',
    type: 'Isian singkat',
    duration: 40,
    chapter: 'Sistem gerak manusia',
  },
  {
    id: 'q-14',
    quizId: 'quiz-sej',
    level: 'C1',
    question: 'Organisasi Budi Utomo didirikan pada tanggal 20 Mei 1908.',
    type: 'Benar/salah',
    duration: 15,
    chapter: 'Pergerakan nasional',
  },
  {
    id: 'q-15',
    quizId: 'quiz-sej',
    level: 'C2',
    question: 'Siapakah tokoh pendiri Indische Partij yang dikenal sebagai Tiga Serangkai?',
    type: 'Pilihan ganda',
    duration: 25,
    chapter: 'Pergerakan nasional',
  },
  {
    id: 'q-16',
    quizId: 'quiz-sej',
    level: 'C3',
    question: 'Apa pengaruh Sumpah Pemuda 1928 terhadap arah perjuangan kemerdekaan?',
    type: 'Isian singkat',
    duration: 35,
    chapter: 'Pergerakan nasional',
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
  [TIM.A.nama]: { bg: TIM.A.bg, color: TIM.A.fg },
  [TIM.B.nama]: { bg: TIM.B.bg, color: TIM.B.fg },
  [TIM.C.nama]: { bg: TIM.C.bg, color: TIM.C.fg },
  [TIM.D.nama]: { bg: TIM.D.bg, color: TIM.D.fg },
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
