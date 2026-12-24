"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import "leaflet/dist/leaflet.css";
import type { Feature, GeoJsonObject, Geometry } from "geojson";
import type L from "leaflet";
import rainfall from "src/data/stateRainfall.json";

// Disable SSR for react-leaflet
const MapContainer = dynamic(
  async () => (await import("react-leaflet")).MapContainer,
  { ssr: false }
);
const GeoJSON = dynamic(
  async () => (await import("react-leaflet")).GeoJSON,
  { ssr: false }
);

// Average yearly rain at each state capital, looked up by scripts/stateRainfall.ts
const STATES: Record<string, { capital: string; rainfall_mm: number }> = rainfall.states;

// Less rain is warmer, more rain is cooler
const getColor = (rainfall_mm: number) =>
  rainfall_mm < 700
    ? "#F59E0B"
    : rainfall_mm < 1200
    ? "#FCD34D"
    : rainfall_mm < 2000
    ? "#4ADE80"
    : "#22D3EE";
const NO_FIGURE = "#4B5563";

type State = Feature<Geometry, { NAME_1: string }>;

export default function LeafletMapCore() {
  const [geoData, setGeoData] = useState<GeoJsonObject | null>(null);
  const [geojsonRef, setGeojsonRef] = useState<L.GeoJSON | null>(null);

  // Load GeoJSON
  useEffect(() => {
    fetch("/india_states.geojson")
      .then((r) => r.json())
      .then((data) => {setGeoData(data);})
      .catch((e) => console.error("Failed to load GeoJSON", e));
  }, []);

  const style = (feature?: State) => {
    const data = STATES[feature?.properties.NAME_1 ?? ""];
    return {
      fillColor: data ? getColor(data.rainfall_mm) : NO_FIGURE,
      weight: 1,
      color: "#222",
      fillOpacity: 0.8,
    };
  };

  const onEachFeature = (feature: State, layer: L.Layer) => {
    const name = feature.properties.NAME_1;
    const data = STATES[name];

    layer.bindTooltip(
      `
        <div style="font-family:Inter;padding:6px 8px;">
          <strong style="color:#FFD580;font-size:15px;">${name}</strong><br/>
          ${data ? `🌧️ ${data.rainfall_mm.toLocaleString("en-IN")} mm a year in ${data.capital}` : "No figure"}
        </div>
      `,
      {
        sticky: true,
        direction: "top",
        className: "custom-tooltip",
      }
    );

    layer.on({
      mouseover: (e) => {
        const target = e.target;
        target.setStyle({
          weight: 2,
          color: "#FFD580",
          fillOpacity: 1,
        });
      },
      mouseout: (e) => {
        if (geojsonRef) geojsonRef.resetStyle(e.target);
      },
    });
  };

  return (
    <div className="relative w-full h-[520px] rounded-2xl overflow-hidden shadow-lg border border-[#2a2a2a] bg-[#0B0B0C]">
      {geoData ? (
        <MapContainer
          center={[22.5, 79]}
          zoom={5}
          scrollWheelZoom={false}
          className="h-full w-full !bg-[#0B0B0C]"
        >
          <GeoJSON
            data={geoData}
            style={style}
            onEachFeature={onEachFeature}
            ref={setGeojsonRef}
          />
        </MapContainer>
      ) : (
        <div className="flex justify-center items-center h-full text-gray-400">
          Loading water stress map...
        </div>
      )}

      {/* ✅ Floating Legend */}
<motion.div
  initial={{ opacity: 0, y: 10 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.6 }}
  className="absolute bottom-4 right-4 bg-[#111]/80 backdrop-blur-sm rounded-xl p-3 text-xs text-gray-300 shadow-md border border-[#333] z-[1000]"
>
  <div className="font-semibold text-gray-100 mb-1">
    Yearly rain (mm)
  </div>
  <div className="flex flex-wrap items-center gap-2">
    <span className="w-3 h-3 rounded-sm bg-[#F59E0B]" /> Under 700
    <span className="w-3 h-3 rounded-sm bg-[#FCD34D]" /> 700 to 1,200
    <span className="w-3 h-3 rounded-sm bg-[#4ADE80]" /> 1,200 to 2,000
    <span className="w-3 h-3 rounded-sm bg-[#22D3EE]" /> Over 2,000
  </div>
</motion.div>

    </div>
  );
}
