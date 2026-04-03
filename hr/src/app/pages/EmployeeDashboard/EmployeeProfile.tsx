import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Mail, Phone, Building2, Calendar, Edit2, Bell, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import apiClient from '../../api/apiClient';
import { C, EmployeeSidebar, EmployeeBottomNav, EmployeePageHeader } from './index';
import { useRef } from 'react';

export function EmployeeProfile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [notifEnabled, setNotifEnabled] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [fullUser, setFullUser] = useState<any>(null);
  const [monthlyStats, setMonthlyStats] = useState({ present: 0, rate: '0%' });

  useEffect(() => {
    apiClient.get('/employees/me/')
      .then(res => {
        setFullUser(res.data);
        const empId = res.data.id;
        
        // Fetch stats
        const now = new Date();
        const firstDay = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
        const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
        
        apiClient.get(`/attendance/?employee=${empId}&date_from=${firstDay}&date_to=${todayStr}&page_size=100`)
          .then(r => {
            const all = Array.isArray(r.data) ? r.data : r.data?.results || [];
            const presentCount = all.filter((a: any) => a.status === 'PRESENT' || a.status === 'LATE').length;
            const onTimeCount = all.filter((a: any) => a.status === 'PRESENT').length;
            const total = all.length;
            setMonthlyStats({
              present: presentCount,
              rate: total > 0 ? `${Math.round((onTimeCount / total) * 100)}%` : '0%'
            });
          }).catch(() => {});
      })
      .catch(err => console.error('Failed to fetch full profile', err));

  }, []);

  const displayUser = fullUser || user;
  const firstName = displayUser?.first_name || 'User';
  const lastName = displayUser?.last_name || '';
  const fullName = `${firstName} ${lastName}`.trim();
  const initials = firstName && lastName ? `${firstName[0]}${lastName[0]}`.toUpperCase() : (firstName ? firstName[0].toUpperCase() : 'U');
  const jobTitle = displayUser?.role || 'Employee';
  const userTitle = jobTitle;
  const userName = fullName;

  return (
    <div className="min-h-screen w-full flex justify-center font-sans" style={{ background: '#000D1A' }}>
      <div className="w-full max-w-[430px] min-h-screen flex flex-col pb-[80px]" style={{ background: C.bg }}>

        <EmployeeSidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          activeRoute="/employee/profile"
          onNavigate={navigate}
          userName={userName}
          userTitle={userTitle}
          onSignOut={() => { logout?.(); navigate('/login'); }}
        />

        <EmployeePageHeader subtitle="Your account & settings" onMenuOpen={() => setSidebarOpen(true)} />

        {/* Scrollable */}
        <div className="flex-1 overflow-y-auto px-4 flex flex-col gap-3">

          {/* Profile Card */}
          <div className="rounded-2xl p-5" style={{ background: C.surface, border: `1px solid ${C.border}` }}>
            {/* Avatar + Name row */}
            <div className="flex items-center gap-4 mb-5">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center text-[22px] font-bold shrink-0"
                style={{ background: `linear-gradient(135deg, #007A99, ${C.cyan})`, color: '#001520' }}
              >
                {initials}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="text-[18px] font-bold" style={{ color: C.textPrimary }}>{fullName}</h2>
                  <button><Edit2 className="w-3.5 h-3.5" style={{ color: C.textMuted }} /></button>
                </div>
                <p className="text-[13px] mt-0.5" style={{ color: C.textMuted }}>{jobTitle}</p>
                <div className="flex items-center gap-1.5 mt-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: C.green, boxShadow: `0 0 5px ${C.green}` }} />
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full" style={{ color: C.green, background: C.greenDim }}>Active Employee</span>
                </div>
              </div>
            </div>

            {/* Contact info */}
            <div className="flex flex-col gap-3">
              {[
                { Icon: Mail, text: displayUser?.email || 'No email' },
                { Icon: Phone, text: displayUser?.phone || 'No phone number' },
                { Icon: Building2, text: displayUser?.department ? `${displayUser.department} Dept.` : 'No department' },
                { Icon: Calendar, text: displayUser?.join_date ? `Joined ${new Date(displayUser.join_date).toLocaleDateString([], { month: 'long', year: 'numeric' })}` : 'N/A' },
              ].map(({ Icon, text }) => (
                <div key={text} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ background: C.surfaceAlt }}>
                    <Icon className="w-4 h-4" style={{ color: C.textMuted }} />
                  </div>
                  <span className="text-[13px]" style={{ color: C.textSecondary }}>{text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-3 gap-2.5">
            {[
              { value: String(monthlyStats.present), label: 'Days Present', color: C.cyan },
              { value: String(5 - (displayUser?.leave_balance || 5)), label: 'Leave Taken', color: C.purple },
              { value: monthlyStats.rate, label: 'On Time Rate', color: C.green },
            ].map((stat) => (
              <div key={stat.label} className="flex flex-col items-center justify-center py-4 rounded-2xl" style={{ background: C.surface, border: `1px solid ${C.border}` }}>
                <span className="text-[20px] font-extrabold" style={{ color: stat.color }}>{stat.value}</span>
                <span className="text-[10px] mt-1 text-center leading-tight" style={{ color: C.textMuted }}>{stat.label}</span>
              </div>
            ))}
          </div>

          {/* Achievement Card */}
          <div
            className="flex items-center gap-4 p-4 rounded-2xl"
            style={{ background: 'rgba(255, 184, 0, 0.06)', border: `1px solid rgba(255,184,0,0.2)` }}
          >
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 text-[22px]" style={{ background: 'rgba(255,184,0,0.12)' }}>
              🏅
            </div>
            <div>
              <p className="text-[14px] font-bold" style={{ color: C.amber }}>Perfect Attendance — Feb 2026</p>
              <p className="text-[12px] mt-0.5" style={{ color: C.textMuted }}>0 absences for the full month</p>
            </div>
          </div>

          {/* Notifications Section */}
          <div>
            <p className="text-[10px] font-bold tracking-widest ml-1 mb-2" style={{ color: C.textMuted }}>NOTIFICATIONS</p>
            <div
              className="flex items-center justify-between p-4 rounded-2xl"
              style={{ background: C.surface, border: `1px solid ${C.border}` }}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: C.cyanDim }}>
                  <Bell className="w-5 h-5" style={{ color: C.cyan }} />
                </div>
                <div>
                  <p className="text-[14px] font-semibold" style={{ color: C.textPrimary }}>Push Notifications</p>
                  <p className="text-[11px]" style={{ color: C.textMuted }}>{notifEnabled ? 'Enabled' : 'Disabled'}</p>
                </div>
              </div>
              {/* Toggle */}
              <button
                onClick={() => setNotifEnabled(!notifEnabled)}
                className="w-12 h-6 rounded-full relative transition-colors"
                style={{ background: notifEnabled ? C.cyan : 'rgba(255,255,255,0.1)' }}
              >
                <div
                  className="absolute top-0.5 w-5 h-5 rounded-full transition-all duration-200"
                  style={{
                    background: notifEnabled ? '#001520' : C.textMuted,
                    left: notifEnabled ? '26px' : '2px',
                  }}
                />
              </button>
            </div>
          </div>

          {/* Sign Out in profile */}
          <button
            onClick={() => { logout?.(); navigate('/login'); }}
            className="w-full py-3.5 rounded-2xl text-[14px] font-bold mb-2"
            style={{ background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.15)', color: '#EF4444' }}
          >
            Sign Out
          </button>
        </div>

        <EmployeeBottomNav
          activeTab="profile"
          onTabChange={(_, path) => navigate(path)}
        />
      </div>
    </div>
  );
}
