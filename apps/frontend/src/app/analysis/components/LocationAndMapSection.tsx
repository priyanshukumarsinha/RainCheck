"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import { useFeasibility } from "../context/FeasibilityContext";
import RainfallDataCard from "../ui/RainfallDataCard";

// Dynamic import for map (no SSR)
const MapWithPolygon = dynamic(() => import("../ui/MapWithPolygon"), {
  ssr: false,
});

export default function LocationAndMapSection() {
  const { input, setInput, detectLocation, userLocation, governmentData, locationLoading } =
    useFeasibility();

  const [localUserLocation, setLocalUserLocation] = useState<{ lat: number; lng: number } | null>(
    null
  );
  const [rainfallData, setRainfallData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [roofArea, setRoofArea] = useState<number | null>(null);

  /** 🌍 Handle location detection with government data */
  const handleDetectMyLocation = async () => {
    setLoading(true);
    setError(null);

    try {
      const found = await detectLocation();
      if (!found) setError("Your location could not be found. Please enter the yearly rainfall yourself below.");
    } finally {
      setLoading(false);
    }
  };

  /** 🗺️ Handle roof area updates from the map polygon */
  const handlePolygonAreaChange = (area_m2: number) => {
    setRoofArea(area_m2);
    setInput((prev: any) => ({
      ...prev,
      roofArea_m2: area_m2,
    }));
  };

  /** 🔄 Update UI when government data loads */
  useEffect(() => {
    if (!userLocation?.city || !governmentData) return;

    const rainfall = governmentData.rainfall;
    if (!rainfall) {
      setError("Rainfall for this place could not be found. Please enter it yourself below.");
      return;
    }
    setRainfallData({
      city: userLocation.city,
      state: userLocation.state,
      annualRainfall: rainfall.annualRainfall_mm,
      monthlyData: rainfall.monthlyData,
      source: rainfall.source,
      dataSource: "government",
    });
  }, [userLocation, governmentData]);

  return (
    <section id="location" className="space-y-8 px-6 text-gray-300">
      {/* Heading */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl md:text-3xl font-semibold text-amber-400">
          1. Identify Your Location
        </h2>
        <p className="text-gray-400 max-w-2xl mx-auto text-sm">
          Detect your location to get real rainfall data from the Open-Meteo weather archive. It looks up ten years of rain for your exact place.
        </p>
      </div>

      {/* Map + Buttons */}
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="flex justify-center gap-3 flex-wrap">
          <button
            onClick={handleDetectMyLocation}
            className="px-4 py-2 rounded-md bg-amber-500 text-black text-sm font-medium hover:bg-amber-400 transition-colors disabled:opacity-50"
            disabled={loading || locationLoading}
          >
            {loading || locationLoading ? (
              <>
                <span className="inline-block animate-spin mr-2">⏳</span> Detecting Location...
              </>
            ) : (
              "🌍 Detect My Location"
            )}
          </button>
        </div>

        {error && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center text-sm text-amber-300 bg-amber-900/20 p-2 rounded"
          >
            ⚠️ {error}
          </motion.p>
        )}

        {rainfallData && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center text-sm text-green-400 bg-green-900/20 p-2 rounded"
          >
            ✅ Using real data from the Open-Meteo weather archive
          </motion.p>
        )}

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="rounded-lg overflow-hidden border border-gray-800"
        >
          <MapWithPolygon onAreaChange={handlePolygonAreaChange} />
        </motion.div>

        <p className="text-center text-xs text-gray-500">
          Zoom in to your home, press Draw Roof Area and mark the corners. You can redraw it at any time.
        </p>
      </div>

      {/* Rainfall Info Card */}
      {rainfallData && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="max-w-md mx-auto"
        >
          <RainfallDataCard rainfall={rainfallData} />
        </motion.div>
      )}

      {/* Summary Text */}
      {roofArea && (
        <p className="text-center text-sm text-gray-400">
          ✅ Roof area captured: <span className="text-amber-300">{roofArea.toFixed(1)} m²</span>
        </p>
      )}
    </section>
  );
}
