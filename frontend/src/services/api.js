const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
export const PAKAI_DUMMY = false;

const TOKEN_KEY = 'token';
const TEACHER_KEY = 'dolan_guru_profile';
const PAIRING_KEY = 'dolan_smartboard_pairing';

const QUIZ_BADGE_PRESETS = [
  { bg: '#FDEBD6', color: '#8C5828' },
  { bg: '#EBF0FE', color: '#2B4CB8' },
  { bg: '#DCF7F0', color: '#176B58' },
  { bg: '#FCE7F3', color: '#9D174D' },
  { bg: '#FEF3C7', color: '#92400E' },
];

const TIPE_TO_UI = {
  pilihan_ganda: 'Pilihan ganda',
  benar_salah: 'Benar/salah',
  isian: 'Isian singkat',
};

const UI_TO_TIPE = {
  'Pilihan ganda': 'pilihan_ganda',
  'Benar/salah': 'benar_salah',
  'Isian singkat': 'isian',
  pilihan_ganda: 'pilihan_ganda',
  benar_salah: 'benar_salah',
  isian: 'isian',
};

const TEAM_CODE_TO_UI = {
  A: 'Komering',
  B: 'Ogan',
  C: 'Lematang',
  D: 'Musi',
};

const TEAM_UI_TO_CODE = {
  Komering: 'A',
  Ogan: 'B',
  Lematang: 'C',
  Musi: 'D',
  A: 'A',
  B: 'B',
  C: 'C',
  D: 'D',
};

