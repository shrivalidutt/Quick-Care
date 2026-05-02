import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, List, Map as MapIcon, Filter, Search } from 'lucide-react';
import IssueMap from '../components/map/IssueMap';
import IssueCard from '../components/issues/IssueCard';
import { issueService } from '../services/issueService';
import { useSocket } from '../hooks/useSocket';
import useAuthStore from '../stores/authStore';
import { CATEGORY_MAP, STATUS_MAP } from '../lib/utils';

export default function HomePage() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('map');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({ status: '', category: '', search: '' });
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);
  const { subscribe } = useSocket();

  const fetchIssues = async () => {
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.category) params.category = filters.category;
      params.limit = 100;
      const { data } = await issueService.getAll(params);
      setIssues(data.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchIssues(); }, [filters.status, filters.category]);

  useEffect(() => {
    const unsub1 = subscribe('issue:created', (issue) => setIssues(prev => [issue, ...prev]));
    const unsub2 = subscribe('issue:updated', (updated) => setIssues(prev => prev.map(i => i._id === updated._id ? updated : i)));
    const unsub3 = subscribe('issue:deleted', ({ id }) => setIssues(prev => prev.filter(i => i._id !== id)));
    return () => { unsub1(); unsub2(); unsub3(); };
  }, [subscribe]);

  const filtered = issues.filter(i => {
    if (filters.search) {
      const s = filters.search.toLowerCase();
      return i.title.toLowerCase().includes(s) || i.description.toLowerCase().includes(s);
    }
    return true;
  });

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      {/* Toolbar */}
      <div className="sticky top-16 z-40 glass border-b border-surface-200/50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button onClick={() => setView('map')} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${view === 'map' ? 'bg-primary-100 text-primary-700' : 'text-surface-500 hover:bg-surface-100'}`}>
              <MapIcon className="w-4 h-4" /> Map
            </button>
            <button onClick={() => setView('list')} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${view === 'list' ? 'bg-primary-100 text-primary-700' : 'text-surface-500 hover:bg-surface-100'}`}>
              <List className="w-4 h-4" /> List
            </button>
            <button onClick={() => setShowFilters(!showFilters)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${showFilters ? 'bg-primary-100 text-primary-700' : 'text-surface-500 hover:bg-surface-100'}`}>
              <Filter className="w-4 h-4" /> Filters
            </button>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-surface-400">{filtered.length} issues</span>
            {isAuthenticated && (
              <Link to="/report" className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-primary-500 to-primary-600 text-white text-sm font-semibold rounded-lg shadow-md shadow-primary-500/25 hover:from-primary-600 hover:to-primary-700 transition-all">
                <Plus className="w-4 h-4" /> Report
              </Link>
            )}
          </div>
        </div>

        {/* Filter panel */}
        {showFilters && (
          <div className="max-w-7xl mx-auto px-4 pb-3 animate-fade-in">
            <div className="flex flex-wrap gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
                <input type="text" placeholder="Search issues..." value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-surface-300 text-sm focus:border-primary-500 outline-none" />
              </div>
              <select value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}
                className="px-3 py-2 rounded-lg border border-surface-300 text-sm focus:border-primary-500 outline-none">
                <option value="">All Statuses</option>
                {Object.entries(STATUS_MAP).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
              <select value={filters.category} onChange={e => setFilters({ ...filters, category: e.target.value })}
                className="px-3 py-2 rounded-lg border border-surface-300 text-sm focus:border-primary-500 outline-none">
                <option value="">All Categories</option>
                {Object.entries(CATEGORY_MAP).map(([k, v]) => <option key={k} value={k}>{v.icon} {v.label}</option>)}
              </select>
              {(filters.status || filters.category || filters.search) && (
                <button onClick={() => setFilters({ status: '', category: '', search: '' })} className="px-3 py-2 text-sm text-danger-600 hover:bg-danger-50 rounded-lg">Clear</button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center h-[60vh]">
          <div className="w-8 h-8 border-3 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
        </div>
      ) : view === 'map' ? (
        <div className="h-[calc(100vh-8rem)]">
          <IssueMap issues={filtered} className="h-full rounded-none border-0" />
        </div>
      ) : (
        <div className="max-w-7xl mx-auto px-4 py-6">
          {filtered.length === 0 ? (
            <div className="text-center py-16">
              <MapIcon className="w-12 h-12 text-surface-300 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-surface-600">No issues found</h3>
              <p className="text-surface-400 mt-1">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map(issue => <IssueCard key={issue._id} issue={issue} />)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
