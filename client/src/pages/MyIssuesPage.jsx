import { useState, useEffect } from 'react';
import { FileText } from 'lucide-react';
import IssueCard from '../components/issues/IssueCard';
import { issueService } from '../services/issueService';
import useAuthStore from '../stores/authStore';

export default function MyIssuesPage() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = useAuthStore(s => s.user);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await issueService.getAll({ reporter: user._id, limit: 100 });
        setIssues(data.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    if (user) fetch();
  }, [user]);

  if (loading) return <div className="flex items-center justify-center h-[60vh]"><div className="w-8 h-8 border-3 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-surface-900 mb-1">My Issues</h1>
      <p className="text-surface-500 mb-6">Issues you have reported</p>
      {issues.length === 0 ? (
        <div className="text-center py-16">
          <FileText className="w-12 h-12 text-surface-300 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-surface-600">No issues reported yet</h3>
          <p className="text-surface-400">Your reported issues will appear here</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {issues.map(issue => <IssueCard key={issue._id} issue={issue} />)}
        </div>
      )}
    </div>
  );
}
