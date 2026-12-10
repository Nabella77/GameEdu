import SawahPlot from './SawahPlot';
import TeamBadge from './TeamBadge';

export default function SawahBoard({
  plots = [],
  timGiliran = 'A',
  selectedPlotId = null,
  onPickPlot,
}) {
  return (
    <section className="sawah-board-card" aria-label="Papan Rebut Sawah 5x5">
      <div className="sawah-board-card__header">
        <div>
          <h2 className="sawah-board-card__title">Papan Rebut Sawah (5 × 5)</h2>
          <p className="sawah-board-card__sub">
            Klik petak untuk merebut wilayah setelah tim menjawab benar.
          </p>
        </div>
        <div className="sawah-board-card__turn">
          <span>Giliran:</span>
          <TeamBadge tim={timGiliran} />
        </div>
      </div>

      <div className="sawah-grid">
        {plots.map((plot) => (
          <SawahPlot
            key={plot.id}
            plot={plot}
            selected={selectedPlotId === plot.id}
            onPick={onPickPlot}
          />
        ))}
      </div>
    </section>
  );
}
