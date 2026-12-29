
import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [username, setUsername] = useState(
    localStorage.getItem("username") || ""
  );

  function login(name) {
    localStorage.setItem("username", name);
    setUsername(name);
  }

  function logout() {
    localStorage.removeItem("username");
    setUsername("");
  }

  const isLoggedIn = username !== "";

  return (
    <AuthContext.Provider
      value={{ username, isLoggedIn, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
