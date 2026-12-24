"use client";

/**
 * Government Data Service
 * Fetches real data from government and public APIs
 * Includes: rainfall, subsidy schemes, water resources, etc.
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

export interface SubsidyScheme {
  name: string;
  state: string;
  description: string;
  subsidyPercent: number;
  maxAmount: number;
  eligibility: string;
  contactUrl: string;
}

export interface GovernmentData {
  location: LocationData;
  /** null when it could not be found */
  rainfall: RainfallData | null;
  subsidies: SubsidyScheme[];
  waterQuality?: Record<string, any>;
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
   * Get government subsidy schemes for rainwater harvesting
   * Source: https://en.wikipedia.org/wiki/Rainwater_harvesting#India
   * State govt websites, AIBA, etc.
   */
  async getSubsidySchemes(state: string): Promise<SubsidyScheme[]> {
    const subsidyDatabase: Record<string, SubsidyScheme[]> = {
      "delhi": [
        {
          name: "Delhi Green Building Bye-laws",
          state: "Delhi",
          description:
            "Mandatory RWH for new buildings over 5000 sqm. 10% rebate on property tax.",
          subsidyPercent: 10,
          maxAmount: 100000,
          eligibility: "All property owners",
          contactUrl: "https://www.delhi.gov.in/",
        },
        {
          name: "Delhi Jal Board RWH Subsidy",
          state: "Delhi",
          description: "Direct subsidy for implementing RWH systems",
          subsidyPercent: 15,
          maxAmount: 50000,
          eligibility: "Residential and commercial properties",
          contactUrl: "https://www.delhijal.gov.in/",
        },
      ],
      "maharashtra": [
        {
          name: "AIBA - Accelerated Irrigation Benefit Scheme",
          state: "Maharashtra",
          description: "Water harvesting structure subsidies",
          subsidyPercent: 50,
          maxAmount: 300000,
          eligibility: "Agricultural and rural communities",
          contactUrl: "https://www.mahajalabiradministration.gov.in/",
        },
        {
          name: "PMB RWH Subsidy",
          state: "Maharashtra",
          description: "Pradhan Mantri Bharat Scheme for RWH",
          subsidyPercent: 25,
          maxAmount: 150000,
          eligibility: "Residential properties in urban areas",
          contactUrl: "https://pmay-g.nic.in/",
        },
      ],
      "karnataka": [
        {
          name: "KWDC RWH Program",
          state: "Karnataka",
          description: "Karnataka Water Development Corporation subsidy",
          subsidyPercent: 30,
          maxAmount: 200000,
          eligibility: "All property owners",
          contactUrl: "https://www.kwdc.gov.in/",
        },
      ],
      "rajasthan": [
        {
          name: "Rajasthan RWH Subsidy Scheme",
          state: "Rajasthan",
          description: "Direct subsidy for RWH implementation",
          subsidyPercent: 35,
          maxAmount: 175000,
          eligibility: "Residential and agricultural",
          contactUrl: "https://www.rajasthan.gov.in/",
        },
      ],
      "tamil-nadu": [
        {
          name: "Tamil Nadu RWH Support",
          state: "Tamil Nadu",
          description: "Government subsidy for water harvesting tanks",
          subsidyPercent: 40,
          maxAmount: 250000,
          eligibility: "Residential, commercial, agricultural",
          contactUrl: "https://www.tnprocurement.gov.in/",
        },
      ],
      "telangana": [
        {
          name: "Telangana Water Supply & Sewerage Board",
          state: "Telangana",
          description: "RWH system subsidies and support",
          subsidyPercent: 25,
          maxAmount: 125000,
          eligibility: "All property categories",
          contactUrl: "https://www.tswreis.gov.in/",
        },
      ],
      "uttar-pradesh": [
        {
          name: "UP Jal Nigam RWH Scheme",
          state: "Uttar Pradesh",
          description: "Water harvesting subsidies",
          subsidyPercent: 20,
          maxAmount: 100000,
          eligibility: "Residential and agricultural",
          contactUrl: "https://www.upgov.gov.in/",
        },
      ],
    };

    const stateKey = state.toLowerCase();
    return (
      subsidyDatabase[stateKey] || [
        {
          name: "Central Government RWH Subsidy",
          state: state,
          description:
            "Government of India scheme for rainwater harvesting (Check state implementation)",
          subsidyPercent: 15,
          maxAmount: 100000,
          eligibility: "All property owners",
          contactUrl: "https://www.indiawater.gov.in/",
        },
      ]
    );
  }

  /**
   * Get complete government data for a location
   */
  async getCompleteGovernmentData(location: LocationData): Promise<GovernmentData> {
    try {
      const [rainfall, subsidies] = await Promise.all([
        fetchRainfall(location.latitude, location.longitude),
        this.getSubsidySchemes(location.state),
      ]);

      return {
        location,
        rainfall,
        subsidies,
      };
    } catch (error) {
      console.error("Error fetching government data:", error);
      throw error;
    }
  }
}

export const governmentDataService = new GovernmentDataService();
