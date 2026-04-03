import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Plus, Timer, Clock, CheckCircle2, TrendingUp, Info, Zap } from 'lucide-react';
import apiClient, { overtimeApi } from '../../api/apiClient';
import { useAuth } from '../../context/AuthContext';
import { C, EmployeeSidebar, EmployeeBottomNav, EmployeePageHeader } from './index';

const CARD_BG = C.surface;
const BORDER = C.border;

// Mock data matching the UI precisely for demonstration
const mockOvertimeRequests = [
  { id: 1, dateStr: 'Mar 28, 2026', dayName: 'SAT', dayNum: '28', timeStr: '06:00 PM - 10:00 PM', duration: '4h', reason: 'Client demo preparation — final UI polish', status: 'Approved', approvedBy: 'Sarah Chen' },
  { id: 2, dateStr: 'Mar 21, 2026', dayName: 'SAT', dayNum: '21', timeStr: '09:00 AM - 01:00 PM', duration: '4h', reason: 'Sprint deadline — backend API integration', status: 'Approved', approvedBy: 'Sarah Chen' },
  { id: 3, dateStr: 'Apr 5, 2026',  dayName: 'SUN', dayNum: '5',  timeStr: '02:00 PM - 07:00 PM', duration: '5h', reason: 'Product launch preparation', status: 'Pending', approvedBy: null },
  { id: 4, dateStr: 'Apr 12, 2026', dayName: 'SUN', dayNum: '12', timeStr: '10:00 AM - 02:00 PM', duration: '4h', reason: 'Quarterly report compilation', status: 'Pending', approvedBy: null },
];

