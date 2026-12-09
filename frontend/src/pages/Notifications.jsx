import { useEffect, useState } from "react";
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../services/notificationService";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const data = await getNotifications(token);
      setNotifications(data);
    } catch (error) {
      console.error("Error fetching notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await markNotificationAsRead(id, token);
      fetchNotifications();
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllNotificationsAsRead(token);
      fetchNotifications();
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  if (loading) {
    return <p>Loading notifications...</p>;
  }

  return (
    <div style={{ padding: "20px" }}>
      <h2>Notifications</h2>

      <button onClick={handleMarkAllAsRead} style={{ marginBottom: "20px" }}>
        Mark all as read
      </button>

      {notifications.length === 0 ? (
        <p>No notifications available</p>
      ) : (
        notifications.map((notification) => (
          <div
            key={notification._id}
            style={{
              border: "1px solid #ccc",
              padding: "12px",
              marginBottom: "12px",
              borderRadius: "8px",
              backgroundColor: notification.read ? "#f8f8f8" : "#eef6ff",
            }}
          >
            <p style={{ margin: 0, fontWeight: "bold" }}>
              {notification.message}
            </p>

            {notification.ticket && (
              <p style={{ margin: "8px 0 0 0" }}>
                Ticket: {notification.ticket.title}
              </p>
            )}

            <p style={{ margin: "8px 0" }}>
              Status: {notification.read ? "Read" : "Unread"}
            </p>

            {!notification.read && (
              <button onClick={() => handleMarkAsRead(notification._id)}>
                Mark as read
              </button>
            )}
          </div>
        ))
      )}
    </div>
  );
}

export default Notifications;