"use client";

import { useRouter } from "next/navigation";
import { getAnalysisState } from "src/lib/analysisStateManager";

/**
 * Custom hook for navigating between analysis and planning phases
 * Ensures proper state transfer and error handling
 */
export function usePhaseNavigation() {
  const router = useRouter();

  /**
   * Navigate to planning phase with current analysis data
   */
  const goToPlanning = async () => {
    try {
      const analysisState = getAnalysisState();
      
      if (!analysisState || !analysisState.report) {
        console.error("❌ No analysis data found");
        alert("Please complete the analysis first before proceeding to planning.");
        return false;
      }

      // Ensure analysis data is available in window for planning page
      if (typeof window !== "undefined") {
        (window as any).__RAINCHECK_ANALYSIS_STATE__ = analysisState;
        console.log("✅ Analysis state transferred:", analysisState);
      }

      // Navigate to planning
      router.push("/planning");
      return true;
    } catch (error) {
      console.error("Navigation error:", error);
      alert("Failed to navigate to planning. Please try again.");
      return false;
    }
  };

  /**
   * Navigate back to analysis phase
   */
  const goBack = () => {
    router.push("/analysis");
  };

  /**
   * Navigate to landing page
   */
  const goHome = () => {
    router.push("/");
  };

  return {
    goToPlanning,
    goBack,
    goHome,
  };
}
