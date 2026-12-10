import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { GuruDataProvider } from './context/GuruDataContext';
import ArenaLayout from './layouts/ArenaLayout';
import GuruLayout from './layouts/GuruLayout';
import ArenaBerandaPage from './pages/arena/ArenaBerandaPage';
import ArenaLoginPage from './pages/arena/ArenaLoginPage';
import RebutSawahPage from './pages/arena/RebutSawahPage';
import SpeedClashPage from './pages/arena/SpeedClashPage';
import BankSoalPage from './pages/guru/BankSoalPage';
import BerandaPage from './pages/guru/BerandaPage';
import FormSesiPage from './pages/guru/FormSesiPage';
import KelasSiswaPage from './pages/guru/KelasSiswaPage';
import LaporanPage from './pages/guru/LaporanPage';
import LoginPage from './pages/guru/LoginPage';
import PengaturanPage from './pages/guru/PengaturanPage';
import SesiGamePage from './pages/guru/SesiGamePage';
import { getStoredToken } from './services/api';

function ProtectedGuruShell() {
  const token = getStoredToken();
  if (!token) {
    return <Navigate to="/guru/login" replace />;
  }
  return (
    <GuruDataProvider>
      <Outlet />
    </GuruDataProvider>
  );
}

function PublicGuruLoginRoute() {
  const token = getStoredToken();
  if (token) {
    return <Navigate to="/guru" replace />;
  }
  return <LoginPage />;
}

export default function AppRouter() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path="/" element={<Navigate to="/guru" replace />} />

        <Route path="/guru/login" element={<PublicGuruLoginRoute />} />

        <Route path="/guru" element={<ProtectedGuruShell />}>
          <Route element={<GuruLayout />}>
            <Route index element={<BerandaPage />} />
            <Route path="bank-soal" element={<BankSoalPage />} />
            <Route path="sesi-game" element={<SesiGamePage />} />
            <Route path="kelas-siswa" element={<KelasSiswaPage />} />
            <Route path="laporan" element={<LaporanPage />} />
            <Route path="pengaturan" element={<PengaturanPage />} />
          </Route>
          <Route path="sesi-game/buat" element={<FormSesiPage />} />
          <Route path="sesi-game/:id/edit" element={<FormSesiPage />} />
        </Route>

        <Route path="/arena/login" element={<ArenaLoginPage />} />

        <Route path="/arena" element={<ArenaLayout />}>
          <Route index element={<ArenaBerandaPage />} />
          <Route path="speed-clash" element={<SpeedClashPage />} />
          <Route path="speed-clash/:sesiId" element={<SpeedClashPage />} />
          <Route path="rebut-sawah" element={<RebutSawahPage />} />
          <Route path="rebut-sawah/:sesiId" element={<RebutSawahPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/guru" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
