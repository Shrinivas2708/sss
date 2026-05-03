const express = require("express");
const { z } = require("zod");
const { Collection } = require("../models");
const { authMiddleware } = require("../middleware/auth");

const router = express.Router();
router.use(authMiddleware);

// ─── Schemas ──────────────────────────────────────────────────────────────────
const CreateCollectionSchema = z.object({
  name: z.string().min(1, "Name is required"),
  parentId: z.string().nullable().optional(),
  type: z.enum(["REST", "GRAPHQL"]).default("REST"),
});

const AddRequestSchema = z.object({
  collectionId: z.string().min(1, "Collection ID is required"),
  requestId: z.string().optional(),
  request: z.object({
    name: z.string().min(1, "Request name is required"),
    method: z.string().default("GET"),
    url: z.string().default(""),
    headers: z.array(z.any()).optional().default([]),
    body: z.string().optional(),
    bodyType: z.string().optional(),
    auth: z.any().optional(),
    params: z.array(z.any()).optional().default([]),
    preRequestScript: z.string().optional(),
    postRequestScript: z.string().optional(),
    variables: z.array(z.any()).optional().default([]),
    query: z.string().optional(),       // GraphQL
    operationName: z.string().optional(), // GraphQL
  }),
});

// ─── GET /api/collections ─────────────────────────────────────────────────────
// Query params: ?type=REST|GRAPHQL
router.get("/", async (req, res, next) => {
  try {
    const { type } = req.query;
    const query = { userId: req.user.id };

    if (type === "GRAPHQL") {
      query.type = "GRAPHQL";
    } else {
      query.$or = [{ type: "REST" }, { type: { $exists: false } }, { type: null }];
    }

    const collections = await Collection.find(query).sort({ createdAt: -1 });
    res.json(collections);
  } catch (err) {
    next(err);
  }
});

// ─── GET /api/collections/:id ─────────────────────────────────────────────────
router.get("/:id", async (req, res, next) => {
  try {
    const col = await Collection.findOne({ _id: req.params.id, userId: req.user.id });
    if (!col) return res.status(404).json({ error: "Collection not found" });
    res.json(col);
  } catch (err) {
    next(err);
  }
});

// ─── POST /api/collections — create collection/folder ────────────────────────
router.post("/", async (req, res, next) => {
  try {
    const parsed = CreateCollectionSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }
    const { name, parentId, type } = parsed.data;
    const validParentId = parentId && parentId.trim() !== "" ? parentId : null;

    // Inherit type from parent if creating sub-folder
    let finalType = type;
    if (validParentId) {
      const parent = await Collection.findById(validParentId);
      if (parent?.type) finalType = parent.type;
    }

    const col = await Collection.create({
      userId: req.user.id,
      name,
      parentId: validParentId,
      type: finalType,
      requests: [],
    });
    res.status(201).json(col);
  } catch (err) {
    next(err);
  }
});

// ─── PUT /api/collections — save/update a request inside a collection ─────────
router.put("/", async (req, res, next) => {
  try {
    const parsed = AddRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }
    const { collectionId, requestId, request } = parsed.data;
    let updated;

    if (requestId) {
      // Update existing request
      updated = await Collection.findOneAndUpdate(
        { _id: collectionId, userId: req.user.id, "requests._id": requestId },
        { $set: { "requests.$": { ...request, _id: requestId } } },
        { new: true }
      );
    } else {
      // Add new request
      updated = await Collection.findOneAndUpdate(
        { _id: collectionId, userId: req.user.id },
        { $push: { requests: request } },
        { new: true }
      );
    }

    if (!updated) return res.status(404).json({ error: "Collection or Request not found" });

    const saved = requestId
      ? updated.requests.find((r) => r._id.toString() === requestId)
      : updated.requests[updated.requests.length - 1];

    res.json(saved);
  } catch (err) {
    next(err);
  }
});

// ─── PATCH /api/collections/:id — rename a collection ────────────────────────
router.patch("/:id", async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: "Name is required" });

    const col = await Collection.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { name },
      { new: true }
    );
    if (!col) return res.status(404).json({ error: "Collection not found" });
    res.json(col);
  } catch (err) {
    next(err);
  }
});

// ─── DELETE /api/collections?id=xxx ──────────────────────────────────────────
router.delete("/", async (req, res, next) => {
  try {
    const { id } = req.query;
    if (!id) return res.status(400).json({ error: "id query param required" });

    await Collection.findOneAndDelete({ _id: id, userId: req.user.id });
    // Cascade delete children
    await Collection.deleteMany({ parentId: id, userId: req.user.id });

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// ─── DELETE /api/collections/:colId/requests/:reqId ──────────────────────────
router.delete("/:colId/requests/:reqId", async (req, res, next) => {
  try {
    const { colId, reqId } = req.params;
    const updated = await Collection.findOneAndUpdate(
      { _id: colId, userId: req.user.id },
      { $pull: { requests: { _id: reqId } } },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: "Collection not found" });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
