import { Router } from "express";
import { pool } from "../db/pool.js";
import { tryCatch } from "../lib/errors.js";
import { buildSort } from "../lib/query.js";

export const ownerRouter = Router();

ownerRouter.get(
  "/dashboard",
  tryCatch(async (req, res) => {
    const orderBy = buildSort(
      req.query.sort,
      req.query.direction,
      { name: "u.name", email: "u.email", score: "r.score", date: "r.updated_at" },
      "date",
    );
    const stores = await pool.query(
      `SELECT s.id, s.name, s.email, s.address,
              COALESCE(ROUND(AVG(r.score)::numeric, 2), 0) AS rating,
              COUNT(r.id)::int AS "ratingCount"
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
       WHERE s.owner_id = $1
       GROUP BY s.id
       ORDER BY s.name`,
      [req.user.id],
    );
    const ratings = await pool.query(
      `SELECT r.id, r.score, r.updated_at AS "updatedAt",
              u.id AS "userId", u.name, u.email,
              s.id AS "storeId", s.name AS "storeName"
       FROM ratings r
       JOIN users u ON u.id = r.user_id
       JOIN stores s ON s.id = r.store_id
       WHERE s.owner_id = $1
       ORDER BY ${orderBy}`,
      [req.user.id],
    );
    res.json({ stores: stores.rows, ratings: ratings.rows });
  }),
);
