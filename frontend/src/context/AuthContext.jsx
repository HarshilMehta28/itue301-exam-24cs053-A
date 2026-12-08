import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

const STORAGE_KEY = "swiftparcel_auth";

const getInitialAuth = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { customer: null, token: null };
    const parsed = JSON.parse(raw);
    return {
      customer: parsed.customer || null,
      token: parsed.token || null,
    };
  } catch {
    return { customer: null, token: null };
  }
};

export const AuthProvider = ({ children }) => {
  const initial = getInitialAuth();
  const [customer, setCustomer] = useState(initial.customer);
  const [token, setToken] = useState(initial.token);

  const role = customer ? customer.role : null;

  const login = (newToken, customerData) => {
    setToken(newToken);
    setCustomer(customerData);
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ token: newToken, customer: customerData })
    );
  };

  const logout = () => {
    setToken(null);
    setCustomer(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
