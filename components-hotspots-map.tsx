"use client";
import { MapContainer, TileLayer, CircleMarker, Popup, Marker, useMap } from "react-leaflet";
import L from "leaflet";
import { useEffect } from "react";
import type { Activity } from "@/lib/types";
import "leaflet/dist/leaflet.css";

export type Spot = Activity & { lat: number; lng: number };
function Recenter({ center }: { center: [number, number] }) { const map = useMap(); useEffect(() => { map.flyTo(center, 13, { duration: 1 }); }, [center, map]); return null; }
const userIcon = L.divIcon({ className: "vybe-user-marker", html: '<span class="user-marker-pulse"></span>', iconSize: [22,22], iconAnchor: [11,11] });
function heatColor(people: number) { return people >= 40 ? "#ff4f73" : people >= 20 ? "#ff9e43" : "#4edca5"; }
export default function HotspotsMap({ spots, center, userPosition, onSelect }: { spots: Spot[]; center: [number,number]; userPosition: [number,number] | null; onSelect: (activity: Spot) => void }) {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  return (
    <div className="vybe-map-wrap">
      <MapContainer
        center={center}
        zoom={12}
        scrollWheelZoom={!isMobile}
        dragging={true}
        className="vybe-map"
      >
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
        <Recenter center={center}/>
        {spots.map(s=>
          <CircleMarker
            key={s.id}
            center={[s.lat,s.lng]}
            radius={Math.min(24,10+s.people/5)}
            pathOptions={{color:heatColor(s.people),fillColor:heatColor(s.people),fillOpacity:.28,weight:2}}
            eventHandlers={{click:()=>onSelect(s)}}
          >
            <Popup>
              <div className="map-popup">
                <b>{s.title}</b>
                <span>{s.location} · {s.people} intéressés</span>
                <small>{s.vibe} · {s.status === "live" ? "En ce moment" : s.startLabel}</small>
                <button type="button" onClick={()=>onSelect(s)}>Voir les détails</button>
              </div>
            </Popup>
          </CircleMarker>
        )}
        {userPosition && (
          <Marker position={userPosition} icon={userIcon}>
            <Popup>Tu es ici (position GPS)</Popup>
          </Marker>
        )}
      </MapContainer>
      <div className="map-legend">
        <span><i className="heat-green"/> Ambiance cool</span>
        <span><i className="heat-orange"/> Ça s'anime</span>
        <span><i className="heat-red"/> Lieu très chaud</span>
      </div>
    </div>
  );
}
