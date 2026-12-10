import { resolveTeamToken } from '../../theme/tokens';

export default function SawahPlot({ plot, selected = false, onPick }) {
  const ownerToken = plot.timPemilik ? resolveTeamToken(plot.timPemilik) : null;

  return (
    <button
      type="button"
      className={`sawah-plot ${ownerToken ? 'sawah-plot--owned' : ''} ${
        selected ? 'sawah-plot--selected' : ''
      }`}
      style={
        ownerToken
          ? { backgroundColor: ownerToken.bg, color: ownerToken.fg, borderColor: ownerToken.fg }
          : undefined
      }
      onClick={() => onPick?.(plot.id)}
      title={`Baris ${plot.baris}, Kolom ${plot.kolom} · ${plot.nilai} pts`}
    >
      <span className="sawah-plot__coords">
        {plot.baris},{plot.kolom}
      </span>
      <span className="sawah-plot__value">+{plot.nilai}</span>
      <span className="sawah-plot__owner">
        {ownerToken ? ownerToken.nama : 'Kosong'}
      </span>
    </button>
  );
}
