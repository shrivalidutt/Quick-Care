import { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';
import { Download } from 'lucide-react';
import { analyticsService } from '../../services/issueService';
import { STATUS_MAP, CATEGORY_MAP } from '../../lib/utils';
import { toast } from 'sonner';

const STATUS_COLORS = { open: '#ef4444', in_progress: '#f59e0b', resolved: '#10b981', closed: '#6b7280' };

export default function AnalyticsPage() {
  const [summary, setSummary] = useState(null);
  const [trend, setTrend] = useState([]);
  const [period, setPeriod] = useState('daily');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [sumRes, trendRes] = await Promise.all([
          analyticsService.getSummary(),
          analyticsService.getTrend({ period, days: 30 }),
        ]);
        setSummary(sumRes.data.data);
        setTrend(trendRes.data.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, [period]);

  const handleExport = async () => {
    try {
      const res = await analyticsService.exportCSV({});
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'quickcare-issues.csv';
      link.click();
      toast.success('CSV exported');
    } catch (err) { toast.error('Export failed'); }
  };

  if (loading) return <div className="flex items-center justify-center h-[60vh]"><div className="w-8 h-8 border-3 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>;

  const statusData = summary?.byStatus?.map(s => ({ name: STATUS_MAP[s._id]?.label || s._id, value: s.count, color: STATUS_COLORS[s._id] || '#6b7280' })) || [];
  const categoryData = summary?.byCategory?.map(c => ({ name: CATEGORY_MAP[c._id]?.label || c._id, value: c.count, icon: CATEGORY_MAP[c._id]?.icon || '❓' })) || [];
  const trendData = trend.map(t => ({ date: t._id, reported: t.count, resolved: t.resolved }));

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Analytics</h1>
          <p className="text-surface-500">Issue reporting insights and trends</p>
        </div>
        <button onClick={handleExport} className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-primary-600 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Donut Chart - By Status */}
        <div className="bg-white rounded-xl border border-surface-200 p-6">
          <h3 className="text-lg font-semibold text-surface-900 mb-4">Issues by Status</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={4} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                {statusData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Bar Chart - By Category */}
        <div className="bg-white rounded-xl border border-surface-200 p-6">
          <h3 className="text-lg font-semibold text-surface-900 mb-4">Issues by Category</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={categoryData} layout="vertical" margin={{ left: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis type="number" />
              <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="value" fill="#6366f1" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Line Chart - Trend */}
      <div className="bg-white rounded-xl border border-surface-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-surface-900">Issues Over Time</h3>
          <div className="flex gap-1 p-1 bg-surface-100 rounded-lg">
            {['daily', 'weekly', 'monthly'].map(p => (
              <button key={p} onClick={() => setPeriod(p)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${period === p ? 'bg-white text-primary-700 shadow-sm' : 'text-surface-500 hover:text-surface-700'}`}>
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </button>
            ))}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="reported" stroke="#6366f1" strokeWidth={2} dot={{ r: 4 }} name="Reported" />
            <Line type="monotone" dataKey="resolved" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} name="Resolved" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
