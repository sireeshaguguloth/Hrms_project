import React, { useContext } from "react";
import { AttendanceContext } from "../context/AttendanceContext";
import { CurrentEmployeeContext } from "../context/CurrentEmployeeContext";

function PunchPage() {
  const { currentEmployee } = useContext(CurrentEmployeeContext);
  const { punchIn, punchOut, todayStatus, fetchPunchStatus } = useContext(AttendanceContext);

  const { token } = JSON.parse(localStorage.getItem("hrmsUser"));

  const handlePunchIn = async () => {
    await punchIn(currentEmployee.employeeId, token);
    fetchPunchStatus(currentEmployee.employeeId, token);
  };

  const handlePunchOut = async () => {
    await punchOut(currentEmployee.employeeId, token);
    fetchPunchStatus(currentEmployee.employeeId, token);
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Welcome, {currentEmployee?.personal?.name}</h2>
      <p>Today's Status: {todayStatus?.status || "Not Available"}</p>

      <button onClick={handlePunchIn}>🕒 Punch In</button>
      <button onClick={handlePunchOut}>🕓 Punch Out</button>
    </div>
  );
}

export default PunchPage;
