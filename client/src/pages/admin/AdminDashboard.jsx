import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Clock, CheckCircle, XCircle, TrendingUp, ArrowRight } from 'lucide-react';
import { issueService } from '../../services/issueService';
import { analyticsService } from '../../services/issueService';
import StatusBadge from '../../components/issues/StatusBadge';
import { formatDate, CATEGORY_MAP } from '../../lib/utils';
import { toast } from 'sonner';

export default function AdminDashboard() {
  const [summary, setSummary] = useState(null);
  const [recentIssues, setRecentIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [sumRes, issuesRes] = await Promise.all([
          analyticsService.getSummary(),
          issueService.getAll({ sort: '-createdAt', limit: 10 }),
        ]);
        setSummary(sumRes.data.data);
        setRecentIssues(issuesRes.data.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  const handleStatusChange = async (issueId, status) => {
    try {
      await issueService.updateStatus(issueId, { status });
      setRecentIssues(prev => prev.map(i => i._id === issueId ? { ...i, status } : i));
      toast.success(`Status updated to ${status}`);
    } catch (err) { toast.error('Failed to update status'); }
  };

  if (loading) return <div className="flex items-center justify-center h-[60vh]"><div className="w-8 h-8 border-3 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>;

  const getCount = (status) => summary?.byStatus?.find(s => s._id === status)?.count || 0;

  const statCards = [
    { label: 'Open', count: getCount('open'), icon: AlertCircle, color: 'text-danger-500', bg: 'bg-danger-50' },
    { label: 'In Progress', count: getCount('in_progress'), icon: Clock, color: 'text-warning-500', bg: 'bg-warning-50' },
    { label: 'Resolved', count: getCount('resolved'), icon: CheckCircle, color: 'text-success-500', bg: 'bg-success-50' },
    { label: 'Total', count: summary?.totalIssues || 0, icon: TrendingUp, color: 'text-primary-500', bg: 'bg-primary-50' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Admin Dashboard</h1>
          <p className="text-surface-500">Overview of community issues</p>
        </div>
        <Link to="/admin/analytics" className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-primary-600 bg-primary-50 rounded-lg hover:bg-primary-100">
          View Analytics <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map(({ label, count, icon: Icon, color, bg }) => (
          <div key={label} className="bg-white rounded-xl border border-surface-200 p-5 hover:shadow-md transition-shadow">
            <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center mb-3`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <p className="text-2xl font-bold text-surface-900">{count}</p>
            <p className="text-sm text-surface-500">{label}</p>
          </div>
        ))}
      </div>

      {/* Avg Resolution */}
      {summary?.avgResolutionHours > 0 && (
        <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl p-5 mb-8 text-white">
          <p className="text-sm opacity-80">Average Resolution Time</p>
          <p className="text-3xl font-bold">{summary.avgResolutionHours}h</p>
        </div>
      )}

      {/* Recent Issues Table */}
      <div className="bg-white rounded-xl border border-surface-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-surface-100">
          <h2 className="text-lg font-semibold text-surface-900">Recent Issues</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-surface-50">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-medium text-surface-500 uppercase">Issue</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-surface-500 uppercase">Category</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-surface-500 uppercase">Status</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-surface-500 uppercase">Date</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-surface-500 uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-100">
              {recentIssues.map(issue => (
                <tr key={issue._id} className="hover:bg-surface-50">
                  <td className="px-5 py-3">
                    <Link to={`/issues/${issue._id}`} className="text-sm font-medium text-surface-800 hover:text-primary-600">{issue.title}</Link>
                    <p className="text-xs text-surface-400">{issue.reporter?.name}</p>
                  </td>
                  <td className="px-5 py-3"><span className="text-sm">{CATEGORY_MAP[issue.category]?.icon} {CATEGORY_MAP[issue.category]?.label}</span></td>
                  <td className="px-5 py-3"><StatusBadge status={issue.status} /></td>
                  <td className="px-5 py-3 text-sm text-surface-500">{formatDate(issue.createdAt)}</td>
                  <td className="px-5 py-3">
                    <select value={issue.status} onChange={e => handleStatusChange(issue._id, e.target.value)}
                      className="px-2 py-1 text-xs rounded-lg border border-surface-300 focus:border-primary-500 outline-none">
                      <option value="open">Open</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
