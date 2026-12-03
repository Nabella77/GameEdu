import { useMemo, useState } from 'react';

const STATUS_META = {
  berlangsung: { label: 'Berlangsung', badgeClass: 'status-pill--green', actionLabel: 'Buka di smartboard', actionClass: 'btn-session-primary--teal' },
  terjadwal: { label: 'Terjadwal', badgeClass: 'status-pill--blue', actionLabel: 'Mulai sekarang', actionClass: 'btn-session-primary--soft' },
  selesai: { label: 'Selesai', badgeClass: 'status-pill--muted', actionLabel: 'Lihat laporan', actionClass: 'btn-session-primary--soft' },
  draf: { label: 'Draf', badgeClass: 'status-pill--orange', actionLabel: 'Lanjutkan', actionClass: 'btn-session-primary--soft' },
};

const TEMPLATE_CLASS = {
  'Speed Clash': 'template-pill--orange',
  'Rebut Sawah': 'template-pill--green',
  'Territory Grid': 'template-pill--blue',
};

export default function SesiGameView({
  sessions,
  onCreateSession,
  onEditSession,
  onDuplicateSession,
  onDeleteSession,
  onPrimaryAction,
}) {
  const [statusFilter, setStatusFilter] = useState('semua');

  const counts = useMemo(() => {
    return sessions.reduce(
      (acc, session) => {
        if (session.status in acc) {
          acc[session.status] += 1;
        }
        return acc;
      },
      { berlangsung: 0, terjadwal: 0, selesai: 0, draf: 0 }
    );
  }, [sessions]);

  const filterTabs = [
    { id: 'semua', label: 'Semua', count: sessions.length },
    { id: 'berlangsung', label: 'Berlangsung', count: counts.berlangsung },
    { id: 'terjadwal', label: 'Terjadwal', count: counts.terjadwal },
    { id: 'selesai', label: 'Selesai', count: counts.selesai },
    { id: 'draf', label: 'Draf', count: counts.draf },
  ];

  const filteredSessions = useMemo(() => {
    if (statusFilter === 'semua') return sessions;
    return sessions.filter((s) => s.status === statusFilter);
  }, [sessions, statusFilter]);

  return (
    <div className="sesi-page">
      {/* Header */}
      <header className="sesi-header">
        <div>
          <h1 className="sesi-header__title">Sesi game</h1>
          <p className="sesi-header__subtitle">
            Sesi = kuis + template game + kelas + jadwal. Buka sesi di smartboard saat pelajaran dimulai.
          </p>
        </div>
        <button type="button" className="btn-create-session" onClick={onCreateSession}>
          + Buat sesi
        </button>
      </header>

      {/* 3 Summary Cards */}
      <section className="sesi-summary-grid" aria-label="Ringkasan status sesi">
        <article className="sesi-summary-card">
          <div className="sesi-count-badge sesi-count-badge--green">{counts.berlangsung}</div>
          <div>
            <div className="sesi-summary-card__title">Berlangsung</div>
            <div className="sesi-summary-card__sub">Sedang dimainkan</div>
          </div>
        </article>

        <article className="sesi-summary-card">
          <div className="sesi-count-badge sesi-count-badge--blue">{counts.terjadwal}</div>
          <div>
            <div className="sesi-summary-card__title">Terjadwal</div>
            <div className="sesi-summary-card__sub">Minggu ini</div>
          </div>
        </article>

        <article className="sesi-summary-card">
          <div className="sesi-count-badge sesi-count-badge--orange">{counts.draf}</div>
          <div>
            <div className="sesi-summary-card__title">Draf</div>
            <div className="sesi-summary-card__sub">Belum lengkap</div>
          </div>
        </article>
      </section>

      {/* Filter Tabs */}
      <div className="sesi-tabs" role="tablist" aria-label="Filter status sesi">
        {filterTabs.map((tab) => {
          const isActive = statusFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`sesi-tab ${isActive ? 'sesi-tab--active' : ''}`}
              onClick={() => setStatusFilter(tab.id)}
            >
              {tab.label} ({tab.count})
            </button>
          );
        })}
      </div>

      {/* Table Card */}
      <section className="sesi-table-card" aria-label="Daftar sesi game">
        <div className="sesi-table-wrap">
          <table className="sesi-table">
            <thead>
              <tr>
                <th>Sesi</th>
                <th>Template</th>
                <th>Kelas</th>
                <th>Jadwal</th>
                <th>Status</th>
                <th aria-label="Aksi" />
              </tr>
            </thead>
            <tbody>
              {filteredSessions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="sesi-empty">
                    Belum ada sesi pada status ini.
                  </td>
                </tr>
              ) : (
                filteredSessions.map((session) => {
                  const statusMeta = STATUS_META[session.status] || STATUS_META.draf;
                  const templateClass = TEMPLATE_CLASS[session.template] || 'template-pill--blue';

                  return (
                    <tr key={session.id}>
                      <td className="sesi-cell-main">
                        <div className="sesi-row-title">{session.title}</div>
                        <div className="sesi-row-sub">{session.subtitle}</div>
                      </td>
                      <td>
                        <span className={`template-pill ${templateClass}`}>{session.template}</span>
                      </td>
                      <td className="sesi-cell-class">{session.className}</td>
                      <td className="sesi-cell-schedule">{session.schedule}</td>
                      <td>
                        <span className={`status-pill ${statusMeta.badgeClass}`}>
                          {statusMeta.label}
                        </span>
                      </td>
                      <td className="sesi-cell-actions">
                        <div className="sesi-actions-group">
                          <button
                            type="button"
                            className={`btn-session-primary ${statusMeta.actionClass}`}
                            onClick={() => onPrimaryAction(session)}
                          >
                            {statusMeta.actionLabel}
                          </button>
                          <button
                            type="button"
                            className="btn-session-ghost"
                            onClick={() => onEditSession(session)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn-session-ghost"
                            onClick={() => onDuplicateSession(session)}
                          >
                            Duplikat
                          </button>
                          <button
                            type="button"
                            className="btn-session-ghost btn-session-ghost--danger"
                            onClick={() => onDeleteSession(session)}
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
