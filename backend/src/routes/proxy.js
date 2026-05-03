const express = require("express");
const fetch = require("node-fetch");

const router = express.Router();

// ─── POST /api/proxy ──────────────────────────────────────────────────────────
// Accepts: { method, url, headers, params, body }
// Returns: { status, statusText, headers, isBinary, contentType, size, time, data, base64 }
router.post("/", async (req, res, next) => {
  try {
    const { method = "GET", url, headers = {}, params, body } = req.body;

    if (!url) return res.status(400).json({ error: "url is required" });

    // Build full URL with query params
    let fullUrl;
    try {
      fullUrl = new URL(url);
    } catch {
      return res.status(400).json({ error: "Invalid URL" });
    }

    if (params && typeof params === "object") {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null) fullUrl.searchParams.set(k, String(v));
      });
    }

    // Build request options
    const fetchOptions = {
      method: method.toUpperCase(),
      headers: { ...headers },
    };

    // Attach body for methods that support it
    if (body && !["GET", "HEAD"].includes(method.toUpperCase())) {
      if (typeof body === "string") {
        fetchOptions.body = body;
      } else {
        fetchOptions.body = JSON.stringify(body);
      }
    }

    const startTime = Date.now();
    const upstream = await fetch(fullUrl.toString(), fetchOptions);
    const latency = Date.now() - startTime;

    const contentType = upstream.headers.get("content-type") || "";
    const isBinary =
      contentType.startsWith("image/") ||
      contentType.startsWith("video/") ||
      contentType.startsWith("audio/") ||
      contentType.includes("application/pdf") ||
      contentType.includes("application/octet-stream");

    const buffer = await upstream.buffer();

    const payload = {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: Object.fromEntries(upstream.headers.entries()),
      isBinary,
      contentType,
      size: buffer.length,
      time: latency,
      data: null,
      base64: "",
    };

    if (isBinary) {
      payload.base64 = buffer.toString("base64");
    } else {
      const text = buffer.toString("utf8");
      try {
        payload.data = contentType.includes("json") ? JSON.parse(text) : text;
      } catch {
        payload.data = text;
      }
    }

    res.json(payload);
  } catch (err) {
    // Network errors (DNS failure, timeout, etc.)
    res.status(502).json({ error: err.message || "Upstream request failed" });
  }
});

module.exports = router;
