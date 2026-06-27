import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { config } from "./config.js";
import { verifyJWT, requireRole } from "./middleware/auth.js";
import { apiErrorHandler, routeNotFound } from "./middleware/error.js";
import { authRouter } from "./routes/auth.js";
import { adminRouter } from "./routes/admin.js";
import { storesRouter } from "./routes/stores.js";
import { ownerRouter } from "./routes/owner.js";

export const app = express();

app.use(helmet());
app.use(cors({ origin: config.clientOrigin }));
app.use(express.json({ limit: "32kb" }));
app.use(morgan("dev"));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});
app.use("/api/auth", authRouter);
app.use("/api/admin", verifyJWT, requireRole("ADMIN"), adminRouter);
app.use("/api/stores", verifyJWT, requireRole("USER"), storesRouter);
app.use("/api/owner", verifyJWT, requireRole("OWNER"), ownerRouter);

app.use(routeNotFound);
app.use(apiErrorHandler);
