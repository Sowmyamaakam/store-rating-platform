import { MapPin, Search, Store } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Alert, EmptyState } from "../components/Feedback.jsx";
import { Layout } from "../components/Layout.jsx";
import { SortButton } from "../components/SortButton.jsx";
import { Stars } from "../components/Stars.jsx";
import { api, queryString } from "../lib/api.js";

export function StoreDirectory() {
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({ name: "", address: "" });
  const [sort, setSort] = useState("name");
  const [direction, setDirection] = useState("asc");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState("");

  const load = useCallback(() => {
    api(`/stores?${queryString({ ...filters, sort, direction, limit: 100 })}`)
      .then((data) => setStores(data.items))
      .catch((error) => setMessage(error.message));
  }, [filters, sort, direction]);

  useEffect(load, [load]);

  function onSort(field) {
    if (sort === field) setDirection((value) => value === "asc" ? "desc" : "asc");
    else { setSort(field); setDirection("asc"); }
  }

  async function rate(storeId, score) {
    setMessage("");
    setSuccess("");
    try {
      await api(`/stores/${storeId}/rating`, { method: "PUT", body: JSON.stringify({ score }) });
      setStores((current) => current.map((store) => store.id === storeId ? { ...store, userRating: score } : store));
      setSuccess("Your rating has been saved.");
      load();
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <Layout title="Store directory" description="Find a store and share your experience">
      {message && <Alert onClose={() => setMessage("")}>{message}</Alert>}
      {success && <Alert type="success" onClose={() => setSuccess("")}>{success}</Alert>}
      <section className="directory-tools">
        <span className="search-control"><Search size={18} /><input value={filters.name} onChange={(event) => setFilters((value) => ({ ...value, name: event.target.value }))} placeholder="Search store name" /></span>
        <span className="search-control"><MapPin size={18} /><input value={filters.address} onChange={(event) => setFilters((value) => ({ ...value, address: event.target.value }))} placeholder="Search by address" /></span>
        <div className="directory-sort">Sort: <SortButton field="name" sort={sort} direction={direction} onSort={onSort}>Name</SortButton><SortButton field="rating" sort={sort} direction={direction} onSort={onSort}>Rating</SortButton></div>
      </section>
      <section className="store-list">
        {stores.map((store) => (
          <article className="store-card" key={store.id}>
            <span className="store-icon"><Store size={22} /></span>
            <div className="store-info"><h2>{store.name}</h2><p><MapPin size={15} /> {store.address}</p></div>
            <div className="overall-rating"><small>Overall rating</small><strong>{Number(store.rating).toFixed(2)}</strong><Stars value={Math.round(Number(store.rating))} /></div>
            <div className="your-rating"><small>Your rating</small><Stars value={Number(store.userRating || 0)} onChange={(score) => rate(store.id, score)} label={`Your rating for ${store.name}`} /><span>{store.userRating ? "Click a star to update" : "Select 1 to 5 stars"}</span></div>
          </article>
        ))}
        {!stores.length && <EmptyState>No stores match your search.</EmptyState>}
      </section>
    </Layout>
  );
}
