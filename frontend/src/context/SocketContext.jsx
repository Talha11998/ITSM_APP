
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

import { io } from "socket.io-client";
import { useAuth } from "./AuthContext";
import api from "../api/axios";

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();

  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Fetch notifications from database
  const fetchNotifications = useCallback(async () => {
    try {
      const [notificationRes, countRes] = await Promise.all([
        api.get("/notifications"),
        api.get("/notifications/unread-count"),
      ]);

      setNotifications(notificationRes.data.data || []);
      setUnreadCount(countRes.data.count || 0);
    } catch (error) {
      console.error("Failed to synchronize notifications:", error);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!user || !token) {
      setSocket(null);
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    // Load existing notifications
    fetchNotifications();

    const newSocket = io(
      import.meta.env.VITE_API_URL || "http://localhost:3000",
      {
        auth: { token },
        transports: ["websocket", "polling"],
      }
    );

    newSocket.on("connect", () => {
      console.log("Notification socket connected:", newSocket.id);
    });

    newSocket.on("connect_error", (error) => {
      console.error("Notification socket error:", error.message);
    });

    // Receive new notification
    newSocket.on("notification:new", (notification) => {
      console.log("New notification received:", notification);

      setNotifications((previous) => {
        // Prevent duplicate notifications
        const alreadyExists = previous.some(
          (item) => item._id === notification._id
        );

        if (alreadyExists) return previous;

        return [notification, ...previous];
      });

      // Update unread count
      if (!notification.isRead) {
        setUnreadCount((previous) => previous + 1);
      }
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
      setSocket(null);
    };
  }, [user, fetchNotifications]);

  return (
    <SocketContext.Provider
      value={{
        socket,
        notifications,
        setNotifications,
        unreadCount,
        setUnreadCount,
        fetchNotifications,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
