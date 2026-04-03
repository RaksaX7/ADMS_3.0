import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { 
  Search, Users, CalendarCheck, FileText, 
  QrCode, Loader2, X, ChevronRight, ExternalLink 
} from 'lucide-react';
import { searchApi } from '../api/apiClient';

// ─── Design Tokens (Matches AdminLayout) ──────────────────────────────
const C = {
  border:    'rgba(255,255,255,0.06)',
  cyan:      '#2dd4bf',
  textMuted: '#64748b',
  textBody:  '#94a3b8',
  textHead:  '#f1f5f9',
  card:      '#111827',
  dropdown:  '#0a101f',
};

interface SearchResults {
  employees: any[];
  attendance: any[];
  leaves: any[];
  qr_sessions: any[];
}

export function GlobalSearch() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResults | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search
  useEffect(() => {
    if (!query.trim() || query.length < 2) {
      setResults(null);
      setIsLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const data = await searchApi.globalSearch(query);
        setResults(data);
        setIsOpen(true);
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setIsLoading(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);

  const handleNavigate = (path: string, id: number) => {
    setIsOpen(false);
    setQuery('');
    // Depending on the page, we might want to pass an ID as a query param or navigate to a detail view
    navigate(`${path}?search_id=${id}`);
  };

  const hasResults = results && (
    results.employees.length > 0 || 
    results.attendance.length > 0 || 
    results.leaves.length > 0 || 
    results.qr_sessions.length > 0
  );

  return (
    <div className="relative group" ref={containerRef}>
      {/* Search Bar Input */}
      <div className="relative">
        <Search 
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors group-focus-within:text-cyan-400" 
          style={{ color: query ? C.cyan : C.textBody }} 
          strokeWidth={1.8} 
        />
        <input 
          type="text" 
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => query.length >= 2 && setIsOpen(true)}
          placeholder="Search dashboard..." 
          className="pl-9 pr-10 py-2 rounded-xl text-[13px] w-[240px] focus:w-[320px] focus:outline-none transition-all duration-300 placeholder:text-slate-500"
          style={{ 
            background: C.card, 
            border: `1px solid ${isOpen ? 'rgba(45,212,191,0.3)' : C.border}`, 
            color: C.textHead,
            boxShadow: isOpen ? '0 0 20px rgba(45,212,191,0.1)' : 'inset 0 2px 4px rgba(0,0,0,0.2)'
          }} 
        />
        
        {/* Loading / Clear Actions */}
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
          {isLoading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
          ) : query && (
            <button 
              onClick={() => setQuery('')}
              className="p-1 rounded-md hover:bg-white/10 text-slate-500 hover:text-white transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Results Dropdown */}
      {isOpen && query.length >= 2 && (
        <div 
          ref={dropdownRef}
          className="absolute right-0 mt-3 w-[420px] rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden origin-top-right animate-in fade-in slide-in-from-top-4 z-[100]" 
          style={{ background: C.dropdown, border: `1px solid ${C.border}`, backdropFilter: 'blur(12px)' }}
        >
          <div className="max-h-[500px] overflow-y-auto custom-scrollbar">
            {!isLoading && !hasResults ? (
              <div className="p-8 text-center">
                <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Search className="w-6 h-6 text-slate-600" />
                </div>
                <p className="text-white text-sm font-medium">No results found for "{query}"</p>
                <p className="text-slate-500 text-xs mt-1">Try searching for names, IDs, or departments.</p>
              </div>
            ) : (
              <>
                {/* Employees */}
                {results?.employees && results.employees.length > 0 && (
                  <ResultCategory 
                    title="Employees" 
                    icon={<Users className="w-4 h-4" />} 
                    count={results.employees.length}
                    items={results.employees.map(emp => {
                      const user = emp.user || {};
                      const name = `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username || 'Unknown';
                      return {
                        id: emp.id,
                        label: name,
                        sub: `${emp.employee_id} • ${emp.department || 'No Dept'}`,
                        path: '/admin/employees'
                      };
                    })}
                    onSelect={handleNavigate}
                  />
                )}

                {/* Attendance */}
                {results?.attendance && results.attendance.length > 0 && (
                  <ResultCategory 
                    title="Attendance" 
                    icon={<CalendarCheck className="w-4 h-4" />} 
                    count={results.attendance.length}
                    items={results.attendance.map(att => {
                      const user = att.employee?.user || {};
                      const name = `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username || 'Unknown';
                      return {
                        id: att.id,
                        label: name,
                        sub: `${att.date} • ${att.status}`,
                        path: '/admin/attendance'
                      };
                    })}
                    onSelect={handleNavigate}
                  />
                )}

                {/* Leave Requests */}
                {results?.leaves && results.leaves.length > 0 && (
                  <ResultCategory 
                    title="Leave Requests" 
                    icon={<FileText className="w-4 h-4" />} 
                    count={results.leaves.length}
                    items={results.leaves.map(lv => {
                      const user = lv.employee?.user || {};
                      const name = `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username || 'Unknown';
                      return {
                        id: lv.id,
                        label: name,
                        sub: `${lv.leave_type} • ${lv.status}`,
                        path: '/admin/leave-requests'
                      };
                    })}
                    onSelect={handleNavigate}
                  />
                )}

                {/* QR Sessions */}
                {results?.qr_sessions && results.qr_sessions.length > 0 && (
                  <ResultCategory 
                    title="QR Sessions" 
                    icon={<QrCode className="w-4 h-4" />} 
                    count={results.qr_sessions.length}
                    items={results.qr_sessions.map(s => ({
                      id: s.id,
                      label: `Session #${s.id}`,
                      sub: `${s.session_type} • ${new Date(s.created_at).toLocaleDateString()}`,
                      path: '/admin/qr-session'
                    }))}
                    onSelect={handleNavigate}
                  />
                )}
              </>
            )}
          </div>
          
          {/* Footer */}
          <div className="p-3 bg-white/5 flex items-center justify-between" style={{ borderTop: `1px solid ${C.border}` }}>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Search results for: {query}</p>
            <div className="flex gap-2">
               <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-slate-400 border border-white/5">ESC to close</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ResultCategory({ title, icon, items, onSelect, count }: { 
  title: string; 
  icon: React.ReactNode; 
  items: any[]; 
  onSelect: (path: string, id: number) => void;
  count: number;
}) {
  return (
    <div className="p-2">
      <div className="px-3 py-2 flex items-center justify-between">
        <div className="flex items-center gap-2 text-slate-500 uppercase text-[10px] font-bold tracking-widest">
           {icon}
           <span>{title}</span>
        </div>
        <span className="text-[10px] text-cyan-400/60 font-medium">{count} matches</span>
      </div>
      <div className="space-y-0.5">
        {items.map((item, idx) => (
          <button
            key={idx}
            onClick={() => onSelect(item.path, item.id)}
            className="w-full flex items-center gap-3 p-2.5 rounded-xl transition-all hover:bg-white/5 text-left group"
          >
            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center shrink-0 border border-white/5 group-hover:border-cyan-500/30 transition-colors">
              <ChevronRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-cyan-400" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[13px] text-white font-medium truncate group-hover:text-cyan-300 transition-colors">{item.label}</div>
              <div className="text-[11px] text-slate-500 truncate">{item.sub}</div>
            </div>
            <ExternalLink className="w-3 h-3 text-slate-700 opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
        ))}
      </div>
    </div>
  );
}
