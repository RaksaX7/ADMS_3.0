import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Users, Clock, Loader2 } from 'lucide-react';
import { shiftsApi, employeesApi } from '../../api/apiClient';

const CARD_BG = '#0F1929';
const BORDER = '#1E293B';

interface Shift {
  id: number;
  name: string;
  start_time: string;
  end_time: string;
  color: string;
  days: string[];
  assigned_count: number;
}

interface Employee {
  id: number;
  name: string;
  dept: string;
}

export function ManagerShiftManagement() {
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingShift, setEditingShift] = useState<Shift | null>(null);
  const [showAssign, setShowAssign] = useState<Shift | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployees, setSelectedEmployees] = useState<number[]>([]);

  const [formData, setFormData] = useState({
    name: '',
    start_time: '09:00',
    end_time: '17:00',
    color: '#22d3ee',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
  });

  const fetchShifts = async () => {
    try {
      const data = await shiftsApi.list();
      setShifts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch shifts:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      const data = await employeesApi.list();
      setEmployees(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      console.error('Failed to fetch employees:', err);
    }
  };

  useEffect(() => {
    fetchShifts();
    fetchEmployees();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingShift) {
        await shiftsApi.update(editingShift.id, formData);
      }
      fetchShifts();
      setShowForm(false);
      setEditingShift(null);
      resetForm();
    } catch (err) {
      console.error('Failed to save shift:', err);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this shift?')) return;
    try {
      await shiftsApi.delete(id);
      fetchShifts();
    } catch (err) {
      console.error('Failed to delete shift:', err);
    }
  };

  const handleAssign = async () => {
    if (!showAssign) return;
    try {
      await shiftsApi.assign(showAssign.id, selectedEmployees);
      fetchShifts();
      setShowAssign(null);
      setSelectedEmployees([]);
    } catch (err) {
      console.error('Failed to assign employees:', err);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      start_time: '09:00',
      end_time: '17:00',
      color: '#22d3ee',
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    });
  };

  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-white text-2xl font-bold">Shift Management</h2>
          <p className="text-[14px] mt-1" style={{ color: '#94A3B8' }}>
            Manage team shifts and schedules
          </p>
        </div>
        <button
          onClick={() => { resetForm(); setEditingShift(null); setShowForm(true); }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-[14px] font-semibold text-white transition-all hover:brightness-110"
          style={{ background: '#00C9A7' }}
        >
          <Plus className="w-4 h-4" />
          Add Shift
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {shifts.map(shift => (
            <div
              key={shift.id}
              className="rounded-2xl p-5"
              style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ background: `${shift.color}20`, border: `1px solid ${shift.color}40` }}
                  >
                    <Clock className="w-5 h-5" style={{ color: shift.color }} />
                  </div>
                  <div>
                    <h3 className="text-white font-bold">{shift.name}</h3>
                    <p className="text-[13px]" style={{ color: '#94A3B8' }}>
                      {shift.start_time} – {shift.end_time}
                    </p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => {
                      setEditingShift(shift);
                      setFormData({
                        name: shift.name,
                        start_time: shift.start_time,
                        end_time: shift.end_time,
                        color: shift.color,
                        days: shift.days,
                      });
                      setShowForm(true);
                    }}
                    className="p-2 rounded-lg text-slate-400 hover:text-cyan-400 transition-colors"
                    style={{ background: 'rgba(0,201,167,0.06)', border: '1px solid rgba(0,201,167,0.12)' }}
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(shift.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-400 transition-colors"
                    style={{ background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.12)' }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 mb-4">
                {DAYS.map(day => (
                  <span
                    key={day}
                    className="px-2 py-1 rounded-lg text-[11px] font-medium"
                    style={{
                      background: shift.days.includes(day) ? `${shift.color}20` : 'rgba(255,255,255,0.03)',
                      color: shift.days.includes(day) ? shift.color : '#64748b',
                    }}
                  >
                    {day}
                  </span>
                ))}
              </div>

              <button
                onClick={() => { setShowAssign(shift); fetchEmployees(); }}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-[13px] font-medium transition-all hover:brightness-110"
                style={{ background: 'rgba(0,201,167,0.1)', color: '#00C9A7', border: '1px solid rgba(0,201,167,0.2)' }}
              >
                <Users className="w-4 h-4" />
                Assign Employees ({shift.assigned_count})
              </button>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)' }}>
          <div className="rounded-2xl w-full max-w-md p-6" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
            <h3 className="text-white text-lg font-bold mb-4">
              {editingShift ? 'Edit Shift' : 'Add New Shift'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[13px] font-medium mb-1.5" style={{ color: '#94A3B8' }}>Shift Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg text-sm focus:outline-none"
                  style={{ background: '#0B1120', border: `1px solid ${BORDER}`, color: '#fff' }}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-medium mb-1.5" style={{ color: '#94A3B8' }}>Start Time</label>
                  <input
                    type="time"
                    value={formData.start_time}
                    onChange={e => setFormData({ ...formData, start_time: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg text-sm focus:outline-none"
                    style={{ background: '#0B1120', border: `1px solid ${BORDER}`, color: '#fff', colorScheme: 'dark' }}
                    required
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium mb-1.5" style={{ color: '#94A3B8' }}>End Time</label>
                  <input
                    type="time"
                    value={formData.end_time}
                    onChange={e => setFormData({ ...formData, end_time: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg text-sm focus:outline-none"
                    style={{ background: '#0B1120', border: `1px solid ${BORDER}`, color: '#fff', colorScheme: 'dark' }}
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-[13px] font-medium mb-1.5" style={{ color: '#94A3B8' }}>Color</label>
                <input
                  type="color"
                  value={formData.color}
                  onChange={e => setFormData({ ...formData, color: e.target.value })}
                  className="w-full h-10 rounded-lg cursor-pointer"
                  style={{ background: '#0B1120', border: `1px solid ${BORDER}` }}
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium mb-1.5" style={{ color: '#94A3B8' }}>Working Days</label>
                <div className="flex gap-2 flex-wrap">
                  {DAYS.map(day => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => {
                        const newDays = formData.days.includes(day)
                          ? formData.days.filter(d => d !== day)
                          : [...formData.days, day];
                        setFormData({ ...formData, days: newDays });
                      }}
                      className="px-3 py-1.5 rounded-lg text-[12px] font-medium transition-all"
                      style={formData.days.includes(day)
                        ? { background: 'rgba(0,201,167,0.2)', color: '#00C9A7', border: '1px solid rgba(0,201,167,0.3)' }
                        : { background: 'rgba(255,255,255,0.03)', color: '#64748b', border: '1px solid rgba(255,255,255,0.1)' }
                      }
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowForm(false); setEditingShift(null); }}
                  className="flex-1 py-2.5 rounded-xl text-sm font-medium text-slate-400"
                  style={{ background: '#0B1120', border: `1px solid ${BORDER}` }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white"
                  style={{ background: '#00C9A7' }}
                >
                  {editingShift ? 'Update' : 'Create'} Shift
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAssign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)' }}>
          <div className="rounded-2xl w-full max-w-md p-6" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
            <h3 className="text-white text-lg font-bold mb-2">Assign Employees to {showAssign.name}</h3>
            <p className="text-[13px] mb-4" style={{ color: '#94A3B8' }}>Select employees to assign to this shift</p>
            <div className="max-h-64 overflow-y-auto space-y-2 mb-4">
              {employees.map(emp => (
                <label
                  key={emp.id}
                  className="flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all"
                  style={{ background: selectedEmployees.includes(emp.id) ? 'rgba(0,201,167,0.1)' : 'rgba(255,255,255,0.02)', border: `1px solid ${selectedEmployees.includes(emp.id) ? 'rgba(0,201,167,0.3)' : BORDER}` }}
                >
                  <input
                    type="checkbox"
                    checked={selectedEmployees.includes(emp.id)}
                    onChange={e => {
                      if (e.target.checked) {
                        setSelectedEmployees([...selectedEmployees, emp.id]);
                      } else {
                        setSelectedEmployees(selectedEmployees.filter(id => id !== emp.id));
                      }
                    }}
                    className="w-4 h-4 rounded accent-cyan-400"
                  />
                  <div>
                    <p className="text-white text-sm font-medium">{emp.name}</p>
                    <p className="text-[12px]" style={{ color: '#94A3B8' }}>{emp.dept}</p>
                  </div>
                </label>
              ))}
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => { setShowAssign(null); setSelectedEmployees([]); }}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium text-slate-400"
                style={{ background: '#0B1120', border: `1px solid ${BORDER}` }}
              >
                Cancel
              </button>
              <button
                onClick={handleAssign}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white"
                style={{ background: '#00C9A7' }}
              >
                Assign ({selectedEmployees.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
