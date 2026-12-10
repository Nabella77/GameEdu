import { useEffect, useState } from 'react';
import {
  ambilDaftarSmartboard,
  pairingSmartboard,
  simpanSmartboards,
} from '../services/api';
import { MonitorIcon } from './Icons';

function ToggleSwitch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`toggle-switch ${checked ? 'toggle-switch--on' : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span className="toggle-switch__thumb" />
    </button>
  );
}

export default function PengaturanView({ teacher, onUpdateTeacher, onNotify }) {
  const [fullName, setFullName] = useState(teacher.name);
  const [email, setEmail] = useState(teacher.email || 'guru@sekolah.sch.id');
  const [subject, setSubject] = useState('Matematika');
  const [school, setSchool] = useState('SMA [Nama Sekolah]');

  const [smartboards, setSmartboards] = useState([]);
  const [connectModalOpen, setConnectModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    ambilDaftarSmartboard()
      .then((list) => {
        if (active && Array.isArray(list)) {
          setSmartboards(list);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  const [newRoomName, setNewRoomName] = useState('');
  const [pairCode, setPairCode] = useState('');

  const [defaultDuration, setDefaultDuration] = useState('20 detik');
  const [defaultMode, setDefaultMode] = useState('Latihan (semua main sampai akhir)');
  const [showDiscussion, setShowDiscussion] = useState(true);
  const [soundEffects, setSoundEffects] = useState(true);
  const [shuffleOptions, setShuffleOptions] = useState(true);

  const [autoLogout, setAutoLogout] = useState('30 menit tidak aktif');
  const [sessionReminder, setSessionReminder] = useState(true);
  const [weeklySummary, setWeeklySummary] = useState(false);
  const [deleteYearEnd, setDeleteYearEnd] = useState(true);

  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const trimmed = fullName.trim() || '[Nama Guru]';
    const words = trimmed.replace(/[^a-zA-Z\s]/g, '').trim().split(/\s+/).filter(Boolean);
    const computedInitials =
      words.length >= 2
        ? `${words[0][0]}${words[1][0]}`.toUpperCase()
        : teacher.initials;

    onUpdateTeacher({
      ...teacher,
      name: trimmed,
      initials: trimmed === '[Nama Guru]' ? 'RZ' : computedInitials,
      subject: `${subject} · SMA`,
      school,
      email,
    });
    onNotify?.('Profil guru berhasil disimpan');
  };

  const handleToggleSmartboard = (id) => {
    setSmartboards((prev) => {
      const nextList = prev.map((sb) => {
        if (sb.id !== id) return sb;
        const nextConnected = !sb.connected;
        onNotify?.(
          nextConnected ? `${sb.name} terhubung kembali` : `${sb.name} diputuskan`
        );
        return {
          ...sb,
          connected: nextConnected,
          statusText: nextConnected ? 'Aktif sekarang · baru terhubung' : 'Terputus sementara',
        };
      });
      simpanSmartboards(nextList).catch(() => {});
      return nextList;
    });
  };

  const handleConnectSmartboard = async (e) => {
    e.preventDefault();
    if (!newRoomName.trim()) return;
    try {
      const item = await pairingSmartboard({
        kodePairing: pairCode.trim() || '482190',
        namaPerangkat: newRoomName.trim(),
      });
      setSmartboards((prev) => [item, ...prev]);
      setNewRoomName('');
      setPairCode('');
      setConnectModalOpen(false);
      onNotify?.(`${item.name} berhasil dihubungkan`);
    } catch (err) {
      onNotify?.(err.message || 'Gagal menghubungkan smartboard');
    }
  };

  const handleExportClassData = () => {
    const csv = [
      'Kelas,Jumlah Siswa,Status Retensi',
      'XI IPA 1,34,Aktif',
      'XI IPA 2,32,Aktif',
      'XI IPS 1,30,Aktif',
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'data-kelas-dolan.csv';
    link.click();
    URL.revokeObjectURL(url);
    onNotify?.('Data kelas berhasil diekspor (CSV)');
  };

  return (
    <div className="pengaturan-page">
      <header className="pengaturan-header">
        <h1 className="pengaturan-header__title">Pengaturan</h1>
      </header>

      {/* 1. Profil guru */}
      <section className="settings-card" aria-label="Profil guru">
        <h2 className="settings-card__title">Profil guru</h2>

        <div className="profile-avatar-row">
          <div className="profile-avatar-badge" aria-hidden="true">
            {teacher.initials}
          </div>
          <button
            type="button"
            className="btn-text-link"
            onClick={() => onNotify?.('Fitur unggah foto profil akan tersedia di versi produksi')}
          >
            Ganti foto
          </button>
        </div>

        <form onSubmit={handleSaveProfile} className="settings-form">
          <div className="settings-grid-2">
            <label className="settings-field">
              <span>Nama lengkap</span>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </label>

            <label className="settings-field">
              <span>Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>

            <label className="settings-field">
              <span>Mapel utama</span>
              <select value={subject} onChange={(e) => setSubject(e.target.value)}>
                <option value="Matematika">Matematika</option>
                <option value="Fisika">Fisika</option>
                <option value="Kimia">Kimia</option>
                <option value="Biologi">Biologi</option>
                <option value="Bahasa Indonesia">Bahasa Indonesia</option>
                <option value="Bahasa Inggris">Bahasa Inggris</option>
              </select>
            </label>

            <label className="settings-field">
              <span>Sekolah</span>
              <input
                type="text"
                value={school}
                onChange={(e) => setSchool(e.target.value)}
              />
            </label>
          </div>

          <div className="settings-card__footer-right">
            <button type="submit" className="btn-primary">
              Simpan profil
            </button>
          </div>
        </form>
      </section>

      {/* 2. Smartboard terhubung */}
      <section className="settings-card" aria-label="Smartboard terhubung">
        <div className="settings-card__header-row">
          <h2 className="settings-card__title">Smartboard terhubung</h2>
          <button
            type="button"
            className="btn-teal"
            onClick={() => setConnectModalOpen(true)}
          >
            Hubungkan smartboard
          </button>
        </div>

        <div className="smartboard-list">
          {smartboards.map((sb) => (
            <div key={sb.id} className="smartboard-row">
              <div className="smartboard-row__left">
                <div
                  className={`smartboard-icon ${sb.connected ? 'smartboard-icon--active' : ''}`}
                  aria-hidden="true"
                >
                  <MonitorIcon size={18} />
                </div>
                <div>
                  <div className="smartboard-row__name">{sb.name}</div>
                  <div className="smartboard-row__meta">{sb.statusText}</div>
                </div>
              </div>

              <button
                type="button"
                className="btn-outline-sm"
                onClick={() => handleToggleSmartboard(sb.id)}
              >
                {sb.connected ? 'Putuskan' : 'Hubungkan'}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Preferensi game */}
      <section className="settings-card" aria-label="Preferensi game">
        <h2 className="settings-card__title">Preferensi game</h2>

        <div className="settings-grid-2 settings-grid-2--spaced">
          <label className="settings-field">
            <span>Durasi default per soal</span>
            <select
              value={defaultDuration}
              onChange={(e) => {
                setDefaultDuration(e.target.value);
                onNotify?.(`Durasi default diubah ke ${e.target.value}`);
              }}
            >
              <option value="15 detik">15 detik</option>
              <option value="20 detik">20 detik</option>
              <option value="30 detik">30 detik</option>
              <option value="45 detik">45 detik</option>
              <option value="60 detik">60 detik</option>
            </select>
          </label>

          <label className="settings-field">
            <span>Mode default</span>
            <select
              value={defaultMode}
              onChange={(e) => {
                setDefaultMode(e.target.value);
                onNotify?.(`Mode default diubah ke ${e.target.value}`);
              }}
            >
              <option value="Latihan (semua main sampai akhir)">
                Latihan (semua main sampai akhir)
              </option>
              <option value="Speed Clash">Speed Clash</option>
              <option value="Territory Grid">Territory Grid</option>
            </select>
          </label>
        </div>

        <div className="toggle-list">
          <div className="toggle-row">
            <div>
              <div className="toggle-row__title">Tampilkan pembahasan</div>
              <div className="toggle-row__sub">
                Penjelasan soal muncul di HP siswa setelah jawaban ditutup
              </div>
            </div>
            <ToggleSwitch
              checked={showDiscussion}
              onChange={setShowDiscussion}
              label="Tampilkan pembahasan"
            />
          </div>

          <div className="toggle-row">
            <div>
              <div className="toggle-row__title">Efek suara di smartboard</div>
              <div className="toggle-row__sub">
                Bunyi saat timer habis dan saat poin dicatat
              </div>
            </div>
            <ToggleSwitch
              checked={soundEffects}
              onChange={setSoundEffects}
              label="Efek suara di smartboard"
            />
          </div>

          <div className="toggle-row">
            <div>
              <div className="toggle-row__title">Acak urutan opsi jawaban</div>
              <div className="toggle-row__sub">
                Mengurangi siswa saling mencontek pilihan huruf
              </div>
            </div>
            <ToggleSwitch
              checked={shuffleOptions}
              onChange={setShuffleOptions}
              label="Acak urutan opsi jawaban"
            />
          </div>
        </div>
      </section>

      {/* 4. Keamanan dan notifikasi */}
      <section className="settings-card" aria-label="Keamanan dan notifikasi">
        <h2 className="settings-card__title">Keamanan dan notifikasi</h2>

        <div className="security-top-row">
          <label className="settings-field settings-field--grow">
            <span>Keluar otomatis di smartboard</span>
            <select
              value={autoLogout}
              onChange={(e) => {
                setAutoLogout(e.target.value);
                onNotify?.(`Keluar otomatis diatur: ${e.target.value}`);
              }}
            >
              <option value="15 menit tidak aktif">15 menit tidak aktif</option>
              <option value="30 menit tidak aktif">30 menit tidak aktif</option>
              <option value="1 jam tidak aktif">1 jam tidak aktif</option>
              <option value="Tidak pernah">Tidak pernah</option>
            </select>
          </label>

          <button
            type="button"
            className="btn-outline-sm btn-outline-sm--password"
            onClick={() => setPasswordModalOpen(true)}
          >
            Ganti kata sandi
          </button>
        </div>

        <div className="toggle-list">
          <div className="toggle-row">
            <div>
              <div className="toggle-row__title">Pengingat sebelum sesi terjadwal</div>
              <div className="toggle-row__sub">Notifikasi 10 menit sebelum sesi dimulai</div>
            </div>
            <ToggleSwitch
              checked={sessionReminder}
              onChange={setSessionReminder}
              label="Pengingat sebelum sesi terjadwal"
            />
          </div>

          <div className="toggle-row">
            <div>
              <div className="toggle-row__title">Ringkasan mingguan lewat email</div>
              <div className="toggle-row__sub">Rekap capaian kelas setiap Senin pagi</div>
            </div>
            <ToggleSwitch
              checked={weeklySummary}
              onChange={setWeeklySummary}
              label="Ringkasan mingguan lewat email"
            />
          </div>
        </div>
      </section>

      {/* 5. Data dan privasi */}
      <section className="settings-card settings-card--privacy" aria-label="Data dan privasi">
        <h2 className="settings-card__title">Data dan privasi</h2>
        <p className="privacy-desc">
          Data siswa adalah data anak di bawah umur. Simpan seperlunya, sesuai UU Pelindungan Data Pribadi.
        </p>

        <div className="toggle-row toggle-row--privacy">
          <div>
            <div className="toggle-row__title">Hapus data siswa di akhir tahun ajaran</div>
            <div className="toggle-row__sub">
              Nama dan jawaban siswa dihapus; rekap kelas anonim tetap disimpan
            </div>
          </div>
          <ToggleSwitch
            checked={deleteYearEnd}
            onChange={setDeleteYearEnd}
            label="Hapus data siswa di akhir tahun ajaran"
          />
        </div>

        <div className="privacy-actions">
          <button type="button" className="btn-outline-sm" onClick={handleExportClassData}>
            Ekspor data kelas
          </button>
          <button
            type="button"
            className="btn-danger-solid"
            onClick={() => setDeleteModalOpen(true)}
          >
            Hapus akun
          </button>
        </div>
      </section>

      {/* Modal Hubungkan Smartboard */}
      {connectModalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="sb-modal-title">
          <div className="modal-card">
            <div className="modal-header">
              <h3 id="sb-modal-title" className="modal-title">
                Hubungkan smartboard
              </h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setConnectModalOpen(false)}
                aria-label="Tutup"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleConnectSmartboard} className="modal-form">
              <label className="form-field">
                <span>Nama ruang / perangkat</span>
                <input
                  type="text"
                  placeholder="Contoh: Smartboard ruang XI IPA 1"
                  value={newRoomName}
                  onChange={(e) => setNewRoomName(e.target.value)}
                  required
                />
              </label>
              <label className="form-field">
                <span>Kode pairing layar</span>
                <input
                  type="text"
                  placeholder="4 digit kode di layar"
                  value={pairCode}
                  onChange={(e) => setPairCode(e.target.value)}
                />
              </label>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setConnectModalOpen(false)}
                >
                  Batal
                </button>
                <button type="submit" className="btn-primary">
                  Hubungkan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Ganti Kata Sandi */}
      {passwordModalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="pwd-modal-title">
          <div className="modal-card">
            <div className="modal-header">
              <h3 id="pwd-modal-title" className="modal-title">
                Ganti kata sandi
              </h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setPasswordModalOpen(false)}
                aria-label="Tutup"
              >
                ×
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setPasswordModalOpen(false);
                onNotify?.('Kata sandi berhasil diperbarui');
              }}
              className="modal-form"
            >
              <label className="form-field">
                <span>Kata sandi saat ini</span>
                <input type="password" required />
              </label>
              <label className="form-field">
                <span>Kata sandi baru</span>
                <input type="password" minLength={8} required />
              </label>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setPasswordModalOpen(false)}
                >
                  Batal
                </button>
                <button type="submit" className="btn-primary">
                  Simpan sandi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus Akun */}
      {deleteModalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="del-modal-title">
          <div className="modal-card">
            <div className="modal-header">
              <h3 id="del-modal-title" className="modal-title">
                Konfirmasi hapus akun
              </h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setDeleteModalOpen(false)}
                aria-label="Tutup"
              >
                ×
              </button>
            </div>
            <p className="secondary-note">
              Apakah Anda yakin ingin menghapus akun guru beserta seluruh bank soal pribadi? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="modal-actions" style={{ marginTop: 18 }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setDeleteModalOpen(false)}
              >
                Batal
              </button>
              <button
                type="button"
                className="btn-danger-solid"
                onClick={() => {
                  setDeleteModalOpen(false);
                  onNotify?.('Permintaan penghapusan akun dicatat (mode demo)');
                }}
              >
                Ya, hapus akun
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
