import { serve } from "bun";
import { serveStatic } from "hono/bun";
import app from "./src/api/index";
import path from "path";

const distDir = path.resolve(import.meta.dir, "dist");
const port = Number(process.env.PORT) || 8080;

const server = serve({
  port,
  async fetch(req) {
    const url = new URL(req.url);

    // API routes → Hono
    if (url.pathname.startsWith("/api")) {
      return app.fetch(req);
    }

    // Static assets from dist
    const filePath = path.join(distDir, url.pathname);
    const file = Bun.file(filePath);
    if (await file.exists()) {
      return new Response(file);
    }

    // SPA fallback → index.html
    return new Response(Bun.file(path.join(distDir, "index.html")));
  },
});

console.log(`Server running on port ${port}`);
