// src/context/NotificationProvider.jsx
import { useState, useEffect } from "react";
import { NotificationContext } from "./NotificationContext";

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  // ✅ Fetch notifications from backend
  const fetchNotifications = async () => {
    try {
      const hrmsUser = JSON.parse(localStorage.getItem("hrmsUser"));
      const token = hrmsUser?.token;

      const headers = token
        ? { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }
        : { "Content-Type": "application/json" };

      // 🧩 Replace this URL with your actual endpoint
      const res = await fetch("http://localhost:8181/api/notifications/user/all", {
        headers,
      });

      if (!res.ok) throw new Error("Failed to fetch notifications");

      const data = await res.json();

      // 🔍 Adjust based on how your backend returns data
      // If API returns { notices: [...] }, use that
      // If API returns an array directly, just set it
      setNotifications(data.notices || data || []);
    } catch (err) {
      console.error("❌ Failed to fetch notifications:", err);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Run once when provider mounts
  useEffect(() => {
    fetchNotifications();
  }, []);

  // 🧩 Add new notification manually (if needed)
  const addNotification = (message) => {
    const newNotification = {
      id: Date.now(),
      message,
      isRead: false,
    };
    setNotifications((prev) => [newNotification, ...prev]);
  };

  const markAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        addNotification,
        markAsRead,
        markAllAsRead,
        unreadCount,
        fetchNotifications, // 👈 so components can refresh manually if needed
        loading,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}; 