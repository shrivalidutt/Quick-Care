import { CATEGORY_MAP } from '../../lib/utils';

export default function CategoryBadge({ category, size = 'sm' }) {
  const info = CATEGORY_MAP[category] || CATEGORY_MAP.other;
  const sizeClasses = size === 'lg' ? 'px-3 py-1.5 text-sm' : 'px-2 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1 font-medium rounded-lg ${sizeClasses}`}
      style={{
        backgroundColor: info.color + '15',
        color: info.color,
      }}
    >
      <span>{info.icon}</span>
      {info.label}
    </span>
  );
}