function computeInitials(nama) {
  const words = String(nama || '')
    .replace(/[^a-zA-Z\s]/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  if (words.length === 1 && words[0].length >= 2) {
    return words[0].slice(0, 2).toUpperCase();
  }
  return 'GD';
}

function deriveQuizCode(kuis) {
  const title = String(kuis?.judul || '');
  const babMatch = title.match(/bab\s*(\d+)/i);
  if (babMatch) return `B${babMatch[1]}`;
  const mapel = String(kuis?.mapel || title || 'KU')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase();
  return (mapel.slice(0, 3) || 'KUI').toUpperCase();
}

function mapGuruFromApi(guru) {
  if (!guru) return null;
  const nama = guru.nama || guru.name || 'Guru DOLAN';
  const mapel = guru.mapel || 'Matematika';
  const sekolah = guru.sekolah || '';
  return {
    id: guru.id || 1,
    initials: computeInitials(nama),
    name: nama,
    nama,
    subject: `${mapel} · SMA`,
    mapel,
    school: sekolah,
    sekolah,
    email: guru.email || '',
  };
}

function mapKuisFromApi(kuis) {
  if (!kuis) return null;
  const preset = QUIZ_BADGE_PRESETS[Math.abs(Number(kuis.id) || 0) % QUIZ_BADGE_PRESETS.length];
  return {
    id: kuis.id,
    code: deriveQuizCode(kuis),
    badgeBg: preset.bg,
    badgeColor: preset.color,
    title: kuis.judul,
    judul: kuis.judul,
    subject: kuis.mapel || 'Umum',
    mapel: kuis.mapel || 'Umum',
    bab: kuis.bab || '',
    grade: kuis.kelas_sasaran || 'Kelas XI',
    kelas_sasaran: kuis.kelas_sasaran || 'Kelas XI',
    status: kuis.status === 'siap' ? 'Siap' : 'Draf',
    extraCount: 0,
    jumlahSoal: Number(kuis.jumlah_soal || 0),
    bloomWeights: { low: 50, mid: 30, high: 20 },
  };
}

function mapSoalFromApi(soal) {
  if (!soal) return null;
  const opsi = Array.isArray(soal.opsi) ? soal.opsi : [];
  const kunciOpsi = opsi.find((o) => Boolean(o.is_kunci));
  return {
    id: soal.id,
    quizId: soal.kuis_id,
    kuisId: soal.kuis_id,
    level: soal.bloom,
    bloom: soal.bloom,
    type: TIPE_TO_UI[soal.tipe] || 'Pilihan ganda',
    tipe: soal.tipe,
    kesulitan: soal.kesulitan || 'sedang',
    duration: Number(soal.durasi_detik || 30),
    durasiDetik: Number(soal.durasi_detik || 30),
    question: soal.teks,
    teks: soal.teks,
    pembahasan: soal.pembahasan || '',
    opsi,
    kunci: kunciOpsi?.huruf || 'A',
    chapter: soal.kuis_judul || '',
  };
}

function mapSiswaFromApi(siswa) {
  if (!siswa) return null;
  return {
    id: siswa.id,
    kelasId: siswa.kelas_id,
    name: siswa.nama,
    nama: siswa.nama,
    nis: siswa.nis,
    team: TEAM_CODE_TO_UI[siswa.tim_default] || 'Komering',
    tim_default: siswa.tim_default || 'A',
    status: siswa.login_terakhir ? 'Aktif' : 'Belum login',
  };
}

function mapKelasFromApi(kelas, roster = []) {
  if (!kelas) return null;
  return {
    id: kelas.id,
    name: kelas.nama,
    nama: kelas.nama,
    subject: kelas.tahun_ajaran || '2026/2027',
    tahun_ajaran: kelas.tahun_ajaran || '2026/2027',
    joinCode: kelas.kode_gabung,
    kode_gabung: kelas.kode_gabung,
    students: Number(kelas.jumlah_siswa ?? roster.length ?? 0),
    avgScore: '-',
    lastGame: '-',
    roster,
  };
}

function formatSesiSchedule(sesi) {
  if (sesi.status === 'berlangsung') return 'Hari ini, sekarang';
  if (sesi.jadwal) {
    const dt = new Date(sesi.jadwal);
    if (!Number.isNaN(dt.getTime())) {
      return dt.toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
  }
  return 'Belum dijadwalkan';
}

function mapSesiFromApi(sesi) {
  if (!sesi) return null;
  return {
    id: sesi.id,
    title: sesi.nama,
    nama: sesi.nama,
    subtitle: `${sesi.kuis_judul || 'Kuis'} · mode ${sesi.mode === 'arena' ? 'Arena' : 'Latihan'}`,
    template: sesi.template === 'rebut_sawah' ? 'Rebut Sawah' : 'Speed Clash',
    templateKey: sesi.template,
    mode: sesi.mode || 'arena',
    className: sesi.kelas_nama || '',
    kelasId: sesi.kelas_id,
    kuisId: sesi.kuis_id,
    kodeRoom: sesi.kode_room || sesi.kodeRoom,
    jadwal: sesi.jadwal,
    schedule: formatSesiSchedule(sesi),
    status: sesi.status || 'draf',
    questions: Array.isArray(sesi.questions) ? sesi.questions.map(mapSoalFromApi) : undefined,
    peserta: sesi.peserta,
  };
}

function mapSmartboardFromApi(sb) {
  if (!sb) return null;
  return {
    id: sb.id,
    name: sb.nama,
    kodePairing: sb.kode_pairing,
    statusText: sb.terakhir_aktif
      ? `Terakhir aktif · ${new Date(sb.terakhir_aktif).toLocaleString('id-ID')}`
      : `Kode pairing · ${sb.kode_pairing}`,
    connected: true,
  };
}

function normalizeTemplateForApi(rawTemplate) {
  const t = String(rawTemplate || '').toLowerCase();
  if (t.includes('sawah') || t.includes('territory')) return 'rebut_sawah';
  return 'speed_clash';
}

export function getStoredToken() {
  const token = localStorage.getItem(TOKEN_KEY) || '';
  if (token.startsWith('dummy-jwt-')) {
    clearStoredAuth();
    return '';
  }
  return token;
}

export function getStoredTeacher() {
  try {
    const raw = localStorage.getItem(TEACHER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredAuth(token, guru) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  }
  if (guru) {
    const normalized = mapGuruFromApi(guru);
    localStorage.setItem(TEACHER_KEY, JSON.stringify(normalized));
    return normalized;
  }
  return null;
}

export function clearStoredAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(TEACHER_KEY);
}

export function getStoredPairing() {
  try {
    const raw = localStorage.getItem(PAIRING_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredPairing(pairing) {
  localStorage.setItem(PAIRING_KEY, JSON.stringify(pairing));
}

export function clearStoredPairing() {
  localStorage.removeItem(PAIRING_KEY);
}

export async function panggil(url, opsi = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(opsi.headers || {}),
  };

  const res = await fetch(`${BASE}/api${url}`, {
    ...opsi,
    headers,
  });

  let json;
  try {
    json = await res.json();
  } catch {
    json = {};
  }

  if (res.status === 401) {
    clearStoredAuth();
  }

  if (!res.ok) {
    throw new Error(json.pesan || `Permintaan gagal (${res.status})`);
  }

  return json.data;
}

// ==================== AUTH & PAIRING ====================
export async function loginGuru({ email, password }) {
  const cleanEmail = String(email || '').trim();
  const cleanPassword = String(password || '');

  if (!cleanEmail || !cleanPassword) {
    throw new Error('Email dan password wajib diisi.');
  }

  const data = await panggil('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: cleanEmail, password: cleanPassword }),
  });

  const stored = setStoredAuth(data.token, data.guru);
  return { token: data.token, guru: stored };
}

export function logoutGuru() {
  clearStoredAuth();
}

export async function pairingSmartboard({ kodePairing, namaPerangkat = 'Smartboard Kelas' }) {
  const cleanCode = String(kodePairing || '').trim().toUpperCase();
  if (!cleanCode || cleanCode.length < 4) {
    throw new Error('Kode pairing minimal 4 karakter.');
  }

  const data = await panggil('/auth/pairing', {
    method: 'POST',
    body: JSON.stringify({ kodePairing: cleanCode, nama: namaPerangkat }),
  });
  const mapped = mapSmartboardFromApi(data);
  setStoredPairing(mapped);
  return mapped;
}

export async function ambilDaftarSmartboard() {
  const rows = await panggil('/smartboard');
  return Array.isArray(rows) ? rows.map(mapSmartboardFromApi) : [];
}

export async function simpanSmartboards(smartboards) {
  return smartboards;
}

// ==================== PROFIL GURU ====================
export async function ambilProfilGuru() {
  const data = await panggil('/auth/profile');
  return setStoredAuth(getStoredToken(), data);
}

export async function ubahProfilGuru(teacherData) {
  const mapel =
    teacherData.mapel ||
    String(teacherData.subject || '')
      .split('·')[0]
      .trim() ||
    'Matematika';

  const data = await panggil('/auth/profile', {
    method: 'PUT',
    body: JSON.stringify({
      nama: teacherData.name || teacherData.nama,
      email: teacherData.email,
      mapel,
      sekolah: teacherData.school ?? teacherData.sekolah ?? '',
    }),
  });
  return setStoredAuth(getStoredToken(), data);
}

// ==================== KUIS & SOAL ====================
export async function ambilDaftarKuis() {
  const rows = await panggil('/kuis');
  return Array.isArray(rows) ? rows.map(mapKuisFromApi) : [];
}

export async function ambilDetailKuis(id) {
  const data = await panggil(`/kuis/${id}`);
  if (!data) return null;
  return {
    ...mapKuisFromApi(data),
    soal: Array.isArray(data.soal) ? data.soal.map(mapSoalFromApi) : [],
  };
}

export async function buatKuis(quizData) {
  const data = await panggil('/kuis', {
    method: 'POST',
    body: JSON.stringify({
      judul: quizData.title ?? quizData.judul,
      mapel: quizData.subject ?? quizData.mapel ?? 'Matematika',
      bab: quizData.bab ?? quizData.title ?? '',
      kelas_sasaran: quizData.grade ?? quizData.kelas_sasaran ?? 'Kelas XI',
      status: String(quizData.status || 'draf').toLowerCase() === 'siap' ? 'siap' : 'draf',
    }),
  });
  return mapKuisFromApi(data);
}

export async function ubahKuis(id, quizData) {
  const data = await panggil(`/kuis/${id}`, {
    method: 'PUT',
    body: JSON.stringify({
      judul: quizData.title ?? quizData.judul,
      mapel: quizData.subject ?? quizData.mapel,
      bab: quizData.bab ?? quizData.title,
      kelas_sasaran: quizData.grade ?? quizData.kelas_sasaran,
      status: String(quizData.status || 'draf').toLowerCase() === 'siap' ? 'siap' : 'draf',
    }),
  });
  return mapKuisFromApi(data);
}

export async function hapusKuis(id) {
  return panggil(`/kuis/${id}`, { method: 'DELETE' });
}

export async function ambilDaftarSoal(kuisId) {
  const query = kuisId ? `?kuisId=${encodeURIComponent(kuisId)}` : '';
  const rows = await panggil(`/soal${query}`);
  return Array.isArray(rows) ? rows.map(mapSoalFromApi) : [];
}

export async function simpanSoal(soal) {
  const data = await panggil('/soal', {
    method: 'POST',
    body: JSON.stringify({
      kuisId: Number(soal.quizId ?? soal.kuisId),
      tipe: UI_TO_TIPE[soal.type] || soal.tipe || 'pilihan_ganda',
      teks: soal.question ?? soal.teks,
      bloom: soal.level ?? soal.bloom ?? 'C2',
      kesulitan: soal.kesulitan || 'sedang',
      durasi_detik: Number(soal.duration ?? soal.durasi_detik ?? 30),
      pembahasan: soal.pembahasan || '',
      opsi: soal.opsi,
    }),
  });
  return mapSoalFromApi(data);
}

export async function ubahSoal(id, soal) {
  const data = await panggil(`/soal/${id}`, {
    method: 'PUT',
    body: JSON.stringify({
      tipe: UI_TO_TIPE[soal.type] || soal.tipe || 'pilihan_ganda',
      teks: soal.question ?? soal.teks,
      bloom: soal.level ?? soal.bloom ?? 'C2',
      kesulitan: soal.kesulitan || 'sedang',
      durasi_detik: Number(soal.duration ?? soal.durasi_detik ?? 30),
      pembahasan: soal.pembahasan || '',
      opsi: soal.opsi,
    }),
  });
  return mapSoalFromApi(data);
}

export async function hapusSoal(id) {
  return panggil(`/soal/${id}`, { method: 'DELETE' });
}

// ==================== KELAS & SISWA ====================
export async function ambilDaftarKelas() {
  const kelasList = await panggil('/kelas');
  if (!Array.isArray(kelasList)) return [];

  const withRoster = await Promise.all(
    kelasList.map(async (cls) => {
      const siswaRows = await panggil(`/kelas/${cls.id}/siswa`);
      const roster = Array.isArray(siswaRows) ? siswaRows.map(mapSiswaFromApi) : [];
      return mapKelasFromApi(cls, roster);
    })
  );
  return withRoster;
}

export async function buatKelas(kelasData) {
  const data = await panggil('/kelas', {
    method: 'POST',
    body: JSON.stringify({
      nama: kelasData.name ?? kelasData.nama,
      tahun_ajaran: kelasData.tahun_ajaran ?? kelasData.subject ?? '2026/2027',
    }),
  });
  return mapKelasFromApi(data, []);
}

export async function ubahKelas(id, kelasData) {
  const data = await panggil(`/kelas/${id}`, {
    method: 'PUT',
    body: JSON.stringify({
      nama: kelasData.name ?? kelasData.nama,
      tahun_ajaran: kelasData.tahun_ajaran ?? kelasData.subject,
    }),
  });
  return mapKelasFromApi(data, kelasData.roster || []);
}

export async function hapusKelas(id) {
  return panggil(`/kelas/${id}`, { method: 'DELETE' });
}

export async function ambilDaftarSiswa(kelasId) {
  const rows = await panggil(`/kelas/${kelasId}/siswa`);
  return Array.isArray(rows) ? rows.map(mapSiswaFromApi) : [];
}

export async function tambahSiswa(kelasId, siswaData) {
  const data = await panggil(`/kelas/${kelasId}/siswa`, {
    method: 'POST',
    body: JSON.stringify({
      nama: siswaData.name ?? siswaData.nama,
      nis: siswaData.nis,
      tim_default: TEAM_UI_TO_CODE[siswaData.team ?? siswaData.tim_default] || 'A',
    }),
  });
  return mapSiswaFromApi(data);
}

export async function ubahSiswa(id, siswaData) {
  const data = await panggil(`/siswa/${id}`, {
    method: 'PUT',
    body: JSON.stringify({
      nama: siswaData.name ?? siswaData.nama,
      nis: siswaData.nis,
      tim_default: TEAM_UI_TO_CODE[siswaData.team ?? siswaData.tim_default] || 'A',
    }),
  });
  return mapSiswaFromApi(data);
}

export async function hapusSiswa(id) {
  return panggil(`/siswa/${id}`, { method: 'DELETE' });
}

export async function simpanDaftarKelas(classes) {
  return classes;
}

// ==================== SESI GAME ====================
export async function ambilDaftarSesi(status = '') {
  const query = status ? `?status=${encodeURIComponent(status)}` : '';
  const rows = await panggil(`/sesi${query}`);
  return Array.isArray(rows) ? rows.map(mapSesiFromApi) : [];
}

export async function ambilDetailSesi(id) {
  const data = await panggil(`/sesi/${id}`);
  return mapSesiFromApi(data);
}

export async function buatSesi(sesiData) {
  const data = await panggil('/sesi', {
    method: 'POST',
    body: JSON.stringify({
      nama: sesiData.title ?? sesiData.nama,
      kuisId: Number(sesiData.kuisId ?? sesiData.quizId),
      kelasId: Number(sesiData.kelasId ?? sesiData.classId),
      template: normalizeTemplateForApi(sesiData.templateKey || sesiData.template),
      mode: sesiData.mode || 'arena',
      status: sesiData.status || 'berlangsung',
      jadwal: sesiData.jadwal || null,
    }),
  });
  return mapSesiFromApi(data);
}

export async function ubahSesi(id, sesiData) {
  const data = await panggil(`/sesi/${id}`, {
    method: 'PUT',
    body: JSON.stringify({
      nama: sesiData.title ?? sesiData.nama,
      kuisId: sesiData.kuisId ? Number(sesiData.kuisId) : undefined,
      kelasId: sesiData.kelasId ? Number(sesiData.kelasId) : undefined,
      template:
        sesiData.templateKey || sesiData.template
          ? normalizeTemplateForApi(sesiData.templateKey || sesiData.template)
          : undefined,
      mode: sesiData.mode,
      status: sesiData.status,
      jadwal: sesiData.jadwal,
    }),
  });
  return mapSesiFromApi(data);
}

export async function hapusSesi(id) {
  return panggil(`/sesi/${id}`, { method: 'DELETE' });
}

// ==================== LAPORAN ====================
export async function ambilLaporan({ kelasId, kuisId }) {
  const targetId = Number(kelasId);
  if (!targetId) {
    return {
      kpis: [],
      bloomLevels: [],
      chartTitle: 'Belum ada data kelas',
      recommendation: 'Tambahkan kelas dan selesaikan minimal satu sesi untuk melihat analisis Bloom.',
      studentsAtRisk: [],
      hardestQuestions: [],
    };
  }

  const query = kuisId ? `?kuisId=${encodeURIComponent(kuisId)}` : '';
  const data = await panggil(`/laporan/kelas/${targetId}${query}`);

  const ringkasan = data?.ringkasan || {};
  const bloomMap = new Map(
    (data?.akurasi_bloom || []).map((b) => [b.bloom, Number(b.persen_benar) || 0])
  );
  const bloomLevels = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6'].map((level) => ({
    level,
    percent: bloomMap.get(level) ?? 0,
  }));

  const hotsAcc = Number(ringkasan.akurasi_hots || 0);
  const totalSiswa = Number(ringkasan.total_siswa || 0);
  const siswaAktif = Number(ringkasan.siswa_aktif || 0);
  const partisipasiPct = totalSiswa > 0 ? Math.round((siswaAktif / totalSiswa) * 100) : 0;

  return {
    kpis: [
      {
        id: 'sessions',
        label: 'Sesi dimainkan',
        value: String(ringkasan.total_sesi ?? 0),
        subtext: `${ringkasan.sesi_selesai ?? 0} sesi selesai`,
        tone: 'neutral',
      },
      {
        id: 'avg-score',
        label: 'Rata-rata akurasi',
        value: `${ringkasan.rata_rata_akurasi ?? 0}%`,
        subtext: `${ringkasan.total_jawaban ?? 0} total jawaban`,
        tone: Number(ringkasan.rata_rata_akurasi || 0) >= 65 ? 'success' : 'warning',
      },
      {
        id: 'participation',
        label: 'Partisipasi',
        value: `${partisipasiPct}%`,
        subtext: `${siswaAktif} dari ${totalSiswa} siswa aktif`,
        tone: 'neutral',
      },
      {
        id: 'hots-accuracy',
        label: 'Akurasi soal HOTS',
        value: `${hotsAcc}%`,
        subtext: hotsAcc >= 60 ? 'Sesuai target (>= 60%)' : 'Di bawah target 60%',
        tone: hotsAcc >= 60 ? 'success' : 'warning',
      },
    ],
    bloomLevels,
    chartTitle:
      hotsAcc < 60
        ? 'Akurasi soal HOTS (C4–C6) perlu ditingkatkan'
        : 'Distribusi akurasi per level Bloom',
    recommendation:
      hotsAcc < 60
        ? 'Saran: tambah 2–3 soal C4–C5 per sesi, dan pakai Rebut Sawah supaya soal analisis dikerjakan berdiskusi.'
        : 'Capaian HOTS kelas sudah baik. Pertahankan variasi soal C4–C6 di sesi berikutnya.',
    studentsAtRisk: (data?.siswa_perlu_perhatian || []).map((sw) => ({
      id: sw.siswa_id,
      initials: computeInitials(sw.nama),
      name: sw.nama,
      reason: sw.alasan,
      score: sw.jumlah_jawaban === 0 ? '—' : `${sw.persen_benar ?? 0}%`,
      isMissing: sw.jumlah_jawaban === 0,
    })),
    hardestQuestions: (data?.soal_tersulit || []).map((q) => ({
      id: q.soal_id,
      prompt: q.teks,
      bloom: q.bloom,
      correctRate: Number(q.persen_benar || 0),
      topDistractor:
        q.jumlah_miskonsepsi > 0
          ? `${q.jumlah_miskonsepsi} jawaban yakin tapi salah`
          : `${q.jumlah_jawaban} percobaan`,
    })),
  };
}
