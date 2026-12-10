import PengaturanView from '../../components/PengaturanView';
import { useGuruData } from '../../context/GuruDataContext';

export default function PengaturanPage() {
  const { teacher, setTeacher, showToast } = useGuruData();
  return (
    <PengaturanView
      key={`${teacher.id}-${teacher.email}-${teacher.name}-${teacher.mapel || ''}-${teacher.school || ''}`}
      teacher={teacher}
      onUpdateTeacher={setTeacher}
      onNotify={showToast}
    />
  );
}
