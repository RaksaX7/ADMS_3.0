import { useState } from 'react';
import { User, Bell, Palette, Shield, Save, Eye, EyeOff, Building2, Clock, Globe } from 'lucide-react';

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

function Input({ placeholder, defaultValue, type = 'text' }: { placeholder?: string; defaultValue?: string; type?: string }) {
  return (
    <input
      type={type}
      defaultValue={defaultValue}
      placeholder={placeholder}
      className="w-full px-3 py-2.5 text-sm rounded-lg focus:outline-none text-slate-200"
      style={{ background: '#071424', border: `1px solid ${BORDER}` }}
    />
  );
}

function Toggle({ defaultChecked = false }: { defaultChecked?: boolean }) {
  const [on, setOn] = useState(defaultChecked);
  return (
    <button
      onClick={() => setOn(o => !o)}
      className="relative w-10 h-6 rounded-full transition-all"
      style={{ background: on ? 'rgba(6,182,212,0.8)' : '#1a3050' }}
    >
      <span
        className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform"
        style={{ transform: on ? 'translateX(16px)' : 'none' }}
      />
    </button>
  );
}

export function Settings() {
  const [tab, setTab]       = useState<Tab>('profile');
  const [showPw, setShowPw] = useState(false);

  const tabs: { id: Tab; label: string; icon: any }[] = [
    { id: 'profile',       label: 'Profile',        icon: User },
    { id: 'notifications', label: 'Notifications',  icon: Bell },
    { id: 'appearance',    label: 'Appearance',     icon: Palette },
    { id: 'security',      label: 'Security',       icon: Shield },
  ];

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
      {tab === 'profile' && (
        <div className="space-y-5">
          <Section title="Personal Information">
            <div className="flex items-center gap-4 pb-5" style={{ borderBottom: `1px solid ${BORDER}` }}>
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold text-cyan-400"
                style={{ background: 'rgba(6,182,212,0.15)', border: '2px solid rgba(6,182,212,0.3)' }}
              >
                HA
              </div>
              <div>
                <p className="text-white font-semibold">HR Admin</p>
                <p className="text-xs mt-0.5" style={{ color: '#4a7aa0' }}>admin@company.com · System Administrator</p>
                <button
                  className="mt-2 px-3 py-1 text-xs rounded-lg transition-all"
                  style={{ background: 'rgba(6,182,212,0.1)', color: '#22d3ee', border: '1px solid rgba(6,182,212,0.2)' }}
                >
                  Change Avatar
                </button>
              </div>
            </div>
            <Field label="Full Name" sublabel="Your display name in the system">
              <Input defaultValue="HR Admin" />
            </Field>
            <Field label="Email Address" sublabel="Used for notifications and login">
              <Input defaultValue="admin@company.com" type="email" />
            </Field>
            <Field label="Phone Number" sublabel="Optional contact number">
              <Input placeholder="+1 (555) 000-0000" type="tel" />
            </Field>
            <Field label="Job Title" sublabel="Your role in the organization">
              <Input defaultValue="HR Administrator" />
            </Field>
          </Section>

          <Section title="Company Information">
            <Field label="Company Name" sublabel="Organization name displayed in reports">
              <Input defaultValue="Acme Corporation" />
            </Field>
            <Field label="Working Hours" sublabel="Standard daily working hours">
              <div className="flex items-center gap-2">
                <Input defaultValue="09:00" type="time" />
                <span className="text-slate-500 text-sm">to</span>
                <Input defaultValue="17:00" type="time" />
              </div>
            </Field>
            <Field label="Late Threshold" sublabel="Minutes after start time considered 'late'">
              <div className="flex items-center gap-2">
                <Input defaultValue="15" type="number" />
                <span className="text-slate-500 text-sm">minutes</span>
              </div>
            </Field>
          </Section>

          <div className="flex justify-end">
            <button
              className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium text-white hover:opacity-90 transition-all"
              style={{ background: 'linear-gradient(135deg,#06b6d4,#0891b2)' }}
            >
              <Save className="w-4 h-4" />
              Save Changes
            </button>
          </div>
        </div>
      )}

      {/* Notifications Tab */}
      {tab === 'notifications' && (
        <Section title="Notification Preferences">
          <p className="text-xs -mt-3 mb-2" style={{ color: '#4a7aa0' }}>
            Choose which events trigger notifications for your account.
          </p>
          {[
            { label: 'New Leave Request',        sub: 'Notify when an employee submits a leave request',  on: true },
            { label: 'Leave Approved/Rejected',  sub: 'Notify when a leave decision is made',            on: true },
            { label: 'Employee Absent',          sub: 'Notify when an employee is marked absent',         on: true },
            { label: 'Late Check-ins',           sub: 'Notify when employees check in late',             on: false },
            { label: 'Report Ready',             sub: 'Notify when a scheduled report is generated',     on: true },
            { label: 'Shift Change',             sub: 'Notify when a shift assignment changes',          on: false },
            { label: 'Holiday Reminder',         sub: 'Send reminders 3 days before holidays',          on: true },
            { label: 'System Maintenance',       sub: 'Notify about scheduled maintenance windows',     on: true },
          ].map(n => (
            <Field key={n.label} label={n.label} sublabel={n.sub}>
              <div className="flex items-center justify-end"><Toggle defaultChecked={n.on} /></div>
            </Field>
          ))}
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
                  <option>English (UK)</option>
                  <option>Español</option>
                  <option>Français</option>
                </select>
              </div>
            </Field>
            <Field label="Date Format" sublabel="How dates are displayed throughout the app">
              <select
                className="w-full px-3 py-2.5 text-sm rounded-lg focus:outline-none text-slate-200"
                style={{ background: '#071424', border: `1px solid ${BORDER}` }}
              >
                <option>YYYY-MM-DD (2026-02-28)</option>
                <option>MM/DD/YYYY (02/28/2026)</option>
                <option>DD/MM/YYYY (28/02/2026)</option>
                <option>MMM DD, YYYY (Feb 28, 2026)</option>
              </select>
            </Field>
            <Field label="Time Format" sublabel="12-hour or 24-hour clock">
              <select
                className="w-full px-3 py-2.5 text-sm rounded-lg focus:outline-none text-slate-200"
                style={{ background: '#071424', border: `1px solid ${BORDER}` }}
              >
                <option>24-hour (09:00 – 17:00)</option>
                <option>12-hour (9:00 AM – 5:00 PM)</option>
              </select>
            </Field>
            <Field label="Compact Mode" sublabel="Reduce spacing for more data density">
              <div className="flex items-center justify-end"><Toggle defaultChecked={false} /></div>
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
                  defaultValue="••••••••"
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
            <Field label="Confirm Password" sublabel="Re-enter your new password">
              <Input placeholder="Confirm new password" type="password" />
            </Field>
          </Section>

          <Section title="Security Options">
            {[
              { label: 'Two-Factor Authentication', sub: 'Add an extra layer of security to your account', on: false },
              { label: 'Login Notifications',       sub: 'Get notified when someone logs into your account', on: true },
              { label: 'Session Timeout',           sub: 'Automatically log out after 30 minutes of inactivity', on: true },
              { label: 'Audit Trail',               sub: 'Log all actions taken in the system', on: true },
            ].map(s => (
              <Field key={s.label} label={s.label} sublabel={s.sub}>
                <div className="flex items-center justify-end"><Toggle defaultChecked={s.on} /></div>
              </Field>
            ))}
          </Section>

          <div className="flex justify-end">
            <button
              className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium text-white hover:opacity-90 transition-all"
              style={{ background: 'linear-gradient(135deg,#06b6d4,#0891b2)' }}
            >
              <Save className="w-4 h-4" />
              Save Security Settings
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
