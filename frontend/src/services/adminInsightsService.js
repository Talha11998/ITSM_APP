import api from "../api/axios";

export const getAdminInsights = async () => {
  const response = await api.get("/admin-insights");
  return response.data;
};
