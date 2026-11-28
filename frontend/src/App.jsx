import { useState, useEffect } from "react";
import Login from "./pages/Login";
import PatientDashboard from "./pages/PatientDashboard";
import DoctorDashboard from "./pages/DoctorDashboard";

export default function App() {
  const [role, setRole] = useState(null);
  const [name, setName] = useState("");

  useEffect(() => {
    const savedRole = localStorage.getItem("role");
    const savedName = localStorage.getItem("name");
    const token = localStorage.getItem("token");
    if (savedRole && token && savedName) {
      setRole(savedRole);
      setName(savedName);
    }
  }, []);

  const handleLogin = (userRole, userName) => {
    setRole(userRole);
    setName(userName);
  };

  const handleLogout = () => {
    localStorage.clear();
    setRole(null);
    setName("");
  };

  if (!role) return <Login onLogin={handleLogin} />;
  if (role === "patient") return <PatientDashboard name={name} onLogout={handleLogout} />;
  if (role === "doctor") return <DoctorDashboard name={name} onLogout={handleLogout} />;
}