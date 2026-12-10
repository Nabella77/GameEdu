import { useNavigate } from 'react-router-dom';
import SesiGameView from '../../components/SesiGameView';
import { useGuruData } from '../../context/GuruDataContext';

function getArenaPath(session) {
  const isRebutSawah =
    String(session?.template || '').toLowerCase().includes('sawah') ||
    String(session?.template || '').toLowerCase().includes('territory');
  return isRebutSawah
    ? `/arena/rebut-sawah/${session.id}`
    : `/arena/speed-clash/${session.id}`;
}

export default function SesiGamePage() {
  const navigate = useNavigate();
  const {
    sessions,
    duplicateSession,
    removeSession,
    startSessionNow,
    showToast,
  } = useGuruData();

  const handleDuplicate = async (session) => {
    try {
      await duplicateSession(session);
      showToast(`Sesi "${session.title}" diduplikat sebagai draf`);
    } catch (err) {
      showToast(err.message || 'Gagal menduplikat sesi');
    }
  };

  const handleDelete = async (session) => {
    try {
      await removeSession(session.id);
      showToast(`Sesi "${session.title}" dihapus`);
    } catch (err) {
      showToast(err.message || 'Gagal menghapus sesi');
    }
  };

  const handlePrimaryAction = async (session) => {
    if (session.status === 'berlangsung') {
      navigate(getArenaPath(session));
      return;
    }
    if (session.status === 'terjadwal') {
      try {
        await startSessionNow(session);
        showToast(`Sesi "${session.title}" dimulai`);
      } catch (err) {
        showToast(err.message || 'Gagal memulai sesi');
      }
      return;
    }
    if (session.status === 'selesai') {
      navigate('/guru/laporan');
      showToast(`Menampilkan laporan untuk "${session.title}"`);
      return;
    }
    navigate(`/guru/sesi-game/${session.id}/edit`, {
      state: {
        editingSession: session,
        returnTo: '/guru/sesi-game',
        backLabel: 'sesi game',
      },
    });
  };

  return (
    <SesiGameView
      sessions={sessions}
      onCreateSession={() =>
        navigate('/guru/sesi-game/buat', {
          state: {
            initialModeId: 'speed-clash',
            returnTo: '/guru/sesi-game',
            backLabel: 'sesi game',
          },
        })
      }
      onEditSession={(session) =>
        navigate(`/guru/sesi-game/${session.id}/edit`, {
          state: {
            editingSession: session,
            returnTo: '/guru/sesi-game',
            backLabel: 'sesi game',
          },
        })
      }
      onDuplicateSession={handleDuplicate}
      onDeleteSession={handleDelete}
      onPrimaryAction={handlePrimaryAction}
    />
  );
}
