import { useState, useEffect } from 'react';
import { User, Bell, Palette, Shield, Save, Eye, EyeOff, Building2, Clock, Globe, Loader2 } from 'lucide-react';
import { employeesApi } from '../api/apiClient';
import { adminApi } from '../api/adminApi';

const CARD_BG = '#0a1628';
const BORDER  = '#0f2a45';

type Tab = 'profile' | 'notifications' | 'appearance' | 'security';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl overflow-hidden" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
      <div className="px-6 py-4" style={{ borderBottom: `1px solid ${BORDER}` }}>
        <h3 className="text-white text-sm font-semibold">{title}</h3>
      </div>
      <div className="p-6 space-y-5">{children}</div>
    </div>
  );
}

function Field({ label, sublabel, children }: { label: string; sublabel?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-6">
      <div className="min-w-0">
        <label className="text-slate-200 text-sm font-medium block">{label}</label>
        {sublabel && <p className="text-xs mt-0.5" style={{ color: '#4a7aa0' }}>{sublabel}</p>}
      </div>
      <div className="shrink-0 w-72">{children}</div>
    </div>
  );
}

function Input({ placeholder, value, onChange, type = 'text', disabled = false }: { placeholder?: string; value?: string; onChange?: (e: any) => void; type?: string; disabled?: boolean }) {
  return (
    <input
      type={type}
      value={value || ''}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
      className="w-full px-3 py-2.5 text-sm rounded-lg focus:outline-none text-slate-200 disabled:opacity-50"
      style={{ background: '#071424', border: `1px solid ${BORDER}` }}
    />
  );
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (val: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className="relative w-10 h-6 rounded-full transition-all"
      style={{ background: checked ? 'rgba(6,182,212,0.8)' : '#1a3050' }}
    >
      <span
        className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform"
        style={{ transform: checked ? 'translateX(16px)' : 'none' }}
      />
    </button>
  );
}

