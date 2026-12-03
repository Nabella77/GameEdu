import {
  AlertTriangleIcon,
  ArrowRightIcon,
  CheckIcon,
  MonitorIcon,
  PlayTriangleIcon,
} from './Icons';

function NotificationIcon({ kind }) {
  if (kind === 'success') {
    return (
      <div className="notif-icon notif-icon--success">
        <CheckIcon size={16} />
      </div>
    );
  }
  if (kind === 'warning') {
    return (
      <div className="notif-icon notif-icon--warning">
        <AlertTriangleIcon size={16} />
      </div>
    );
  }
  return (
    <div className="notif-icon notif-icon--info">
      <MonitorIcon size={16} />
    </div>
  );
}

export default function RightPanel({
  notifications,
  invitations,
  onAcceptInvitation,
  onNavigate,
}) {
  return (
    <aside className="right-panel" aria-label="Notifikasi dan rekomendasi">
      {/* Notifikasi */}
      <section className="panel-card">
        <div className="panel-card__header">
          <h2 className="panel-card__title">Notifikasi</h2>
          <button
            type="button"
            className="icon-link-btn"
            aria-label="Lihat semua notifikasi"
            onClick={() => onNavigate('laporan')}
          >
            <ArrowRightIcon size={14} />
          </button>
        </div>

        <div className="notif-list">
          {notifications.map((item) => (
            <div key={item.id} className="notif-item">
              <NotificationIcon kind={item.kind} />
              <div className="notif-item__body">
                <div className="notif-item__title">{item.title}</div>
                <div className="notif-item__sub">{item.subtitle}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Tips hari ini */}
      <section className="panel-card">
        <div className="panel-card__header">
          <h2 className="panel-card__title">Tips hari ini</h2>
          <button
            type="button"
            className="icon-link-btn"
            aria-label="Lihat tips lainnya"
            onClick={() => onNavigate('bank-soal')}
          >
            <ArrowRightIcon size={14} />
          </button>
        </div>

        <div className="tip-box">
          <div className="tip-box__icon" aria-hidden="true">
            <PlayTriangleIcon size={16} />
          </div>
          <div className="tip-box__content">
            <div className="tip-box__title">Campur level Bloom</div>
            <p className="tip-box__text">
              Sisipkan 1 soal C4 tiap 3 soal C1–C2 supaya siswa tidak hanya adu cepat.
            </p>
          </div>
        </div>
      </section>

      {/* Ajakan berbagi soal */}
      <section className="panel-card panel-card--plain">
        <div className="panel-card__header">
          <h2 className="panel-card__title">Ajakan berbagi soal</h2>
          <button
            type="button"
            className="icon-link-btn"
            aria-label="Lihat semua ajakan berbagi soal"
            onClick={() => onNavigate('bank-soal')}
          >
            <ArrowRightIcon size={14} />
          </button>
        </div>

        <div className="invite-list">
          {invitations.map((inv) => (
            <div key={inv.id} className="invite-card">
              <div
                className="invite-card__avatar"
                style={{ backgroundColor: inv.badgeColor }}
                aria-hidden="true"
              >
                {inv.initials}
              </div>
              <div className="invite-card__body">
                <div className="invite-card__sender">{inv.sender}</div>
                <div className="invite-card__desc">{inv.message}</div>
                <button
                  type="button"
                  className={`btn-accept ${inv.accepted ? 'btn-accept--done' : ''}`}
                  disabled={inv.accepted}
                  onClick={() => onAcceptInvitation(inv.id)}
                >
                  {inv.accepted ? 'Diterima' : 'Terima'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </aside>
  );
}
