"use client";

/**
 * Analysis State Manager
 * Manages the analysis data across the entire application
 * Persists to localStorage for cross-page navigation
 */

export interface AnalysisState {
  id: string;
  timestamp: number;
  input: {
    roofArea_m2: number;
    annualRainfall_mm: number;
    tankSize_L: number;
    householdSize: number;
    avgDailyUse_L: number;
    roofType: string;
    installationCost_INR: number;
    waterCost_INR_L: number;
    city: string;
  };
  report: {
    summary?: any;
    financials?: any;
    environmentalImpact?: any;
    aiGeneratedInsights?: any;
    reliability?: any;
    charts?: any;
    [key: string]: any;
  };
  recommendations: string[];
}

const STORAGE_KEY = "raincheck_analysis_state";
const EXPIRY_HOURS = 24;

/**
 * Get the stored analysis state
 */
export function getAnalysisState(): AnalysisState | null {
  if (typeof window === "undefined") return null;

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;

    const state = JSON.parse(stored) as AnalysisState & { expiry: number };
    
    // Check if expired
    if (Date.now() > state.expiry) {
      clearAnalysisState();
      return null;
    }

    return {
      id: state.id,
      timestamp: state.timestamp,
      input: state.input,
      report: state.report,
      recommendations: state.recommendations,
    };
  } catch (error) {
    console.error("Error reading analysis state:", error);
    return null;
  }
}

/**
 * Save the analysis state
 */
export function saveAnalysisState(state: AnalysisState): void {
  if (typeof window === "undefined") return;

  try {
    const expiryTime = Date.now() + EXPIRY_HOURS * 60 * 60 * 1000;
    const stateWithExpiry = {
      ...state,
      expiry: expiryTime,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stateWithExpiry));
  } catch (error) {
    console.error("Error saving analysis state:", error);
  }
}

/**
 * Update analysis report data
 */
export function updateAnalysisReport(report: any, recommendations: string[]): void {
  const state = getAnalysisState();
  if (state) {
    state.report = report;
    state.recommendations = recommendations;
    saveAnalysisState(state);
  }
}

/**
 * Clear the analysis state
 */
export function clearAnalysisState(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Create a new analysis session
 */
export function createAnalysisSession(
  input: AnalysisState["input"]
): AnalysisState {
  const state: AnalysisState = {
    id: `analysis-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: Date.now(),
    input,
    report: {},
    recommendations: [],
  };
  saveAnalysisState(state);
  return state;
}

/**
 * Merge analysis input with existing state
 */
export function updateAnalysisInput(input: Partial<AnalysisState["input"]>): AnalysisState | null {
  const state = getAnalysisState();
  if (!state) return null;

  state.input = {
    ...state.input,
    ...input,
  };
  saveAnalysisState(state);
  return state;
}
