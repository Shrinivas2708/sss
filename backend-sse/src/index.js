const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// ─── SSE endpoint — Stream data to client ─────────────────────────────────────
app.get("/api/sse/stream", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("Access-Control-Allow-Origin", "*");

  // Send initial message
  res.write(`data: ${JSON.stringify({ message: "SSE stream started" })}\n\n`);

  // Send data every 1 second for 10 seconds
  let count = 0;
  const interval = setInterval(() => {
    count++;
    const data = {
      id: count,
      timestamp: new Date().toISOString(),
      message: `Message #${count}`,
      randomNumber: Math.floor(Math.random() * 100),
    };
    res.write(`data: ${JSON.stringify(data)}\n\n`);

    if (count >= 10) {
      clearInterval(interval);
      res.write(`data: ${JSON.stringify({ message: "Stream ended" })}\n\n`);
      res.end();
    }
  }, 1000);

  req.on("close", () => {
    clearInterval(interval);
    res.end();
  });
});

// ─── SSE endpoint — Live stock prices ──────────────────────────────────────────
app.get("/api/sse/stocks", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("Access-Control-Allow-Origin", "*");

  const stocks = ["AAPL", "GOOGL", "MSFT", "TSLA", "AMZN"];
  let priceMap = {};

  stocks.forEach((stock) => {
    priceMap[stock] = Math.floor(Math.random() * 300) + 50;
  });

  const interval = setInterval(() => {
    stocks.forEach((stock) => {
      const change = (Math.random() - 0.5) * 5;
      priceMap[stock] += change;
      priceMap[stock] = Math.max(priceMap[stock], 1);
    });

    res.write(
      `data: ${JSON.stringify({
        timestamp: new Date().toISOString(),
        prices: priceMap,
      })}\n\n`,
    );
  }, 2000);

  req.on("close", () => {
    clearInterval(interval);
    res.end();
  });
});

// ─── Health check ─────────────────────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", service: "SSE Server" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 SSE server running on http://localhost:${PORT}`);
  console.log(`📊 Stream endpoint: http://localhost:${PORT}/api/sse/stream`);
  console.log(`📈 Stock prices: http://localhost:${PORT}/api/sse/stocks`);
});
