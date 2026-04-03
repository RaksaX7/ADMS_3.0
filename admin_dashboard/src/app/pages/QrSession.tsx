import { QrCode, Scan, Wifi, Clock } from 'lucide-react';

const CARD_BG = '#161B22';
const BORDER  = '#1C2333';

export function QrSession() {
  const sessionCode = 'ADMS-' + Math.random().toString(36).slice(2, 8).toUpperCase();

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-white text-xl lg:text-[22px] font-bold tracking-tight">QR Session</h2>
          <p className="text-[13px] mt-1 font-medium" style={{ color: '#4a7aa0' }}>
            Generate and manage QR codes for employee attendance check-in.
          </p>
        </div>
        <button
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-semibold transition-all hover:brightness-110"
          style={{ background: 'rgba(48,213,200,0.1)', color: '#30D5C8', border: '1px solid rgba(48,213,200,0.25)' }}
        >
          <QrCode className="w-4 h-4" strokeWidth={1.8} />
          Generate New QR
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { label: 'Active Sessions',  value: '1',  icon: Wifi,  color: '#30D5C8' },
          { label: 'Scans Today',      value: '—',  icon: Scan,  color: '#A855F7' },
          { label: 'Last Scan',        value: '—',  icon: Clock, color: '#F59E0B' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="rounded-2xl p-5"
            style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${color}18` }}>
                <Icon className="w-4 h-4" style={{ color }} strokeWidth={1.8} />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: '#4a7aa0' }}>{label}</span>
            </div>
            <p className="text-white text-[28px] font-bold leading-none">{value}</p>
          </div>
        ))}
      </div>

      {/* QR Code Display */}
      <div
        className="rounded-2xl p-8 flex flex-col items-center justify-center text-center"
        style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}
      >
        {/* Simulated QR */}
        <div
          className="w-48 h-48 rounded-2xl flex items-center justify-center mb-6"
          style={{ background: 'rgba(48,213,200,0.08)', border: '2px solid rgba(48,213,200,0.25)' }}
        >
          <QrCode className="w-24 h-24" style={{ color: '#30D5C8' }} strokeWidth={0.8} />
        </div>

        <p className="text-white text-[15px] font-bold mb-1">Today's Attendance QR Code</p>
        <p className="text-[12px] mb-4" style={{ color: '#4a7aa0' }}>
          Employees scan this code to mark their attendance
        </p>

        <div
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg mb-6"
          style={{ background: 'rgba(48,213,200,0.08)', border: '1px solid rgba(48,213,200,0.2)' }}
        >
          <span className="text-[13px] font-mono font-bold" style={{ color: '#30D5C8' }}>{sessionCode}</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-semibold"
            style={{ background: 'rgba(48,213,200,0.1)', color: '#30D5C8', border: '1px solid rgba(48,213,200,0.25)' }}
          >
            <QrCode className="w-4 h-4" strokeWidth={1.8} />
            Download QR
          </button>
          <button
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-semibold"
            style={{ background: '#0D1117', color: '#94a3b8', border: `1px solid ${BORDER}` }}
          >
            <Scan className="w-4 h-4" strokeWidth={1.8} />
            View Scans
          </button>
        </div>
      </div>
    </div>
  );
}
