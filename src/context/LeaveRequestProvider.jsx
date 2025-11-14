import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { LeaveRequestContext } from "./LeaveRequestContext";

export const LeaveRequestProvider = ({ children }) => {
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // 🕒 Filters and week state
  const [currentWeek, setCurrentWeek] = useState(0);
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterDept, setFilterDept] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  // 🌍 Backend base URL
  const BASE_URL = "http://localhost:8181/api/leaves";

  // --------------------------------------------------------------------------
  // 📦 1. Fetch all leave requests
  // --------------------------------------------------------------------------
  const fetchLeaveRequests = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get(BASE_URL);
      setLeaveRequests(response.data);
    } catch (err) {
      console.error("❌ Error fetching leaves:", err);
      setError("Failed to fetch leave requests");
    } finally {
      setLoading(false);
    }
  }, []);

  // --------------------------------------------------------------------------
  // 📨 2. Apply for new leave
  // --------------------------------------------------------------------------
  const applyForLeave = useCallback(async (leaveData) => {
    try {
      setLoading(true);
      const response = await axios.post(BASE_URL, leaveData);
      setLeaveRequests((prev) => [...prev, response.data]);
      return response.data;
    } catch (err) {
      console.error("❌ Error applying for leave:", err);
      setError("Failed to apply for leave");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // --------------------------------------------------------------------------
  // ✅ 3. Approve leave
  // --------------------------------------------------------------------------
  const approveLeave = useCallback(async (id, approvedBy, remarks = "") => {
    try {
      setLoading(true);
      const response = await axios.put(`${BASE_URL}/${id}/status`, {
        status: "APPROVED",
        approvedBy,
        remarks,
      });
      setLeaveRequests((prev) =>
        prev.map((req) => (req.id === id ? response.data : req))
      );
    } catch (err) {
      console.error("❌ Error approving leave:", err);
      setError("Failed to approve leave");
    } finally {
      setLoading(false);
    }
  }, []);

  // --------------------------------------------------------------------------
  // ❌ 4. Reject leave
  // --------------------------------------------------------------------------
  const rejectLeave = useCallback(async (id, approvedBy, remarks = "") => {
    try {
      setLoading(true);
      const response = await axios.put(`${BASE_URL}/${id}/status`, {
        status: "REJECTED",
        approvedBy,
        remarks,
      });
      setLeaveRequests((prev) =>
        prev.map((req) => (req.id === id ? response.data : req))
      );
    } catch (err) {
      console.error("❌ Error rejecting leave:", err);
      setError("Failed to reject leave");
    } finally {
      setLoading(false);
    }
  }, []);

  // --------------------------------------------------------------------------
  // 🚀 5. Load leaves automatically on mount
  // --------------------------------------------------------------------------
  useEffect(() => {
    fetchLeaveRequests();
  }, [fetchLeaveRequests]);

  // --------------------------------------------------------------------------
  // 🏢 6. Get all departments from employees list
  // --------------------------------------------------------------------------
  const getDepartments = (employees) => {
    const depts = employees.map((e) => e.department);
    return [...new Set(depts.filter(Boolean))];
  };

  // --------------------------------------------------------------------------
  // 📆 7. Week handling
  // --------------------------------------------------------------------------
  const getWeekDates = (weekOffset = 0) => {
    const today = new Date();
    const currentDay = today.getDay(); // Sunday=0
    const monday = new Date(today);
    monday.setDate(today.getDate() - currentDay + 1 + weekOffset * 7);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    return {
      start: monday.toISOString().split("T")[0],
      end: sunday.toISOString().split("T")[0],
    };
  };

  const goToNextWeek = () => setCurrentWeek((w) => w + 1);
  const goToPreviousWeek = () => setCurrentWeek((w) => w - 1);
  const resetToCurrentWeek = () => setCurrentWeek(0);

  // --------------------------------------------------------------------------
  // 🔍 8. Weekly + Department + Search + Status Filters
  // --------------------------------------------------------------------------
  const getWeeklyFilteredRequests = (employees) => {
    const weekDates = getWeekDates(currentWeek);
    let filtered = leaveRequests.filter((req) => {
      const reqStart = new Date(req.from);
      const reqEnd = new Date(req.to);
      const weekStart = new Date(weekDates.start);
      const weekEnd = new Date(weekDates.end);
      return reqStart <= weekEnd && reqEnd >= weekStart;
    });

    // Filter by department
    if (filterDept !== "All") {
      filtered = filtered.filter((req) => {
        const emp = employees.find((e) => e.employeeId === req.employeeId);
        return emp?.department === filterDept;
      });
    }

    // Filter by status
    if (filterStatus !== "All") {
      filtered = filtered.filter((req) => req.status === filterStatus);
    }

    // Search filter
    if (searchQuery.trim()) {
      filtered = filtered.filter(
        (req) =>
          req.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          req.employeeId.toString().includes(searchQuery)
      );
    }

    return { weekDates, filteredRequests: filtered };
  };

  // --------------------------------------------------------------------------
  // 🧩 9. Sandwich leave detector
  // --------------------------------------------------------------------------
  const isSandwichLeave = (requests) => {
    const sorted = [...requests].sort((a, b) => new Date(a.from) - new Date(b.from));
    for (let i = 1; i < sorted.length; i++) {
      const prevEnd = new Date(sorted[i - 1].to);
      const currentStart = new Date(sorted[i].from);
      const diffDays = (currentStart - prevEnd) / (1000 * 60 * 60 * 24);
      if (diffDays === 2) {
        return sorted[i].id;
      }
    }
    return null;
  };

  // --------------------------------------------------------------------------
  // 🧠 10. Final Context Value
  // --------------------------------------------------------------------------
  const contextValue = {
    leaveRequests,
    fetchLeaveRequests,
    applyForLeave,
    approveLeave,
    rejectLeave,
    loading,
    error,
    getWeeklyFilteredRequests,
    getDepartments,
    goToNextWeek,
    goToPreviousWeek,
    resetToCurrentWeek,
    currentWeek,
    filterStatus,
    setFilterStatus,
    filterDept,
    setFilterDept,
    searchQuery,
    setSearchQuery,
    isSandwichLeave,
  };

  return (
    <LeaveRequestContext.Provider value={contextValue}>
      {children}
    </LeaveRequestContext.Provider>
  );
};
