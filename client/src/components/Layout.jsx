import {
  Building2,
  Gauge,
  KeyRound,
  LogOut,
  Menu,
  ShieldCheck,
  Star,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const roleLabels = { ADMIN: "System Administrator", USER: "Normal User", OWNER: "Store Owner" };

const links = {
  ADMIN: [
    { to: "/admin", label: "Overview", icon: Gauge },
    { to: "/admin/users", label: "Users", icon: Users },
    { to: "/admin/stores", label: "Stores", icon: Building2 },
  ],
  USER: [{ to: "/stores", label: "Browse stores", icon: Star }],
  OWNER: [{ to: "/owner", label: "Store dashboard", icon: Gauge }],
};

export function Layout({ children, title, description, action }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  function signOut() {
    logout();
    navigate("/login");
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="brand">
          <span className="brand-mark"><Star size={20} fill="currentColor" /></span>
          <strong>StoreRate</strong>
          <button className="icon-button mobile-close" onClick={() => setOpen(false)} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>
        <nav>
          {links[user.role].map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end onClick={() => setOpen(false)}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
          <NavLink to="/settings" onClick={() => setOpen(false)}>
            <KeyRound size={18} /> Password
          </NavLink>
        </nav>
        <div className="account">
          <span className="avatar">{user.name.charAt(0)}</span>
          <div><strong>{user.name}</strong><small>{roleLabels[user.role]}</small></div>
          <button className="icon-button" onClick={signOut} title="Log out" aria-label="Log out">
            <LogOut size={18} />
          </button>
        </div>
      </aside>
      {open && <button className="backdrop" onClick={() => setOpen(false)} aria-label="Close menu" />}
      <main className="main">
        <header className="topbar">
          <button className="icon-button menu-button" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu size={21} />
          </button>
          <div className="page-heading">
            <p>{location.pathname.startsWith("/admin") ? <><ShieldCheck size={14} /> Administration</> : "StoreRate"}</p>
            <h1>{title}</h1>
            {description && <span>{description}</span>}
          </div>
          {action}
        </header>
        <div className="content">{children}</div>
      </main>
    </div>
  );
}
