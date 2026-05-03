const express = require("express");
const { History } = require("../models");
const { authMiddleware } = require("../middleware/auth");

const router = express.Router();
router.use(authMiddleware);

// ─── GET /api/history ─────────────────────────────────────────────────────────
router.get("/", async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 50, 200);
    const history = await History.find({ userId: req.user.id })
      .sort({ date: -1 })
      .limit(limit);
    res.json(history);
  } catch (err) {
    next(err);
  }
});

// ─── POST /api/history ────────────────────────────────────────────────────────
router.post("/", async (req, res, next) => {
  try {
    const { method, url, status, duration } = req.body;
    if (!method || !url) return res.status(400).json({ error: "method and url required" });

    await History.create({
      userId: req.user.id,
      method,
      url,
      status,
      duration,
    });
    res.status(201).json({ success: true });
  } catch (err) {
    next(err);
  }
});

// ─── DELETE /api/history — clear all history ─────────────────────────────────
router.delete("/", async (req, res, next) => {
  try {
    await History.deleteMany({ userId: req.user.id });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// ─── DELETE /api/history/:id — delete single entry ───────────────────────────
router.delete("/:id", async (req, res, next) => {
  try {
    await History.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
