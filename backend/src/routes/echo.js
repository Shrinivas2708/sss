const express = require("express");

const router = express.Router();

// ─── GET /api/echo — returns request info ────────────────────────────────────
router.get("/", (req, res) => {
  res.json({
    method: req.method,
    url: req.originalUrl,
    headers: req.headers,
    query: req.query,
    ip: req.ip,
  });
});

// ─── OPTIONS /api/echo ────────────────────────────────────────────────────────
router.options("/", (req, res) => {
  res.set({
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,OPTIONS",
    "Access-Control-Allow-Headers": "*",
  }).json(null);
});

// ─── GET /api/echo/sse — Server-Sent Events demo ─────────────────────────────
router.get("/sse", (req, res) => {
  res.set({
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    "Connection": "keep-alive",
    "Access-Control-Allow-Origin": "*",
  });
  res.flushHeaders();

  let count = 0;
  const interval = setInterval(() => {
    res.write(`data: Message ${++count}\n\n`);
  }, 1000);

  req.on("close", () => clearInterval(interval));
  req.on("aborted", () => clearInterval(interval));
});

// ─── POST /api/echo — echo back the request body ─────────────────────────────
router.post("/", (req, res) => {
  res.json({
    method: req.method,
    url: req.originalUrl,
    headers: req.headers,
    body: req.body,
  });
});

module.exports = router;
