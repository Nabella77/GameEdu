import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { DolanLogoMark } from '../../components/Icons';
import { loginGuru, PAKAI_DUMMY } from '../../services/api';

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState(PAKAI_DUMMY ? 'guru@dolan.sch.id' : '');
  const [password, setPassword] = useState(PAKAI_DUMMY ? 'password123' : '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await loginGuru({ email, password });
      navigate('/guru', { replace: true });
    } catch (err) {
      setError(err.message || 'Gagal masuk. Periksa email dan password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-viewport">
      <div className="login-card">
        <div className="login-brand">
          <DolanLogoMark />
          <div>
            <div className="login-brand__name">DOLAN</div>
            <div className="login-brand__sub">Portal Guru · Digital Olah Logika Ajar Nusantara</div>
          </div>
        </div>

        <h1 className="login-title">Masuk ke Dashboard Guru</h1>
        <p className="login-subtitle">
          Kelola bank soal, buat sesi game kelas, dan pantau capaian Bloom siswa.
        </p>

        {error && (
          <div className="login-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <label className="form-field">
            <span>Email guru</span>
            <input
              type="email"
              placeholder="guru@sekolah.sch.id"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </label>

          <label className="form-field">
            <span>Password</span>
            <input
              type="password"
              placeholder="Masukkan kata sandi"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </label>

          <button type="submit" className="btn-login-submit" disabled={loading}>
            {loading ? 'Memverifikasi...' : 'Masuk'}
          </button>
        </form>

        {PAKAI_DUMMY && (
          <div className="login-demo-note">
            Mode simulasi aktif (`PAKAI_DUMMY = true`): akun demo sudah terisi, klik <strong>Masuk</strong> untuk melanjutkan.
          </div>
        )}

        <div className="login-footer-links">
          <span>Buka layar proyektor kelas?</span>
          <Link to="/arena/login" className="login-arena-link">
            Pairing Smartboard (/arena) →
          </Link>
        </div>
      </div>
    </div>
  );
}
