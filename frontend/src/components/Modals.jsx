import { useState } from 'react';
import { CLASS_LIST, INITIAL_GAME_MODES, TEAM_OPTIONS } from '../data/dashboardData';

function generateJoinCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 3; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `KLS-${suffix}`;
}

export function SessionModal({ initialModeId, classes = CLASS_LIST, onClose, onLaunch }) {
  const [selectedMode, setSelectedMode] = useState(initialModeId || 'speed-clash');
  const [selectedClass, setSelectedClass] = useState(classes[0]?.name || CLASS_LIST[0].name);
  const [chapter, setChapter] = useState('Bab 3 · Barisan dan deret');

  const handleSubmit = (e) => {
    e.preventDefault();
    const modeObj = INITIAL_GAME_MODES.find((m) => m.id === selectedMode);
    onLaunch({
      modeName: modeObj ? modeObj.name : 'Speed Clash',
      className: selectedClass,
      chapter,
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="session-modal-title">
      <div className="modal-card">
        <div className="modal-header">
          <h3 id="session-modal-title" className="modal-title">
            Buat sesi game baru
          </h3>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Tutup">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <label className="form-field">
            <span>Mode permainan</span>
            <select value={selectedMode} onChange={(e) => setSelectedMode(e.target.value)}>
              {INITIAL_GAME_MODES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} — {m.description}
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

          <label className="form-field">
            <span>Bab materi</span>
            <input
              type="text"
              value={chapter}
              onChange={(e) => setChapter(e.target.value)}
              required
            />
          </label>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="btn-primary">
              Mulai sesi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function QuestionModal({ editingQuestion, onClose, onSave }) {
  const [level, setLevel] = useState(editingQuestion?.level || 'C2');
  const [type, setType] = useState(editingQuestion?.type || 'Pilihan ganda');
  const [duration, setDuration] = useState(editingQuestion?.duration || 25);
  const [question, setQuestion] = useState(editingQuestion?.question || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    onSave({
      id: editingQuestion?.id || `q-${Date.now()}`,
      level,
      type,
      duration: Number(duration) || 20,
      question: question.trim(),
      chapter: editingQuestion?.chapter || 'Bab 3',
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="question-modal-title">
      <div className="modal-card">
        <div className="modal-header">
          <h3 id="question-modal-title" className="modal-title">
            {editingQuestion ? 'Edit soal · Bab 3' : 'Tambah soal · Bab 3'}
          </h3>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Tutup">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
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
