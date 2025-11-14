import React, { createContext, useState, useEffect, useCallback } from "react";
import axios from "axios";

// Create Context
export const CurrentEmployeeAttendanceContext = createContext();

// Provider Component
export const CurrentEmployeeAttendanceProvider = ({ children }) => {
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const BASE_URL = "http://localhost:8181/api/attendance";

  // Fetch all attendance records
  const fetchAttendanceRecords = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get(BASE_URL);
      setAttendanceRecords(response.data);
    } catch (err) {
      console.error("❌ Error fetching attendance records:", err);
      setError("Failed to fetch attendance records");
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch attendance by employee ID
  const fetchAttendanceByEmployee = useCallback(async (employeeId) => {
    try {
      const response = await axios.get(`${BASE_URL}/employee/${employeeId}`);
      return response.data;
    } catch (err) {
      console.error("❌ Error fetching employee attendance:", err);
      setError(err.message);
      return [];
    }
  }, []);

  // Add a new attendance record (for punch in/out)
  const addAttendanceRecord = useCallback(async (attendanceData) => {
    try {
      const response = await axios.post(BASE_URL, attendanceData);
      await fetchAttendanceRecords(); // Refresh after adding
      return response.data;
    } catch (err) {
      console.error("❌ Error adding attendance:", err);
      setError(err.message);
      throw err;
    }
  }, [fetchAttendanceRecords]);

  // Fetch data on mount
  useEffect(() => {
    fetchAttendanceRecords();
  }, [fetchAttendanceRecords]);

  // Provide context value
  return (
    <CurrentEmployeeAttendanceContext.Provider
      value={{
        attendanceRecords,
        loading,
        error,
        fetchAttendanceRecords,
        fetchAttendanceByEmployee,
        addAttendanceRecord,
      }}
    >
      {children}
    </CurrentEmployeeAttendanceContext.Provider>
  );
};
