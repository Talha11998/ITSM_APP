import { useCallback, useEffect, useState } from "react";
import { getAdminInsights } from "../services/adminInsightsService";

const initialData = {
  agentPerformance: [],
  slaSummary: {
    totalActiveTickets: 0,
    breachedTickets: 0,
    atRiskTickets: 0,
    withinSLATickets: 0,
  },
  slaTickets: [],
};

const useAdminInsights = () => {
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchInsights = useCallback(async () => {
    try {
      setError("");

      const result = await getAdminInsights();
      setData({
        ...initialData,
        ...result,
      });
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
        "Unable to load admin insights."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInsights();
  }, [fetchInsights]);

  return {
    ...data,
    loading,
    error,
    fetchInsights,
  };
};

export default useAdminInsights;
