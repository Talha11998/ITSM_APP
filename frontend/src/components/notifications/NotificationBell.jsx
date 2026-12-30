
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  CheckCheck,
  X,
  Ticket,
  Clock,
} from "lucide-react";

import api from "../../api/axios";
import { useSocket } from "../../context/SocketContext";

const NotificationBell = () => {
  const navigate = useNavigate();

  const {
    notifications,
    setNotifications,
    unreadCount,
    setUnreadCount,
  } = useSocket();

  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [activeTab, setActiveTab] = useState("all");

  const fetchNotifications = async () => {
    try {
      setLoading(true);

      const [notificationRes, countRes] = await Promise.all([
        api.get("/notifications"),
        api.get("/notifications/unread-count"),
      ]);

      setNotifications(notificationRes.data.data || []);
      setUnreadCount(countRes.data.count || 0);
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Keep unread count synchronized
  useEffect(() => {
    setUnreadCount(
      notifications.filter((item) => !item.isRead).length
    );
  }, [notifications, setUnreadCount]);

  // Filter notifications
  const filteredNotifications =
    activeTab === "unread"
      ? notifications.filter((item) => !item.isRead)
      : notifications;

  // Mark one notification as read
  const handleMarkAsRead = async (notification) => {
    try {
      if (!notification.isRead) {
        await api.patch(
          `/notifications/${notification._id}/read`
        );

        setNotifications((previous) =>
          previous.map((item) =>
            item._id === notification._id
              ? { ...item, isRead: true }
              : item
          )
        );
      }

      if (notification.ticket?._id) {
        setIsOpen(false);

        const role = JSON.parse(
          localStorage.getItem("user") || "{}"
        ).role;

        const ticketPath =
          role === "agent"
            ? `/agent/tickets/${notification.ticket._id}`
            : `/tickets/${notification.ticket._id}`;

        navigate(ticketPath);
      }
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  // Delete one notification
  const handleDeleteNotification = async (notificationId) => {
    try {
      setDeletingId(notificationId);

      await api.delete(`/notifications/${notificationId}`);

      setNotifications((previous) =>
        previous.filter((item) => item._id !== notificationId)
      );
    } catch (error) {
      console.error("Failed to delete notification:", error);
    } finally {
      setDeletingId(null);
    }
  };

  // Mark all as read
  const handleMarkAllAsRead = async () => {
    try {
      await api.patch("/notifications/read-all");

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          isRead: true,
        }))
      );

      setUnreadCount(0);
      setActiveTab("all");
    } catch (error) {
      console.error("Failed to mark all as read:", error);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => {
          setIsOpen((previous) => !previous);
          if (!isOpen) fetchNotifications();
        }}
        className="relative p-2.5 rounded-lg border border-gray-200
        bg-white hover:bg-gray-50 transition"
        aria-label="Notifications"
      >
        <Bell size={20} className="text-gray-600" />

        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-5 h-5
          px-1 flex items-center justify-center rounded-full
          bg-red-500 text-white text-xs font-bold">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-12 w-80 sm:w-96
        bg-white border border-gray-200 rounded-xl shadow-xl
        z-50 overflow-hidden">

          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b">
            <div>
              <h3 className="font-semibold text-gray-800">
                Notifications
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                {unreadCount} unread notifications
              </p>
            </div>

            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllAsRead}
                  title="Mark all as read"
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                >
                  <CheckCheck size={18} />
                </button>
              )}

              <button
                onClick={() => setIsOpen(false)}
                className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
                aria-label="Close notifications"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab("all")}
              className={`flex-1 py-3 text-sm font-medium ${
                activeTab === "all"
                  ? "text-blue-600 border-b-2 border-blue-600"
                  : "text-gray-500"
              }`}
            >
              All
            </button>

            <button
              onClick={() => setActiveTab("unread")}
              className={`flex-1 py-3 text-sm font-medium ${
                activeTab === "unread"
                  ? "text-blue-600 border-b-2 border-blue-600"
                  : "text-gray-500"
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          {/* Notification List */}
          <div className="max-h-96 overflow-y-auto">
            {loading ? (
              <p className="p-6 text-center text-sm text-gray-500">
                Loading notifications...
              </p>
            ) : filteredNotifications.length === 0 ? (
              <div className="p-8 text-center">
                <Bell size={30} className="mx-auto text-gray-300 mb-2" />

                <p className="text-sm font-medium text-gray-600">
                  {activeTab === "unread"
                    ? "No unread notifications"
                    : "No notifications yet"}
                </p>

                <p className="text-xs text-gray-400 mt-1">
                  You're all caught up!
                </p>
              </div>
            ) : (
              filteredNotifications.map((notification) => (
                <div
                  key={notification._id}
                  className={`flex items-start gap-2 p-3 border-b
                  hover:bg-gray-50 transition ${
                    !notification.isRead ? "bg-blue-50/50" : ""
                  }`}
                >
                  {/* Clickable notification content */}
                  <button
                    onClick={() => handleMarkAsRead(notification)}
                    className="flex-1 min-w-0 text-left"
                  >
                    <div className="flex gap-3">
                      <div className="p-2 rounded-lg bg-blue-100
                      text-blue-600 h-fit">
                        <Ticket size={18} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between gap-2">
                          <p className="text-sm font-semibold text-gray-800">
                            {notification.title}
                          </p>

                          {!notification.isRead && (
                            <span className="w-2 h-2 rounded-full
                            bg-blue-600 mt-1.5 shrink-0" />
                          )}
                        </div>

                        <p className="text-xs text-gray-600 mt-1">
                          {notification.message}
                        </p>

                        <p className="text-xs text-gray-400 mt-2 flex items-center gap-1">
                          <Clock size={12} />
                          {new Date(notification.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </button>

                  {/* Delete button */}
                  <button
                    onClick={() =>
                      handleDeleteNotification(notification._id)
                    }
                    disabled={deletingId === notification._id}
                    title="Delete notification"
                    aria-label="Delete notification"
                    className="p-1.5 rounded-lg text-gray-400
                    hover:text-red-600 hover:bg-red-50
                    transition disabled:opacity-50"
                  >
                    <X size={17} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
