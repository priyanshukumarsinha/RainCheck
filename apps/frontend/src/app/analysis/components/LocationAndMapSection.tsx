"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import { useFeasibility } from "../context/FeasibilityContext";
import RainfallDataCard from "../ui/RainfallDataCard";
import { mockRainfallData } from "../mock/mockRainfallData";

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
  const [rainfallData, setRainfallData] = useState<any>(mockRainfallData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [permissionGranted, setPermissionGranted] = useState<boolean>(false);
  const [roofArea, setRoofArea] = useState<number | null>(null);
  const [dataSource, setDataSource] = useState<"government" | "mock">("mock");

  /** 🌍 Handle location detection with government data */
  const handleDetectMyLocation = async () => {
    setLoading(true);
    setError(null);

    try {
      // Use context's detectLocation which handles geo + government data
      await detectLocation();
      setPermissionGranted(true);

      // Update rainfall data from government service
      if (governmentData?.location?.city) {
        const govRainfall = governmentData.rainfall?.[governmentData.location.city];
        if (govRainfall) {
          setRainfallData({
            city: governmentData.location.city,
            state: governmentData.location.state,
            annualRainfall: govRainfall.annual || govRainfall,
            monthlyData: govRainfall.monthly || [],
            source: "India Meteorological Department (IMD)",
            dataSource: "government",
          });
          setDataSource("government");
        }
      }
    } catch (err) {
      console.error("Location detection failed:", err);
      setError("Failed to detect location. Showing mock data.");
      setDataSource("mock");
      setRainfallData(mockRainfallData);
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
    if (userLocation?.city && governmentData) {
      const govRainfall = governmentData.rainfall?.[userLocation.city];
      if (govRainfall) {
        setRainfallData({
          city: userLocation.city,
          state: userLocation.state,
          annualRainfall: govRainfall.annual || govRainfall,
          monthlyData: govRainfall.monthly || [],
          source: "India Meteorological Department (IMD)",
          dataSource: "government",
        });
        setDataSource("government");
      }
    }
  }, [userLocation, governmentData]);

  return (
    <section id="location" className="space-y-8 px-6 text-gray-300">
      {/* Heading */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl md:text-3xl font-semibold text-amber-400">
          1. Identify Your Location
        </h2>
        <p className="text-gray-400 max-w-2xl mx-auto text-sm">
          Detect your location to get real rainfall data from the India Meteorological Department
          (IMD). RainCheck will automatically fetch government data based on your city.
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
          <button
            onClick={() => alert("Roof drawing feature coming soon!")}
            className="px-4 py-2 rounded-md border border-cyan-400 text-cyan-400 text-sm hover:bg-cyan-400 hover:text-black transition-colors"
          >
            Draw Roof Area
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

        {dataSource === "government" && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center text-sm text-green-400 bg-green-900/20 p-2 rounded"
          >
            ✅ Using real data from India Meteorological Department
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
          You can pan, zoom, or redraw anytime.
        </p>
      </div>

      {/* Rainfall Info Card */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
        className="max-w-md mx-auto"
      >
        <RainfallDataCard rainfall={rainfallData} locationGranted={permissionGranted} />
      </motion.div>

      {/* Summary Text */}
      {roofArea && (
        <p className="text-center text-sm text-gray-400">
          ✅ Roof area captured: <span className="text-amber-300">{roofArea.toFixed(1)} m²</span>
        </p>
      )}
    </section>
  );
}
