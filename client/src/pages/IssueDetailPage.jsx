import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, ThumbsUp, Clock, User, ArrowLeft, Send } from 'lucide-react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import StatusBadge from '../components/issues/StatusBadge';
import CategoryBadge from '../components/issues/CategoryBadge';
import { issueService, commentService } from '../services/issueService';
import { useSocket } from '../hooks/useSocket';
import useAuthStore from '../stores/authStore';
import { formatDateTime, timeAgo, SEVERITY_MAP } from '../lib/utils';
import { toast } from 'sonner';

const pinIcon = L.divIcon({
  html: `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="40" viewBox="0 0 28 40"><path d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 26 14 26s14-15.5 14-26C28 6.268 21.732 0 14 0z" fill="#4f46e5" stroke="white" stroke-width="2"/><circle cx="14" cy="14" r="6" fill="white"/></svg>`,
  className: 'custom-marker', iconSize: [28, 40], iconAnchor: [14, 40],
});

export default function IssueDetailPage() {
  const { id } = useParams();
  const [issue, setIssue] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [upvoting, setUpvoting] = useState(false);
  const { user, isAuthenticated } = useAuthStore();
  const { subscribe, subscribeToIssue } = useSocket();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [issueRes, commentsRes] = await Promise.all([
          issueService.getById(id), commentService.getByIssue(id),
        ]);
        setIssue(issueRes.data.data);
        setComments(commentsRes.data.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchData();
    const unsub = subscribeToIssue(id);
    return () => unsub();
  }, [id]);

  useEffect(() => {
    const u1 = subscribe('issue:statusChanged', (updated) => { if (updated._id === id) setIssue(updated); });
    const u2 = subscribe('comment:created', (comment) => { if (comment.issue === id) setComments(prev => [...prev, comment]); });
    return () => { u1(); u2(); };
  }, [id, subscribe]);

  const handleUpvote = async () => {
    if (!isAuthenticated) { toast.error('Please login to upvote'); return; }
    setUpvoting(true);
    try {
      const { data } = await issueService.toggleUpvote(id);
      setIssue(prev => ({ ...prev, upvotes: data.data.upvotes }));
    } catch (err) { toast.error('Failed to upvote'); }
    finally { setUpvoting(false); }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      const { data } = await commentService.add(id, { body: newComment });
      setComments(prev => [...prev, data.data]);
      setNewComment('');
    } catch (err) { toast.error('Failed to add comment'); }
  };

  if (loading) return <div className="flex items-center justify-center h-[60vh]"><div className="w-8 h-8 border-3 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>;
  if (!issue) return <div className="text-center py-16"><h3 className="text-lg font-semibold text-surface-600">Issue not found</h3></div>;

  const hasUpvoted = user && issue.upvotes?.includes(user._id);
  const coords = issue.location?.coordinates;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 animate-fade-in">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-surface-500 hover:text-primary-600 mb-4"><ArrowLeft className="w-4 h-4" /> Back to map</Link>

      <div className="bg-white rounded-2xl border border-surface-200 shadow-sm overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-surface-100">
          <div className="flex items-start justify-between gap-4 mb-3">
            <h1 className="text-xl font-bold text-surface-900">{issue.title}</h1>
            <StatusBadge status={issue.status} size="lg" />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <CategoryBadge category={issue.category} size="lg" />
            {issue.severity && <span className="px-2 py-0.5 text-xs font-semibold rounded-full" style={{ color: SEVERITY_MAP[issue.severity]?.color, backgroundColor: SEVERITY_MAP[issue.severity]?.color + '15' }}>{SEVERITY_MAP[issue.severity]?.label} severity</span>}
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          <p className="text-surface-700 leading-relaxed">{issue.description}</p>

          {/* Images */}
          {issue.images?.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {issue.images.map((img, i) => <img key={i} src={img} alt="" className="w-40 h-32 rounded-xl object-cover border border-surface-200 hover:scale-105 transition-transform cursor-pointer" />)}
            </div>
          )}

          {/* Map */}
          {coords && (
            <div className="rounded-xl overflow-hidden border border-surface-200 h-[200px]">
              <MapContainer center={[coords[1], coords[0]]} zoom={15} style={{ height: '100%', width: '100%' }} scrollWheelZoom={false}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <Marker position={[coords[1], coords[0]]} icon={pinIcon} />
              </MapContainer>
            </div>
          )}

          {/* Meta */}
          <div className="flex flex-wrap gap-4 text-sm text-surface-500">
            <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" />{issue.address || `${coords?.[1]?.toFixed(4)}, ${coords?.[0]?.toFixed(4)}`}</span>
            <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" />{formatDateTime(issue.createdAt)}</span>
            <span className="flex items-center gap-1.5"><User className="w-4 h-4" />{issue.reporter?.name}</span>
          </div>

          {/* Upvote */}
          <button onClick={handleUpvote} disabled={upvoting} className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-all ${hasUpvoted ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-surface-300 text-surface-600 hover:border-primary-300'}`}>
            <ThumbsUp className={`w-4 h-4 ${hasUpvoted ? 'fill-primary-500' : ''}`} />{issue.upvotes?.length || 0} upvotes
          </button>
        </div>

        {/* Comments */}
        <div className="border-t border-surface-100 p-6">
          <h2 className="text-lg font-semibold text-surface-900 mb-4">Comments ({comments.length})</h2>
          <div className="space-y-4 mb-6">
            {comments.map(c => (
              <div key={c._id} className={`p-4 rounded-xl ${c.isAdminNote ? 'bg-primary-50 border border-primary-200' : 'bg-surface-50 border border-surface-200'}`}>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-xs font-semibold">{c.author?.name?.charAt(0)}</div>
                  <span className="text-sm font-medium text-surface-800">{c.author?.name}</span>
                  {c.author?.role === 'admin' && <span className="px-1.5 py-0.5 text-xs font-medium bg-primary-100 text-primary-700 rounded">Admin</span>}
                  {c.isAdminNote && <span className="px-1.5 py-0.5 text-xs font-medium bg-warning-500 text-white rounded">Internal Note</span>}
                  <span className="text-xs text-surface-400 ml-auto">{timeAgo(c.createdAt)}</span>
                </div>
                <p className="text-sm text-surface-700">{c.body}</p>
              </div>
            ))}
            {comments.length === 0 && <p className="text-sm text-surface-400 text-center py-4">No comments yet</p>}
          </div>

          {isAuthenticated && (
            <form onSubmit={handleComment} className="flex gap-2">
              <input type="text" value={newComment} onChange={e => setNewComment(e.target.value)} placeholder="Add a comment..." className="flex-1 px-4 py-2.5 rounded-xl border border-surface-300 focus:border-primary-500 outline-none text-sm" maxLength={1000} />
              <button type="submit" className="px-4 py-2.5 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors"><Send className="w-4 h-4" /></button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
