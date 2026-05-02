import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const CATEGORY_MAP = {
  road_damage: { label: 'Road Damage', icon: '🛣️', color: '#ef4444' },
  streetlight: { label: 'Streetlight Outage', icon: '💡', color: '#f59e0b' },
  water_leak: { label: 'Water Leak / Supply', icon: '💧', color: '#3b82f6' },
  garbage: { label: 'Garbage / Waste', icon: '🗑️', color: '#84cc16' },
  public_safety: { label: 'Public Safety', icon: '🚨', color: '#ef4444' },
  drainage: { label: 'Drainage / Flooding', icon: '🌊', color: '#06b6d4' },
  tree_hazard: { label: 'Tree / Vegetation Hazard', icon: '🌳', color: '#22c55e' },
  other: { label: 'Other', icon: '❓', color: '#8b5cf6' },
};

export const STATUS_MAP = {
  open: { label: 'Open', color: '#ef4444', bg: '#fef2f2' },
  in_progress: { label: 'In Progress', color: '#f59e0b', bg: '#fffbeb' },
  resolved: { label: 'Resolved', color: '#10b981', bg: '#ecfdf5' },
  closed: { label: 'Closed', color: '#6b7280', bg: '#f3f4f6' },
};

export const SEVERITY_MAP = {
  low: { label: 'Low', color: '#22c55e' },
  medium: { label: 'Medium', color: '#f59e0b' },
  high: { label: 'High', color: '#ef4444' },
  critical: { label: 'Critical', color: '#dc2626' },
};

export const formatDate = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const formatDateTime = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const timeAgo = (date) => {
  if (!date) return '';
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  const intervals = [
    { label: 'year', seconds: 31536000 },
    { label: 'month', seconds: 2592000 },
    { label: 'week', seconds: 604800 },
    { label: 'day', seconds: 86400 },
    { label: 'hour', seconds: 3600 },
    { label: 'minute', seconds: 60 },
  ];

  for (const interval of intervals) {
    const count = Math.floor(seconds / interval.seconds);
    if (count >= 1) {
      return `${count} ${interval.label}${count > 1 ? 's' : ''} ago`;
    }
  }
  return 'just now';
};
