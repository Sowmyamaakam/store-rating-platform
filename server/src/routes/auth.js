import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../db/pool.js";
import { config } from "../config.js";
import { ApiError, tryCatch } from "../lib/errors.js";
import {
  loginSchema,
  passwordUpdateSchema,
  registerSchema,
  validate,
} from "../lib/validation.js";
import { verifyJWT } from "../middleware/auth.js";

export const authRouter = Router();

function toUserObj(row) {
  return {
    id: Number(row.id),
    name: row.name,
    email: row.email,
    address: row.address,
    role: row.role,
  };
}

function issueToken(user) {
  return jwt.sign(
    { id: Number(user.id), email: user.email, role: user.role },
    config.jwtSecret,
    { expiresIn: "8h" },
  );
}

authRouter.post(
  "/register",
  tryCatch(async (req, res) => {
    const { data, error } = validate(registerSchema, req.body);
    if (error) throw new ApiError(400, "Please correct the highlighted fields", error);

    const passwordHash = await bcrypt.hash(data.password, 12);
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash, address, role)
       VALUES ($1, $2, $3, $4, 'USER')
       RETURNING id, name, email, address, role`,
      [data.name, data.email, passwordHash, data.address],
    );
    const user = toUserObj(result.rows[0]);
    res.status(201).json({ token: issueToken(user), user });
  }),
);

authRouter.post(
  "/login",
  tryCatch(async (req, res) => {
    const { data, error } = validate(loginSchema, req.body);
    if (error) throw new ApiError(400, "Enter a valid email and password", error);

    const result = await pool.query(
      "SELECT id, name, email, address, role, password_hash FROM users WHERE email = $1",
      [data.email],
    );
    const row = result.rows[0];
    if (!row || !(await bcrypt.compare(data.password, row.password_hash))) {
      throw new ApiError(401, "Email or password is incorrect");
    }
    res.json({ token: issueToken(row), user: toUserObj(row) });
  }),
);

authRouter.get(
  "/me",
  verifyJWT,
  tryCatch(async (req, res) => {
    const result = await pool.query(
      "SELECT id, name, email, address, role FROM users WHERE id = $1",
      [req.user.id],
    );
    if (!result.rowCount) throw new ApiError(404, "User not found");
    res.json({ user: toUserObj(result.rows[0]) });
  }),
);

authRouter.patch(
  "/password",
  verifyJWT,
  tryCatch(async (req, res) => {
    const { data, error } = validate(passwordUpdateSchema, req.body);
    if (error) throw new ApiError(400, "Please correct the highlighted fields", error);

    const result = await pool.query(
      "SELECT password_hash FROM users WHERE id = $1",
      [req.user.id],
    );
    if (!result.rowCount) throw new ApiError(404, "User not found");
    if (!(await bcrypt.compare(data.currentPassword, result.rows[0].password_hash))) {
      throw new ApiError(400, "Current password is incorrect");
    }

    const hash = await bcrypt.hash(data.newPassword, 12);
    await pool.query(
      "UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2",
      [hash, req.user.id],
    );
    res.json({ message: "Password updated successfully" });
  }),
);
