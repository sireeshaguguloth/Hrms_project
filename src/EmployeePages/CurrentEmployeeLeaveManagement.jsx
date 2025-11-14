import React, { useContext, useState, useEffect } from "react";
import { CurrentEmployeeLeaveRequestContext } from "../EmployeeContext/CurrentEmployeeLeaveRequestContext";
import { CurrentEmployeeContext } from "../EmployeeContext/CurrentEmployeeContext";

const formatMonth = (monthStr) => {
  const [year, month] = monthStr.split("-");
  return `${new Date(year, month - 1).toLocaleString("default", {
    month: "long",
  })} ${year}`;
};

const playRequestSound = () => {
  const audio = new Audio("/sounds/request-button.mp3");
  audio.play();
};

const CurrentEmployeeLeaveManagement = () => {
  const {
    monthOptions = [],
    selectedMonth,
    setSelectedMonth,
    statusOptions = [],
    selectedStatus,
    setSelectedStatus,
    filteredRequests = [],
    applyLeave,
    sandwichLeaves = [],
    fetchLeaveDetails,
    fetchSandwichLeaves,
  } = useContext(CurrentEmployeeLeaveRequestContext);

  const { currentEmployee } = useContext(CurrentEmployeeContext);
  const [form, setForm] = useState({
    from: "",
    to: "",
    reason: "",
    halfDaySession: "",
    leaveType: "",
  });
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const REASON_LIMIT = 50;

  useEffect(() => {
    if (fetchSandwichLeaves && currentEmployee?.employeeId) {
      fetchSandwichLeaves().catch((err) =>
        console.error("❌ Failed to fetch sandwich leaves:", err)
      );
    }
  }, [fetchSandwichLeaves, selectedMonth, currentEmployee]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "reason" ? value.slice(0, REASON_LIMIT) : value,
    }));
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { from, to, reason, halfDaySession, leaveType } = form;

    if (!from || !to || !reason || !leaveType) {
      setError("All fields are required");
      return;
    }

    if (!currentEmployee?.employeeId) {
      setError("Employee data not loaded. Please try again later.");
      return;
    }

    try {
      const payload = {
        fromDate: from,
        toDate: to,
        reason,
        leaveType: leaveType.toUpperCase(),
        leaveDayType:
          from === to && halfDaySession ? "HALF_DAY" : "FULL_DAY",
        halfDaySession: from === to ? halfDaySession || null : null,
        employeeId: currentEmployee.employeeId,
        employeeName: currentEmployee.name,
      };

      console.log("📤 Sending leave request payload:", payload);
      await applyLeave(payload);

      playRequestSound();
      setSuccess("Leave request submitted successfully!");
      setError("");
      setForm({ from: "", to: "", reason: "", halfDaySession: "", leaveType: "" });

      if (fetchSandwichLeaves) await fetchSandwichLeaves();
    } catch (err) {
      console.error("❌ Error applying leave:", err);
      setError("Failed to submit leave request. Check console for details.");
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center mb-6">
        <h2 className="text-3xl font-bold text-blue-800 flex-1">
          Leave Request
        </h2>
        <button
          className={`ml-4 bg-blue-700 hover:bg-blue-900 text-white font-semibold px-6 py-2 rounded-lg shadow transition ${
            showForm ? "bg-blue-900" : ""
          }`}
          onClick={() => setShowForm((v) => !v)}
        >
          {showForm ? "Cancel" : "Leave Request"}
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-4 mb-6">
        <div>
          <label className="mr-2 font-medium text-blue-800">Month:</label>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="border border-blue-300 rounded px-3 py-2 bg-white focus:outline-blue-500"
          >
            {monthOptions.map((month) => (
              <option key={month} value={month}>
                {formatMonth(month)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mr-2 font-medium text-blue-800">Status:</label>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="border border-blue-300 rounded px-3 py-2 bg-white focus:outline-blue-500"
          >
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Leave Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 bg-white rounded-lg shadow-md p-6 flex flex-col gap-4 border border-blue-100 max-w-xl"
        >
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="block mb-1 font-medium text-blue-800">
                From Date
              </label>
              <input
                type="date"
                name="from"
                value={form.from}
                onChange={handleChange}
                className="w-full border border-blue-300 rounded px-3 py-2 focus:outline-blue-500"
              />
            </div>
            <div className="flex-1">
              <label className="block mb-1 font-medium text-blue-800">
                To Date
              </label>
              <input
                type="date"
                name="to"
                value={form.to}
                onChange={handleChange}
                className="w-full border border-blue-300 rounded px-3 py-2 focus:outline-blue-500"
              />
            </div>

            {form.from && form.to && form.from === form.to && (
              <div className="flex-1">
                <label className="block mb-1 font-medium text-blue-800">
                  Half Day
                </label>
                <select
                  name="halfDaySession"
                  value={form.halfDaySession}
                  onChange={handleChange}
                  className="w-full border border-blue-300 rounded px-3 py-2 focus:outline-blue-500"
                >
                  <option value="">-- Select --</option>
                  <option value="MORNING">Morning</option>
                  <option value="AFTERNOON">Afternoon</option>
                </select>
              </div>
            )}
          </div>

          <div>
            <label className="block mb-1 font-medium text-blue-800">
              Reason
            </label>
            <input
              type="text"
              name="reason"
              value={form.reason}
              onChange={handleChange}
              maxLength={REASON_LIMIT}
              className="w-full border border-blue-300 rounded px-3 py-2 focus:outline-blue-500"
              placeholder="Enter reason for leave"
            />
            <div
              className={`mt-1 text-xs ${
                form.reason.length >= REASON_LIMIT
                  ? "text-red-600"
                  : "text-gray-500"
              }`}
            >
              {form.reason.length}/{REASON_LIMIT}
            </div>
          </div>

          <div>
            <label className="block mb-1 font-medium text-blue-800">
              Leave Type
            </label>
            <select
              name="leaveType"
              value={form.leaveType}
              onChange={handleChange}
              className="w-full border border-blue-300 rounded px-3 py-2 focus:outline-blue-500"
            >
              <option value="">-- Select Leave Type --</option>
              <option value="CASUAL">Casual Leave</option>
              <option value="SICK">Sick Leave</option>
              <option value="EMERGENCY">Emergency Leave</option>
            </select>
          </div>

          {error && <div className="text-red-600 font-semibold">{error}</div>}
          {success && <div className="text-green-600 font-semibold">{success}</div>}

          <div className="flex gap-4">
            <button
              type="submit"
              className="bg-green-600 hover:bg-green-800 text-white font-semibold px-6 py-2 rounded-lg shadow transition"
            >
              Submit
            </button>
          </div>
        </form>
      )}

      {/* Requested Leaves Section */}
      <h3 className="text-2xl font-semibold text-blue-700 mb-3">
        Requested Leaves
      </h3>
      <div className="overflow-x-auto mb-10">
        <table className="min-w-full bg-white border border-gray-200 shadow-md">
          <thead className="bg-blue-100">
            <tr>
              <th className="px-4 py-2">From</th>
              <th className="px-4 py-2">To</th>
              <th className="px-4 py-2">Type</th>
              <th className="px-4 py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredRequests.map((req) => (
              <tr key={req.id} className="border-t">
                <td className="px-4 py-2">{req.fromDate}</td>
                <td className="px-4 py-2">{req.toDate}</td>
                <td className="px-4 py-2">{req.leaveType}</td>
                <td className="px-4 py-2">{req.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Sandwich Leaves Section */}
      <h3 className="text-2xl font-semibold text-blue-700 mb-3">
        Sandwich Leaves
      </h3>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200 shadow-md">
          <thead className="bg-yellow-100">
            <tr>
              <th className="px-4 py-2">Date</th>
              <th className="px-4 py-2">Reason</th>
            </tr>
          </thead>
          <tbody>
            {sandwichLeaves.map((sand, i) => (
              <tr key={i} className="border-t">
                <td className="px-4 py-2">{sand.date}</td>
                <td className="px-4 py-2">{sand.reason || "Auto Calculated"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CurrentEmployeeLeaveManagement;