export function EmployeeOvertime() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState('All');
  
  // Real or mock data switch - using mock to perfectly clone the screenshot
  const [records, setRecords] = useState(mockOvertimeRequests);

  const userName = user?.first_name 
    ? `${user.first_name}${user.last_name ? ' ' + user.last_name : ''}` 
    : user?.username || 'Employee';
  const userTitle = user?.department || 'Employee';

  const filteredRecords = activeFilter === 'All' ? records : records.filter(r => r.status === activeFilter);

  return (
    <div className="min-h-screen w-full flex justify-center font-sans tracking-wide" style={{ background: '#000D1A' }}>
      <div className="w-full max-w-[430px] min-h-screen flex flex-col pb-[80px]" style={{ background: C.bg }}>
        
        <EmployeeSidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          activeRoute="/employee/overtime"
          onNavigate={navigate}
          userName={userName}
          userTitle={userTitle}
          onSignOut={() => { logout?.(); navigate('/login'); }}
        />

        <EmployeePageHeader subtitle="Overtime requests & approvals" onMenuOpen={() => setSidebarOpen(true)} />

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 flex flex-col gap-4">

          {/* Main Stats Card */}
          <div className="rounded-[20px] p-5 relative overflow-hidden" style={{ background: 'linear-gradient(145deg, rgba(25,20,10,0.7), rgba(15,10,5,0.9))', border: `1px solid rgba(255,184,0,0.2)` }}>
            {/* Glows */}
            <div className="absolute top-[-50px] right-[-50px] w-[150px] h-[150px] rounded-full blur-[60px] opacity-20 pointer-events-none" style={{ background: C.amber }} />
            
            <div className="flex items-start justify-between mb-6 relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center border" style={{ background: 'rgba(255,184,0,0.1)', borderColor: 'rgba(255,184,0,0.2)' }}>
                  <Timer className="w-5 h-5" style={{ color: C.amber }} />
                </div>
                <div>
                  <h3 className="text-[17px] font-bold text-white">Overtime Requests</h3>
                  <p className="text-[12px] mt-0.5 text-white/50">2026 OT tracking & approvals</p>
                </div>
              </div>
              <button className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-[12px] font-bold text-white active:scale-95 transition-transform" style={{ background: `linear-gradient(90deg, #d97706, ${C.amber})`, boxShadow: '0 4px 12px rgba(245,158,11,0.3)' }}>
                <Plus className="w-4 h-4" />
                New OTR
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 relative z-10">
              <div className="flex flex-col items-center justify-center p-3 rounded-2xl border" style={{ background: 'rgba(0,0,0,0.3)', borderColor: 'rgba(255,255,255,0.05)' }}>
                <Timer className="w-[16px] h-[16px] mb-2" style={{ color: C.amber }} />
                <span className="text-[20px] font-extrabold leading-none" style={{ color: C.amber }}>13h</span>
                <span className="text-[11px] mt-1 text-white/40 font-medium">This Month</span>
              </div>
              <div className="flex flex-col items-center justify-center p-3 rounded-2xl border" style={{ background: 'rgba(0,0,0,0.3)', borderColor: 'rgba(255,255,255,0.05)' }}>
                <Info className="w-[16px] h-[16px] mb-2" style={{ color: C.cyan }} />
                <span className="text-[20px] font-extrabold leading-none" style={{ color: C.cyan }}>2</span>
                <span className="text-[11px] mt-1 text-white/40 font-medium">Pending</span>
              </div>
              <div className="flex flex-col items-center justify-center p-3 rounded-2xl border" style={{ background: 'rgba(0,0,0,0.3)', borderColor: 'rgba(255,255,255,0.05)' }}>
                <CheckCircle2 className="w-[16px] h-[16px] mb-2" style={{ color: C.green }} />
                <span className="text-[20px] font-extrabold leading-none" style={{ color: C.green }}>8h</span>
                <span className="text-[11px] mt-1 text-white/40 font-medium">Approved</span>
              </div>
            </div>
          </div>

          {/* Monthly OT Cap */}
          <div className="rounded-[16px] px-4 py-3 border flex flex-col justify-center" style={{ background: CARD_BG, borderColor: C.border }}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4" style={{ color: C.amber }} />
                <h4 className="text-[13px] font-bold text-white">Monthly OT Cap</h4>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[14px] font-extrabold text-white">8 <span className="text-white/40 font-medium">/ 20h</span></span>
                <TrendingUp className="w-3.5 h-3.5 text-white/40" />
              </div>
            </div>
            {/* Progress Bar */}
            <div className="w-full h-[6px] rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
              <div className="h-full rounded-full" style={{ width: '40%', background: `linear-gradient(90deg, #d97706, ${C.amber})`, boxShadow: `0 0 8px rgba(245,158,11,0.5)` }} />
            </div>
          </div>

          {/* Segmented Filter */}
          <div className="flex items-center p-1.5 rounded-[16px] mb-1" style={{ background: CARD_BG, border: `1px solid ${C.border}` }}>
            {['All', 'Pending', 'Approved', 'Rejected'].map(tab => {
              const isActive = activeFilter === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveFilter(tab)}
                  className="flex-1 py-1.5 text-[12px] font-bold rounded-[12px] transition-all"
                  style={{
                    background: isActive ? 'rgba(255,255,255,0.06)' : 'transparent',
                    color: isActive ? C.amber : 'rgba(255,255,255,0.3)',
                    boxShadow: isActive ? '0 4px 12px rgba(0,0,0,0.1)' : 'none',
                    border: isActive ? '1px solid rgba(245,158,11,0.3)' : '1px solid transparent'
                  }}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          {/* Requests List */}
          <div className="flex flex-col gap-3 pb-6">
            {filteredRecords.map(req => {
              const isApproved = req.status === 'Approved';
              const isPending = req.status === 'Pending';
              
              return (
                <div key={req.id} className="rounded-[20px] p-4 flex flex-col border transition-all hover:bg-white/5 active:scale-[0.99]" style={{ background: CARD_BG, borderColor: isPending ? 'rgba(0,209,255,0.15)' : C.border }}>
                  
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex gap-4">
                      {/* Date Circle */}
                      <div className="w-12 h-12 rounded-full flex flex-col items-center justify-center shrink-0 border" style={{ background: 'rgba(255,255,255,0.03)', borderColor: isApproved ? 'rgba(16,185,129,0.3)' : isPending ? 'rgba(245,158,11,0.3)' : 'rgba(255,255,255,0.1)' }}>
                        <span className="text-[9px] font-bold text-white/50 tracking-wider">
                          {req.dayName}
                        </span>
                        <span className="text-[16px] font-extrabold text-white mt-[-2px]" style={{ color: isApproved ? C.green : isPending ? C.amber : 'white' }}>
                          {req.dayNum}
                        </span>
                      </div>
                      
                      <div className="flex flex-col justify-center">
                        <h4 className="text-[15px] font-extrabold text-white mb-0.5">{req.dateStr}</h4>
                        <p className="text-[12px] text-white/40">{req.timeStr}</p>
                      </div>
                    </div>
                    
                    {/* Status Badge */}
                    <div className="flex flex-col items-end gap-1.5 mt-0.5">
                      {isApproved ? (
                        <div className="flex items-center gap-1.5 pl-2 pr-3 py-1 rounded-full border bg-green-500/10" style={{ borderColor: 'rgba(16,185,129,0.3)' }}>
                          <CheckCircle2 className="w-3.5 h-3.5 text-green-400" />
                          <span className="text-[11px] font-bold text-green-400 leading-none mt-[1px]">Approved</span>
                        </div>
                      ) : isPending ? (
                        <div className="flex items-center gap-1.5 pl-2 pr-3 py-1 rounded-full border bg-amber-500/10" style={{ borderColor: 'rgba(245,158,11,0.3)' }}>
                          <Info className="w-3.5 h-3.5 text-amber-400" />
                          <span className="text-[11px] font-bold text-amber-400 leading-none mt-[1px]">Pending</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 pl-2 pr-3 py-1 rounded-full border bg-red-500/10" style={{ borderColor: 'rgba(239,68,68,0.3)' }}>
                          <XCircle className="w-3.5 h-3.5 text-red-400" />
                          <span className="text-[11px] font-bold text-red-400 leading-none mt-[1px]">Rejected</span>
                        </div>
                      )}
                      
                      {/* Duration Pill */}
                      <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/5 border border-white/5 text-white/40">
                        <Clock className="w-3 h-3" />
                        <span className="text-[10px] font-semibold">{req.duration}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/5">
                    <p className="text-[12px] text-white/50 mb-1.5">
                      <FileText className="w-3.5 h-3.5 inline mr-1.5 opacity-60 relative top-[-1px]" />
                      {req.reason}
                    </p>
                    {req.approvedBy && (
                      <p className="text-[11px] text-white/30 ml-5">
                        Approved by <span className="text-white/60 font-medium">{req.approvedBy}</span>
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          
        </div>

        <EmployeeBottomNav activeTab="home" onTabChange={(_, path) => navigate(path)} />
      </div>
    </div>
  );
}

// Ensure to add this dummy import to stop lucide-react related TS errors on FileText
import { FileText, XCircle } from 'lucide-react';
