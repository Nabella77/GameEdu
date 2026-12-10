import { useState } from 'react';
import { TEAM_OPTIONS, TEAM_STYLES } from '../data/dashboardData';
import { ClassModal, ImportStudentsModal, StudentModal } from './Modals';

export default function KelasSiswaView({
  classes,
  onSaveClass,
  onDeleteClass,
  onAddStudent,
  onUpdateStudent,
  onDeleteStudent,
  onNotify,
}) {
  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id || null);
  const [classModal, setClassModal] = useState({ open: false, editing: null });
  const [studentModal, setStudentModal] = useState({ open: false, editing: null });
  const [importModalOpen, setImportModalOpen] = useState(false);

  const activeClass =
    classes.find((c) => c.id === selectedClassId) || classes[0] || null;

  const handleSaveClass = async (savedClass) => {
    const isEdit = Boolean(classModal.editing);
    try {
      const saved = await onSaveClass(savedClass, isEdit);
      setSelectedClassId(saved.id);
      setClassModal({ open: false, editing: null });
      onNotify(
        isEdit ? `Kelas ${saved.name} diperbarui` : `Kelas ${saved.name} ditambahkan`
      );
    } catch (err) {
      onNotify(err.message || 'Gagal menyimpan kelas');
    }
  };

  const handleDeleteClass = async () => {
    if (!activeClass || !onDeleteClass) return;
    try {
      const deletedName = activeClass.name;
      await onDeleteClass(activeClass.id);
      setSelectedClassId(null);
      onNotify(`Kelas ${deletedName} dihapus`);
    } catch (err) {
      onNotify(err.message || 'Gagal menghapus kelas');
    }
  };

  const handleSaveStudent = async (savedStudent) => {
    if (!activeClass) return;
    const isEdit = Boolean(studentModal.editing);

    try {
      const saved = isEdit
        ? await onUpdateStudent(activeClass.id, studentModal.editing.id, savedStudent)
        : await onAddStudent(activeClass.id, savedStudent);
      setStudentModal({ open: false, editing: null });
      onNotify(
        isEdit
          ? `Data ${saved.name} diperbarui`
          : `${saved.name} ditambahkan ke ${activeClass.name}`
      );
    } catch (err) {
      onNotify(err.message || 'Gagal menyimpan data siswa');
    }
  };

  const handleDeleteStudent = async (student) => {
    if (!activeClass) return;
    try {
      await onDeleteStudent(activeClass.id, student.id);
      onNotify(`${student.name} dihapus dari ${activeClass.name}`);
    } catch (err) {
      onNotify(err.message || 'Gagal menghapus siswa');
    }
  };

  const handleShuffleTeams = async () => {
    if (!activeClass || activeClass.roster.length === 0) return;

    const shuffledTeams = [...TEAM_OPTIONS].sort(() => Math.random() - 0.5);
    const indices = activeClass.roster.map((_, i) => i).sort(() => Math.random() - 0.5);

    try {
      await Promise.all(
        indices.map((rosterIdx, orderIdx) => {
          const student = activeClass.roster[rosterIdx];
          const nextTeam = shuffledTeams[orderIdx % shuffledTeams.length];
          return onUpdateStudent(activeClass.id, student.id, {
            ...student,
            team: nextTeam,
          });
        })
      );
      onNotify(`Tim default diacak rata dan disimpan untuk ${activeClass.name}`);
    } catch (err) {
      onNotify(err.message || 'Gagal mengacak tim siswa');
    }
  };

  const handleImportStudents = async (importedRows) => {
    if (!activeClass || importedRows.length === 0) return;

    let successCount = 0;
    let lastError = '';
    for (const row of importedRows) {
      try {
        await onAddStudent(activeClass.id, row);
        successCount += 1;
      } catch (err) {
        lastError = err.message;
      }
    }

    setImportModalOpen(false);
    if (successCount > 0) {
      onNotify(`${successCount} siswa diimpor ke ${activeClass.name}`);
    } else if (lastError) {
      onNotify(lastError);
    }
  };

  return (
    <div className="kelas-page">
      <header className="kelas-page__header">
        <h1 className="kelas-page__title">Kelas & siswa</h1>
        <p className="kelas-page__subtitle">
          Siswa bergabung ke kelas dengan kode kelas. Tim default dipakai otomatis di Rebut Sawah.
        </p>
      </header>

      <div className="kelas-layout">
        {/* Left column: Kelas saya */}
        <aside className="kelas-list-panel" aria-label="Daftar kelas saya">
          <div className="kelas-list-panel__header">
            <h2 className="kelas-list-panel__title">Kelas saya</h2>
            <button
              type="button"
              className="btn-kelas-primary"
              onClick={() => setClassModal({ open: true, editing: null })}
            >
              + Kelas
            </button>
          </div>

          <div className="kelas-cards">
            {classes.length === 0 ? (
              <p className="kelas-detail-card__meta">Belum ada kelas. Klik + Kelas untuk membuat.</p>
            ) : (
              classes.map((cls) => {
                const isSelected = activeClass?.id === cls.id;
                return (
                  <button
                    key={cls.id}
                    type="button"
                    className={`kelas-item-card ${isSelected ? 'kelas-item-card--active' : ''}`}
                    onClick={() => setSelectedClassId(cls.id)}
                  >
                    <div className="kelas-item-card__top">
                      <span className="kelas-item-card__name">{cls.name}</span>
                      <span className="kelas-item-card__count">{cls.students} siswa</span>
                    </div>
                    <div className="kelas-item-card__code">
                      Kode bergabung: <strong>{cls.joinCode}</strong>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Right column: Selected class detail & students table */}
        {activeClass && (
          <section className="kelas-detail-card" aria-label={`Detail kelas ${activeClass.name}`}>
            <div className="kelas-detail-card__header">
              <h2 className="kelas-detail-card__title">{activeClass.name}</h2>
              <p className="kelas-detail-card__meta">
                Tahun ajaran {activeClass.subject} · {activeClass.students} siswa · Kode bergabung{' '}
                <strong>{activeClass.joinCode}</strong>
              </p>

              <div className="kelas-detail-card__actions">
                <button
                  type="button"
                  className="btn-kelas-outline"
                  onClick={() => setClassModal({ open: true, editing: activeClass })}
                >
                  Edit kelas
                </button>
                {activeClass.roster.length === 0 && (
                  <button
                    type="button"
                    className="btn-row-delete"
                    onClick={handleDeleteClass}
                  >
                    Hapus kelas
                  </button>
                )}
                <button
                  type="button"
                  className="btn-kelas-outline"
                  onClick={() => setImportModalOpen(true)}
                >
                  Impor CSV
                </button>
                <button
                  type="button"
                  className="btn-kelas-outline"
                  onClick={handleShuffleTeams}
                >
                  Bagi tim acak
                </button>
                <button
                  type="button"
                  className="btn-kelas-primary"
                  onClick={() => setStudentModal({ open: true, editing: null })}
                >
                  + Tambah siswa
                </button>
              </div>
            </div>

            <div className="student-table-wrap">
              <table className="student-table">
                <thead>
                  <tr>
                    <th scope="col" className="col-no">No</th>
                    <th scope="col">Nama</th>
                    <th scope="col">NIS</th>
                    <th scope="col">Tim default</th>
                    <th scope="col">Akun</th>
                    <th scope="col" className="col-actions">
                      <span className="sr-only">Aksi</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {activeClass.roster.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="student-table__empty">
                        Belum ada data siswa di kelas ini. Klik{' '}
                        <strong>+ Tambah siswa</strong> atau <strong>Impor CSV</strong>.
                      </td>
                    </tr>
                  ) : (
                    activeClass.roster.map((student, index) => {
                      const teamStyle = TEAM_STYLES[student.team] || TEAM_STYLES.Komering;
                      const isActive = student.status === 'Aktif';
                      return (
                        <tr key={student.id}>
                          <td className="col-no">{index + 1}</td>
                          <td className="student-table__name">{student.name}</td>
                          <td className="student-table__nis">{student.nis}</td>
                          <td>
                            <span
                              className="team-pill"
                              style={{ backgroundColor: teamStyle.bg, color: teamStyle.color }}
                            >
                              {student.team}
                            </span>
                          </td>
                          <td>
                            <span className={isActive ? 'status-active' : 'status-pending'}>
                              {student.status}
                            </span>
                          </td>
                          <td className="col-actions">
                            <div className="student-actions">
                              <button
                                type="button"
                                className="btn-row-edit"
                                onClick={() => setStudentModal({ open: true, editing: student })}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="btn-row-delete"
                                onClick={() => handleDeleteStudent(student)}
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
        )}
      </div>

      {classModal.open && (
        <ClassModal
          editingClass={classModal.editing}
          onClose={() => setClassModal({ open: false, editing: null })}
          onSave={handleSaveClass}
        />
      )}

      {studentModal.open && (
        <StudentModal
          editingStudent={studentModal.editing}
          classNameLabel={activeClass?.name || ''}
          onClose={() => setStudentModal({ open: false, editing: null })}
          onSave={handleSaveStudent}
        />
      )}

      {importModalOpen && activeClass && (
        <ImportStudentsModal
          classNameLabel={activeClass.name}
          onClose={() => setImportModalOpen(false)}
          onImport={handleImportStudents}
        />
      )}
    </div>
  );
}
