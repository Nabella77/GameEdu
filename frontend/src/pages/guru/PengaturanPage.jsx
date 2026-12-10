import PengaturanView from '../../components/PengaturanView';
import { useGuruData } from '../../context/GuruDataContext';

export default function PengaturanPage() {
  const { teacher, setTeacher, showToast } = useGuruData();
  return (
    <PengaturanView
      teacher={teacher}
      onUpdateTeacher={setTeacher}
      onNotify={showToast}
    />
  );
}
