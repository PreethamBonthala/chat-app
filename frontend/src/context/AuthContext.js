import { createContext, useState, useEffect } from "react";

export const AuthContext = createContext();

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("chat-user")) || null
  );

  const login = (userData) => {
    localStorage.setItem("chat-user", JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem("chat-user");
    setUser(null);
  };

  useEffect(() => {
    // Load saved user on page refresh
    const saved = JSON.parse(localStorage.getItem("chat-user"));
    if (saved) setUser(saved);
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
