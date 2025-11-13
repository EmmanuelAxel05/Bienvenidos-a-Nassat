"use client";

import { useEffect, useState, useMemo } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import { LatLngExpression, LatLngBounds } from "leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Configuración de íconos
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Ubicaciones de sucursales
const locations = [
  {
    coords: [19.410916, -98.906009] as LatLngExpression,
    label: "Sucursal Chicoloapan",
    description: "San Vicente 2, 56370 Chicoloapan de Juárez, Méx.",
  },
  {
    coords: [19.451708, -99.056172] as LatLngExpression,
    label: "Sucursal Iztapalapa",
    description: "C. 679 22-2, C. T. M. Aragón, Gustavo A. Madero, 07990 Ciudad de México, CDMX",
  },
  {
    coords: [19.503083, -98.867485] as LatLngExpression,
    label: "Sucursal Texcoco",
    description: "Calle Mariano Matamoros 4, San Diego, 56230 San Diego, Méx.",
  },
];

// Componente para ajustar vista a los límites dados
function FitBounds({ bounds }: { bounds: LatLngBounds | null }) {
  const map = useMap();

  useEffect(() => {
    if (bounds) {
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [bounds, map]);

  return null;
}

export default function InteractiveMap() {
  const [userPosition, setUserPosition] = useState<LatLngExpression | null>(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserPosition([
            position.coords.latitude,
            position.coords.longitude,
          ]);
        },
        (error) => {
          console.error("Error al obtener ubicación:", error);
        }
      );
    }
  }, []);

  // Creamos los límites con useMemo para recalcular si cambia la ubicación
  const bounds = useMemo(() => {
    const b = new L.LatLngBounds(locations.map((loc) => loc.coords));
    if (userPosition) {
      b.extend(userPosition);
    }
    return b;
  }, [userPosition]);

  return (
    <MapContainer
      center={locations[0].coords}
      zoom={12}
      scrollWheelZoom={true}
      className="h-full w-full z-0"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* Ajustar vista a todos los marcadores */}
      <FitBounds bounds={bounds} />

      {/* Marcadores de sucursales */}
      {locations.map((loc, index) => (
        <Marker key={index} position={loc.coords}>
          <Popup>
            <strong>{loc.label}</strong>
            <br />
            {loc.description}
          </Popup>
        </Marker>
      ))}

      {/* Marcador del usuario */}
      {userPosition && (
        <Marker position={userPosition}>
          <Popup>¡Estás aquí!</Popup>
        </Marker>
      )}
    </MapContainer>
  );
}
