import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Link } from 'react-router-dom';
import StatusBadge from '../issues/StatusBadge';
import CategoryBadge from '../issues/CategoryBadge';
import { timeAgo } from '../../lib/utils';

// Fix leaflet default icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const STATUS_COLORS = {
  open: '#ef4444',
  in_progress: '#f59e0b',
  resolved: '#10b981',
  closed: '#6b7280',
};

const createStatusIcon = (status) => {
  const color = STATUS_COLORS[status] || '#6b7280';
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="40" viewBox="0 0 28 40">
      <path d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 26 14 26s14-15.5 14-26C28 6.268 21.732 0 14 0z" fill="${color}" stroke="white" stroke-width="2"/>
      <circle cx="14" cy="14" r="6" fill="white"/>
    </svg>
  `;
  return L.divIcon({
    html: svg,
    className: 'custom-marker',
    iconSize: [28, 40],
    iconAnchor: [14, 40],
    popupAnchor: [0, -40],
  });
};

// Component to recenter map
function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);
  return null;
}

export default function IssueMap({ issues = [], center, zoom = 12, onIssueClick, className = '' }) {
  const defaultCenter = center || [18.5204, 73.8567]; // Pune default

  return (
    <div className={`rounded-xl overflow-hidden border border-surface-200 shadow-sm ${className}`}>
      <MapContainer
        center={defaultCenter}
        zoom={zoom}
        style={{ height: '100%', width: '100%', minHeight: '400px' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapUpdater center={defaultCenter} />

        {issues.map((issue) => (
          <Marker
            key={issue._id}
            position={[
              issue.location?.coordinates?.[1] || 0,
              issue.location?.coordinates?.[0] || 0,
            ]}
            icon={createStatusIcon(issue.status)}
            eventHandlers={{
              click: () => onIssueClick?.(issue),
            }}
          >
            <Popup>
              <div className="min-w-[200px] p-1">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h3 className="font-semibold text-sm text-surface-800 line-clamp-2">{issue.title}</h3>
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <StatusBadge status={issue.status} />
                  <CategoryBadge category={issue.category} />
                </div>
                <p className="text-xs text-surface-500 mb-2">{issue.address || 'No address'}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-surface-400">{timeAgo(issue.createdAt)}</span>
                  <Link
                    to={`/issues/${issue._id}`}
                    className="text-xs font-medium text-primary-600 hover:text-primary-700"
                  >
                    View Details →
                  </Link>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
