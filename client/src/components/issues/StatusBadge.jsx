import { STATUS_MAP } from '../../lib/utils';

export default function StatusBadge({ status, size = 'sm' }) {
  const info = STATUS_MAP[status] || STATUS_MAP.open;
  const sizeClasses = size === 'lg' ? 'px-3 py-1.5 text-sm' : 'px-2 py-0.5 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold rounded-full border ${sizeClasses}`}
      style={{
        color: info.color,
        backgroundColor: info.bg,
        borderColor: info.color + '30',
      }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{ backgroundColor: info.color }}
      />
      {info.label}
    </span>
  );
}
