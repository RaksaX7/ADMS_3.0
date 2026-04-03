import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Calendar as CalendarIcon, Info, ChevronDown, ChevronUp, Globe, Building2, Star, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { C, EmployeeSidebar, EmployeeBottomNav, EmployeePageHeader } from './index';

const CARD_BG = C.surface;
const BORDER = C.border;

// Icons and Colors mapping for holiday types
const typeConfigs = {
  FEDERAL: { color: C.cyan, icon: Building2, label: 'Federal', bg: 'rgba(0,209,255,0.1)' },
  PUBLIC: { color: '#C084FC', icon: Globe, label: 'Public', bg: 'rgba(192,132,252,0.1)' },
  OPTIONAL: { color: C.amber, icon: Star, label: 'Optional', bg: 'rgba(255,184,0,0.1)' },
};

// Mock Calendar Data matching the UI 100%
const mockHolidays = [
  { id: 1, month: 'January', title: "New Year's Day", desc: 'Start of the new year', date: '2026-01-01', displayDate: 'JAN 1', type: 'FEDERAL' },
  { id: 2, month: 'January', title: 'Martin Luther King Jr. Day', desc: 'Civil Rights Leader', date: '2026-01-19', displayDate: 'JAN 19', type: 'FEDERAL' },
  { id: 3, month: 'February', title: "President's Day", desc: "Washington's Birthday", date: '2026-02-16', displayDate: 'FEB 16', type: 'FEDERAL' },
  { id: 4, month: 'April', title: 'Good Friday', desc: 'Day before Easter Sunday', date: '2026-04-03', displayDate: 'APR 3', type: 'PUBLIC' },
  { id: 5, month: 'April', title: 'Easter Monday', desc: 'Day after Easter Sunday', date: '2026-04-06', displayDate: 'APR 6', type: 'PUBLIC' },
  { id: 6, month: 'May', title: 'Labour Day', desc: "International Workers' Day", date: '2026-05-01', displayDate: 'MAY 1', type: 'PUBLIC' },
  { id: 7, month: 'May', title: 'Memorial Day', desc: 'Last Monday of May', date: '2026-05-25', displayDate: 'MAY 25', type: 'FEDERAL' },
  { id: 8, month: 'June', title: 'Juneteenth', desc: 'National Independence Day', date: '2026-06-19', displayDate: 'JUN 19', type: 'FEDERAL' },
  { id: 9, month: 'July', title: 'Independence Day', desc: '4th of July', date: '2026-07-04', displayDate: 'JUL 4', type: 'FEDERAL' },
  { id: 10, month: 'September', title: 'Labor Day', desc: 'First Monday of September', date: '2026-09-07', displayDate: 'SEP 7', type: 'FEDERAL' },
  { id: 11, month: 'October', title: 'Columbus Day', desc: 'Indigenous Peoples\' Day', date: '2026-10-12', displayDate: 'OCT 12', type: 'FEDERAL' },
  { id: 12, month: 'November', title: 'Veterans Day', desc: 'Honoring all veterans', date: '2026-11-11', displayDate: 'NOV 11', type: 'FEDERAL' },
  { id: 13, month: 'November', title: 'Thanksgiving Day', desc: 'Fourth Thursday of November', date: '2026-11-26', displayDate: 'NOV 26', type: 'FEDERAL' },
  { id: 14, month: 'November', title: 'Day After Thanksgiving', desc: 'Company recognized', date: '2026-11-27', displayDate: 'NOV 27', type: 'OPTIONAL' },
  { id: 15, month: 'December', title: 'Christmas Eve', desc: 'Company recognized', date: '2026-12-24', displayDate: 'DEC 24', type: 'OPTIONAL' },
  { id: 16, month: 'December', title: 'Christmas Day', desc: 'Celebrating Christmas', date: '2026-12-25', displayDate: 'DEC 25', type: 'FEDERAL' },
  { id: 17, month: 'December', title: "New Year's Eve", desc: 'Company recognized', date: '2026-12-31', displayDate: 'DEC 31', type: 'OPTIONAL' },
];

