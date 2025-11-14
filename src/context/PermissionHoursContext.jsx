import { createContext, useState, useEffect, useCallback } from "react";
import axios from "axios";

export const PermissionHoursContext = createContext();

const axiosInstance = axios.create({
  baseURL: "http://localhost:8181/api/permission-hours",
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

export const PermissionHoursProvider = ({ children }) => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // 🟢 Fetch all requests (admin view)
  const fetchAllRequests = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get("/admin/all");
      setRequests(res.data || []);
      setError(null);
    } catch (err) {
      console.error("❌ Failed to fetch permission requests:", err);
      setError("Failed to load permission hours");
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // 🟢 Fetch employee’s own requests
  const fetchMyRequests = useCallback(async (employeeId) => {
    try {
      setLoading(true);
      const res = await axiosInstance.get(`/employee/${employeeId}/requests`);
      setRequests(res.data || []);
      setError(null);
    } catch (err) {
      console.error("❌ Failed to fetch employee requests:", err);
      setError("Failed to load your permission requests");
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // 🟢 Add a new permission request
  const addPermissionRequest = async (data) => {
    try {
      const res = await axiosInstance.post("/", data);
      setRequests((prev) => [...prev, res.data]);
      return res.data;
    } catch (err) {
      console.error("❌ Failed to add permission request:", err);
      throw err;
    }
  };

  // 🟢 Approve or Reject (Admin)
  const updateRequestStatus = async (id, status, comments, actionBy) => {
    try {
      const res = await axiosInstance.patch(`/admin/${id}/status`, null, {
        params: { status, comments, actionBy },
      });
      setRequests((prev) =>
        prev.map((req) => (req.id === id ? res.data : req))
      );
      return res.data;
    } catch (err) {
      console.error("❌ Failed to update request:", err);
      throw err;
    }
  };

  // 🟢 Delete (if pending)
  const deleteRequest = async (id) => {
    try {
      await axiosInstance.delete(`/${id}`);
      setRequests((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      console.error("❌ Failed to delete request:", err);
      throw err;
    }
  };

  // 🟢 Fetch on load (admin auto-fetch)
  useEffect(() => {
    const saved = localStorage.getItem("hrmsUser");
    if (saved) {
      const { role, employeeId } = JSON.parse(saved);
      if (role === "ADMIN") fetchAllRequests();
      else fetchMyRequests(employeeId);
    }
  }, [fetchAllRequests, fetchMyRequests]);

  return (
    <PermissionHoursContext.Provider
      value={{
        requests,
        loading,
        error,
        fetchAllRequests,
        fetchMyRequests,
        addPermissionRequest,
        updateRequestStatus,
        deleteRequest,
      }}
    >
      {children}
    </PermissionHoursContext.Provider>
  );
};
