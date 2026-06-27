import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import { AuthPage } from "./pages/AuthPage.jsx";
import { AdminDashboard } from "./pages/AdminDashboard.jsx";
import { AdminStores } from "./pages/AdminStores.jsx";
import { AdminUsers } from "./pages/AdminUsers.jsx";
import { OwnerDashboard } from "./pages/OwnerDashboard.jsx";
import { Settings } from "./pages/Settings.jsx";
import { StoreDirectory } from "./pages/StoreDirectory.jsx";

const homeByRole = { ADMIN: "/admin", USER: "/stores", OWNER: "/owner" };

function Protected({ roles, children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen"><span className="spinner" /> Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to={homeByRole[user.role]} replace />;
  return children;
}

export function App() {
  const { user, loading } = useAuth();
  const guarded = (roles, page) => <Protected roles={roles}>{page}</Protected>;
  return (
    <Routes>
      <Route path="/login" element={!loading && user ? <Navigate to={homeByRole[user.role]} /> : <AuthPage />} />
      <Route path="/admin" element={guarded(["ADMIN"], <AdminDashboard />)} />
      <Route path="/admin/users" element={guarded(["ADMIN"], <AdminUsers />)} />
      <Route path="/admin/stores" element={guarded(["ADMIN"], <AdminStores />)} />
      <Route path="/stores" element={guarded(["USER"], <StoreDirectory />)} />
      <Route path="/owner" element={guarded(["OWNER"], <OwnerDashboard />)} />
      <Route path="/settings" element={guarded(["ADMIN", "USER", "OWNER"], <Settings />)} />
      <Route path="*" element={<Navigate to={user ? homeByRole[user.role] : "/login"} replace />} />
    </Routes>
  );
}
