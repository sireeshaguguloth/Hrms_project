import { createContext, useState, useEffect, useCallback } from "react";
import axios from "axios";

// ✅ Axios instance setup
const axiosInstance = axios.create({
  baseURL: "http://localhost:8181/api/employees",
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// ✅ Context definition
export const EmployeeContext = createContext({
  employees: [],
  loading: false,
  error: null,
  fetchEmployees: () => {},
  addEmployee: async () => {},
  editEmployee: async () => {},
  deactivateEmployment: async () => {},
  activateEmployee: async () => {},
  getEmployeeById: async () => {},
});

// ✅ Provider component
export const EmployeeProvider = ({ children }) => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 🟢 Fetch all employees
  const fetchEmployees = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get("/admin");
      setEmployees(res.data || []);
      setError(null);
    } catch (err) {
      console.error("❌ Failed to fetch employees:", err);
      setEmployees([]);
      setError("Failed to load employees");
    } finally {
      setLoading(false);
    }
  }, []);

  
const addEmployee = async (formData) => {
  try {
    const newEmployee = {
      name: formData.name,
      email: formData.email,
      password: formData.password || "default123",
      department: formData.department,
      role: "EMPLOYEE",
    };

    const res = await axiosInstance.post("/simple", newEmployee);
    setEmployees((prev) => [...prev, res.data]);
    return res.data;
  } catch (err) {
    console.error("❌ Failed to add employee:", err);
    throw err;
  }
};



  // 🟢 Edit employee
  const editEmployee = async (employeeId, updatedData) => {
    try {
      const res = await axiosInstance.put(`/${employeeId}`, updatedData);
      setEmployees((prev) =>
        prev.map((emp) => (emp.employeeId === employeeId ? res.data : emp))
      );
      return res.data;
    } catch (err) {
      console.error("❌ Failed to edit employee:", err);
      setError("Failed to edit employee");
      throw err;
    }
  };

  // 🟢 Deactivate employee
  const deactivateEmployment = async (employeeId) => {
    try {
      await axiosInstance.patch(`/${employeeId}/deactivate`);
      setEmployees((prev) =>
        prev.map((emp) =>
          emp.employeeId === employeeId ? { ...emp, isActive: false } : emp
        )
      );
    } catch (err) {
      console.error("❌ Failed to deactivate employee:", err);
      setError("Failed to deactivate employee");
    }
  };

  // 🟢 Activate employee
  const activateEmployee = async (employeeId) => {
    try {
      const today = new Date().toISOString().slice(0, 10);
      await axiosInstance.patch(`/${employeeId}/reactivate`, null, {
        params: { joiningDate: today },
      });
      setEmployees((prev) =>
        prev.map((emp) =>
          emp.employeeId === employeeId ? { ...emp, isActive: true } : emp
        )
      );
    } catch (err) {
      console.error("❌ Failed to activate employee:", err);
      setError("Failed to activate employee");
    }
  };

  // 🟢 Get employee by ID
  const getEmployeeById = async (employeeId) => {
    try {
      const res = await axiosInstance.get(`/${employeeId}`);
      return res.data;
    } catch (err) {
      console.error("❌ Failed to get employee:", err);
      setError("Failed to get employee");
      return null;
    }
  };

  // 🟢 Fetch employees on mount
  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  // ✅ Provide all context values
  return (
    <EmployeeContext.Provider
      value={{
        employees,
        loading,
        error,
        fetchEmployees,
        addEmployee,
        editEmployee,
        deactivateEmployment,
        activateEmployee,
        getEmployeeById,
      }}
    >
      {children}
    </EmployeeContext.Provider>
  );
};
