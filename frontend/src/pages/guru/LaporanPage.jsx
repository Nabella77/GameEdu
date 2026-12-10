import LaporanView from '../../components/LaporanView';
import { useGuruData } from '../../context/GuruDataContext';

export default function LaporanPage() {
  const { showToast } = useGuruData();
  return <LaporanView onNotify={showToast} />;
}
