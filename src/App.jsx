import { useState, useEffect } from "react";
import Auth from "./Auth.jsx";
import Dashboard from "./Dashboard.jsx";

const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };

export default function App() {
  const [user, setUser] = useState(() => read("nova_session", null));
  const [theme, setTheme] = useState(() => localStorage.getItem("nova_theme") || "dark");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("nova_theme", theme);
  }, [theme]);

  const login = (u) => { localStorage.setItem("nova_session", JSON.stringify(u)); setUser(u); };
  const logout = () => { localStorage.removeItem("nova_session"); setUser(null); };
  const toggle = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  return user
    ? <Dashboard user={user} onLogout={logout} theme={theme} onToggleTheme={toggle} />
    : <Auth onAuth={login} theme={theme} onToggleTheme={toggle} />;
}
