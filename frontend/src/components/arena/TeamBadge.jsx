import { resolveTeamToken } from '../../theme/tokens';

export default function TeamBadge({ tim, compact = false }) {
  const token = resolveTeamToken(tim);

  return (
    <span
      className={`arena-team-badge ${compact ? 'arena-team-badge--compact' : ''}`}
      style={{ backgroundColor: token.bg, color: token.fg }}
    >
      {compact ? token.nama : `Tim ${token.nama}`}
    </span>
  );
}
