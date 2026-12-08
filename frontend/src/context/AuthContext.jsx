
import {
  createContext,
  useContext,
  useState,
  useCallback,
} from "react";

const AuthContext = createContext();

const getStoredCustomer = () => {
  try {
    const raw = localStorage.getItem("customer");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [customer, setCustomer] = useState(getStoredCustomer);

  const [token, setToken] = useState(
    localStorage.getItem("token") || null
  );

  const [role, setRole] = useState(
    localStorage.getItem("role") || null
  );

  const login = useCallback((customerData, jwtToken, userRole) => {
    const resolvedRole = userRole || customerData?.role || "customer";
    setCustomer(customerData);
    setToken(jwtToken);
    setRole(resolvedRole);

    localStorage.setItem("customer", JSON.stringify(customerData));
    localStorage.setItem("token", jwtToken);
    localStorage.setItem("role", resolvedRole);
  }, []);

  const logout = useCallback(() => {
    setCustomer(null);
    setToken(null);
    setRole(null);

    localStorage.removeItem("customer");
    localStorage.removeItem("token");
    localStorage.removeItem("role");
  }, []);

  return (
    <AuthContext.Provider
      value={{ customer, token, role, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
