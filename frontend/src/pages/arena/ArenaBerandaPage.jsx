import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSesi } from '../../hooks/useSesi';

function resolveArenaRoute(session) {
  const tpl = String(session?.template || '').toLowerCase();
  if (tpl.includes('sawah') || tpl.includes('territory')) {
    return `/arena/rebut-sawah/${session.id}`;
  }
  return `/arena/speed-clash/${session.id}`;
}

export default function ArenaBerandaPage() {
  const navigate = useNavigate();
  const { sessions, loading, error, reload } = useSesi();
  const [filter, setFilter] = useState('siap');

  const filteredSessions = useMemo(() => {
    if (filter === 'semua') return sessions;
    return sessions.filter((s) => s.status === 'berlangsung' || s.status === 'terjadwal');
  }, [filter, sessions]);

  return (
    <div className="arena-beranda">
      <div className="arena-beranda__head">
        <div>
          <h1 className="arena-beranda__title">Pilih Sesi untuk Ditampilkan</h1>
          <p className="arena-beranda__sub">
            Klik sesi yang sudah disiapkan guru untuk membuka lobby smartboard dan kode room siswa.
          </p>
        </div>

        <div className="arena-filter-group">
          <button
            type="button"
            className={`arena-filter-btn ${filter === 'siap' ? 'arena-filter-btn--active' : ''}`}
            onClick={() => setFilter('siap')}
          >
            Siap Main
          </button>
          <button
            type="button"
            className={`arena-filter-btn ${filter === 'semua' ? 'arena-filter-btn--active' : ''}`}
            onClick={() => setFilter('semua')}
          >
            Semua Sesi ({sessions.length})
          </button>
        </div>
      </div>

      {loading && <div className="arena-banner">Memuat daftar sesi smartboard...</div>}

      {error && (
        <div className="arena-error-banner" role="alert">
          <span>{error}</span>
          <button type="button" className="btn-arena-secondary" onClick={reload}>
            Muat ulang
          </button>
        </div>
      )}

      <div className="arena-session-grid">
        {filteredSessions.map((session) => {
          const isRebutSawah =
            String(session.template || '').toLowerCase().includes('sawah') ||
            String(session.template || '').toLowerCase().includes('territory');

          return (
            <article key={session.id} className="arena-session-card">
              <div className="arena-session-card__top">
                <span
                  className={`arena-template-badge ${
                    isRebutSawah ? 'arena-template-badge--green' : 'arena-template-badge--orange'
                  }`}
                >
                  {session.template}
                </span>
                <span className={`arena-status-pill arena-status-pill--${session.status}`}>
                  {session.status}
                </span>
              </div>

              <h2 className="arena-session-card__title">{session.title}</h2>
              <p className="arena-session-card__sub">{session.subtitle}</p>

              <div className="arena-session-card__meta">
                <span>Kelas: <strong>{session.className}</strong></span>
                <span>Kode Room: <strong>{session.kodeRoom || '482913'}</strong></span>
                <span>Jadwal: {session.schedule}</span>
              </div>

              <button
                type="button"
                className="btn-arena-primary"
                onClick={() => navigate(resolveArenaRoute(session))}
              >
                Buka di Smartboard →
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
