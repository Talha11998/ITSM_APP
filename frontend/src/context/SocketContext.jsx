
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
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

  // Prevent duplicate notification events
  const notificationIds = useRef(new Set());

  // Fetch notifications from MongoDB
  const fetchNotifications = useCallback(async () => {
    try {
      const [notificationRes, countRes] = await Promise.all([
        api.get("/notifications"),
        api.get("/notifications/unread-count"),
      ]);

      const data = notificationRes.data.data || [];

      notificationIds.current = new Set(
        data.map((item) => item._id)
      );

      setNotifications(data);
      setUnreadCount(countRes.data.count || 0);

    } catch (error) {
      console.error(
        "Failed to synchronize notifications:",
        error
      );
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!user || !token) {
      setSocket(null);
      setNotifications([]);
      setUnreadCount(0);
      notificationIds.current.clear();
      return;
    }

    const newSocket = io(
      import.meta.env.VITE_SOCKET_URL,
      {
        auth: { token },
        transports: ["websocket", "polling"],
        autoConnect: true,
      }
    );

    newSocket.on("connect", () => {
      console.log(
        "Notification socket connected:",
        newSocket.id
      );

      // Synchronize missed notifications after reconnecting
      fetchNotifications();
    });

    newSocket.on("connect_error", (error) => {
      console.error(
        "Notification socket error:",
        error.message
      );
    });

    newSocket.on("notification:new", (notification) => {
      console.log("New notification received:", notification);

      // Prevent duplicate events
      if (notificationIds.current.has(notification._id)) {
        return;
      }

      notificationIds.current.add(notification._id);

      setNotifications((previous) => [
        notification,
        ...previous,
      ]);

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
