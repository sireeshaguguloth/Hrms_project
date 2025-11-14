import React, { useState, useMemo, useEffect, useCallback } from "react";
import axios from "axios";
import { CurrentEmployeeLeaveRequestContext } from "./CurrentEmployeeLeaveRequestContext";

// --------------------------------------------------------------------------
// 🧩 Helper functions
// --------------------------------------------------------------------------
const parseYMD = (str) => {
  if (!str) return null;
  const [y, m, d] = str.split("-");
  return new Date(y, m - 1, d);
};

const ymd = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;

const eachDateInclusive = (fromStr, toStr) => {
  const out = [];
  let d = parseYMD(fromStr);
  const end = parseYMD(toStr);

  if (!d || !end || isNaN(d) || isNaN(end)) {
    console.error("❌ Invalid from/to dates passed to eachDateInclusive:", {
      fromStr,
      toStr,
    });
    return out;
  }

  while (d <= end) {
    out.push(ymd(d));
    d.setDate(d.getDate() + 1);
  }
  return out;
};

// --------------------------------------------------------------------------
// 🗓️ Filter option helpers
// --------------------------------------------------------------------------
const getMonthOptions = (requests) => {
  const months = requests
    .map((req) => (req.fromDate ? req.fromDate.slice(0, 7) : null))
    .filter(Boolean);
  return Array.from(new Set(months)).sort();
};

const getStatusOptions = () => ["All", "PENDING", "APPROVED", "REJECTED"];
const getLeaveTypeOptions = () => ["All", "SICK", "CASUAL", "EMERGENCY"];

// --------------------------------------------------------------------------
// 🌐 API base URL
// --------------------------------------------------------------------------
const BASE_URL = "http://localhost:8181/api/leaves";

