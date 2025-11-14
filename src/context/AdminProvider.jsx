import { useState, useMemo } from "react";
import { AdminContext } from "./AdminContext";

const AdminProvider = ({ children }) => {
  const [admin, setAdmin] = useState({
    id: "admin001",
    name: "Admin User",
    email: "admin@hrms.com",
    role: "HR Manager",
    phone: "9999999999",
    department: "Administration",
  });

  // Function to update admin details
  const updateAdmin = (updates) => {
    setAdmin((prevAdmin) => ({ ...prevAdmin, ...updates }));
  };

  // Memoize context value to avoid unnecessary re-renders
  const contextValue = useMemo(
    () => ({ admin, updateAdmin }),
    [admin]
  );

  return (
    <AdminContext.Provider value={contextValue}>
      {children}
    </AdminContext.Provider>
  );
};

export default AdminProvider;