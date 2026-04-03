import { useState, useEffect } from 'react';
import { QrCode, ScanLine, XCircle, CheckCircle, Wifi, MonitorPlay } from 'lucide-react';
import apiClient from '../../api/apiClient';

// ─── Design Tokens ──────────────────────────────────────────────────
const C = {
  appBg:     '#0B1120',
  border:    '#1E293B',
  cyan:      '#00C9A7',
  textMuted: '#94A3B8',
  textBody:  '#CBD5E1',
  textHead:  '#FFFFFF',
  card:      '#0F1929',
};

interface ScanEvent {
  id: number;
  time: string;
  employee: string;
  status: 'Success' | 'Failed';
  message: string;
}

export function QRAttendanceMonitor() {
  const [active, setActive] = useState(false);
  const [scans, setScans] = useState<ScanEvent[]>([]);

  useEffect(() => {
    // Generate mock live scans
    if (!active) return;
    const interval = setInterval(() => {
      if (Math.random() > 0.7) {
        const isSuccess = Math.random() > 0.1;
        const newScan: ScanEvent = {
          id: Date.now(),
          time: new Date().toLocaleTimeString('en-US', { hour12: false }),
          employee: `EMP-${Math.floor(Math.random() * 1000).toString().padStart(4, '0')}`,
          status: isSuccess ? 'Success' : 'Failed',
          message: isSuccess ? 'Checked in successfully' : 'Invalid QR code',
        };
        setScans(prev => [newScan, ...prev].slice(0, 10)); // Keep last 10
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [active]);

  const stats = [
    { label: 'Active Sessions', value: active ? 1 : 0, icon: MonitorPlay, color: C.cyan, bg: 'rgba(0,201,167,0.1)' },
    { label: 'Scans Today', value: scans.filter(s => s.status === 'Success').length + 84, icon: ScanLine, color: '#06B6D4', bg: 'rgba(6,182,212,0.1)' },
    { label: 'Failed Scans', value: scans.filter(s => s.status === 'Failed').length + 2, icon: XCircle, color: '#EF4444', bg: 'rgba(239,68,68,0.1)' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold" style={{ color: C.textHead }}>QR Attendance Monitor</h1>
          <p className="text-[14px]" style={{ color: C.textMuted }}>Live view of team check-ins via QR kiosks.</p>
        </div>
        <button
          onClick={() => setActive(!active)}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-[14px] font-bold transition-all shadow-lg hover:opacity-90 active:scale-95"
          style={{ background: active ? '#EF4444' : C.cyan, color: '#0B1120' }}
        >
          {active ? 'Stop Kiosk Session' : 'Start Kiosk Session'}
        </button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {stats.map(s => (
          <div key={s.label} className="flex items-center gap-4 p-5 rounded-2xl" style={{ background: C.card }}>
            <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ background: s.bg }}>
              <s.icon className="w-6 h-6" style={{ color: s.color }} strokeWidth={1.8} />
            </div>
            <div>
              <div className="text-[13px] font-medium uppercase tracking-wide" style={{ color: C.textMuted }}>{s.label}</div>
              <div className="text-[26px] font-bold leading-none mt-1" style={{ color: C.textHead }}>{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: QR Display Kiosk */}
        <div className="rounded-2xl p-8 flex flex-col items-center justify-center min-h-[400px] relative overflow-hidden" style={{ background: C.card }}>
          {active && (
            <div className="absolute top-6 left-6 flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: C.cyan }} />
                <span className="relative inline-flex rounded-full h-3 w-3" style={{ background: C.cyan }} />
              </span>
              <span className="text-[13px] font-bold uppercase tracking-widest" style={{ color: C.cyan }}>Live Sync Active</span>
            </div>
          )}

          <div
            className={`w-64 h-64 rounded-3xl flex items-center justify-center transition-all duration-500 mb-8 ${active ? 'shadow-[0_0_40px_rgba(0,201,167,0.2)]' : 'opacity-40'}`}
            style={{ background: active ? '#FFFFFF' : 'transparent', border: active ? 'none' : `2px dashed ${C.border}` }}
          >
            {active ? (
              <QrCode className="w-48 h-48 text-[#0B1120]" strokeWidth={1} />
            ) : (
              <div className="text-center">
                <QrCode className="w-16 h-16 mx-auto mb-3" style={{ color: C.textMuted }} strokeWidth={1.5} />
                <p className="text-[14px] font-medium" style={{ color: C.textMuted }}>Session Inactive</p>
              </div>
            )}
          </div>
          <h2 className="text-[22px] font-bold mb-2" style={{ color: C.textHead }}>
            {active ? 'Scan to Check-in' : 'Kiosk is Offline'}
          </h2>
          <p className="text-[14px] text-center max-w-[280px]" style={{ color: C.textMuted }}>
            {active ? 'Use your employee mobile app to scan this code.' : 'Click "Start Kiosk Session" above to display the active QR code.'}
          </p>
        </div>

        {/* Right: Live Feed Pipeline */}
        <div className="rounded-2xl flex flex-col" style={{ background: C.card }}>
          <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4" style={{ borderBottom: `1px solid ${C.border}` }}>
            <h2 className="text-[16px] font-bold flex items-center gap-2" style={{ color: C.textHead }}>
              <Wifi className="w-5 h-5" style={{ color: active ? C.cyan : C.textMuted }} />
              Real-time Scan Feed
            </h2>
            <span className="text-[13px]" style={{ color: C.textMuted }}>Monitoring {active ? 'On' : 'Off'}</span>
          </div>

          <div className="p-2 flex-1 overflow-y-auto max-h-[400px]">
            {scans.length === 0 ? (
              <div className="h-full flex items-center justify-center flex-col text-center p-8">
                <ScanLine className="w-12 h-12 mb-4 opacity-20" style={{ color: C.textMuted }} />
                <p className="text-[14px]" style={{ color: C.textMuted }}>Waiting for scans...</p>
              </div>
            ) : (
              <div className="space-y-1 p-2">
                {scans.map((s, i) => (
                  <div
                    key={s.id}
                    className="animate-in slide-in-from-right-4 fade-in duration-300 flex items-center justify-between p-4 rounded-xl"
                    style={{ background: i === 0 ? 'rgba(255,255,255,0.03)' : 'transparent' }}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: s.status === 'Success' ? 'rgba(0,201,167,0.1)' : 'rgba(239,68,68,0.1)' }}>
                        {s.status === 'Success' ? <CheckCircle className="w-5 h-5" style={{ color: C.cyan }} /> : <XCircle className="w-5 h-5" style={{ color: '#EF4444' }} />}
                      </div>
                      <div>
                        <div className="font-bold text-[14px]" style={{ color: C.textHead }}>{s.employee}</div>
                        <div className="text-[12px] mt-0.5" style={{ color: C.textMuted }}>{s.message}</div>
                      </div>
                    </div>
                    <div className="font-mono text-[13px] font-bold" style={{ color: C.textBody }}>{s.time}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
