import React, { useState, useEffect, useCallback } from "react";
import { NoticeContext } from "./NoticeContext";

const API_URL = "http://localhost:8181/api/notices";

export const NoticeProvider = ({ children }) => {
  const [notices, setNotices] = useState([]);

  const fetchNotices = useCallback(async () => {
    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error("Failed to fetch notices");
      const data = await res.json();
      setNotices(data.reverse());
    } catch (err) {
      console.error("Error fetching notices:", err);
    }
  }, []);

  useEffect(() => {
    fetchNotices();
    const interval = setInterval(fetchNotices, 10000); // fetch every 10s
    return () => clearInterval(interval);
  }, [fetchNotices]);

  const addNotice = async (title, message, author = "Admin") => {
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, message, author }),
      });
      if (res.ok) fetchNotices();
    } catch (err) {
      console.error("Error adding notice:", err);
    }
  };

  const updateNotice = async (id, title, message, author = "Admin") => {
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          message,
          author,
          date: new Date().toISOString().split("T")[0],
        }),
      });
      if (res.ok) fetchNotices();
    } catch (err) {
      console.error("Error updating notice:", err);
    }
  };

  const deleteNotice = async (id) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      if (res.ok) fetchNotices();
    } catch (err) {
      console.error("Error deleting notice:", err);
    }
  };

  return (
    <NoticeContext.Provider
      value={{ notices, fetchNotices, addNotice, updateNotice, deleteNotice }}
    >
      {children}
    </NoticeContext.Provider>
  );
};
