import KelasSiswaView from '../../components/KelasSiswaView';
import { useGuruData } from '../../context/GuruDataContext';

export default function KelasSiswaPage() {
  const { classes, setClasses, showToast } = useGuruData();
  return (
    <KelasSiswaView
      classes={classes}
      onUpdateClasses={setClasses}
      onNotify={showToast}
    />
  );
}
