# SSE (Server-Sent Events) Server

A simple Express server demonstrating Server-Sent Events for real-time data streaming.

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

Server runs on `http://localhost:5000`

## Endpoints

### Stream Demo

- **GET** `/api/sse/stream` - Sends 10 numbered messages every 1 second

### Live Stock Prices

- **GET** `/api/sse/stocks` - Streams live stock price updates every 2 seconds

## Usage in Frontend

```javascript
const eventSource = new EventSource("http://localhost:5000/api/sse/stream");

eventSource.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log("Received:", data);
};

eventSource.onerror = (error) => {
  console.error("SSE error:", error);
  eventSource.close();
};
```

## In ApiLabs

Use GET request to any SSE endpoint:

- URL: `http://localhost:5000/api/sse/stream`
- Headers: Accept any headers
- The response will stream data as it arrives
