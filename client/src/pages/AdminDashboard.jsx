import { Building2, MessageSquare, Plus, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Layout } from "../components/Layout.jsx";
import { Alert } from "../components/Feedback.jsx";
import { api } from "../lib/api.js";

export function AdminDashboard() {
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    api("/admin/dashboard").then(setStats).catch((err) => setError(err.message));
  }, []);

  const cards = [
    { label: "Registered users", value: stats.totalUsers, icon: Users, tone: "teal" },
    { label: "Active stores", value: stats.totalStores, icon: Building2, tone: "gold" },
    { label: "Submitted ratings", value: stats.totalRatings, icon: MessageSquare, tone: "coral" },
  ];

  return (
    <Layout title="Overview" description="Platform activity at a glance">
      {error && <Alert>{error}</Alert>}
      <section className="stats-grid">
        {cards.map(({ label, value, icon: Icon, tone }) => (
          <article className="stat-card" key={label}>
            <span className={`stat-icon ${tone}`}><Icon size={21} /></span>
            <div><p>{label}</p><strong>{value}</strong></div>
          </article>
        ))}
      </section>
      <section className="section-block">
        <div className="section-heading"><div><h2>Quick actions</h2><p>Manage people and stores on the platform.</p></div></div>
        <div className="action-row">
          <button className="outline-action" onClick={() => navigate("/admin/users", { state: { create: true } })}><span><Users size={20} /></span><div><strong>Add a user</strong><small>Create an admin, owner, or normal user</small></div><Plus size={18} /></button>
          <button className="outline-action" onClick={() => navigate("/admin/stores", { state: { create: true } })}><span><Building2 size={20} /></span><div><strong>Add a store</strong><small>Register and assign a store owner</small></div><Plus size={18} /></button>
        </div>
      </section>
    </Layout>
  );
}
