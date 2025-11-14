import { createContext, useState, useEffect } from "react";

export const CurrentEmployeeContext = createContext();

export const CurrentEmployeeProvider = ({ children }) => {
  const [currentEmployee, setCurrentEmployee] = useState(null);
  const [job, setJob] = useState(null);
  const [bank, setBank] = useState(null);
  const [experienceStats, setExperienceStats] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // --- Fetch employee data ---
  const fetchCurrentEmployee = async (token, employeeId) => {
    console.log("🔍 fetchCurrentEmployee called with:", token, employeeId);
    if (!token || !employeeId) return;

    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`http://localhost:8181/api/employees/${employeeId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log("📡 Response status:", res.status);
      if (!res.ok) throw new Error("Failed to fetch employee");

      const data = await res.json();
      console.log("📦 Data from backend:", data);

      setCurrentEmployee({ ...data, personal: data.personal || {} });
      setJob(data.job || {});
      setBank(data.bank || {});
      setExperienceStats(Array.isArray(data.experience) ? data.experience : []);
    } catch (err) {
      console.error("❌ Error fetching employee:", err);
      setError("Failed to load employee data");
      setCurrentEmployee(null);
      setJob(null);
      setBank(null);
      setExperienceStats([]);
    } finally {
      setLoading(false);
    }
  };

  // --- Re-fetch current employee (useful after updates) ---
  const refetchCurrentEmployee = async () => {
    const saved = localStorage.getItem("hrmsUser");
    if (saved) {
      const { token, employeeId } = JSON.parse(saved);
      await fetchCurrentEmployee(token, employeeId);
    }
  };

  // --- Update employee data on server ---
  const updateCurrentEmployeeOnServer = async (updatedData) => {
    try {
      setLoading(true);
      const saved = localStorage.getItem("hrmsUser");
      if (!saved) throw new Error("No employee session found");

      const { token, employeeId } = JSON.parse(saved);

      const res = await fetch(`http://localhost:8181/api/employees/${employeeId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updatedData),
      });

      if (!res.ok) throw new Error("Failed to update employee");
      const data = await res.json();

      setCurrentEmployee((prev) => ({ ...prev, ...data }));
      return data;
    } catch (err) {
      console.error("❌ Error updating employee:", err);
      setError("Failed to update employee");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // --- Edit handlers (local only) ---
  const editCurrentEmployee = (updatedData) => {
    setCurrentEmployee((prev) => ({ ...prev, ...updatedData }));
  };
  const editJob = (jobData) => setJob(jobData);
  const editBank = (bankData) => setBank(bankData);
  const editExperience = (experience) => setExperienceStats(experience);

  // --- Logout / clear employee data ---
  const logoutCurrentEmployee = () => {
    localStorage.removeItem("hrmsUser");
    setCurrentEmployee(null);
    setJob(null);
    setBank(null);
    setExperienceStats([]);
  };

  // --- Auto-fetch on refresh ---
  useEffect(() => {
    const saved = localStorage.getItem("hrmsUser");
    if (saved) {
      const { token, employeeId } = JSON.parse(saved);
      fetchCurrentEmployee(token, employeeId);
    }
  }, []);

  useEffect(() => {
    if (currentEmployee) {
      console.log("✅ Fetched Employee:", currentEmployee);
      console.log("Name:", currentEmployee.personal?.name);
      console.log("Email:", currentEmployee.personal?.email);
    }
  }, [currentEmployee]);

  return (
    <CurrentEmployeeContext.Provider
      value={{
        currentEmployee,
        job,
        bank,
        experienceStats,
        loading,
        error,
        fetchCurrentEmployee,
        refetchCurrentEmployee,
        updateCurrentEmployeeOnServer,
        editCurrentEmployee,
        editJob,
        editBank,
        editExperience,
        logoutCurrentEmployee,
      }}
    >
      {children}
    </CurrentEmployeeContext.Provider>
  );
};
