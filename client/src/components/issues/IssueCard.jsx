import { Link } from 'react-router-dom';
import { MapPin, ThumbsUp, MessageSquare, Clock } from 'lucide-react';
import StatusBadge from './StatusBadge';
import CategoryBadge from './CategoryBadge';
import { timeAgo } from '../../lib/utils';

export default function IssueCard({ issue }) {
  return (
    <Link
      to={`/issues/${issue._id}`}
      className="block bg-white rounded-xl border border-surface-200 p-4 hover:border-primary-300 hover:shadow-lg hover:shadow-primary-500/5 transition-all duration-200 animate-fade-in"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="text-sm font-semibold text-surface-800 line-clamp-2 leading-snug">
          {issue.title}
        </h3>
        <StatusBadge status={issue.status} />
      </div>

      {/* Category */}
      <div className="mb-3">
        <CategoryBadge category={issue.category} />
      </div>

      {/* Description */}
      <p className="text-xs text-surface-500 line-clamp-2 mb-3">
        {issue.description}
      </p>

      {/* Image preview */}
      {issue.images?.length > 0 && (
        <div className="flex gap-1.5 mb-3 overflow-hidden">
          {issue.images.slice(0, 3).map((img, i) => (
            <img
              key={i}
              src={img}
              alt=""
              className="w-16 h-16 rounded-lg object-cover border border-surface-200"
            />
          ))}
          {issue.images.length > 3 && (
            <div className="w-16 h-16 rounded-lg bg-surface-100 flex items-center justify-center text-xs font-medium text-surface-500">
              +{issue.images.length - 3}
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-surface-400">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <ThumbsUp className="w-3 h-3" />
            {issue.upvotes?.length || 0}
          </span>
          <span className="flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {issue.address || 'Location set'}
          </span>
        </div>
        <span className="flex items-center gap-1">
          <Clock className="w-3 h-3" />
          {timeAgo(issue.createdAt)}
        </span>
      </div>
    </Link>
  );
}
