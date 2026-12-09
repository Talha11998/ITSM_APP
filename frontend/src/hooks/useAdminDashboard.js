
import { useCallback, useEffect, useState } from "react";
import { getDashboardData } from "../services/dashboardService";

const initialMetrics = {
  totalTickets: 0,
  openTickets: 0,
  inProgressTickets: 0,
  resolvedTickets: 0,
  closedTickets: 0,
  highPriorityTickets: 0,
  recentTickets: [],
};

const useAdminDashboard = () => {
  const [tickets, setTickets] = useState([]);
  const [users, setUsers] = useState([]);
  const [metrics, setMetrics] = useState(initialMetrics);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchData = useCallback(async () => {
    try {
      setError("");

      const data = await getDashboardData();

      setTickets(data.tickets);
      setUsers(data.users);
      setMetrics({
        ...initialMetrics,
        ...data.metrics,
      });
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
        "Failed to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    tickets,
    users,
    metrics,
    loading,
    error,
    fetchData,
  };
};

export default useAdminDashboard;
