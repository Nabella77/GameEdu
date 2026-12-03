import { useState } from 'react';
import { CLASS_LIST, SESSION_TEMPLATES, TEAM_OPTIONS } from '../data/dashboardData';

function generateJoinCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 3; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `KLS-${suffix}`;
}

export function SessionModal({
  initialModeId,
  initialChapter,
  editingSession,
  classes = CLASS_LIST,
  onClose,
  onLaunch,
}) {
  const defaultTemplate =
    editingSession?.template ||
    SESSION_TEMPLATES.find((t) => t.id === initialModeId)?.name ||
    'Speed Clash';

  const [title, setTitle] = useState(editingSession?.title || '');
  const [selectedTemplate, setSelectedTemplate] = useState(defaultTemplate);
  const [selectedClass, setSelectedClass] = useState(
    editingSession?.className || classes[1]?.name || classes[0]?.name || CLASS_LIST[0].name
  );
  const [chapter, setChapter] = useState(
    editingSession?.subtitle ||
      (initialChapter ? `${initialChapter} · mode Latihan` : 'Bab 3 · Barisan dan deret · mode Latihan')
  );
  const [schedule, setSchedule] = useState(editingSession?.schedule || 'Hari ini, 08.00');
  const [status, setStatus] = useState(editingSession?.status || 'terjadwal');

  const handleSubmit = (e) => {
    e.preventDefault();
    const resolvedTitle = title.trim() || `Sesi ${selectedTemplate}`;
    onLaunch({
      id: editingSession?.id || `ses-${Date.now()}`,
      title: resolvedTitle,
      subtitle: chapter.trim() || 'Bab 3 · Barisan dan deret · mode Latihan',
      template: selectedTemplate,
      modeName: selectedTemplate,
      className: selectedClass,
      chapter: chapter.trim() || 'Bab 3 · Barisan dan deret',
      schedule: status === 'draf' && !schedule.trim() ? 'Belum dijadwalkan' : schedule.trim() || 'Belum dijadwalkan',
      status,
      isEdit: Boolean(editingSession),
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="session-modal-title">
      <div className="modal-card">
        <div className="modal-header">
          <h3 id="session-modal-title" className="modal-title">
            {editingSession ? 'Edit sesi game' : 'Buat sesi game baru'}
          </h3>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Tutup">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <label className="form-field">
            <span>Nama sesi</span>
            <input
              type="text"
              placeholder="Contoh: Pemanasan Bab 3"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>

          <div className="form-row-2">
            <label className="form-field">
              <span>Template game</span>
              <select
                value={selectedTemplate}
                onChange={(e) => setSelectedTemplate(e.target.value)}
              >
                {SESSION_TEMPLATES.map((t) => (
                  <option key={t.id} value={t.name}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span>Pilih kelas</span>
              <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>
                {classes.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name} ({c.students} siswa)
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="form-field">
            <span>Kuis & mode materi</span>
            <input
              type="text"
              value={chapter}
              onChange={(e) => setChapter(e.target.value)}
              required
            />
          </label>

          <div className="form-row-2">
            <label className="form-field">
              <span>Jadwal</span>
              <input
                type="text"
                placeholder="Contoh: Kamis 3 Des, 09.00"
                value={schedule}
                onChange={(e) => setSchedule(e.target.value)}
              />
            </label>

            <label className="form-field">
              <span>Status sesi</span>
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="berlangsung">Berlangsung</option>
                <option value="terjadwal">Terjadwal</option>
                <option value="draf">Draf</option>
                <option value="selesai">Selesai</option>
              </select>
            </label>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="btn-primary">
              {editingSession ? 'Simpan perubahan' : 'Simpan sesi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function QuestionModal({
  editingQuestion,
  quizzes = [],
  defaultQuizId,
  onClose,
  onSave,
}) {
  const initialQuizId = editingQuestion?.quizId || defaultQuizId || quizzes[0]?.id || 'quiz-b3';
  const [quizId, setQuizId] = useState(initialQuizId);
  const [level, setLevel] = useState(editingQuestion?.level || 'C2');
  const [type, setType] = useState(editingQuestion?.type || 'Pilihan ganda');
  const [duration, setDuration] = useState(editingQuestion?.duration || 25);
  const [question, setQuestion] = useState(editingQuestion?.question || '');

  const activeQuiz = quizzes.find((q) => q.id === quizId);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    onSave({
      id: editingQuestion?.id || `q-${Date.now()}`,
      quizId,
      level,
      type,
      duration: Number(duration) || 20,
      question: question.trim(),
      chapter: activeQuiz?.title || editingQuestion?.chapter || 'Bab 3',
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="question-modal-title">
      <div className="modal-card">
        <div className="modal-header">
          <h3 id="question-modal-title" className="modal-title">
            {editingQuestion ? 'Edit soal' : 'Tambah soal'}
            {activeQuiz ? ` · ${activeQuiz.code}` : ''}
          </h3>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Tutup">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {quizzes.length > 0 && (
            <label className="form-field">
              <span>Kuis / Bab</span>
              <select
                value={quizId}
                onChange={(e) => setQuizId(e.target.value)}
                disabled={Boolean(editingQuestion)}
              >
                {quizzes.map((qz) => (
                  <option key={qz.id} value={qz.id}>
                    {qz.title} ({qz.subject})
                  </option>
                ))}
              </select>
            </label>
          )}

          <div className="form-row-3">
            <label className="form-field">
              <span>Level Bloom</span>
              <select value={level} onChange={(e) => setLevel(e.target.value)}>
                <option value="C1">C1</option>
                <option value="C2">C2</option>
                <option value="C3">C3</option>
                <option value="C4">C4</option>
                <option value="C5">C5</option>
                <option value="C6">C6</option>
              </select>
            </label>

            <label className="form-field">
              <span>Tipe soal</span>
              <select value={type} onChange={(e) => setType(e.target.value)}>
                <option value="Pilihan ganda">Pilihan ganda</option>
                <option value="Benar/salah">Benar/salah</option>
                <option value="Isian singkat">Isian singkat</option>
              </select>
            </label>

            <label className="form-field">
              <span>Durasi (detik)</span>
              <input
                type="number"
                min="10"
                max="180"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              />
            </label>
          </div>

          <label className="form-field">
            <span>Pertanyaan</span>
            <textarea
              rows={3}
              placeholder="Tuliskan teks soal di sini..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              required
            />
          </label>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="btn-primary">
              Simpan soal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const BADGE_PRESETS = [
  { bg: '#FDEBD6', color: '#8C5828', label: 'Oranye' },
  { bg: '#EBF0FE', color: '#2B4CB8', label: 'Biru' },
  { bg: '#DCF7F0', color: '#176B58', label: 'Hijau' },
  { bg: '#FCE7F3', color: '#9D174D', label: 'Merah muda' },
  { bg: '#FEF3C7', color: '#92400E', label: 'Kuning' },
];

export function QuizModal({ editingQuiz, onClose, onSave }) {
  const [title, setTitle] = useState(editingQuiz?.title || '');
  const [code, setCode] = useState(editingQuiz?.code || '');
  const [subject, setSubject] = useState(editingQuiz?.subject || 'Matematika');
  const [grade, setGrade] = useState(editingQuiz?.grade || 'Kelas XI');
  const [status, setStatus] = useState(editingQuiz?.status || 'Draf');
  const [presetIndex, setPresetIndex] = useState(() => {
    if (!editingQuiz) return 1;
    const found = BADGE_PRESETS.findIndex((p) => p.bg === editingQuiz.badgeBg);
    return found >= 0 ? found : 1;
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const preset = BADGE_PRESETS[presetIndex] || BADGE_PRESETS[1];
    const cleanCode = (code.trim() || subject.slice(0, 3)).toUpperCase().slice(0, 4);

    onSave({
      id: editingQuiz?.id || `quiz-${Date.now()}`,
      code: cleanCode,
      badgeBg: preset.bg,
      badgeColor: preset.color,
      title: title.trim(),
      subject: subject.trim() || 'Matematika',
      grade: grade.trim() || 'Kelas XI',
      status,
      extraCount: editingQuiz?.extraCount ?? 0,
      bloomWeights: editingQuiz?.bloomWeights ?? { low: 50, mid: 30, high: 20 },
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="quiz-modal-title">
      <div className="modal-card">
        <div className="modal-header">
          <h3 id="quiz-modal-title" className="modal-title">
            {editingQuiz ? 'Edit kuis' : 'Buat kuis baru'}
          </h3>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Tutup">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <label className="form-field">
            <span>Judul kuis / bab</span>
            <input
              type="text"
              placeholder="Contoh: Bab 4 · Matriks"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </label>

          <div className="form-row-3">
            <label className="form-field">
              <span>Kode badge</span>
              <input
                type="text"
                maxLength={4}
                placeholder="B4"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </label>

            <label className="form-field">
              <span>Mata pelajaran</span>
              <select value={subject} onChange={(e) => setSubject(e.target.value)}>
                <option value="Matematika">Matematika</option>
                <option value="Biologi">Biologi</option>
                <option value="Sejarah">Sejarah</option>
                <option value="Fisika">Fisika</option>
              </select>
            </label>

            <label className="form-field">
              <span>Kelas</span>
              <select value={grade} onChange={(e) => setGrade(e.target.value)}>
                <option value="Kelas X">Kelas X</option>
                <option value="Kelas XI">Kelas XI</option>
                <option value="Kelas XII">Kelas XII</option>
              </select>
            </label>
          </div>

          <div className="form-row-2">
            <label className="form-field">
              <span>Status kuis</span>
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="Siap">Siap</option>
                <option value="Draf">Draf</option>
              </select>
            </label>

            <div className="form-field">
              <span>Warna badge</span>
              <div className="badge-color-picker">
                {BADGE_PRESETS.map((preset, idx) => (
                  <button
                    key={preset.label}
                    type="button"
                    className={`badge-swatch ${idx === presetIndex ? 'badge-swatch--active' : ''}`}
                    style={{ backgroundColor: preset.bg, color: preset.color }}
                    onClick={() => setPresetIndex(idx)}
                    aria-label={preset.label}
                    title={preset.label}
                  >
                    {code.trim().slice(0, 2).toUpperCase() || 'K'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="btn-primary">
              {editingQuiz ? 'Simpan perubahan' : 'Simpan kuis'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ClassModal({ editingClass, onClose, onSave }) {
  const [name, setName] = useState(editingClass?.name || '');
  const [subject, setSubject] = useState(editingClass?.subject || 'Matematika');
  const [joinCode, setJoinCode] = useState(editingClass?.joinCode || generateJoinCode);
  const [studentsCount, setStudentsCount] = useState(editingClass?.students ?? 30);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      id: editingClass?.id || `c-${Date.now()}`,
      name: name.trim(),
      subject: subject.trim() || 'Matematika',
      joinCode: joinCode.trim().toUpperCase() || generateJoinCode(),
      students: Math.max(0, Number(studentsCount) || 0),
      avgScore: editingClass?.avgScore ?? 85,
      lastGame: editingClass?.lastGame || 'Speed Clash',
      roster: editingClass?.roster || [],
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="class-modal-title">
      <div className="modal-card">
        <div className="modal-header">
          <h3 id="class-modal-title" className="modal-title">
            {editingClass ? `Edit kelas · ${editingClass.name}` : 'Tambah kelas baru'}
          </h3>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Tutup">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <label className="form-field">
            <span>Nama kelas</span>
            <input
              type="text"
              placeholder="Contoh: XI IPA 3"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>

          <div className="form-row-2">
            <label className="form-field">
              <span>Mata pelajaran</span>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
              />
            </label>

            <label className="form-field">
              <span>Jumlah siswa</span>
              <input
                type="number"
                min="0"
                max="100"
                value={studentsCount}
                onChange={(e) => setStudentsCount(e.target.value)}
              />
            </label>
          </div>

          <label className="form-field">
            <span>Kode bergabung</span>
            <div className="code-input-row">
              <input
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                required
              />
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setJoinCode(generateJoinCode())}
              >
                Acak kode
              </button>
            </div>
          </label>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="btn-primary">
              {editingClass ? 'Simpan perubahan' : 'Simpan kelas'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function StudentModal({ editingStudent, classNameLabel, onClose, onSave }) {
  const [name, setName] = useState(editingStudent?.name || '');
  const [nis, setNis] = useState(editingStudent?.nis || '');
  const [team, setTeam] = useState(editingStudent?.team || TEAM_OPTIONS[0]);
  const [status, setStatus] = useState(editingStudent?.status || 'Aktif');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !nis.trim()) return;
    onSave({
      id: editingStudent?.id || `s-${Date.now()}`,
      name: name.trim(),
      nis: nis.trim(),
      team,
      status,
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="student-modal-title">
      <div className="modal-card">
        <div className="modal-header">
          <h3 id="student-modal-title" className="modal-title">
            {editingStudent ? `Edit siswa · ${classNameLabel}` : `Tambah siswa · ${classNameLabel}`}
          </h3>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Tutup">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <label className="form-field">
            <span>Nama lengkap</span>
            <input
              type="text"
              placeholder="Contoh: Rara Anggraini"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>

          <div className="form-row-3">
            <label className="form-field">
              <span>NIS</span>
              <input
                type="text"
                placeholder="20261048"
                value={nis}
                onChange={(e) => setNis(e.target.value)}
                required
              />
            </label>

            <label className="form-field">
              <span>Tim default</span>
              <select value={team} onChange={(e) => setTeam(e.target.value)}>
                {TEAM_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span>Status akun</span>
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="Aktif">Aktif</option>
                <option value="Belum login">Belum login</option>
              </select>
            </label>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="btn-primary">
              Simpan siswa
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const SAMPLE_CSV = `Nama,NIS,Tim
Dewi Sartika,20261048,Komering
Putra Wijaya,20261049,Ogan
Maya Puspita,20261050,Lematang`;

export function ImportStudentsModal({ classNameLabel, onClose, onImport }) {
  const [csvText, setCsvText] = useState(SAMPLE_CSV);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCsvText(reader.result);
      }
    };
    reader.readAsText(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const lines = csvText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    const parsed = [];
    lines.forEach((line, idx) => {
      const parts = line.split(/[,;]/).map((p) => p.trim());
      if (parts.length < 2) return;
      if (idx === 0 && parts[0].toLowerCase() === 'nama') return;
      const [rawName, rawNis, rawTeam] = parts;
      if (!rawName) return;

      const matchedTeam =
        TEAM_OPTIONS.find((t) => t.toLowerCase() === (rawTeam || '').toLowerCase()) ||
        TEAM_OPTIONS[parsed.length % TEAM_OPTIONS.length];

      parsed.push({
        id: `s-${Date.now()}-${idx}`,
        name: rawName,
        nis: rawNis || `${20261050 + idx}`,
        team: matchedTeam,
        status: 'Belum login',
      });
    });

    if (parsed.length > 0) {
      onImport(parsed);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="import-modal-title">
      <div className="modal-card">
        <div className="modal-header">
          <h3 id="import-modal-title" className="modal-title">
            Impor siswa CSV · {classNameLabel}
          </h3>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Tutup">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <label className="form-field">
            <span>Pilih file CSV (opsional)</span>
            <input type="file" accept=".csv,text/csv" onChange={handleFileChange} />
          </label>

          <label className="form-field">
            <span>Data CSV (format: Nama,NIS,Tim)</span>
            <textarea
              rows={5}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder="Nama,NIS,Tim"
              required
            />
          </label>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="btn-primary">
              Impor siswa
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
