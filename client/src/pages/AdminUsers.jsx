import { Eye, Filter, Plus, Search, UserPlus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Alert, EmptyState } from "../components/Feedback.jsx";
import { Field, Select, TextArea, mapErrors } from "../components/FormFields.jsx";
import { Layout } from "../components/Layout.jsx";
import { Modal } from "../components/Modal.jsx";
import { SortButton } from "../components/SortButton.jsx";
import { api, queryString } from "../lib/api.js";

const initialForm = { name: "", email: "", address: "", password: "", role: "USER" };

export function AdminUsers() {
  const location = useLocation();
  const [items, setItems] = useState([]);
  const [filters, setFilters] = useState({ name: "", email: "", address: "", role: "" });
  const [sort, setSort] = useState("name");
  const [direction, setDirection] = useState("asc");
  const [createOpen, setCreateOpen] = useState(Boolean(location.state?.create));
  const [detail, setDetail] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");

  const load = useCallback(() => {
    api(`/admin/users?${queryString({ ...filters, sort, direction, limit: 100 })}`)
      .then((data) => setItems(data.items))
      .catch((err) => setMessage(err.message));
  }, [filters, sort, direction]);

  useEffect(load, [load]);

  function onSort(field) {
    if (sort === field) setDirection((v) => (v === "asc" ? "desc" : "asc"));
    else { setSort(field); setDirection("asc"); }
  }

  async function create(event) {
    event.preventDefault();
    setErrors({});
    setMessage("");
    try {
      await api("/admin/users", { method: "POST", body: JSON.stringify(form) });
      setCreateOpen(false);
      setForm(initialForm);
      load();
    } catch (err) {
      setMessage(err.message);
      setErrors(mapErrors(err));
    }
  }

  async function showDetail(id) {
    try {
      const data = await api(`/admin/users/${id}`);
      setDetail(data.user);
    } catch (err) {
      setMessage(err.message);
    }
  }

  const setFilter = (e) => setFilters((curr) => ({ ...curr, [e.target.name]: e.target.value }));
  const setValue = (e) => setForm((curr) => ({ ...curr, [e.target.name]: e.target.value }));

  return (
    <Layout title="Users" description={`${items.length} accounts shown`} action={<button className="primary-button" onClick={() => setCreateOpen(true)}><Plus size={17} /> Add user</button>}>
      {message && <Alert onClose={() => setMessage("")}>{message}</Alert>}
      <section className="filter-bar">
        <Filter size={18} />
        <span className="search-control"><Search size={16} /><input name="name" value={filters.name} onChange={setFilter} placeholder="Filter by name" /></span>
        <input name="email" value={filters.email} onChange={setFilter} placeholder="Email" />
        <input name="address" value={filters.address} onChange={setFilter} placeholder="Address" />
        <select name="role" value={filters.role} onChange={setFilter}><option value="">All roles</option><option value="ADMIN">Admin</option><option value="USER">Normal user</option><option value="OWNER">Store owner</option></select>
      </section>
      <section className="table-wrap">
        <table>
          <thead><tr>
            <th><SortButton field="name" sort={sort} direction={direction} onSort={onSort}>Name</SortButton></th>
            <th><SortButton field="email" sort={sort} direction={direction} onSort={onSort}>Email</SortButton></th>
            <th><SortButton field="address" sort={sort} direction={direction} onSort={onSort}>Address</SortButton></th>
            <th><SortButton field="role" sort={sort} direction={direction} onSort={onSort}>Role</SortButton></th>
            <th><span className="sr-only">Actions</span></th>
          </tr></thead>
          <tbody>{items.map((user) => <tr key={user.id}>
            <td><strong>{user.name}</strong></td><td>{user.email}</td><td className="truncate">{user.address || "Not provided"}</td>
            <td><span className={`role-badge ${user.role.toLowerCase()}`}>{user.role === "USER" ? "Normal user" : user.role === "OWNER" ? "Store owner" : "Admin"}</span></td>
            <td><button className="icon-button" title="View details" aria-label={`View ${user.name}`} onClick={() => showDetail(user.id)}><Eye size={17} /></button></td>
          </tr>)}</tbody>
        </table>
        {!items.length && <EmptyState>No users match the current filters.</EmptyState>}
      </section>
      {createOpen && <Modal title="Add a new user" onClose={() => setCreateOpen(false)}>
        <form className="modal-form" onSubmit={create}>
          <Field label="Full name" name="name" value={form.name} onChange={setValue} error={errors.name} placeholder="20-60 characters" required />
          <div className="form-grid"><Field label="Email address" name="email" type="email" value={form.email} onChange={setValue} error={errors.email} required /><Select label="Role" name="role" value={form.role} onChange={setValue}><option value="USER">Normal user</option><option value="OWNER">Store owner</option><option value="ADMIN">Administrator</option></Select></div>
          <TextArea label="Address" name="address" value={form.address} onChange={setValue} error={errors.address} rows="3" />
          <Field label="Temporary password" name="password" type="password" value={form.password} onChange={setValue} error={errors.password} hint="8-16 characters, with uppercase and special character" required />
          <footer><button type="button" className="secondary-button" onClick={() => setCreateOpen(false)}>Cancel</button><button className="primary-button"><UserPlus size={17} /> Create user</button></footer>
        </form>
      </Modal>}
      {detail && <Modal title="User details" onClose={() => setDetail(null)}>
        <dl className="detail-list"><div><dt>Name</dt><dd>{detail.name}</dd></div><div><dt>Email</dt><dd>{detail.email}</dd></div><div><dt>Address</dt><dd>{detail.address || "Not provided"}</dd></div><div><dt>Role</dt><dd>{detail.role}</dd></div>{detail.role === "OWNER" && <div><dt>Store rating</dt><dd>{Number(detail.rating || 0).toFixed(2)} / 5</dd></div>}</dl>
      </Modal>}
    </Layout>
  );
}
