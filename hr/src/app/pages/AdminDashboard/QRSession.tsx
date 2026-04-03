import { useState, useEffect } from 'react';
import { QrCode, Users, Clock, Play, Square, CheckCircle, XCircle, UserCheck, RefreshCw, Wifi, ChevronDown } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { StatCard } from '../../components/StatCard';
import { qrSessionsApi } from '../../api/apiClient';
import { adminApi } from '../../api/adminApi';

const C = { card: '#0a101f', border: '#1a2236', textM: '#64748b', textB: '#94a3b8', textH: '#f1f5f9', cyan: '#0dc4c4', green: '#22c55e', red: '#ef4444', purple: '#a78bfa' };

export function QRSession() {
  const [active, setActive] = useState(false);
  const [sessionData, setSessionData] = useState<any>(null);
  const [timeLeft, setTimeLeft] = useState<string>('15:00');
  const [liveAttendance, setLiveAttendance] = useState<any[]>([]);
  const [qrStats, setQrStats] = useState<any>({ total_sessions: 0, today_scans: 0, avg_duration: '0 min', recent_sessions: [] });
  const [isAutoRefresh, setIsAutoRefresh] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionType, setSessionType] = useState<'check-in' | 'check-out'>('check-in');

  const fetchLiveAttendance = async () => {
    try {
      const data = await adminApi.getActivities();
      // Only set if we actually have data (backend might return sample data or [], we want to keep it fresh)
      setLiveAttendance(data || []);
      
      const stats = await adminApi.getQRStats();
      setQrStats(stats);
    } catch (err) {
      console.warn('Failed to fetch live attendance stats', err);
    }
  };

  useEffect(() => {
    fetchLiveAttendance();
    
    let reconnectTimer: any;
    let ws: WebSocket;
    
    const connectWS = () => {
      if (!isAutoRefresh) return;

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      ws = new WebSocket(`${protocol}//${window.location.host}/ws/attendance/`);
      
      ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          const newEntry = {
            name: payload.name,
            time: payload.time ? payload.time.substring(0, 5) : '', 
            check_out_time: payload.check_out_time ? payload.check_out_time.substring(0, 5) : '',
            work_hours: payload.work_hours || '',
            status: payload.status || 'Present',
            department: payload.department || 'General',
          };
          
          setLiveAttendance(prev => {
            return [newEntry, ...prev.filter(e => e.name !== newEntry.name)];
          });
        } catch (err) {
          console.error('Error parsing WS message', err);
        }
      };

      ws.onclose = () => {
        console.log('WebSocket disconnected, reconnecting...');
        reconnectTimer = setTimeout(connectWS, 3000);
      };
    };
    
    connectWS();
    
    return () => {
      clearTimeout(reconnectTimer);
      if (ws) ws.close();
    };
  }, [isAutoRefresh]);

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    await fetchLiveAttendance();
    setTimeout(() => setIsRefreshing(false), 600);
  };

  useEffect(() => {
    let timer: any;
    if (active && sessionData?.expires_at) {
      timer = setInterval(() => {
        const now = new Date().getTime();
        const expires = new Date(sessionData.expires_at).getTime();
        const diff = expires - now;

        if (diff <= 0) {
          clearInterval(timer);
          setActive(false);
          setSessionData(null);
          qrSessionsApi.end(sessionData.session_id).catch(() => {});
        } else {
          const m = Math.floor(diff / 60000);
          const s = Math.floor((diff % 60000) / 1000);
          setTimeLeft(`${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);
        }
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [active, sessionData]);

  const handleToggleSession = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      if (active && sessionData) {
        await qrSessionsApi.end(sessionData.session_id);
        setActive(false);
        setSessionData(null);
        setIsLoading(false);
      } else {
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            async (pos) => {
              try {
                const data = await qrSessionsApi.create(sessionType, pos.coords.latitude, pos.coords.longitude);
                setSessionData(data);
                setActive(true);
              } catch (err) {
                console.error('Failed to toggle session', err);
              } finally {
                setIsLoading(false);
              }
            },
            async (err) => {
              console.warn('Geolocation failed or denied, falling back to default location.', err);
              try {
                const data = await qrSessionsApi.create(sessionType);
                setSessionData(data);
                setActive(true);
              } catch (e) {
                 console.error('Failed to toggle session fallback', e);
              } finally {
                setIsLoading(false);
              }
            },
            { enableHighAccuracy: true, timeout: 10000 }
          );
        } else {
          const data = await qrSessionsApi.create(sessionType);
          setSessionData(data);
          setActive(true);
          setIsLoading(false);
        }
      }
    } catch (err) {
      console.error('Failed to toggle session', err);
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-[28px] font-bold" style={{ color: C.textH }}>QR Session</h2>
        <p className="text-[14px] mt-1" style={{ color: C.textM }}>Generate QR codes for employee attendance check-in</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="TOTAL SESSIONS" value={qrStats.total_sessions}  icon={QrCode} accent="cyan" />
        <StatCard title="TODAY'S SCANS"  value={qrStats.today_scans}  icon={Users}  accent="emerald" />
        <StatCard title="AVG DURATION"   value={qrStats.avg_duration} icon={Clock}  accent="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* QR Panel */}
        <div className="rounded-2xl p-6 space-y-4" style={{ background: C.card, border: `1px solid rgba(255,255,255,0.06)` }}>
          <div className="mb-6 flex items-start justify-between">
            <div>
              <h3 className="text-[16px] font-bold" style={{ color: C.textH }}>Active QR Code</h3>
              <p className="text-[13px] mt-0.5 font-medium" style={{ color: C.textM }}>Employees scan this QR to mark attendance</p>
            </div>
            
            <div className="relative">
              <select
                value={sessionType}
                onChange={(e) => setSessionType(e.target.value as any)}
                disabled={active || isLoading}
                className="appearance-none outline-none text-[13px] font-bold px-4 pt-2 pb-2 pr-10 rounded-xl"
                style={{ 
                   background: 'rgba(255,255,255,0.05)', 
                   color: active ? C.textM : C.cyan,
                   border: `1px solid ${active ? 'rgba(255,255,255,0.05)' : 'rgba(13,196,196,0.3)'}`,
                   cursor: active || isLoading ? 'not-allowed' : 'pointer'
                }}
              >
                <option value="check-in">Check-In</option>
                <option value="break-out">Break Out</option>
                <option value="break-in">Break In</option>
                <option value="check-out">Check-Out</option>
              </select>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                <ChevronDown className="w-4 h-4 opacity-50" style={{ color: active ? C.textM : C.cyan }} />
              </div>
            </div>
          </div>
          <div
            className="rounded-2xl flex flex-col items-center justify-center gap-3 py-10"
            style={{ background: 'rgba(255,255,255,0.01)', border: `1px dashed rgba(255,255,255,0.1)` }}
          >
            {active && sessionData ? (
              <>
                <div className="p-4 bg-white rounded-xl shadow-lg">
                  <QRCodeSVG 
                    value={JSON.stringify({ session_id: sessionData.session_id, token: sessionData.token })} 
                    size={160} 
                  />
                </div>
                <div className="flex flex-col items-center mt-2">
                  <p className="text-[14px] font-bold" style={{ color: C.green }}>Session Active</p>
                  <p className="text-[20px] font-mono tracking-wider font-bold mt-1" style={{ color: C.textH }}>{timeLeft}</p>
                  <p className="text-[12px] mt-1" style={{ color: C.textB }}>Scanning enabled</p>
                </div>
              </>
            ) : (
              <>
                <QrCode className="w-16 h-16 opacity-30 mt-6" style={{ color: C.textB }} strokeWidth={1.5} />
                <p className="text-[13px] font-medium mb-6" style={{ color: C.textM }}>
                  No active session
                </p>
              </>
            )}
          </div>
          <button
            onClick={handleToggleSession}
            disabled={isLoading}
            className={`w-full mt-4 py-3 rounded-xl text-[14px] font-bold flex items-center justify-center gap-2 transition-all ${isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-80'}`}
            style={{ 
              background: active ? 'rgba(239,68,68,0.1)' : 'rgba(13,196,196,0.1)', 
              color: active ? '#f87171' : '#0dc4c4',
              border: `1px solid ${active ? 'rgba(239,68,68,0.2)' : 'rgba(13,196,196,0.3)'}`
            }}
          >
            {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : active ? <><Square className="w-4 h-4 fill-current" /> End Session</> : <><Play className="w-4 h-4" /> Start Session</>}
          </button>
        </div>

        {/* Recent Sessions */}
        <div className="rounded-2xl p-6 space-y-4" style={{ background: C.card, border: `1px solid rgba(255,255,255,0.06)` }}>
          <div className="mb-6">
            <h3 className="text-[16px] font-bold" style={{ color: C.textH }}>Recent Sessions</h3>
            <p className="text-[13px] mt-0.5 font-medium" style={{ color: C.textM }}>Last 7 days of QR sessions</p>
            <style>{`
              @keyframes scanLine {
                0% { transform: translateY(-100%); }
                100% { transform: translateY(100%); }
              }
              @keyframes spin-slow {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
              }
              .animate-spin-slow {
                animation: spin-slow 8s linear infinite;
              }
            `}</style>
          </div>
          <div className="space-y-4">
            {qrStats.recent_sessions.map((s: any) => (
              <div key={s.id} className="flex items-center gap-4 py-1">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ 
                    background: !s.is_active ? 'rgba(34,197,94,0.08)' : 'rgba(13,196,196,0.08)',
                    border: `1px solid ${!s.is_active ? 'rgba(34,197,94,0.15)' : 'rgba(13,196,196,0.15)'}`
                  }}
                >
                  {!s.is_active
                    ? <CheckCircle className="w-4 h-4" style={{ color: C.green }} strokeWidth={2.5} />
                    : <Play className="w-4 h-4" style={{ color: C.cyan }} strokeWidth={2.5} />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[14px] font-bold" style={{ color: C.textH }}>SES-{s.id.toString().padStart(3, '0')}</p>
                  <p className="text-[12px] font-medium mt-0.5 capitalize" style={{ color: C.textM }}>{s.type.replace('-', ' ')}</p>
                </div>
                <div className="text-right">
                  <p className="text-[14px] font-bold" style={{ color: C.textH }}>{new Date(s.created_at).toLocaleDateString()}</p>
                  <p className="text-[12px] font-bold mt-0.5" style={{ color: !s.is_active ? C.green : C.cyan }}>{!s.is_active ? 'Completed' : 'Active'}</p>
                </div>
              </div>
            ))}
            {qrStats.recent_sessions.length === 0 && (
              <p className="text-[13px] text-center" style={{ color: C.textM }}>No recent sessions.</p>
            )}
          </div>
        </div>
      </div>

      {/* Live Attendance Panel */}
      <div className="rounded-2xl overflow-hidden mt-6" style={{ background: C.card, border: `1px solid rgba(255,255,255,0.06)` }}>
        {/* Header */}
        <div className="px-6 py-5 flex items-center justify-between" style={{ borderBottom: `1px solid rgba(255,255,255,0.04)` }}>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'rgba(13,196,196,0.1)' }}>
              <UserCheck className="w-5 h-5" style={{ color: C.cyan }} />
            </div>
            <div>
              <h3 className="text-[16px] font-bold" style={{ color: C.textH }}>Live Attendance</h3>
              <p className="text-[13px] font-medium" style={{ color: C.textM }}>Real-time check-in feed</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={handleManualRefresh}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[13px] font-semibold transition-colors ${isRefreshing ? 'opacity-50' : 'hover:bg-white/5'}`}
              style={{ border: `1px solid rgba(255,255,255,0.1)`, color: C.textB }}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button 
              onClick={() => setIsAutoRefresh(!isAutoRefresh)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-[13px] font-semibold transition-all hover:opacity-80" 
              style={{ 
                border: `1px solid ${isAutoRefresh ? 'rgba(13,196,196,0.3)' : 'rgba(255,255,255,0.1)'}`, 
                color: isAutoRefresh ? C.cyan : C.textM 
              }}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isAutoRefresh ? 'animate-spin-slow' : ''}`} />
              Auto <span className="px-1.5 py-0.5 rounded text-[10px] ml-1" style={{ background: isAutoRefresh ? C.cyan : 'rgba(255,255,255,0.1)', color: isAutoRefresh ? '#0a101f' : C.textM }}>{isAutoRefresh ? 'ON' : 'OFF'}</span>
            </button>
            <div className="w-px h-5 mx-2 bg-white/10" />
            <div className="flex items-center gap-2 text-[12px] font-bold" style={{ color: isAutoRefresh ? C.cyan : C.textM }}>
              <Wifi className={`w-4 h-4 ${isAutoRefresh ? 'animate-pulse' : ''}`} />
              {isAutoRefresh ? 'LIVE' : 'IDLE'}
            </div>
            <div className="px-3 py-1.5 rounded-full text-[13px] font-bold ml-2" style={{ background: 'rgba(34,197,94,0.15)', color: C.green }}>
              {liveAttendance.length} checked in
            </div>
          </div>
        </div>

        {/* Table columns header */}
        <div className="grid grid-cols-7 px-6 py-4 text-[11px] font-bold tracking-widest uppercase" style={{ background: 'rgba(255,255,255,0.02)', color: C.textM, borderBottom: `1px solid rgba(255,255,255,0.04)` }}>
          <div className="col-span-1">EMPLOYEE</div>
          <div className="col-span-1">DEPARTMENT</div>
          <div className="col-span-1">EMP ID</div>
          <div className="col-span-1 text-center">STATUS</div>
          <div className="col-span-1 text-right">CHECK-IN</div>
          <div className="col-span-1 text-right">CHECK-OUT</div>
          <div className="col-span-1 text-right">HOURS</div>
        </div>

        {/* Table Rows */}
        {liveAttendance.length > 0 ? (
          <div className="divide-y divide-white/[0.04]">
            {liveAttendance.map((a, idx) => (
              <div key={idx} className="grid grid-cols-7 px-6 py-4 items-center hover:bg-white/[0.02] transition-colors">
                <div className="text-[14px] font-semibold col-span-1" style={{ color: C.textH }}>{a.name}</div>
                <div className="text-[13px] col-span-1" style={{ color: C.textB }}>{a.department}</div>
                <div className="text-[13px] col-span-1 font-mono" style={{ color: C.textB }}>EMP-{Math.floor(1000 + Math.random() * 9000).toString().padStart(4, '0')}</div>
                <div className="col-span-1 text-center">
                  <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-full text-[11px] font-bold" 
                        style={{ background: a.status.includes('Late') || a.status.includes('Early') ? 'rgba(239,68,68,0.15)' : 'rgba(34,197,94,0.15)', color: a.status.includes('Late') || a.status.includes('Early') ? '#EF4444' : '#22C55E' }}>
                    {a.status || 'Present'}
                  </span>
                </div>
                <div className="text-right text-[13px] font-medium col-span-1" style={{ color: C.cyan }}>{a.time || '--:--'}</div>
                <div className="text-right text-[13px] font-medium col-span-1" style={{ color: C.cyan }}>{a.check_out_time || '--:--'}</div>
                <div className="text-right text-[13px] font-bold col-span-1" style={{ color: C.textH }}>{a.work_hours || '-'}</div>
              </div>
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
            <div className="w-16 h-16 rounded-3xl flex items-center justify-center mb-4" style={{ background: 'rgba(255,255,255,0.03)' }}>
              <QrCode className="w-8 h-8 opacity-40" style={{ color: C.textB }} strokeWidth={1.5} />
            </div>
            <h4 className="text-[15px] font-semibold mb-1" style={{ color: C.textB }}>No check-ins yet</h4>
            <p className="text-[13px]" style={{ color: C.textM }}>Start a QR session to begin tracking attendance</p>
          </div>
        )}
      </div>
    </div>
  );
}