export function Settings() {
  const [tab, setTab]       = useState<Tab>('profile');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);

  const [profile, setProfile] = useState<any>(null);
  const [config, setConfig]   = useState<any>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [pData, cData] = await Promise.all([
        employeesApi.me(),
        adminApi.systemSettingsManagement.list()
      ]);
      setProfile(pData);
      
      const mapped: any = { notifications: {} };
      if (Array.isArray(cData)) {
        cData.forEach(item => {
          if (item.category === 'notification') {
            mapped.notifications[item.key] = item.value === 'true';
          } else {
            mapped[item.key] = item.value;
          }
        });
      }
      setConfig(mapped);
    } catch (err) {
      console.error('Failed to fetch settings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      await employeesApi.update(profile.id, profile);
      // alert('Profile updated');
    } catch (err) {
      console.error('Save profile failed:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveConfig = async () => {
    setSaving(true);
    try {
      const promises = [];
      if (config.company_name !== undefined) promises.push(adminApi.systemSettingsManagement.upsert('company_name', config.company_name, 'general'));
      if (config.work_start_time !== undefined) promises.push(adminApi.systemSettingsManagement.upsert('work_start_time', config.work_start_time, 'attendance'));
      if (config.late_threshold !== undefined) promises.push(adminApi.systemSettingsManagement.upsert('late_threshold', String(config.late_threshold), 'attendance'));
      
      if (config.notifications) {
        for (const [key, val] of Object.entries(config.notifications)) {
           promises.push(adminApi.systemSettingsManagement.upsert(key, String(val), 'notification'));
        }
      }
      await Promise.all(promises);
      alert('System Settings saved successfully!');
    } catch (err) {
      console.error('Save config failed:', err);
      alert('Error saving system settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async (category: string) => {
    try {
      await adminApi.systemSettingsManagement.reset(category);
      fetchData(); // Reload defaults
      alert(`Reset ${category} defaults successfully.`);
    } catch (err) {
      console.error(err);
    }
  };

  const tabs: { id: Tab; label: string; icon: any }[] = [
    { id: 'profile',       label: 'Profile',        icon: User },
    { id: 'notifications', label: 'Notifications',  icon: Bell },
    { id: 'appearance',    label: 'Appearance',     icon: Palette },
    { id: 'security',      label: 'Security',       icon: Shield },
  ];

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-[60vh] text-slate-400 gap-3">
      <Loader2 className="w-8 h-8 animate-spin text-cyan-500" />
      <p className="text-sm">Loading your settings…</p>
    </div>
  );

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-white text-xl font-semibold">Settings</h2>
        <p className="text-sm mt-0.5" style={{ color: '#4a7aa0' }}>
          Manage your account and system preferences
        </p>
      </div>

      {/* Tab bar */}
      <div className="flex items-center gap-1 p-1 rounded-xl w-fit" style={{ background: '#071424', border: `1px solid ${BORDER}` }}>
        {tabs.map(t => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className="flex items-center gap-2 px-5 py-2.5 text-sm rounded-lg font-medium transition-all"
              style={tab === t.id
                ? { background: 'rgba(6,182,212,0.15)', color: '#22d3ee', border: '1px solid rgba(6,182,212,0.3)' }
                : { background: 'transparent', color: '#4a7aa0', border: '1px solid transparent' }
              }
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Profile Tab */}
      {tab === 'profile' && profile && (
        <div className="space-y-5">
          <Section title="Personal Information">
            <div className="flex items-center gap-4 pb-5" style={{ borderBottom: `1px solid ${BORDER}` }}>
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold text-cyan-400 uppercase"
                style={{ background: 'rgba(6,182,212,0.15)', border: '2px solid rgba(6,182,212,0.3)' }}
              >
                {profile.first_name?.[0]}{profile.last_name?.[0]}
              </div>
              <div>
                <p className="text-white font-semibold">{profile.first_name} {profile.last_name}</p>
                <p className="text-xs mt-0.5" style={{ color: '#4a7aa0' }}>{profile.employee_id} · {profile.department}</p>
              </div>
            </div>
            <Field label="First Name">
              <Input value={profile.first_name} onChange={e => setProfile({...profile, first_name: e.target.value})} />
            </Field>
            <Field label="Last Name">
              <Input value={profile.last_name} onChange={e => setProfile({...profile, last_name: e.target.value})} />
            </Field>
            <Field label="Designation">
              <Input value={profile.designation} onChange={e => setProfile({...profile, designation: e.target.value})} />
            </Field>
            <Field label="Department">
              <Input value={profile.department} disabled />
            </Field>
          </Section>

          <Section title="Organization Settings">
            <Field label="Company Name" sublabel="Organization name displayed in reports">
              <Input value={config?.company_name} onChange={e => setConfig({...config, company_name: e.target.value})} />
            </Field>
            <Field label="Working Hours" sublabel="Standard daily working hours">
              <div className="flex items-center gap-2">
                <Input value={config?.work_start_time} type="time" onChange={e => setConfig({...config, work_start_time: e.target.value})} />
                <span className="text-slate-500 text-sm">to</span>
                <Input value="17:00" type="time" disabled />
              </div>
            </Field>
            <Field label="Late Threshold" sublabel="Minutes after start time considered 'late'">
              <div className="flex items-center gap-2">
                <Input value={config?.late_threshold?.toString()} type="number" onChange={e => setConfig({...config, late_threshold: parseInt(e.target.value)})} />
                <span className="text-slate-500 text-sm">minutes</span>
              </div>
            </Field>
          </Section>

          <div className="flex justify-between items-center">
            <button
              onClick={() => handleReset('attendance')}
              className="text-sm font-medium text-slate-400 hover:text-red-400 transition-colors"
            >
              Reset to defaults
            </button>
            <button
              onClick={() => { handleSaveProfile(); handleSaveConfig(); }}
              disabled={saving}
              className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium text-white hover:opacity-90 transition-all disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg,#06b6d4,#0891b2)' }}
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving…' : 'Save All Changes'}
            </button>
          </div>
        </div>
      )}

      {/* Notifications Tab */}
      {tab === 'notifications' && config && (
        <Section title="Notification Preferences">
          <p className="text-xs -mt-3 mb-2" style={{ color: '#4a7aa0' }}>
            Choose which events trigger notifications for your account.
          </p>
          {[
            { id: 'leave_request',  label: 'New Leave Request',        sub: 'Notify when an employee submits a leave request' },
            { id: 'leave_decision', label: 'Leave Approved/Rejected',  sub: 'Notify when a leave decision is made' },
            { id: 'absenteeism',    label: 'Employee Absent',          sub: 'Notify when an employee is marked absent' },
            { id: 'late_checkin',   label: 'Late Check-ins',           sub: 'Notify when employees check in late' },
            { id: 'report_ready',   label: 'Report Ready',             sub: 'Notify when a scheduled report is generated' },
          ].map(n => (
            <Field key={n.id} label={n.label} sublabel={n.sub}>
              <div className="flex items-center justify-end">
                <Toggle
                  checked={config.notifications?.[n.id]}
                  onChange={val => setConfig({...config, notifications: {...config.notifications, [n.id]: val}})}
                />
              </div>
            </Field>
          ))}
          <div className="flex justify-between items-center pt-4">
            <button
              onClick={() => handleReset('notification')}
              className="text-sm font-medium text-slate-400 hover:text-red-400 transition-colors"
            >
              Reset to defaults
            </button>
            <button
              onClick={handleSaveConfig}
              className="px-6 py-2 rounded-lg text-sm font-medium text-white transition-all"
              style={{ background: '#0e2a45', border: '1px solid #1a4060' }}
            >
              Update Preferences
            </button>
          </div>
        </Section>
      )}

      {/* Appearance Tab */}
      {tab === 'appearance' && (
        <div className="space-y-5">
          <Section title="Display Preferences">
            <Field label="Theme" sublabel="Choose the application color theme">
              <div className="flex items-center gap-2">
                {[
                  { label: 'Dark', active: true, bg: '#0a1628', border: '#22d3ee' },
                  { label: 'Light', active: false, bg: '#f8fafc', border: '#94a3b8' },
                ].map(t => (
                  <button
                    key={t.label}
                    disabled={!t.active}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all"
                    style={t.active
                      ? { background: 'rgba(6,182,212,0.15)', color: '#22d3ee', border: '1px solid rgba(6,182,212,0.3)' }
                      : { background: '#071424', color: '#4a7aa0', border: `1px solid ${BORDER}` }
                    }
                  >
                    <span className="w-3 h-3 rounded-full" style={{ background: t.bg, border: `1px solid ${t.border}` }} />
                    {t.label}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Language" sublabel="Interface display language">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4" style={{ color: '#4a7aa0' }} />
                <select
                  className="flex-1 px-3 py-2.5 text-sm rounded-lg focus:outline-none text-slate-200"
                  style={{ background: '#071424', border: `1px solid ${BORDER}` }}
                >
                  <option>English (US)</option>
                  <option disabled>Español (Coming soon)</option>
                </select>
              </div>
            </Field>
          </Section>
        </div>
      )}

      {/* Security Tab */}
      {tab === 'security' && (
        <div className="space-y-5">
          <Section title="Change Password">
            <Field label="Current Password" sublabel="Enter your existing password">
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="w-full px-3 py-2.5 text-sm rounded-lg focus:outline-none text-slate-200 pr-10"
                  style={{ background: '#071424', border: `1px solid ${BORDER}` }}
                />
                <button
                  onClick={() => setShowPw(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </Field>
            <Field label="New Password" sublabel="At least 8 characters with numbers">
              <Input placeholder="Enter new password" type="password" />
            </Field>
          </Section>

          <Section title="Security Options">
            {[
              { label: 'Two-Factor Authentication', sub: 'Add an extra layer of security to your account', on: false },
              { label: 'Login Notifications',       sub: 'Get notified when someone logs into your account', on: true },
              { label: 'Audit Trail',               sub: 'Log all actions taken in the system', on: true },
            ].map(s => (
              <Field key={s.label} label={s.label} sublabel={s.sub}>
                <div className="flex items-center justify-end"><Toggle checked={s.on} onChange={() =>{}} /></div>
              </Field>
            ))}
          </Section>
        </div>
      )}
    </div>
  );
}
