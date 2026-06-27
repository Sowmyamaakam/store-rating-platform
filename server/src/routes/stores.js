import { Router } from "express";
import { pool } from "../db/pool.js";
import { ApiError, tryCatch } from "../lib/errors.js";
import { parsePage, buildSort } from "../lib/query.js";
import { ratingSchema, validate } from "../lib/validation.js";

export const storesRouter = Router();

storesRouter.get(
  "/",
  tryCatch(async (req, res) => {
    const { page, limit, offset } = parsePage(req.query);
    const vals = [req.user.id];
    const filters = [];

    if (req.query.name) {
      vals.push(`%${req.query.name}%`);
      filters.push(`s.name ILIKE $${vals.length}`);
    }
    if (req.query.address) {
      vals.push(`%${req.query.address}%`);
      filters.push(`s.address ILIKE $${vals.length}`);
    }
    const whereClause = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
    const orderBy = buildSort(
      req.query.sort,
      req.query.direction,
      { name: "s.name", address: "s.address", rating: "rating" },
      "name",
    );
    vals.push(limit, offset);

    const result = await pool.query(
      `SELECT s.id, s.name, s.address,
              COALESCE(ROUND(AVG(r.score)::numeric, 2), 0) AS rating,
              MAX(r.score) FILTER (WHERE r.user_id = $1) AS "userRating",
              COUNT(*) OVER()::int AS "totalCount"
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
       ${whereClause}
       GROUP BY s.id
       ORDER BY ${orderBy}
       LIMIT $${vals.length - 1} OFFSET $${vals.length}`,
      vals,
    );
    res.json({
      items: result.rows.map(({ totalCount: _c, ...row }) => row),
      total: result.rows[0]?.totalCount || 0,
      page,
      limit,
    });
  }),
);

storesRouter.put(
  "/:id/rating",
  tryCatch(async (req, res) => {
    const { data, error } = validate(ratingSchema, req.body);
    if (error) throw new ApiError(400, "Rating must be between 1 and 5", error);

    const result = await pool.query(
      `INSERT INTO ratings (user_id, store_id, score)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, store_id)
       DO UPDATE SET score = EXCLUDED.score, updated_at = NOW()
       RETURNING id, score, created_at AS "createdAt", updated_at AS "updatedAt"`,
      [req.user.id, req.params.id, data.score],
    );
    res.json({ rating: result.rows[0] });
  }),
);
