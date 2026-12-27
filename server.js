#!/usr/bin/env node
"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "dashboard");
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "127.0.0.1";

const MIME = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8", ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml", ".ico": "image/x-icon", ".png": "image/png",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp",
  ".txt": "text/plain; charset=utf-8", ".map": "application/json; charset=utf-8"
};

function safeJoin(root, reqPath) {
  const pathname = (reqPath || "/").split("?")[0];
  const decoded = decodeURIComponent(pathname);
  if (decoded.includes("\0")) return null;
  const rel = decoded === "/" ? "index.html" : decoded.replace(/^\/+/, "");
  const resolvedRoot = path.resolve(root);
  const full = path.resolve(resolvedRoot, rel);
  const relative = path.relative(resolvedRoot, full);
  if (relative === ".." || relative.startsWith(".." + path.sep) || path.isAbsolute(relative)) return null;
  return full;
}

function createServer() {
  return http.createServer((req, res) => {
    let full;
    try {
      full = safeJoin(ROOT, req.url || "/");
    } catch (error) {
      if (!(error instanceof URIError)) throw error;
      res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Bad request");
      return;
    }
    if (!full) {
      res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Bad request");
      return;
    }
    fs.stat(full, (err, stat) => {
      const filePath = !err && stat.isDirectory() ? path.join(full, "index.html") : full;
      fs.readFile(filePath, (readErr, data) => {
        if (readErr) {
          res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
          res.end("Not found");
          return;
        }
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, {
          "Content-Type": MIME[ext] || "application/octet-stream",
          "Cache-Control": ext === ".json" || ext === ".js" ? "no-store" : "public, max-age=60"
        });
        res.end(data);
      });
    });
  });
}

if (require.main === module) {
  createServer().listen(PORT, HOST, () => {
    console.log("Indicator-Based Forecasting Monitor listening on http://" + HOST + ":" + PORT);
  });
}

module.exports = { safeJoin, createServer };
