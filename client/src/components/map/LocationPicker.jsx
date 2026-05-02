import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Navigation } from 'lucide-react';

const pinIcon = L.divIcon({
  html: `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="44" viewBox="0 0 28 40">
    <path d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 26 14 26s14-15.5 14-26C28 6.268 21.732 0 14 0z" fill="#4f46e5" stroke="white" stroke-width="2"/>
    <circle cx="14" cy="14" r="6" fill="white"/>
  </svg>`,
  className: 'custom-marker',
  iconSize: [32, 44],
  iconAnchor: [16, 44],
});

function ClickHandler({ onClick }) {
  useMapEvents({
    click: (e) => {
      onClick([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
}

export default function LocationPicker({ value, onChange }) {
  const [position, setPosition] = useState(value || null);
  const defaultCenter = [18.5204, 73.8567]; // Pune

  const handleClick = (latlng) => {
    setPosition(latlng);
    onChange?.(latlng);
  };

  const handleUseMyLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const latlng = [pos.coords.latitude, pos.coords.longitude];
          setPosition(latlng);
          onChange?.(latlng);
        },
        (err) => {
          console.error('Geolocation error:', err);
          alert('Unable to get your location. Please allow location access.');
        }
      );
    } else {
      alert('Geolocation is not supported by your browser.');
    }
  };

  useEffect(() => {
    if (value) setPosition(value);
  }, [value]);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-surface-700">
          <MapPin className="w-4 h-4 inline mr-1" />
          Pin Location on Map
        </label>
        <button
          type="button"
          onClick={handleUseMyLocation}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-primary-600 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors"
        >
          <Navigation className="w-3.5 h-3.5" />
          Use My Location
        </button>
      </div>

      <div className="rounded-xl overflow-hidden border border-surface-200 shadow-sm">
        <MapContainer
          center={position || defaultCenter}
          zoom={13}
          style={{ height: '300px', width: '100%' }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onClick={handleClick} />
          {position && <Marker position={position} icon={pinIcon} />}
        </MapContainer>
      </div>

      {position && (
        <p className="text-xs text-surface-500">
          📍 {position[0].toFixed(6)}, {position[1].toFixed(6)}
        </p>
      )}
    </div>
  );
}
