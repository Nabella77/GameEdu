import {
  DolanLogoMark,
  GamepadIcon,
  HomeIcon,
  QuestionBankIcon,
  ReportChartIcon,
  SettingsIcon,
  UsersIcon,
} from './Icons';
import { NAV_ITEMS } from '../data/dashboardData';

const NAV_ICONS = {
  beranda: HomeIcon,
  'bank-soal': QuestionBankIcon,
  'sesi-game': GamepadIcon,
  'kelas-siswa': UsersIcon,
  laporan: ReportChartIcon,
  pengaturan: SettingsIcon,
};

export default function Sidebar({
  activeNav,
  onSelectNav,
  teacher,
  mobileOpen,
  onCloseMobile,
  onLogout,
}) {
  return (
    <>
      {mobileOpen && <div className="sidebar-backdrop" onClick={onCloseMobile} />}
      <aside className={`sidebar ${mobileOpen ? 'sidebar--open' : ''}`} aria-label="Navigasi utama">
        <div>
          <div className="brand-header">
            <DolanLogoMark />
            <span className="brand-name">DOLAN</span>
          </div>

          <nav className="sidebar-nav">
            {NAV_ITEMS.map((item) => {
              const Icon = NAV_ICONS[item.id] || HomeIcon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-item ${isActive ? 'nav-item--active' : ''}`}
                  onClick={() => {
                    onSelectNav(item.id);
                    onCloseMobile();
                  }}
                >
                  <Icon className="nav-item__icon" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="teacher-card">
          <div className="teacher-avatar" aria-hidden="true">
            {teacher.initials}
          </div>
          <div className="teacher-name">{teacher.name}</div>
          <div className="teacher-meta">
            <span>{teacher.subject}</span>
            <span>{teacher.school}</span>
          </div>
          {onLogout && (
            <button type="button" className="btn-sidebar-logout" onClick={onLogout}>
              Keluar
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