// --------------------------------------------------------------------------
// 🧠 Provider Component
// --------------------------------------------------------------------------
const CurrentEmployeeLeaveRequestProvider = ({ children }) => {
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [selectedMonth, setSelectedMonth] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedLeaveType, setSelectedLeaveType] = useState("All");

  // --------------------------------------------------------------------------
  // 1️⃣ Fetch all leave requests for current employee
  // --------------------------------------------------------------------------
  const fetchEmployeeLeaves = useCallback(async (employeeId) => {
    console.group(`📡 Fetch Leaves - Employee: ${employeeId}`);
    try {
      setLoading(true);
      const url = `${BASE_URL}/employee/${employeeId}`;
      console.log("➡️ GET", url);

      const response = await axios.get(url);
      console.log("✅ Leaves fetched:", response.data);

      setLeaveRequests(response.data || []);
      setError(null);
    } catch (err) {
      console.error("❌ Error fetching employee leaves:", err);
      setError("Failed to fetch leave requests");
    } finally {
      setLoading(false);
      console.groupEnd();
    }
  }, []);

  // --------------------------------------------------------------------------
  // 2️⃣ Apply for new leave (POST /api/leaves)
  // --------------------------------------------------------------------------
  const applyLeave = useCallback(
    async ({
      fromDate,
      toDate,
      reason,
      leaveType,
      halfDaySession,
      leaveDayType,
      employeeId,
      employeeName,
    }) => {
      console.group("📝 Apply Leave Request Debug");

      console.table({
        fromDate,
        toDate,
        reason,
        leaveType,
        halfDaySession,
        leaveDayType,
        employeeId,
        employeeName,
      });

      try {
        setLoading(true);

        // 🔒 Validation
        if (!fromDate || !toDate) {
          alert("⚠️ Please select valid From and To dates.");
          return;
        }
        if (!employeeId || !employeeName) {
          alert("⚠️ Employee info missing. Please log in again.");
          return;
        }

        // 🧮 Calculate number of days
        const days = eachDateInclusive(fromDate, toDate);
        const leaveDays =
          days.length === 1 && leaveDayType === "HALF_DAY" ? 1 : days.length;

        // ✅ Backend-aligned payload
        // 🧾 Construct payload to match backend model
const newLeave = {
  employeeId,
  employeeName,
  leaveType, // Must be enum value like "SICK", "CASUAL"
  fromDate,  // "YYYY-MM-DD"
  toDate,    // "YYYY-MM-DD"
  reason: reason || "No reason provided",
  status: "PENDING",
  leaveDays,
  totalDays: leaveDays, // include totalDays since backend has it
  leaveDayType: "FULL_DAY", // default
  halfDaySession: null,
  manualOverride: false,
  sandwich: false,
  requestDate: new Date().toISOString().slice(0, 10), // "YYYY-MM-DD"
};


        console.log("📤 Sending POST ->", BASE_URL);
        console.log("Payload:", newLeave);

        const response = await axios.post("http://localhost:8181/api/leaves", newLeave, {
          headers: { "Content-Type": "application/json" },
        });

        console.log("✅ Leave applied successfully:", response.data);
        alert("✅ Leave submitted successfully!");

        setLeaveRequests((prev) => [...prev, response.data]);
        setError(null);
        return response.data;
      } catch (err) {
        console.error("❌ Error applying leave:", err.response?.data || err);
        alert("❌ Failed to apply leave. Check backend logs for details.");
        setError("Failed to apply for leave");
        throw err;
      } finally {
        setLoading(false);
        console.groupEnd();
      }
    },
    []
  );

  // --------------------------------------------------------------------------
  // 3️⃣ Fetch per-day leave details
  // --------------------------------------------------------------------------
  const fetchLeaveDetails = useCallback(async (leaveId) => {
    console.group(`📄 Fetch Leave Details - ID: ${leaveId}`);
    try {
      const response = await axios.get(`${BASE_URL}/${leaveId}/details`);
      console.log("✅ Details fetched:", response.data);
      return response.data;
    } catch (err) {
      console.warn("⚠️ No details returned from backend.");
      return [];
    } finally {
      console.groupEnd();
    }
  }, []);

  // --------------------------------------------------------------------------
  // 4️⃣ Auto-load for test employee
  // --------------------------------------------------------------------------
  useEffect(() => {
    const employeeId = "EMP0008"; // replace later
    fetchEmployeeLeaves(employeeId);
  }, [fetchEmployeeLeaves]);

  // --------------------------------------------------------------------------
  // 5️⃣ Filtering
  // --------------------------------------------------------------------------
  const monthOptions = useMemo(
    () => getMonthOptions(leaveRequests),
    [leaveRequests]
  );
  const statusOptions = useMemo(() => getStatusOptions(), []);
  const leaveTypeOptions = useMemo(() => getLeaveTypeOptions(), []);

  const filteredRequests = useMemo(() => {
    const filtered = leaveRequests.filter((req) => {
      const matchMonth = selectedMonth
        ? req.fromDate?.startsWith(selectedMonth)
        : true;
      const matchStatus =
        selectedStatus === "All"
          ? true
          : req.status?.toUpperCase() === selectedStatus.toUpperCase();
      const matchType =
        selectedLeaveType === "All"
          ? true
          : req.leaveType?.toUpperCase() === selectedLeaveType.toUpperCase();
      return matchMonth && matchStatus && matchType;
    });
    return filtered;
  }, [leaveRequests, selectedMonth, selectedStatus, selectedLeaveType]);

  // --------------------------------------------------------------------------
  // 🧠 Context
  // --------------------------------------------------------------------------
  const contextValue = {
    leaveRequests,
    loading,
    error,
    fetchEmployeeLeaves,
    applyLeave,
    fetchLeaveDetails,
    monthOptions,
    selectedMonth,
    setSelectedMonth,
    statusOptions,
    selectedStatus,
    setSelectedStatus,
    leaveTypeOptions,
    selectedLeaveType,
    setSelectedLeaveType,
    filteredRequests,
  };

  return (
    <CurrentEmployeeLeaveRequestContext.Provider value={contextValue}>
      {children}
    </CurrentEmployeeLeaveRequestContext.Provider>
  );
};

export default CurrentEmployeeLeaveRequestProvider;
