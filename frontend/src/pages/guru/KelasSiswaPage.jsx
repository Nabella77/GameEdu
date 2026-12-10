import KelasSiswaView from '../../components/KelasSiswaView';
import { useGuruData } from '../../context/GuruDataContext';

export default function KelasSiswaPage() {
  const {
    classes,
    saveClass,
    removeClass,
    addStudentToClass,
    updateStudentInClass,
    removeStudentFromClass,
    showToast,
  } = useGuruData();

  return (
    <KelasSiswaView
      classes={classes}
      onSaveClass={saveClass}
      onDeleteClass={removeClass}
      onAddStudent={addStudentToClass}
      onUpdateStudent={updateStudentInClass}
      onDeleteStudent={removeStudentFromClass}
      onNotify={showToast}
    />
  );
}
