import { Building2, Filter, Plus, Search } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Alert, EmptyState } from "../components/Feedback.jsx";
import { Field, Select, TextArea, mapErrors } from "../components/FormFields.jsx";
import { Layout } from "../components/Layout.jsx";
import { Modal } from "../components/Modal.jsx";
import { SortButton } from "../components/SortButton.jsx";
import { Stars } from "../components/Stars.jsx";
import { api, queryString } from "../lib/api.js";

const emptyStore = { name: "", email: "", address: "", ownerId: "" };

export function AdminStores() {
  const location = useLocation();
  const [items, setItems] = useState([]);
  const [owners, setOwners] = useState([]);
  const [filters, setFilters] = useState({ name: "", email: "", address: "" });
  const [sort, setSort] = useState("name");
  const [direction, setDirection] = useState("asc");
  const [createOpen, setCreateOpen] = useState(Boolean(location.state?.create));
  const [form, setForm] = useState(emptyStore);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");

  const load = useCallback(() => {
    api(`/admin/stores?${queryString({ ...filters, sort, direction, limit: 100 })}`)
      .then((data) => setItems(data.items))
      .catch((err) => setMessage(err.message));
  }, [filters, sort, direction]);

  useEffect(load, [load]);
  useEffect(() => {
    api("/admin/users?role=OWNER&limit=100").then((data) => setOwners(data.items)).catch(() => {});
  }, []);

  function onSort(field) {
    if (sort === field) setDirection((v) => v === "asc" ? "desc" : "asc");
    else { setSort(field); setDirection("asc"); }
  }

  async function create(event) {
    event.preventDefault();
    setErrors({});
    setMessage("");
    try {
      await api("/admin/stores", {
        method: "POST",
        body: JSON.stringify({ ...form, ownerId: form.ownerId ? Number(form.ownerId) : null }),
      });
      setCreateOpen(false);
      setForm(emptyStore);
      load();
    } catch (err) {
      setMessage(err.message);
      setErrors(mapErrors(err));
    }
  }

  const setFilter = (e) => setFilters((curr) => ({ ...curr, [e.target.name]: e.target.value }));
  const setValue = (e) => setForm((curr) => ({ ...curr, [e.target.name]: e.target.value }));

  return (
    <Layout title="Stores" description={`${items.length} stores shown`} action={<button className="primary-button" onClick={() => setCreateOpen(true)}><Plus size={17} /> Add store</button>}>
      {message && <Alert onClose={() => setMessage("")}>{message}</Alert>}
      <section className="filter-bar">
        <Filter size={18} />
        <span className="search-control"><Search size={16} /><input name="name" value={filters.name} onChange={setFilter} placeholder="Filter by name" /></span>
        <input name="email" value={filters.email} onChange={setFilter} placeholder="Email" />
        <input name="address" value={filters.address} onChange={setFilter} placeholder="Address" />
      </section>
      <section className="table-wrap">
        <table>
          <thead><tr>
            <th><SortButton field="name" sort={sort} direction={direction} onSort={onSort}>Store name</SortButton></th>
            <th><SortButton field="email" sort={sort} direction={direction} onSort={onSort}>Email</SortButton></th>
            <th><SortButton field="address" sort={sort} direction={direction} onSort={onSort}>Address</SortButton></th>
            <th><SortButton field="rating" sort={sort} direction={direction} onSort={onSort}>Rating</SortButton></th>
          </tr></thead>
          <tbody>{items.map((store) => <tr key={store.id}>
            <td><strong>{store.name}</strong></td><td>{store.email}</td><td className="truncate">{store.address}</td>
            <td><span className="rating-cell"><Stars value={Math.round(Number(store.rating))} /><strong>{Number(store.rating).toFixed(2)}</strong></span></td>
          </tr>)}</tbody>
        </table>
        {!items.length && <EmptyState>No stores match the current filters.</EmptyState>}
      </section>
      {createOpen && <Modal title="Register a new store" onClose={() => setCreateOpen(false)}>
        <form className="modal-form" onSubmit={create}>
          <Field label="Store name" name="name" value={form.name} onChange={setValue} error={errors.name} placeholder="20-60 characters" required />
          <Field label="Store email" name="email" type="email" value={form.email} onChange={setValue} error={errors.email} required />
          <TextArea label="Address" name="address" value={form.address} onChange={setValue} error={errors.address} rows="3" required />
          <Select label="Store owner" name="ownerId" value={form.ownerId} onChange={setValue}><option value="">Unassigned</option>{owners.map((owner) => <option value={owner.id} key={owner.id}>{owner.name}</option>)}</Select>
          <footer><button type="button" className="secondary-button" onClick={() => setCreateOpen(false)}>Cancel</button><button className="primary-button"><Building2 size={17} /> Register store</button></footer>
        </form>
      </Modal>}
    </Layout>
  );
}
