import { MessageSquare, Star, Store, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { Alert, EmptyState } from "../components/Feedback.jsx";
import { Layout } from "../components/Layout.jsx";
import { SortButton } from "../components/SortButton.jsx";
import { Stars } from "../components/Stars.jsx";
import { api, queryString } from "../lib/api.js";

export function OwnerDashboard() {
  const [data, setData] = useState({ stores: [], ratings: [] });
  const [sort, setSort] = useState("date");
  const [direction, setDirection] = useState("desc");
  const [error, setError] = useState("");

  useEffect(() => {
    api(`/owner/dashboard?${queryString({ sort, direction })}`).then(setData).catch((err) => setError(err.message));
  }, [sort, direction]);

  function onSort(field) {
    if (sort === field) setDirection((value) => value === "asc" ? "desc" : "asc");
    else { setSort(field); setDirection("asc"); }
  }

  const totalRatings = data.stores.reduce((sum, store) => sum + store.ratingCount, 0);
  const weightedAverage = totalRatings
    ? data.stores.reduce((sum, store) => sum + Number(store.rating) * store.ratingCount, 0) / totalRatings
    : 0;

  return (
    <Layout title="Store dashboard" description="Ratings and customer activity for your stores">
      {error && <Alert>{error}</Alert>}
      <section className="stats-grid owner-stats">
        <article className="stat-card"><span className="stat-icon teal"><Store size={21} /></span><div><p>Managed stores</p><strong>{data.stores.length}</strong></div></article>
        <article className="stat-card"><span className="stat-icon gold"><Star size={21} /></span><div><p>Average rating</p><strong>{weightedAverage.toFixed(2)}</strong></div></article>
        <article className="stat-card"><span className="stat-icon coral"><Users size={21} /></span><div><p>Customer ratings</p><strong>{totalRatings}</strong></div></article>
      </section>
      <section className="section-block">
        <div className="section-heading"><div><h2>Your stores</h2><p>Current aggregate performance.</p></div></div>
        <div className="owner-store-grid">{data.stores.map((store) => <article key={store.id}>
          <span className="store-icon"><Store size={20} /></span><div><h3>{store.name}</h3><p>{store.address}</p></div>
          <div><strong>{Number(store.rating).toFixed(2)}</strong><Stars value={Math.round(Number(store.rating))} /><small>{store.ratingCount} ratings</small></div>
        </article>)}</div>
        {!data.stores.length && <EmptyState>No store has been assigned to your account.</EmptyState>}
      </section>
      <section className="section-block">
        <div className="section-heading"><div><h2>Customer ratings</h2><p>Users who submitted ratings for your stores.</p></div><MessageSquare size={21} /></div>
        <div className="table-wrap flush">
          <table><thead><tr>
            <th><SortButton field="name" sort={sort} direction={direction} onSort={onSort}>Customer</SortButton></th>
            <th><SortButton field="email" sort={sort} direction={direction} onSort={onSort}>Email</SortButton></th>
            <th>Store</th><th><SortButton field="score" sort={sort} direction={direction} onSort={onSort}>Rating</SortButton></th>
            <th><SortButton field="date" sort={sort} direction={direction} onSort={onSort}>Updated</SortButton></th>
          </tr></thead><tbody>{data.ratings.map((rating) => <tr key={rating.id}>
            <td><strong>{rating.name}</strong></td><td>{rating.email}</td><td>{rating.storeName}</td><td><span className="rating-cell"><Stars value={rating.score} /><strong>{rating.score}</strong></span></td><td>{new Date(rating.updatedAt).toLocaleDateString()}</td>
          </tr>)}</tbody></table>
          {!data.ratings.length && <EmptyState>No customer ratings have been submitted yet.</EmptyState>}
        </div>
      </section>
    </Layout>
  );
}
