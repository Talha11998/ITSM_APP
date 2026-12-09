
import api from "../api/axios";

export const getDashboardData = async () => {
  const [ticketsRes, usersRes, metricsRes] = await Promise.all([
    api.get("/tickets"),
    api.get("/users"),
    api.get("/dashboard/metrics"),
  ]);

  return {
    tickets: Array.isArray(ticketsRes.data)
      ? ticketsRes.data
      : ticketsRes.data?.tickets || [],

    users: Array.isArray(usersRes.data)
      ? usersRes.data
      : usersRes.data?.users || [],

    metrics: metricsRes.data,
  };
};
