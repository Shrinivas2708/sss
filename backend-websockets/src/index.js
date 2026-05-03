const express = require("express");
const cors = require("cors");
const http = require("http");
const WebSocket = require("ws");

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// ─── WebSocket connection handler ─────────────────────────────────────────────
wss.on("connection", (ws, req) => {
  const clientId = Math.random().toString(36).substr(2, 9);
  console.log(`✅ Client connected: ${clientId}`);

  // Send welcome message
  ws.send(
    JSON.stringify({
      type: "connection",
      message: `Welcome! Your ID: ${clientId}`,
      clientId,
      timestamp: new Date().toISOString(),
    }),
  );

  // Broadcast to all clients
  const broadcastToAll = (data) => {
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(data));
      }
    });
  };

  // Handle incoming messages
  ws.on("message", (message) => {
    try {
      const data = JSON.parse(message);
      console.log(`📨 Message from ${clientId}:`, data);

      // Broadcast message to all clients
      broadcastToAll({
        type: "message",
        from: clientId,
        data: data.message || data,
        timestamp: new Date().toISOString(),
        clientCount: wss.clients.size,
      });
    } catch (err) {
      ws.send(
        JSON.stringify({
          type: "error",
          message: "Invalid JSON",
        }),
      );
    }
  });

  // Handle disconnection
  ws.on("close", () => {
    console.log(`❌ Client disconnected: ${clientId}`);
    broadcastToAll({
      type: "notification",
      message: `Client ${clientId} disconnected`,
      clientCount: wss.clients.size,
    });
  });

  // Handle errors
  ws.on("error", (error) => {
    console.error(`❌ WebSocket error for ${clientId}:`, error);
  });
});

// ─── Send periodic updates to all connected clients ──────────────────────────
setInterval(() => {
  wss.clients.forEach((ws) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(
        JSON.stringify({
          type: "heartbeat",
          timestamp: new Date().toISOString(),
          clients: wss.clients.size,
          uptime: Math.floor(process.uptime()),
        }),
      );
    }
  });
}, 5000);

// ─── HTTP endpoint to send message to all ─────────────────────────────────────
app.post("/api/broadcast", (req, res) => {
  const { message } = req.body;
  if (!message) {
    return res.status(400).json({ error: "message required" });
  }

  wss.clients.forEach((ws) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(
        JSON.stringify({
          type: "server-broadcast",
          message,
          timestamp: new Date().toISOString(),
        }),
      );
    }
  });

  res.json({
    success: true,
    clientsNotified: wss.clients.size,
  });
});

// ─── HTTP endpoint to get client count ─────────────────────────────────────────
app.get("/api/clients", (req, res) => {
  res.json({
    connectedClients: wss.clients.size,
    timestamp: new Date().toISOString(),
  });
});

// ─── Health check ─────────────────────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    service: "WebSocket Server",
    connectedClients: wss.clients.size,
  });
});

const PORT = process.env.PORT || 5002;
server.listen(PORT, () => {
  console.log(`🚀 WebSocket server running on ws://localhost:${PORT}`);
  console.log(`🎯 WebSocket endpoint: ws://localhost:${PORT}`);
  console.log(`📡 Broadcast HTTP: POST http://localhost:${PORT}/api/broadcast`);
  console.log(`📊 Get clients: GET http://localhost:${PORT}/api/clients`);
});
