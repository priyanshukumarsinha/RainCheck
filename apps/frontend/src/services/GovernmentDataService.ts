"use client";

/**
 * Finds the place and its rainfall from public services:
 * OpenStreetMap for the place name, Open-Meteo for the rain.
 */

import { fetchRainfall, type RainfallData } from "./rainfall";

export interface LocationData {
  latitude: number;
  longitude: number;
  city: string;
  state: string;
  district: string;
}

export type { RainfallData };

export interface GovernmentData {
  location: LocationData;
  /** null when it could not be found */
  rainfall: RainfallData | null;
}

class GovernmentDataService {
  /**
   * Get user location using Geolocation API
   */
  async getUserLocation(): Promise<LocationData> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation not supported"));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          const locationData = await this.reverseGeocode(latitude, longitude);
          resolve(locationData);
        },
        (error) => {
          console.warn("Geolocation error:", error);
          reject(error);
        }
      );
    });
  }

  /**
   * Reverse geocode coordinates to get city/state
   * Uses OpenStreetMap Nominatim API (free, no key required)
   */
  async reverseGeocode(lat: number, lon: number): Promise<LocationData> {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`,
        { headers: { "Accept-Language": "en" } }
      );

      if (!response.ok) throw new Error("Geocoding failed");

      const data = await response.json();
      const address = data.address || {};

      return {
        latitude: lat,
        longitude: lon,
        city: address.city || address.town || address.village || "Unknown",
        state: address.state || "Unknown",
        district: address.county || address.district || "Unknown",
      };
    } catch (error) {
      console.error("Reverse geocoding error:", error);
      throw error;
    }
  }

  /**
   * Get complete government data for a location
   */
  async getCompleteGovernmentData(location: LocationData): Promise<GovernmentData> {
    return { location, rainfall: await fetchRainfall(location.latitude, location.longitude) };
  }
}

export const governmentDataService = new GovernmentDataService();
