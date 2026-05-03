const express = require("express");
const { Environment } = require("../models");
const { authMiddleware } = require("../middleware/auth");

const router = express.Router();
router.use(authMiddleware);

// ─── GET /api/environments ────────────────────────────────────────────────────
router.get("/", async (req, res, next) => {
  try {
    const envs = await Environment.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(envs);
  } catch (err) {
    next(err);
  }
});

// ─── GET /api/environments/:id ────────────────────────────────────────────────
router.get("/:id", async (req, res, next) => {
  try {
    const env = await Environment.findOne({ _id: req.params.id, userId: req.user.id });
    if (!env) return res.status(404).json({ error: "Environment not found" });
    res.json(env);
  } catch (err) {
    next(err);
  }
});

// ─── POST /api/environments ───────────────────────────────────────────────────
router.post("/", async (req, res, next) => {
  try {
    const { name, variables } = req.body;
    if (!name) return res.status(400).json({ error: "Name is required" });

    const env = await Environment.create({
      userId: req.user.id,
      name,
      variables: variables || [],
    });
    res.status(201).json(env);
  } catch (err) {
    next(err);
  }
});

// ─── PUT /api/environments ────────────────────────────────────────────────────
router.put("/", async (req, res, next) => {
  try {
    const { _id, name, variables } = req.body;
    if (!_id) return res.status(400).json({ error: "_id is required" });

    const env = await Environment.findOneAndUpdate(
      { _id, userId: req.user.id },
      { name, variables },
      { new: true }
    );
    if (!env) return res.status(404).json({ error: "Environment not found" });
    res.json(env);
  } catch (err) {
    next(err);
  }
});

// ─── DELETE /api/environments?id=xxx ─────────────────────────────────────────
router.delete("/", async (req, res, next) => {
  try {
    const { id } = req.query;
    if (!id) return res.status(400).json({ error: "id query param required" });

    await Environment.findOneAndDelete({ _id: id, userId: req.user.id });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
