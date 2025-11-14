import React, { createContext, useState, useEffect, useCallback } from "react";
import axios from "axios";

export const LeaveRequestContext = createContext();

export const LeaveRequestProvider = ({ children }) => {
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ✅ New UI states
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterDept, setFilterDept] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentWeek, setCurrentWeek] = useState(0);

  const BASE_URL = "http://localhost:8181/api/leaves";

  // Fetch all leave requests
  const fetchAllLeaveRequests = useCallback(async () => {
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

  // Fetch employee leaves
  const fetchEmployeeLeaves = useCallback(async (employeeId) => {
    try {
      const response = await axios.get(`${BASE_URL}/employee/${employeeId}`);
      return response.data;
    } catch (err) {
      console.error("❌ Error fetching employee leaves:", err);
      setError(err.message);
      return [];
    }
  }, []);

  // Apply for leave
  const applyForLeave = useCallback(
    async (leaveData) => {
      try {
        const response = await axios.post(BASE_URL, leaveData);
        await fetchAllLeaveRequests();
        return response.data;
      } catch (err) {
        console.error("❌ Error applying for leave:", err);
        setError(err.message);
        throw err;
      }
    },
    [fetchAllLeaveRequests]
  );

  // Update leave status
  const updateLeaveStatus = useCallback(
    async (id, statusData) => {
      try {
        const response = await axios.put(`${BASE_URL}/${id}/status`, statusData);
        await fetchAllLeaveRequests();
        return response.data;
      } catch (err) {
        console.error("❌ Error updating leave status:", err);
        setError(err.message);
        throw err;
      }
    },
    [fetchAllLeaveRequests]
  );

  // ✅ Approve/Reject helpers
  const approveLeave = (id) => updateLeaveStatus(id, { status: "Approved" });
  const rejectLeave = (id) => updateLeaveStatus(id, { status: "Rejected" });

  // ✅ Calculate weekly range
  const getWeekRange = (offset = 0) => {
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay() + offset * 7);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    return { start: weekStart, end: weekEnd };
  };

  // ✅ Filter by week + status + dept + search
  const getWeeklyFilteredRequests = useCallback(
    (employees = []) => {
      const weekDates = getWeekRange(currentWeek);
      const { start, end } = weekDates;

      const filteredRequests = leaveRequests.filter((req) => {
        const leaveDate = new Date(req.startDate);
        const employee = employees.find((e) => e.employeeId === req.employeeId);

        const inWeek = leaveDate >= start && leaveDate <= end;
        const matchesStatus =
          filterStatus === "All" || req.status === filterStatus;
        const matchesDept =
          filterDept === "All" || employee?.department === filterDept;
        const matchesSearch =
          searchQuery === "" ||
          employee?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          req.employeeId.toString().includes(searchQuery);

        return inWeek && matchesStatus && matchesDept && matchesSearch;
      });

      return { weekDates, filteredRequests };
    },
    [leaveRequests, filterStatus, filterDept, searchQuery, currentWeek]
  );

  // ✅ Sandwich leave detector
  const isSandwichLeave = (requests) => {
    const sandwich = requests.find((r) =>
      r.leaveRequestDays?.some((d) => d.sandwichFlag === true)
    );
    return sandwich ? sandwich.id : null;
  };

  // ✅ Week navigation
  const goToPreviousWeek = () => setCurrentWeek((w) => w - 1);
  const goToNextWeek = () => setCurrentWeek((w) => w + 1);
  const resetToCurrentWeek = () => setCurrentWeek(0);

  // Fetch data initially
  useEffect(() => {
    fetchAllLeaveRequests();
  }, [fetchAllLeaveRequests]);

  return (
    <LeaveRequestContext.Provider
      value={{
        leaveRequests,
        loading,
        error,
        fetchAllLeaveRequests,
        fetchEmployeeLeaves,
        applyForLeave,
        updateLeaveStatus,
        approveLeave,
        rejectLeave,
        // new values
        getWeeklyFilteredRequests,
        isSandwichLeave,
        goToPreviousWeek,
        goToNextWeek,
        resetToCurrentWeek,
        currentWeek,
        filterStatus,
        setFilterStatus,
        filterDept,
        setFilterDept,
        searchQuery,
        setSearchQuery,
      }}
    >
      {children}
    </LeaveRequestContext.Provider>
  );
};
