import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';

// Create a professional directional arrow marker
const createVehicleIcon = (heading) => {
  // Convert radians to degrees for CSS rotation
  const deg = (heading * 180) / Math.PI;
  return L.divIcon({
    className: 'custom-vehicle-marker',
    html: `
      <div style="
        transform: rotate(${deg}deg); 
        width: 24px; height: 24px; 
        background: #2563eb; 
        border: 2px solid white;
        border-radius: 50%; 
        box-shadow: 0 3px 6px rgba(0,0,0,0.3);
        display: flex; align-items: center; justify-content: center;
        color: white;
      ">
        <svg fill="currentColor" width="12" height="12" viewBox="0 0 24 24">
          <path d="M2.5 22l9.5-21 9.5 21-9.5-6.5-9.5 6.5z" />
        </svg>
      </div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -14],
  });
};

function MapViewUpdater({ vehicles }) {
  const map = useMap();

  useEffect(() => {
    if (vehicles.length > 0 && !map.hasSetInitialBounds) {
      // Find bounds wrapping all vehicles at load
      const lats = vehicles.map(v => v.lat);
      const lngs = vehicles.map(v => v.lng);
      const bounds = [
        [Math.min(...lats), Math.min(...lngs)],
        [Math.max(...lats), Math.max(...lngs)]
      ];
      map.fitBounds(bounds, { padding: [50, 50] });
      map.hasSetInitialBounds = true;
    }
  }, [vehicles, map]);

  return null;
}

const MapBox = ({ vehicles, history }) => {
  return (
    <MapContainer 
      center={[28.6139, 77.2090]} 
      zoom={14} 
      style={{ height: '100%', width: '100%', zIndex: 1 }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
      />
      {vehicles.map((v) => (
        <React.Fragment key={v.id}>
           {history[v.id] && history[v.id].length > 1 && (
             <Polyline 
                positions={history[v.id]} 
                color="#3b82f6" 
                weight={4} 
                opacity={0.6} 
             />
           )}
          <Marker
            position={[v.lat, v.lng]}
            icon={createVehicleIcon(v.heading)}
          >
            <Popup>
              <div style={{ padding: '4px' }}>
                <strong style={{ fontSize: '14px', color: '#1e293b' }}>{v.name}</strong><br/>
                <span style={{ color: '#64748b' }}>Speed: {Number(v.speed).toFixed(1)} km/h</span><br/>
                <span style={{ color: '#10b981', fontWeight: 'bold' }}>Status: In Transit</span>
              </div>
            </Popup>
          </Marker>
        </React.Fragment>
      ))}
      <MapViewUpdater vehicles={vehicles} />
    </MapContainer>
  );
};

export default MapBox;
