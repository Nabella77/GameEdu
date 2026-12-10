import { Link, Outlet } from 'react-router-dom';
import { DolanLogoMark } from '../components/Icons';
import { getStoredPairing, PAKAI_DUMMY } from '../services/api';

export default function ArenaLayout() {
  const pairing = getStoredPairing();

  return (
    <div className="arena-viewport">
      <header className="arena-topbar">
        <div className="arena-topbar__left">
          <Link to="/arena" className="arena-brand-link">
            <DolanLogoMark />
            <div>
              <span className="arena-brand-name">DOLAN ARENA</span>
              <span className="arena-brand-sub">Smartboard Proyektor 16:9</span>
            </div>
          </Link>
        </div>

        <div className="arena-topbar__right">
          <span className={`arena-status-dot ${PAKAI_DUMMY ? 'arena-status-dot--demo' : ''}`}>
            {pairing ? `Terhubung: ${pairing.name}` : 'Mode Proyektor Kelas'}
          </span>
          <Link to="/arena" className="arena-nav-btn">
            Daftar Sesi
          </Link>
          <Link to="/arena/login" className="arena-nav-btn">
            Pairing
          </Link>
          <Link to="/guru" className="arena-nav-btn arena-nav-btn--ghost">
            Dashboard Guru
          </Link>
        </div>
      </header>

      <main className="arena-stage">
        <Outlet />
      </main>
    </div>
  );
}
