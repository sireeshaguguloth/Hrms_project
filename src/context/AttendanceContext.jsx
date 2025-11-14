import React, { createContext, useState, useEffect } from "react";

export const AttendanceContext = createContext();

const AttendanceProvider = ({ children }) => {
  const [attendanceRecords, setAttendanceRecords] = useState([]);

  // Fetch attendance records from backend
  const fetchAttendanceRecords = async () => {
    try {
      const res = await fetch("http://localhost:8181/api/attendance");
      const data = await res.json();
      setAttendanceRecords(data);
    } catch (err) {
      console.error("Error fetching attendance:", err);
    }
  };

  // ✅ This function is what AdminDashboard.jsx expects
  const getDashboardData = (employees = [], leaveRequests = []) => {
    const totalEmployees = employees.length;
    const departmentList = [...new Set(employees.map(emp => emp.department))];
    const today = new Date().toISOString().split("T")[0];

    const onLeaveToday = leaveRequests.filter(
      lr =>
        lr.status === "Approved" &&
        lr.startDate <= today &&
        lr.endDate >= today
    ).length;

    const pendingLeaves = leaveRequests.filter(
      lr => lr.status === "Pending"
    ).length;

    return {
      statCards: {
        totalEmployees,
        onLeaveToday,
        pendingLeaves,
        totalDepartments: departmentList.length,
      },
      activeEmployees: employees.filter(emp => emp.status !== "Inactive"),
      departmentList,
    };
  };

  useEffect(() => {
    fetchAttendanceRecords();
  }, []);

  return (
    <AttendanceContext.Provider
      value={{
        attendanceRecords,
        fetchAttendanceRecords,
        getDashboardData, // 👈 this is what AdminDashboard needs
      }}
    >
      {children}
    </AttendanceContext.Provider>
  );
};

export default AttendanceProvider;
