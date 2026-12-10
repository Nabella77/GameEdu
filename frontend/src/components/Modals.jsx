import { useState } from 'react';
import { TEAM_OPTIONS } from '../data/dashboardData';

const DEFAULT_OPTIONS = ['A', 'B', 'C', 'D'];

function buildInitialOptions(editingQuestion) {
  const existing = Array.isArray(editingQuestion?.opsi) ? editingQuestion.opsi : [];
  if (existing.length > 0) {
    return DEFAULT_OPTIONS.map((huruf, idx) => {
      const found = existing.find((o) => o.huruf === huruf) || existing[idx];
      return {
        huruf,
        teks: found?.teks || '',
        is_kunci: Boolean(found?.is_kunci),
      };
    });
  }
  return DEFAULT_OPTIONS.map((huruf, idx) => ({
    huruf,
    teks: '',
    is_kunci: idx === 0,
  }));
}

export function QuestionModal({
  editingQuestion,
  quizzes = [],
  defaultQuizId,
  onClose,
  onSave,
}) {
  const initialQuizId = editingQuestion?.quizId || defaultQuizId || quizzes[0]?.id || '';
  const [quizId, setQuizId] = useState(initialQuizId);
  const [level, setLevel] = useState(editingQuestion?.level || 'C2');
  const [type, setType] = useState(editingQuestion?.type || 'Pilihan ganda');
  const [duration, setDuration] = useState(editingQuestion?.duration || 30);
  const [question, setQuestion] = useState(editingQuestion?.question || '');
  const [pembahasan, setPembahasan] = useState(editingQuestion?.pembahasan || '');
  const [options, setOptions] = useState(() => buildInitialOptions(editingQuestion));
  const [bsKey, setBsKey] = useState(() => {
    const existing = editingQuestion?.opsi?.find((o) => o.is_kunci);
    return existing?.huruf === 'B' ? 'B' : 'A';
  });
  const [formError, setFormError] = useState('');

  const activeQuiz = quizzes.find((q) => String(q.id) === String(quizId));

  const handleOptionTextChange = (huruf, value) => {
    setOptions((prev) =>
      prev.map((o) => (o.huruf === huruf ? { ...o, teks: value } : o))
    );
  };

  const handleOptionKeyChange = (huruf) => {
    setOptions((prev) =>
      prev.map((o) => ({ ...o, is_kunci: o.huruf === huruf }))
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    if (!quizId) {
      setFormError('Pilih kuis terlebih dahulu.');
      return;
    }
    if (!question.trim()) {
      setFormError('Teks pertanyaan wajib diisi.');
      return;
    }

    let opsiPayload = [];
    if (type === 'Pilihan ganda') {
      const filled = options.filter((o) => o.teks.trim() !== '');
      if (filled.length < 2) {
        setFormError('Isi minimal 2 opsi jawaban untuk pilihan ganda.');
        return;
      }
      if (filled.filter((o) => o.is_kunci).length !== 1) {
        setFormError('Pilih tepat 1 opsi yang terisi sebagai kunci jawaban.');
        return;
      }
      opsiPayload = filled.map((o, idx) => ({
        huruf: DEFAULT_OPTIONS[idx],
        teks: o.teks.trim(),
        is_kunci: o.is_kunci,
      }));
    } else if (type === 'Benar/salah') {
      opsiPayload = [
        { huruf: 'A', teks: 'Benar', is_kunci: bsKey === 'A' },
        { huruf: 'B', teks: 'Salah', is_kunci: bsKey === 'B' },
      ];
    }

    onSave({
      id: editingQuestion?.id,
      quizId: Number(quizId),
      level,
      type,
      duration: Number(duration) || 30,
      question: question.trim(),
      pembahasan: pembahasan.trim(),
      opsi: opsiPayload,
      chapter: activeQuiz?.title || editingQuestion?.chapter || '',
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
          {formError && (
            <div className="login-error" role="alert">
              {formError}
            </div>
          )}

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

          {type === 'Pilihan ganda' && (
            <div className="form-field">
              <span>Opsi jawaban (pilih tepat 1 kunci jawaban)</span>
              <div style={{ display: 'grid', gap: '8px', marginTop: '4px' }}>
                {options.map((opt) => (
                  <div
                    key={opt.huruf}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                  >
                    <input
                      type="radio"
                      name="kunci-jawaban"
                      checked={opt.is_kunci}
                      onChange={() => handleOptionKeyChange(opt.huruf)}
                      title={`Jadikan ${opt.huruf} kunci jawaban`}
                      aria-label={`Kunci ${opt.huruf}`}
                    />
                    <strong style={{ width: '18px' }}>{opt.huruf}.</strong>
                    <input
                      type="text"
                      placeholder={`Teks opsi ${opt.huruf}`}
                      value={opt.teks}
                      onChange={(e) => handleOptionTextChange(opt.huruf, e.target.value)}
                      style={{ flex: 1 }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {type === 'Benar/salah' && (
            <label className="form-field">
              <span>Kunci jawaban</span>
              <select value={bsKey} onChange={(e) => setBsKey(e.target.value)}>
                <option value="A">Benar</option>
                <option value="B">Salah</option>
              </select>
            </label>
          )}

          <label className="form-field">
            <span>Pembahasan (opsional)</span>
            <input
              type="text"
              placeholder="Penjelasan singkat jawaban benar..."
              value={pembahasan}
              onChange={(e) => setPembahasan(e.target.value)}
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
      id: editingQuiz?.id,
      code: cleanCode,
      badgeBg: preset.bg,
      badgeColor: preset.color,
      title: title.trim(),
      subject: subject.trim() || 'Matematika',
      grade: grade.trim() || 'Kelas XI',
      status,
      extraCount: 0,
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
                <option value="Informatika">Informatika</option>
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
  const [tahunAjaran, setTahunAjaran] = useState(
    editingClass?.tahun_ajaran || editingClass?.subject || '2026/2027'
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      id: editingClass?.id,
      name: name.trim(),
      tahun_ajaran: tahunAjaran.trim() || '2026/2027',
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

          <label className="form-field">
            <span>Tahun ajaran</span>
            <input
              type="text"
              placeholder="2026/2027"
              value={tahunAjaran}
              onChange={(e) => setTahunAjaran(e.target.value)}
              required
            />
          </label>

          <label className="form-field">
            <span>Kode bergabung</span>
            <input
              type="text"
              value={
                editingClass?.joinCode || 'Dibuat otomatis oleh server (misal KLS-7Q2)'
              }
              disabled
            />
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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !nis.trim()) return;
    onSave({
      id: editingStudent?.id,
      name: name.trim(),
      nis: nis.trim(),
      team,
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

          <div className="form-row-2">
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
Dewi Sartika,20263001,Komering
Putra Wijaya,20263002,Ogan
Maya Puspita,20263003,Lematang`;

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
        name: rawName,
        nis: rawNis || `${20263050 + idx}`,
        team: matchedTeam,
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
