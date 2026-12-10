import { useEffect, useState } from 'react';
import { useGuruData } from '../context/GuruDataContext';
import { ambilLaporan } from '../services/api';

export default function LaporanView({ onNotify }) {
  const { classes, quizzes } = useGuruData();
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedQuizId, setSelectedQuizId] = useState('semua');
  const [report, setReport] = useState(null);
  const [loadedKey, setLoadedKey] = useState('');
  const [error, setError] = useState('');
  const [reviewQuestion, setReviewQuestion] = useState(null);
  const [reviewedIds, setReviewedIds] = useState([]);

  const activeClassId =
    selectedClassId || (classes[0]?.id ? String(classes[0].id) : '');
  const activeClassObj = classes.find((c) => String(c.id) === String(activeClassId));
  const selectedClass = activeClassObj?.name || 'Kelas';
  const activeQuizObj = quizzes.find((q) => String(q.id) === String(selectedQuizId));
  const selectedQuiz = activeQuizObj?.title || 'Semua kuis';

  const requestKey = `${activeClassId}:${selectedQuizId}`;
  const loading = Boolean(activeClassId) && loadedKey !== requestKey;

  useEffect(() => {
    if (!activeClassId) return undefined;

    let active = true;

    ambilLaporan({
      kelasId: Number(activeClassId),
      kuisId: selectedQuizId === 'semua' ? undefined : Number(selectedQuizId),
    })
      .then((data) => {
        if (!active) return;
        setReport(data);
        setError('');
        setLoadedKey(requestKey);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Gagal memuat data laporan');
        setLoadedKey(requestKey);
      });

    return () => {
      active = false;
    };
  }, [activeClassId, selectedQuizId, requestKey]);

  if (loading && !report) {
    return (
      <div className="laporan-page">
        <div className="api-status-banner api-status-banner--loading">Memuat laporan kelas...</div>
      </div>
    );
  }

  if (error && !report) {
    return (
      <div className="laporan-page">
        <div className="api-status-banner api-status-banner--error" role="alert">
          {error}
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="laporan-page">
        <div className="api-status-banner api-status-banner--loading">
          Belum ada kelas untuk ditampilkan laporannya.
        </div>
      </div>
    );
  }

  const handleExportExcel = () => {
    const lines = [
      ['Laporan Capaian Kelas DOLAN', selectedClass, selectedQuiz].join(','),
      '',
      ['Level Bloom', 'Akurasi (%)'].join(','),
      ...report.bloomLevels.map((b) => [b.level, `${b.percent}%`].join(',')),
      '',
      ['Soal', 'Bloom', 'Benar (%)', 'Keterangan'].join(','),
      ...report.hardestQuestions.map((q) =>
        [`"${q.prompt.replaceAll('"', '""')}"`, q.bloom, `${q.correctRate}%`, `"${q.topDistractor}"`].join(',')
      ),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `laporan-${selectedClass.toLowerCase().replaceAll(' ', '-')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    onNotify?.(`Laporan ${selectedClass} diekspor ke Excel/CSV`);
  };

  const handleExportPdf = () => {
    onNotify?.(`Menyiapkan ekspor PDF laporan ${selectedClass}`);
    window.print();
  };

  const handleMarkReviewed = (id) => {
    setReviewedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setReviewQuestion(null);
    onNotify?.('Soal ditandai sudah ditinjau');
  };

  return (
    <div className="laporan-page">
      {/* Header */}
      <header className="laporan-header">
        <div>
          <h1 className="laporan-header__title">Laporan</h1>
          <p className="laporan-header__subtitle">
            Capaian kelas per level Bloom, dari semua sesi yang sudah selesai.
          </p>
        </div>

        <div className="laporan-header__actions">
          <button type="button" className="btn-export-excel" onClick={handleExportExcel}>
            Ekspor Excel
          </button>
          <button type="button" className="btn-export-pdf" onClick={handleExportPdf}>
            Ekspor PDF
          </button>
        </div>
      </header>

      {/* Filter Bar */}
      <section className="laporan-filters" aria-label="Filter laporan">
        <label className="laporan-filter-field">
          <span>Kelas</span>
          <select value={activeClassId} onChange={(e) => setSelectedClassId(e.target.value)}>
            {classes.map((cls) => (
              <option key={cls.id} value={String(cls.id)}>
                {cls.name}
              </option>
            ))}
          </select>
        </label>

        <label className="laporan-filter-field">
          <span>Kuis</span>
          <select value={selectedQuizId} onChange={(e) => setSelectedQuizId(e.target.value)}>
            <option value="semua">Semua kuis</option>
            {quizzes.map((qz) => (
              <option key={qz.id} value={String(qz.id)}>
                {qz.title}
              </option>
            ))}
          </select>
        </label>
      </section>

      {/* 4 KPI Cards */}
      <section className="laporan-kpi-grid" aria-label="Ringkasan capaian">
        {report.kpis.map((kpi) => (
          <article key={kpi.id} className="laporan-kpi-card">
            <div className="laporan-kpi-card__label">{kpi.label}</div>
            <div className="laporan-kpi-card__value">{kpi.value}</div>
            <div className={`laporan-kpi-card__sub laporan-kpi-card__sub--${kpi.tone}`}>
              {kpi.subtext}
            </div>
          </article>
        ))}
      </section>

      {/* Middle 2-Column Grid */}
      <section className="laporan-mid-grid">
        {/* Bloom Chart Card */}
        <article className="laporan-card">
          <h2 className="laporan-card__title">{report.chartTitle}</h2>
          <p className="laporan-card__sub">
            Persentase jawaban benar per level Bloom, {selectedClass} · {selectedQuiz}
          </p>

          <div className="bloom-chart" role="img" aria-label="Grafik akurasi per level Bloom">
            {report.bloomLevels.map((item) => {
              const isLow = item.percent < 60 || item.level === 'C4' || item.level === 'C5';
              return (
                <div key={item.level} className="bloom-bar-col">
                  <span className="bloom-bar-col__pct">{item.percent}%</span>
                  <div className="bloom-bar-track">
                    <div
                      className={`bloom-bar-fill ${isLow ? 'bloom-bar-fill--orange' : 'bloom-bar-fill--blue'}`}
                      style={{ height: `${item.percent}%` }}
                    />
                  </div>
                  <span className="bloom-bar-col__label">{item.level}</span>
                </div>
              );
            })}
          </div>

          <div className="laporan-advice-box">{report.recommendation}</div>
        </article>

        {/* Students At Risk Card */}
        <article className="laporan-card">
          <h2 className="laporan-card__title">Siswa perlu perhatian</h2>

          <div className="student-risk-list">
            {report.studentsAtRisk.map((student) => (
              <div key={student.id} className="student-risk-row">
                <div className="student-risk-row__left">
                  <div className="student-avatar" aria-hidden="true">
                    {student.initials}
                  </div>
                  <div className="student-risk-row__info">
                    <div className="student-risk-row__name">{student.name}</div>
                    <div className="student-risk-row__reason">{student.reason}</div>
                  </div>
                </div>
                <div
                  className={`student-risk-row__score ${
                    student.isMissing ? 'student-risk-row__score--muted' : ''
                  }`}
                >
                  {student.score}
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      {/* Hardest Questions Card */}
      <section className="laporan-card" aria-label="Soal paling sulit">
        <h2 className="laporan-card__title laporan-card__title--table">Soal paling sulit</h2>

        <div className="hardest-table-wrap">
          <table className="hardest-table">
            <thead>
              <tr>
                <th>Soal</th>
                <th>Bloom</th>
                <th>Benar</th>
                <th>Pengecoh terbanyak</th>
                <th aria-label="Aksi" />
              </tr>
            </thead>
            <tbody>
              {report.hardestQuestions.map((item) => {
                const isReviewed = reviewedIds.includes(item.id);
                return (
                  <tr key={item.id}>
                    <td className="hardest-table__prompt">{item.prompt}</td>
                    <td className="hardest-table__bloom">{item.bloom}</td>
                    <td>
                      <span
                        className={`hardest-rate ${
                          item.correctRate < 40 ? 'hardest-rate--red' : 'hardest-rate--orange'
                        }`}
                      >
                        {item.correctRate}%
                      </span>
                    </td>
                    <td className="hardest-table__distractor">{item.topDistractor}</td>
                    <td className="hardest-table__action">
                      <button
                        type="button"
                        className="btn-review-link"
                        onClick={() => setReviewQuestion(item)}
                      >
                        {isReviewed ? 'Sudah ditinjau' : 'Tinjau soal'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {reviewQuestion && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="review-modal-title">
          <div className="modal-card">
            <div className="modal-header">
              <h3 id="review-modal-title" className="modal-title">
                Tinjau soal · Level {reviewQuestion.bloom}
              </h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setReviewQuestion(null)}
                aria-label="Tutup"
              >
                ×
              </button>
            </div>

            <div className="review-detail">
              <p className="review-detail__prompt">{reviewQuestion.prompt}</p>
              <div className="review-detail__stats">
                <div>
                  <span>Akurasi kelas</span>
                  <strong>{reviewQuestion.correctRate}%</strong>
                </div>
                <div>
                  <span>Pengecoh terbanyak</span>
                  <strong>{reviewQuestion.topDistractor}</strong>
                </div>
              </div>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setReviewQuestion(null)}
              >
                Tutup
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => handleMarkReviewed(reviewQuestion.id)}
              >
                Tandai sudah ditinjau
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
