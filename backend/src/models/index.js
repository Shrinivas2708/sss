const mongoose = require("mongoose");

// ─── User ─────────────────────────────────────────────────────────────────────
const UserSchema = new mongoose.Schema(
  {
    name: { type: String, default: "" },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, select: false },
    image: { type: String },
  },
  { timestamps: true }
);
const User = mongoose.models.User || mongoose.model("User", UserSchema);

// ─── Variable (shared sub-schema) ────────────────────────────────────────────
const VariableSchema = new mongoose.Schema(
  { id: String, key: String, value: String, enabled: Boolean },
  { _id: false }
);

// ─── Collection ───────────────────────────────────────────────────────────────
const RequestItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  method: { type: String, default: "GET" },
  url: { type: String },
  headers: { type: Array, default: [] },
  body: { type: String },
  bodyType: { type: String, default: "none" },
  auth: { type: Object },
  params: { type: Array, default: [] },
  preRequestScript: { type: String },
  postRequestScript: { type: String },
  variables: [VariableSchema],
  query: { type: String },        // GraphQL
  operationName: { type: String }, // GraphQL
});

const CollectionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    type: { type: String, enum: ["REST", "GRAPHQL"], default: "REST" },
    parentId: { type: mongoose.Schema.Types.ObjectId, ref: "Collection", default: null },
    requests: [RequestItemSchema],
  },
  { timestamps: true }
);
const Collection = mongoose.models.Collection || mongoose.model("Collection", CollectionSchema);

// ─── Environment ──────────────────────────────────────────────────────────────
const EnvironmentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    variables: [VariableSchema],
  },
  { timestamps: true }
);
const Environment = mongoose.models.Environment || mongoose.model("Environment", EnvironmentSchema);

// ─── History ──────────────────────────────────────────────────────────────────
const HistorySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  method: { type: String, required: true },
  url: { type: String, required: true },
  status: { type: Number },
  duration: { type: Number },
  date: { type: Date, default: Date.now },
});
const History = mongoose.models.History || mongoose.model("History", HistorySchema);

module.exports = { User, Collection, Environment, History };
