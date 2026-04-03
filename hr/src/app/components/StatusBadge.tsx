const statusConfig: Record<string, { bg: string; text: string; border: string; dot: string }> = {
  Present:    { bg: 'rgba(74,222,128,0.10)',   text: '#4ade80', border: 'rgba(74,222,128,0.25)',   dot: '#4ade80' },
  Late:       { bg: 'rgba(251,191,36,0.10)',   text: '#fbbf24', border: 'rgba(251,191,36,0.25)',   dot: '#fbbf24' },
  Absent:     { bg: 'rgba(248,113,113,0.10)',  text: '#f87171', border: 'rgba(248,113,113,0.25)',  dot: '#f87171' },
  Leave:      { bg: 'rgba(192,132,252,0.10)',  text: '#c084fc', border: 'rgba(192,132,252,0.25)',  dot: '#c084fc' },
  'On Leave': { bg: 'rgba(192,132,252,0.10)',  text: '#c084fc', border: 'rgba(192,132,252,0.25)',  dot: '#c084fc' },
  Pending:    { bg: 'rgba(251,191,36,0.10)',   text: '#fbbf24', border: 'rgba(251,191,36,0.25)',   dot: '#fbbf24' },
  PENDING:    { bg: 'rgba(251,191,36,0.10)',   text: '#fbbf24', border: 'rgba(251,191,36,0.25)',   dot: '#fbbf24' },
  Approved:   { bg: 'rgba(74,222,128,0.10)',   text: '#4ade80', border: 'rgba(74,222,128,0.25)',   dot: '#4ade80' },
  APPROVED:   { bg: 'rgba(74,222,128,0.10)',   text: '#4ade80', border: 'rgba(74,222,128,0.25)',   dot: '#4ade80' },
  Rejected:   { bg: 'rgba(248,113,113,0.10)',  text: '#f87171', border: 'rgba(248,113,113,0.25)',  dot: '#f87171' },
  REJECTED:   { bg: 'rgba(248,113,113,0.10)',  text: '#f87171', border: 'rgba(248,113,113,0.25)',  dot: '#f87171' },
  Active:     { bg: 'rgba(74,222,128,0.10)',   text: '#4ade80', border: 'rgba(74,222,128,0.25)',   dot: '#4ade80' },
  Inactive:   { bg: 'rgba(100,116,139,0.10)',  text: '#64748b', border: 'rgba(100,116,139,0.25)',  dot: '#64748b' },
};

interface StatusBadgeProps {
  status: string;
  showDot?: boolean;
}

export function StatusBadge({ status, showDot = false }: StatusBadgeProps) {
  const cfg = statusConfig[status] ?? statusConfig['Active'];
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
      style={{
        background: cfg.bg,
        color: cfg.text,
      }}
    >
      {showDot && <span className="w-1.5 h-1.5 rounded-full" style={{ background: cfg.dot }} />}
      {status}
    </span>
  );
}
