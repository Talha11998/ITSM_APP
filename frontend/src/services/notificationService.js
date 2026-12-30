import axios from "axios";

const API_URL = "https://itsmappbackend.vercel.app/api/notifications";

export const getNotifications = async (token) => {
  const response = await axios.get(API_URL, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const markNotificationAsRead = async (id, token) => {
  const response = await axios.patch(
    `${API_URL}/${id}/read`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return response.data;
};

export const markAllNotificationsAsRead = async (token) => {
  const response = await axios.patch(
    `${API_URL}/read-all`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return response.data;
};
