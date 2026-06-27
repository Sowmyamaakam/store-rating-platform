import { Router } from "express";
import bcrypt from "bcryptjs";
import { pool } from "../db/pool.js";
import { ApiError, tryCatch } from "../lib/errors.js";
import { parsePage, buildSort } from "../lib/query.js";
import { adminUserSchema, storeSchema, validate } from "../lib/validation.js";

export const adminRouter = Router();

adminRouter.get(
  "/dashboard",
  tryCatch(async (_req, res) => {
    const result = await pool.query(
      `SELECT
        (SELECT COUNT(*)::int FROM users) AS "totalUsers",
        (SELECT COUNT(*)::int FROM stores) AS "totalStores",
        (SELECT COUNT(*)::int FROM ratings) AS "totalRatings"`,
    );
    res.json(result.rows[0]);
  }),
);

adminRouter.post(
  "/users",
  tryCatch(async (req, res) => {
    const { data, error } = validate(adminUserSchema, req.body);
    if (error) throw new ApiError(400, "Please correct the highlighted fields", error);

    const hash = await bcrypt.hash(data.password, 12);
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash, address, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, address, role, created_at AS "createdAt"`,
      [data.name, data.email, hash, data.address, data.role],
    );
    res.status(201).json({ user: result.rows[0] });
  }),
);

adminRouter.get(
  "/users",
  tryCatch(async (req, res) => {
    const { page, limit, offset } = parsePage(req.query);
    const vals = [];
    const filters = [];
    for (const [field, col] of [
      ["name", "u.name"],
      ["email", "u.email"],
      ["address", "u.address"],
    ]) {
      if (req.query[field]) {
        vals.push(`%${req.query[field]}%`);
        filters.push(`${col} ILIKE $${vals.length}`);
      }
    }
    if (req.query.role) {
      vals.push(req.query.role);
      filters.push(`u.role = $${vals.length}`);
    }
    const whereClause = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
    const orderBy = buildSort(
      req.query.sort,
      req.query.direction,
      { name: "u.name", email: "u.email", address: "u.address", role: "u.role" },
      "name",
    );
    vals.push(limit, offset);
    const result = await pool.query(
      `SELECT u.id, u.name, u.email, u.address, u.role,
              COUNT(*) OVER()::int AS "totalCount"
       FROM users u
       ${whereClause}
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

adminRouter.get(
  "/users/:id",
  tryCatch(async (req, res) => {
    const result = await pool.query(
      `SELECT u.id, u.name, u.email, u.address, u.role,
              CASE WHEN u.role = 'OWNER'
                THEN ROUND(AVG(r.score)::numeric, 2)
                ELSE NULL
              END AS rating
       FROM users u
       LEFT JOIN stores s ON s.owner_id = u.id
       LEFT JOIN ratings r ON r.store_id = s.id
       WHERE u.id = $1
       GROUP BY u.id`,
      [req.params.id],
    );
    if (!result.rowCount) throw new ApiError(404, "User not found");
    res.json({ user: result.rows[0] });
  }),
);

adminRouter.post(
  "/stores",
  tryCatch(async (req, res) => {
    const { data, error } = validate(storeSchema, req.body);
    if (error) throw new ApiError(400, "Please correct the highlighted fields", error);

    if (data.ownerId) {
      const ownerCheck = await pool.query(
        "SELECT id FROM users WHERE id = $1 AND role = 'OWNER'",
        [data.ownerId],
      );
      if (!ownerCheck.rowCount) throw new ApiError(400, "Select a valid store owner");
    }
    const result = await pool.query(
      `INSERT INTO stores (name, email, address, owner_id)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, address, owner_id AS "ownerId"`,
      [data.name, data.email, data.address, data.ownerId || null],
    );
    res.status(201).json({ store: result.rows[0] });
  }),
);

adminRouter.get(
  "/stores",
  tryCatch(async (req, res) => {
    const { page, limit, offset } = parsePage(req.query);
    const vals = [];
    const filters = [];
    for (const [field, col] of [
      ["name", "s.name"],
      ["email", "s.email"],
      ["address", "s.address"],
    ]) {
      if (req.query[field]) {
        vals.push(`%${req.query[field]}%`);
        filters.push(`${col} ILIKE $${vals.length}`);
      }
    }
    const whereClause = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
    const orderBy = buildSort(
      req.query.sort,
      req.query.direction,
      {
        name: "s.name",
        email: "s.email",
        address: "s.address",
        rating: "rating",
      },
      "name",
    );
    vals.push(limit, offset);
    const result = await pool.query(
      `SELECT s.id, s.name, s.email, s.address,
              COALESCE(ROUND(AVG(r.score)::numeric, 2), 0) AS rating,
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
