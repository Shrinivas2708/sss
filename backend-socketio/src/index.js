const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// ─── Track connected users ────────────────────────────────────────────────────
const users = new Map();
const rooms = new Map();

// ─── Socket.io event handlers ─────────────────────────────────────────────────
io.on("connection", (socket) => {
  console.log(`✅ User connected: ${socket.id}`);

  // User joins
  socket.on("user:join", (data) => {
    const { username, room } = data;
    socket.join(room);

    const user = { id: socket.id, username, room, joinedAt: new Date() };
    users.set(socket.id, user);

    if (!rooms.has(room)) {
      rooms.set(room, []);
    }
    rooms.get(room).push(user);

    // Notify others
    socket.to(room).emit("user:joined", {
      username,
      message: `${username} joined the room`,
      users: rooms.get(room),
      timestamp: new Date().toISOString(),
    });

    // Send room info to joining user
    socket.emit("room:info", {
      room,
      users: rooms.get(room),
      userCount: rooms.get(room).length,
    });
  });

  // Chat message
  socket.on("message:send", (data) => {
    const { room, message } = data;
    const user = users.get(socket.id);

    io.to(room).emit("message:receive", {
      from: user?.username || "Anonymous",
      fromId: socket.id,
      message,
      timestamp: new Date().toISOString(),
    });
  });

  // Typing indicator
  socket.on("typing:start", (data) => {
    const { room } = data;
    const user = users.get(socket.id);
    socket.to(room).emit("typing:active", {
      username: user?.username || "Anonymous",
      timestamp: new Date().toISOString(),
    });
  });

  socket.on("typing:stop", (data) => {
    const { room } = data;
    const user = users.get(socket.id);
    socket.to(room).emit("typing:inactive", {
      username: user?.username || "Anonymous",
    });
  });

  // Get room users
  socket.on("room:getUsers", (data) => {
    const { room } = data;
    const roomUsers = rooms.get(room) || [];
    socket.emit("room:users", {
      room,
      users: roomUsers,
      userCount: roomUsers.length,
    });
  });

  // Disconnect
  socket.on("disconnect", () => {
    const user = users.get(socket.id);
    if (user) {
      const room = user.room;
      const roomUsers = rooms.get(room) || [];
      const filteredUsers = roomUsers.filter((u) => u.id !== socket.id);
      rooms.set(room, filteredUsers);

      io.to(room).emit("user:left", {
        username: user.username,
        message: `${user.username} left the room`,
        users: filteredUsers,
        timestamp: new Date().toISOString(),
      });

      users.delete(socket.id);
      console.log(`❌ User disconnected: ${socket.id}`);
    }
  });

  socket.on("error", (error) => {
    console.error(`❌ Socket error: ${error}`);
  });
});

// ─── HTTP endpoints ───────────────────────────────────────────────────────────
app.get("/api/rooms", (req, res) => {
  const roomList = Array.from(rooms.entries()).map(([name, users]) => ({
    name,
    users: users.length,
    members: users.map((u) => u.username),
  }));
  res.json({
    rooms: roomList,
    totalRooms: rooms.size,
    totalConnected: users.size,
  });
});

app.get("/api/room/:name", (req, res) => {
  const { name } = req.params;
  const roomUsers = rooms.get(name) || [];
  res.json({
    room: name,
    users: roomUsers,
    userCount: roomUsers.length,
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    service: "Socket.io Server",
    connectedUsers: users.size,
    activeRooms: rooms.size,
  });
});

// ─── Serve Socket.io client ───────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Socket.io Chat Demo</title>
        <script src="https://cdn.socket.io/4.7.2/socket.io.min.js"></script>
        <style>
          body { font-family: Arial; max-width: 600px; margin: 50px auto; }
          #messages { border: 1px solid #ccc; height: 300px; overflow-y: auto; padding: 10px; }
          .message { padding: 5px; margin: 5px 0; background: #f0f0f0; border-radius: 5px; }
          .system { color: #666; font-style: italic; }
          #input { width: 100%; padding: 10px; margin-top: 10px; }
        </style>
      </head>
      <body>
        <h1>Socket.io Chat Demo</h1>
        <input type="text" id="username" placeholder="Enter username" />
        <input type="text" id="room" placeholder="Room (default: general)" value="general" />
        <button onclick="joinRoom()">Join Room</button>
        <div id="messages"></div>
        <input type="text" id="input" placeholder="Type a message..." />
        <button onclick="sendMessage()">Send</button>

        <script>
          const socket = io();
          let username = '';

          socket.on('message:receive', (data) => {
            addMessage(\`<strong>\${data.from}:</strong> \${data.message}\`, false);
          });

          socket.on('user:joined', (data) => {
            addMessage(data.message, true);
          });

          socket.on('user:left', (data) => {
            addMessage(data.message, true);
          });

          socket.on('typing:active', (data) => {
            addMessage(\`<em>\${data.username} is typing...</em>\`, true);
          });

          function joinRoom() {
            username = document.getElementById('username').value || 'Anonymous';
            const room = document.getElementById('room').value || 'general';
            socket.emit('user:join', { username, room });
            document.getElementById('messages').innerHTML = '';
            addMessage('Room joined!', true);
          }

          function sendMessage() {
            const input = document.getElementById('input');
            const message = input.value;
            if (message) {
              const room = document.getElementById('room').value || 'general';
              socket.emit('message:send', { room, message });
              input.value = '';
            }
          }

          function addMessage(text, isSystem) {
            const div = document.getElementById('messages');
            const msg = document.createElement('div');
            msg.className = 'message' + (isSystem ? ' system' : '');
            msg.innerHTML = text;
            div.appendChild(msg);
            div.scrollTop = div.scrollHeight;
          }

          document.getElementById('input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') sendMessage();
          });
        </script>
      </body>
    </html>
  `);
});

const PORT = process.env.PORT || 5003;
server.listen(PORT, () => {
  console.log(`🚀 Socket.io server running on http://localhost:${PORT}`);
  console.log(`💬 Chat demo: http://localhost:${PORT}`);
  console.log(`📊 Rooms: GET http://localhost:${PORT}/api/rooms`);
});
