# Socket.io Server

A real-time chat server using Socket.io with room support, typing indicators, and user presence.

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

Server runs on `http://localhost:5003`

## Endpoints

### Chat Demo (Web UI)

- **GET** `/` - Interactive chat demo

### REST API

#### Get all rooms

- **GET** `/api/rooms`

#### Get users in a room

- **GET** `/api/room/:name`

#### Health check

- **GET** `/api/health`

## Socket.io Events

### Client → Server

#### Join room

```javascript
socket.emit("user:join", {
  username: "John",
  room: "general",
});
```

#### Send message

```javascript
socket.emit("message:send", {
  room: "general",
  message: "Hello!",
});
```

#### Typing start

```javascript
socket.emit("typing:start", {
  room: "general",
});
```

#### Typing stop

```javascript
socket.emit("typing:stop", {
  room: "general",
});
```

#### Get room users

```javascript
socket.emit("room:getUsers", {
  room: "general",
});
```

### Server → Client

#### Message received

```javascript
socket.on("message:receive", (data) => {
  // { from, fromId, message, timestamp }
});
```

#### User joined

```javascript
socket.on("user:joined", (data) => {
  // { username, message, users, timestamp }
});
```

#### User left

```javascript
socket.on("user:left", (data) => {
  // { username, message, users, timestamp }
});
```

#### Someone typing

```javascript
socket.on("typing:active", (data) => {
  // { username, timestamp }
});
```

## JavaScript Client Example

```javascript
const socket = io("http://localhost:5003");

// Join room
socket.emit("user:join", { username: "Alice", room: "dev-team" });

// Listen for messages
socket.on("message:receive", (data) => {
  console.log(`${data.from}: ${data.message}`);
});

// Send message
socket.emit("message:send", {
  room: "dev-team",
  message: "Hello team!",
});

// Typing indicator
socket.emit("typing:start", { room: "dev-team" });
setTimeout(() => {
  socket.emit("typing:stop", { room: "dev-team" });
}, 1000);
```

## In ApiLabs

For testing via HTTP:

1. Method: **GET**
2. URL: `http://localhost:5003/api/rooms`
3. Response will show all active rooms and users

Or for a specific room:

1. URL: `http://localhost:5003/api/room/general`
