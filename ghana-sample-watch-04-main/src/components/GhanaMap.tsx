"use client";
import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Blue marker icon to match the reference design
const blueMarkerIcon = L.icon({
  iconUrl: "data:image/svg+xml;base64," + btoa(`
    <svg width="25" height="41" viewBox="0 0 25 41" xmlns="http://www.w3.org/2000/svg">
      <path d="M12.5 0C5.596 0 0 5.596 0 12.5c0 12.5 12.5 28.5 12.5 28.5s12.5-16 12.5-28.5C25 5.596 19.404 0 12.5 0z" fill="#2563eb"/>
      <circle cx="12.5" cy="12.5" r="4" fill="white"/>
    </svg>
  `),
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
  shadowSize: [41, 41],
});

// Ghana bounds
const ghanaBounds: [[number, number], [number, number]] = [
  [4.5, -3.3], // Southwest
  [11.2, 1.2], // Northeast
];

interface DataPoint {
  lat: number;
  lng: number;
  count: number;
  region: string;
}

interface GhanaMapComponentProps {
  center: [number, number];
  zoom: number;
  dataPoints?: DataPoint[];
  selectedMutant?: string;
  markers?: {
    id: string;
    name: string;
    lat: number;
    lng: number;
    type: "surveillance";
    data: {
      samples: number;
      positive: number;
    };
  }[];
}

const GhanaMapComponent = ({ center, zoom, dataPoints, selectedMutant, markers }: GhanaMapComponentProps) => {
  const [map, setMap] = useState<any>(null);

  useEffect(() => {
    if (map) {
      map.setView(center, zoom);
    }
  }, [map, center, zoom]);

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      style={{ height: "100%", width: "100%" }}
      ref={setMap}
      maxBounds={ghanaBounds}
      maxBoundsViscosity={1.0}
      minZoom={6}
      maxZoom={12}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {dataPoints && dataPoints.map((point, index) => (
        <Marker key={`marker-${index}`} position={[point.lat, point.lng]} icon={blueMarkerIcon}>
          <Popup>
            <div>
              <h3 className="font-medium">{point.region}</h3>
              <p>
                {selectedMutant === "All"
                  ? `Total Mutants: ${point.count}`
                  : `${selectedMutant} Frequency: ${point.count}`}
              </p>
            </div>
          </Popup>
        </Marker>
      ))}

      {markers && markers.map((marker) => (
        <Marker key={marker.id} position={[marker.lat, marker.lng]} icon={blueMarkerIcon}>
          <Popup>
            <div>
              <h3 className="font-medium">{marker.name}</h3>
              <p>Samples: {marker.data.samples}</p>
              <p>Positive: {marker.data.positive}</p>
              <p>Rate: {((marker.data.positive / marker.data.samples) * 100).toFixed(1)}%</p>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
};

export default GhanaMapComponent;