export function EmployeeCalendar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [expandedMonths, setExpandedMonths] = useState<Record<string, boolean>>({
    'April': true,
    'May': true,
    'June': true
  });

  const [showGridCalendar, setShowGridCalendar] = useState(false);
  const [gridDate, setGridDate] = useState(new Date(2026, 0, 1));

  const handlePrevMonth = () => setGridDate(new Date(gridDate.getFullYear(), gridDate.getMonth() - 1, 1));
  const handleNextMonth = () => setGridDate(new Date(gridDate.getFullYear(), gridDate.getMonth() + 1, 1));

  const toggleMonth = (month: string) => {
    setExpandedMonths(prev => ({ ...prev, [month]: !prev[month] }));
  };

  const userName = user?.first_name 
    ? `${user.first_name}${user.last_name ? ' ' + user.last_name : ''}` 
    : user?.username || 'Employee';
  const userTitle = user?.department || 'Employee';

  // Group holidays implicitly based on month
  const monthsInOrder = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  
  // Filter
  const filteredHolidays = activeFilter === 'ALL' ? mockHolidays : mockHolidays.filter(h => h.type === activeFilter);

  return (
    <div className="min-h-screen w-full flex justify-center font-sans tracking-wide" style={{ background: '#000D1A' }}>
      <div className="w-full max-w-[430px] min-h-screen flex flex-col pb-[80px]" style={{ background: C.bg }}>
        
        <EmployeeSidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          activeRoute="/employee/calendar"
          onNavigate={navigate}
          userName={userName}
          userTitle={userTitle}
          onSignOut={() => { logout?.(); navigate('/login'); }}
        />

        <EmployeePageHeader subtitle="2026 holiday calendar" onMenuOpen={() => setSidebarOpen(true)} />

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 flex flex-col gap-4">

          {/* Main Hero Card */}
          <div className="rounded-[20px] p-5 relative overflow-hidden" style={{ background: 'linear-gradient(145deg, rgba(20,25,35,0.7), rgba(15,20,30,0.9))', border: `1px solid ${C.borderCyan}` }}>
            {/* Background Glows */}
            <div className="absolute top-[-50px] left-[-50px] w-[150px] h-[150px] rounded-full blur-[60px] opacity-20 pointer-events-none" style={{ background: C.purple }} />
            <div className="absolute bottom-[-50px] right-[-50px] w-[150px] h-[150px] rounded-full blur-[60px] opacity-10 pointer-events-none" style={{ background: C.cyan }} />
            
            <div className="flex items-start justify-between mb-5 relative z-10">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setShowGridCalendar(true)}
                  className="w-10 h-10 rounded-2xl flex items-center justify-center active:scale-95 transition-transform cursor-pointer" 
                  style={{ background: 'rgba(255,255,255,0.06)' }}
                >
                  <CalendarIcon className="w-5 h-5 text-white/70" />
                </button>
                <div>
                  <h3 className="text-[18px] font-bold text-white">Holiday Calendar</h3>
                  <p className="text-[12px] mt-0.5 text-white/50">2026 official & company holidays</p>
                </div>
              </div>
              <div className="px-3 py-1.5 rounded-full text-[12px] font-bold" style={{ color: '#C084FC', background: 'rgba(192,132,252,0.15)' }}>
                17 days
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 relative z-10">
              <div className="flex flex-col items-center justify-center p-3 rounded-2xl" style={{ background: 'rgba(0,0,0,0.2)' }}>
                <Building2 className="w-[18px] h-[18px] mb-2" style={{ color: typeConfigs.FEDERAL.color }} />
                <span className="text-[22px] font-extrabold leading-none" style={{ color: typeConfigs.FEDERAL.color }}>10</span>
                <span className="text-[11px] mt-1 text-white/40 font-medium">Federal</span>
              </div>
              <div className="flex flex-col items-center justify-center p-3 rounded-2xl" style={{ background: 'rgba(0,0,0,0.2)' }}>
                <Globe className="w-[18px] h-[18px] mb-2" style={{ color: typeConfigs.PUBLIC.color }} />
                <span className="text-[22px] font-extrabold leading-none" style={{ color: typeConfigs.PUBLIC.color }}>3</span>
                <span className="text-[11px] mt-1 text-white/40 font-medium">Public</span>
              </div>
              <div className="flex flex-col items-center justify-center p-3 rounded-2xl" style={{ background: 'rgba(0,0,0,0.2)' }}>
                <Star className="w-[18px] h-[18px] mb-2" style={{ color: typeConfigs.OPTIONAL.color }} />
                <span className="text-[22px] font-extrabold leading-none" style={{ color: typeConfigs.OPTIONAL.color }}>4</span>
                <span className="text-[11px] mt-1 text-white/40 font-medium">Optional</span>
              </div>
            </div>
          </div>

          {/* Mini Legend Row */}
          <div className="flex items-center gap-3 px-4 py-3 rounded-[16px]" style={{ background: CARD_BG, border: `1px solid ${C.border}` }}>
            <Info className="w-[14px] h-[14px] text-white/40" />
            <div className="flex gap-2">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-white/5 bg-white/5">
                <Building2 className="w-[10px] h-[10px]" style={{ color: typeConfigs.FEDERAL.color }} />
                <span className="text-[10px] font-medium" style={{ color: typeConfigs.FEDERAL.color }}>Federal</span>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-white/5 bg-white/5">
                <Globe className="w-[10px] h-[10px]" style={{ color: typeConfigs.PUBLIC.color }} />
                <span className="text-[10px] font-medium" style={{ color: typeConfigs.PUBLIC.color }}>Public</span>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-white/5 bg-white/5">
                <Star className="w-[10px] h-[10px]" style={{ color: typeConfigs.OPTIONAL.color }} />
                <span className="text-[10px] font-medium" style={{ color: typeConfigs.OPTIONAL.color }}>Optional</span>
              </div>
            </div>
          </div>

          {/* Segmented Filter */}
          <div className="flex items-center p-1.5 rounded-[16px] mb-2" style={{ background: CARD_BG, border: `1px solid ${C.border}` }}>
            {['ALL', 'FEDERAL', 'PUBLIC', 'OPTIONAL'].map(tab => {
              const isActive = activeFilter === tab;
              const displayLabel = tab === 'ALL' ? 'All' : typeConfigs[tab as 'FEDERAL' | 'PUBLIC' | 'OPTIONAL'].label;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveFilter(tab)}
                  className="flex-1 py-2 text-[12px] font-bold rounded-[12px] transition-all"
                  style={{
                    background: isActive ? 'rgba(255,255,255,0.08)' : 'transparent',
                    color: isActive ? '#C084FC' : 'rgba(255,255,255,0.4)',
                    boxShadow: isActive ? '0 4px 12px rgba(0,0,0,0.1)' : 'none',
                    border: isActive ? '1px solid rgba(192,132,252,0.3)' : '1px solid transparent'
                  }}
                >
                  {displayLabel}
                </button>
              );
            })}
          </div>

          {/* Months List */}
          <div className="flex flex-col gap-3 pb-8">
            {monthsInOrder.map((monthStr, mIndex) => {
              const monthHolidays = filteredHolidays.filter(h => h.month === monthStr);
              if (monthHolidays.length === 0) return null;
              
              const isExpanded = expandedMonths[monthStr];
              const isCurrentMonth = false; // e.g., if today's month matches

              return (
                <div key={monthStr} className="rounded-[20px] overflow-hidden transition-all duration-300" style={{ background: CARD_BG, border: `1px solid ${isCurrentMonth ? C.borderCyan : C.border}` }}>
                  <button 
                    onClick={() => toggleMonth(monthStr)}
                    className="w-full flex items-center justify-between p-4 active:bg-white/5"
                  >
                    <div className="flex items-center gap-3">
                      {isCurrentMonth && <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#C084FC', boxShadow: '0 0 8px #C084FC' }} />}
                      <h4 className="text-[16px] font-bold" style={{ color: isCurrentMonth ? '#C084FC' : C.textPrimary }}>{monthStr}</h4>
                      <div className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-white/5 text-white/40 border border-white/5">
                        {monthHolidays.length} holiday{monthHolidays.length !== 1 ? 's' : ''}
                      </div>
                      {isCurrentMonth && (
                        <div className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold" style={{ background: 'rgba(192,132,252,0.15)', color: '#C084FC', border: '1px solid rgba(192,132,252,0.3)' }}>
                          Current
                        </div>
                      )}
                    </div>
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-white/30" /> : <ChevronDown className="w-4 h-4 text-white/30" />}
                  </button>

                  {isExpanded && (
                    <div className="flex flex-col border-t" style={{ borderColor: 'rgba(255,255,255,0.03)' }}>
                      {monthHolidays.map((holiday, idx) => {
                        const tConf = typeConfigs[holiday.type as 'FEDERAL' | 'PUBLIC' | 'OPTIONAL'];
                        return (
                          <div key={holiday.id} className="relative flex items-center justify-between p-4" style={{ borderBottom: idx < monthHolidays.length - 1 ? '1px solid rgba(255,255,255,0.03)' : 'none' }}>
                            <div className="flex items-center gap-4">
                              {/* Date Circle */}
                              <div className="w-12 h-12 rounded-full flex flex-col items-center justify-center shrink-0 border border-white/10" style={{ background: 'rgba(255,255,255,0.03)' }}>
                                <span className="text-[9px] font-bold text-white/50 tracking-wider">
                                  {holiday.displayDate.split(' ')[0]}
                                </span>
                                <span className="text-[16px] font-extrabold text-white mt-[-2px]">
                                  {holiday.displayDate.split(' ')[1]}
                                </span>
                              </div>
                              <div className="min-w-0 pr-4">
                                <div className="flex items-center gap-2">
                                  <h5 className="text-[14px] font-bold text-white truncate">{holiday.title}</h5>
                                  <div className="w-1 h-1 rounded-full" style={{ background: tConf.color }} />
                                </div>
                                <p className="text-[12px] text-white/40 truncate mt-0.5">{holiday.desc}</p>
                              </div>
                            </div>

                            <div className="shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-full border" style={{ background: 'transparent', borderColor: 'rgba(255,255,255,0.1)' }}>
                                <tConf.icon className="w-[10px] h-[10px]" style={{ color: tConf.color }} />
                                <span className="text-[10px] font-medium" style={{ color: tConf.color }}>{tConf.label}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Disclaimer */}
            <div className="p-4 mt-2 rounded-[16px] flex gap-3 text-[11px] text-white/30 border border-white/5 bg-white/5">
              <Building2 className="w-4 h-4 shrink-0 mt-0.5 opacity-50" />
              <p className="leading-snug">Optional holidays are at company discretion. Employees must receive manager approval before taking optional holidays as paid time off.</p>
            </div>
          </div>
        </div>

        <EmployeeBottomNav activeTab="calendar" onTabChange={(_, path) => navigate(path)} />

        {/* Full Grid Calendar Overlay */}
        {showGridCalendar && (
          <div className="fixed inset-0 z-50 flex flex-col font-sans tracking-wide overflow-hidden" style={{ background: C.bg }}>
            {/* Overlay Header */}
            <div className="px-5 pt-10 pb-4 flex items-center justify-between shrink-0" style={{ background: C.surface, borderBottom: `1px solid ${C.borderCyan}` }}>
              <div>
                <h2 className="text-[20px] font-extrabold text-white">Full Calendar</h2>
                <p className="text-[13px]" style={{ color: C.textMuted }}>View holidays by month</p>
              </div>
              <button 
                onClick={() => setShowGridCalendar(false)}
                className="w-10 h-10 rounded-full flex items-center justify-center active:scale-95 transition-transform"
                style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)' }}
              >
                <X className="w-5 h-5" style={{ color: C.textSecondary }} />
              </button>
            </div>

            {/* Calendar Grid Area */}
            <div className="flex-1 overflow-y-auto px-4 py-6">
              <div className="rounded-[20px] p-5 mb-6" style={{ background: C.surface, border: `1px solid ${C.border}` }}>
                {/* Month Controls */}
                <div className="flex items-center justify-between mb-6">
                  <button onClick={handlePrevMonth} className="w-8 h-8 rounded-full flex items-center justify-center bg-white/5 active:bg-white/10">
                    <ChevronLeft className="w-5 h-5 text-white/70" />
                  </button>
                  <h3 className="text-[18px] font-extrabold text-white">
                    {gridDate.toLocaleString('default', { month: 'long' })} {gridDate.getFullYear()}
                  </h3>
                  <button onClick={handleNextMonth} className="w-8 h-8 rounded-full flex items-center justify-center bg-white/5 active:bg-white/10">
                    <ChevronRight className="w-5 h-5 text-white/70" />
                  </button>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-7 gap-2 mb-2">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(w => (
                    <div key={w} className="text-center text-[11px] font-bold text-white/40 uppercase">{w}</div>
                  ))}
                </div>
                
                <div className="grid grid-cols-7 gap-2">
                  {/* Empty Days */}
                  {Array.from({ length: new Date(gridDate.getFullYear(), gridDate.getMonth(), 1).getDay() }).map((_, i) => (
                    <div key={`empty-${i}`} className="h-12" />
                  ))}
                  
                  {/* Actual Days */}
                  {Array.from({ length: new Date(gridDate.getFullYear(), gridDate.getMonth() + 1, 0).getDate() }).map((_, i) => {
                    const d = i + 1;
                    const dStr = `${gridDate.getFullYear()}-${String(gridDate.getMonth() + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                    const hol = mockHolidays.find(h => h.date === dStr);
                    const isToday = false; // Add actual today logic if desired
                    
                    let bgStyle = { border: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.02)' };
                    if (hol) {
                        const conf = typeConfigs[hol.type as 'FEDERAL' | 'PUBLIC' | 'OPTIONAL'];
                        bgStyle = { background: conf.bg, border: `1px solid ${conf.color}` };
                    }
                    
                    return (
                      <div key={d} className="h-14 rounded-xl flex flex-col items-center justify-center relative transition-transform active:scale-95" style={bgStyle}>
                        <span className="text-[14px] font-bold" style={{ color: hol ? typeConfigs[hol.type as 'FEDERAL' | 'PUBLIC' | 'OPTIONAL'].color : C.textPrimary }}>{d}</span>
                        {hol && (
                          <div className="w-1.5 h-1.5 rounded-full mt-1" style={{ background: typeConfigs[hol.type as 'FEDERAL' | 'PUBLIC' | 'OPTIONAL'].color, boxShadow: `0 0 6px ${typeConfigs[hol.type as 'FEDERAL' | 'PUBLIC' | 'OPTIONAL'].color}` }}></div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Holidays in this month */}
              <div>
                <h4 className="text-[14px] font-bold text-white mb-3 px-1">
                  Holidays in {gridDate.toLocaleString('default', { month: 'long' })}
                </h4>
                <div className="flex flex-col gap-3">
                  {mockHolidays.filter(h => new Date(h.date).getMonth() === gridDate.getMonth() && new Date(h.date).getFullYear() === gridDate.getFullYear()).length === 0 ? (
                    <p className="text-[12px] text-white/40 px-1">No holidays this month.</p>
                  ) : mockHolidays.filter(h => new Date(h.date).getMonth() === gridDate.getMonth() && new Date(h.date).getFullYear() === gridDate.getFullYear()).map(hol => {
                    const conf = typeConfigs[hol.type as 'FEDERAL' | 'PUBLIC' | 'OPTIONAL'];
                    return (
                      <div key={hol.id} className="flex items-center gap-4 p-4 rounded-2xl border" style={{ background: C.surface, borderColor: 'rgba(255,255,255,0.05)' }}>
                        <div className="w-10 h-10 rounded-full flex flex-col items-center justify-center shrink-0" style={{ background: 'rgba(255,255,255,0.05)' }}>
                          <span className="text-[14px] font-extrabold text-white">{hol.date.split('-')[2]}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[14px] font-bold text-white truncate">{hol.title}</p>
                          <p className="text-[12px] text-white/40 truncate">{hol.desc}</p>
                        </div>
                        <div className="shrink-0 flex items-center justify-center w-8 h-8 rounded-full" style={{ background: conf.bg }}>
                          <conf.icon className="w-4 h-4" style={{ color: conf.color }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
