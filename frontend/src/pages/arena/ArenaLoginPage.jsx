import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { DolanLogoMark } from '../../components/Icons';
import { getStoredPairing, PAKAI_DUMMY, pairingSmartboard } from '../../services/api';

export default function ArenaLoginPage() {
  const navigate = useNavigate();
  const existing = getStoredPairing();
  const [kodePairing, setKodePairing] = useState(existing?.kodePairing || (PAKAI_DUMMY ? '482190' : ''));
  const [namaPerangkat, setNamaPerangkat] = useState(
    existing?.name || 'Smartboard Ruang XI IPA 2'
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await pairingSmartboard({ kodePairing, namaPerangkat });
      navigate('/arena', { replace: true });
    } catch (err) {
      setError(err.message || 'Gagal menghubungkan smartboard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="arena-viewport arena-viewport--centered">
      <div className="arena-pairing-card">
        <div className="arena-pairing-card__head">
          <DolanLogoMark />
          <div>
            <h1 className="arena-pairing-card__title">Hubungkan Smartboard</h1>
            <p className="arena-pairing-card__sub">
              Masukkan kode pairing dari Pengaturan Guru untuk menampilkan sesi di layar kelas.
            </p>
          </div>
        </div>

        <div className="arena-pairing-grid">
          <div className="arena-qr-box" aria-label="Pratinjau QR Pairing">
            <div className="arena-qr-pattern">
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
            <div className="arena-qr-code-text">{kodePairing || '------'}</div>
            <span className="arena-qr-hint">Scan dari Dashboard Guru atau ketik kode di samping</span>
          </div>

          <form onSubmit={handleSubmit} className="arena-pairing-form">
            {error && (
              <div className="arena-error-banner" role="alert">
                {error}
              </div>
            )}

            <label className="arena-field">
              <span>Kode pairing smartboard</span>
              <input
                type="text"
                placeholder="Contoh: 482190"
                value={kodePairing}
                onChange={(e) => setKodePairing(e.target.value.toUpperCase())}
                required
              />
            </label>

            <label className="arena-field">
              <span>Nama perangkat / ruang</span>
              <input
                type="text"
                placeholder="Smartboard Ruang XI IPA 2"
                value={namaPerangkat}
                onChange={(e) => setNamaPerangkat(e.target.value)}
                required
              />
            </label>

            <button type="submit" className="btn-arena-primary" disabled={loading}>
              {loading ? 'Menghubungkan...' : 'Hubungkan & Masuk Arena'}
            </button>

            <div className="arena-pairing-links">
              <Link to="/arena" className="arena-link-muted">
                Lewati & lihat daftar sesi →
              </Link>
              <Link to="/guru" className="arena-link-muted">
                Kembali ke Dashboard Guru
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
