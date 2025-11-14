import React, { useState, useCallback, useEffect, useMemo } from "react";
import { AttendanceContext } from "./AttendanceContext";

export const AttendanceProvider = ({ children }) => {
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [todayStatus, setTodayStatus] = useState(null);
  const [monthlySummary, setMonthlySummary] = useState(null);

  const BASE_URL = "http://localhost:8181/api/attendance";

  // ✅ Punch In
  const punchIn = useCallback(async (employeeId, token) => {
    try {
      const res = await fetch(`${BASE_URL}/punch-in/${employeeId}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to punch in");
      const data = await res.json();
      console.log("✅ Punch In Success:", data);
      return data;
    } catch (err) {
      console.error("❌ Punch In Error:", err);
      return null;
    }
  }, []);

  // ✅ Punch Out
  const punchOut = useCallback(async (employeeId, token) => {
    try {
      const res = await fetch(`${BASE_URL}/punch-out/${employeeId}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to punch out");
      const data = await res.json();
      console.log("✅ Punch Out Success:", data);
      return data;
    } catch (err) {
      console.error("❌ Punch Out Error:", err);
      return null;
    }
  }, []);

  // ✅ Get Today’s Punch Status
  const fetchPunchStatus = useCallback(async (employeeId, token) => {
    try {
      const res = await fetch(`${BASE_URL}/punch-status/${employeeId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch punch status");
      const data = await res.json();
      setTodayStatus(data);
      console.log("📅 Today's Status:", data);
    } catch (err) {
      console.error("❌ Error fetching punch status:", err);
      setTodayStatus(null);
    }
  }, []);

  // ✅ Get Attendance History (for date range)
  const fetchAttendanceHistory = useCallback(async (employeeId, startDate, endDate, token) => {
    try {
      const res = await fetch(
        `${BASE_URL}/history/${employeeId}?startDate=${startDate}&endDate=${endDate}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!res.ok) throw new Error("Failed to fetch history");
      const data = await res.json();
      setAttendanceRecords(data);
      console.log("🗓️ Attendance History:", data);
      return data;
    } catch (err) {
      console.error("❌ Error fetching attendance history:", err);
      setAttendanceRecords([]);
    }
  }, []);

  // ✅ Get Monthly Summary
  const fetchMonthlySummary = useCallback(async (employeeId, year, month, token) => {
    try {
      const res = await fetch(`${BASE_URL}/employee/${employeeId}/hours/summary/${year}/${month}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch summary");
      const data = await res.json();
      setMonthlySummary(data);
      console.log("📊 Monthly Summary:", data);
    } catch (err) {
      console.error("❌ Error fetching monthly summary:", err);
      setMonthlySummary(null);
    }
  }, []);

  // ✅ Auto-fetch today’s status when user logs in
  useEffect(() => {
    const saved = localStorage.getItem("hrmsUser");
    if (saved) {
      const { token, employeeId } = JSON.parse(saved);
      fetchPunchStatus(employeeId, token);
    }
  }, [fetchPunchStatus]);

  // ✅ Provide context value
  const value = useMemo(
    () => ({
      todayStatus,
      attendanceRecords,
      monthlySummary,
      punchIn,
      punchOut,
      fetchPunchStatus,
      fetchAttendanceHistory,
      fetchMonthlySummary,
    }),
    [
      todayStatus,
      attendanceRecords,
      monthlySummary,
      punchIn,
      punchOut,
      fetchPunchStatus,
      fetchAttendanceHistory,
      fetchMonthlySummary,
    ]
  );

  return <AttendanceContext.Provider value={value}>{children}</AttendanceContext.Provider>;
};
