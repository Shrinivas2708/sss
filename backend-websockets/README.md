# WebSocket Server

A real-time WebSocket server with broadcast capabilities.

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

Server runs on `ws://localhost:5002`

## WebSocket Endpoint

- **WS** `ws://localhost:5002` - WebSocket connection

## Endpoints

### Connect via WebSocket

```
ws://localhost:5002
```

### Broadcast message to all clients (HTTP)

- **POST** `/api/broadcast`
- Body: `{ "message": "Hello all!" }`

### Get connected clients count

- **GET** `/api/clients`

## JavaScript Client Example

```javascript
const ws = new WebSocket("ws://localhost:5002");

ws.onopen = () => {
  console.log("Connected!");
  ws.send(JSON.stringify({ message: "Hello server!" }));
};

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log("Received:", data);
};

ws.onclose = () => {
  console.log("Disconnected");
};

ws.onerror = (error) => {
  console.error("WebSocket error:", error);
};
```

## Message Types

### Connection

```json
{
  "type": "connection",
  "message": "Welcome! Your ID: abc123",
  "clientId": "abc123",
  "timestamp": "2024-01-20T10:30:00Z"
}
```

### Message (broadcast to all)

```json
{
  "type": "message",
  "from": "client-id",
  "data": { "message": "Hello!" },
  "timestamp": "2024-01-20T10:30:00Z",
  "clientCount": 5
}
```

### Heartbeat (every 5 seconds)

```json
{
  "type": "heartbeat",
  "timestamp": "2024-01-20T10:30:00Z",
  "clients": 5,
  "uptime": 123
}
```

## In ApiLabs

For testing via HTTP broadcast:

1. Method: **POST**
2. URL: `http://localhost:5002/api/broadcast`
3. Body (JSON):

```json
{
  "message": "Test message"
}
```
