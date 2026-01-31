import "dotenv/config";
import express from "express";
import cors from "cors";
import { createProxyMiddleware } from "express-http-proxy";
import { handleDemo } from "./routes/demo";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // FastAPI backend proxy (development only)
  // Proxies all /api/v1/* requests to the FastAPI backend on port 8000
  const fastAPIUrl = process.env.FASTAPI_URL || "http://127.0.0.1:8000";
  app.use(
    "/api/v1",
    createProxyMiddleware({
      target: fastAPIUrl,
      changeOrigin: true,
      pathRewrite: {
        "^/api/v1": "/api/v1", // Keep the path as-is
      },
    })
  );

  // Example API routes (Express-only endpoints)
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  return app;
}
