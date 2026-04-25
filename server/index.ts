import "dotenv/config";

import type { SocketEmitRequest } from "../lib/shared/types/socket.types";

import { createServer, type IncomingMessage, type ServerResponse } from "http";

import { Server } from "socket.io";

import { authenticateSocket } from "./socket.auth";
import { registerHandlers } from "./socket.handlers";

const PORT = parseInt(
  process.env.PORT || process.env.SOCKET_PORT || "3001",
  10,
);
const INTERNAL_SECRET = process.env.SOCKET_INTERNAL_SECRET || "";
const CORS_ORIGIN = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

// Validate required env vars at startup
const requiredVars = {
  JWT_SECRET: process.env.JWT_SECRET,
  SOCKET_INTERNAL_SECRET: process.env.SOCKET_INTERNAL_SECRET,
};

const missing = Object.entries(requiredVars)
  .filter(([, val]) => !val)
  .map(([key]) => key);

if (missing.length > 0) {
  console.error(
    `\n❌ Missing required environment variables:\n${missing.map((k) => `  - ${k}`).join("\n")}`,
  );
  console.error("\n💡 Ensure these are set in your .env file or environment\n");
  process.exit(1);
}

const httpServer = createServer((req: IncomingMessage, res: ServerResponse) => {
  // Health check
  if (req.method === "GET" && req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({ status: "ok", connections: io.engine.clientsCount }),
    );
    return;
  }

  // Internal emit endpoint — receives events from Next.js controllers
  if (req.method === "POST" && req.url === "/emit") {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      try {
        const data: SocketEmitRequest = JSON.parse(body);

        if (!INTERNAL_SECRET || data.secret !== INTERNAL_SECRET) {
          res.writeHead(401, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "Unauthorized" }));
          return;
        }

        if (!data.room || !data.event || !data.payload) {
          res.writeHead(400, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "Missing room, event, or payload" }));
          return;
        }

        io.to(data.room).emit(data.event, data.payload);

        console.log(`[emit] ${data.event} → ${data.room}`);

        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: true }));
      } catch (err) {
        console.error("[emit] Failed to parse request:", err);
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Invalid JSON" }));
      }
    });
    return;
  }

  res.writeHead(404);
  res.end();
});

const io = new Server(httpServer, {
  cors: {
    origin: CORS_ORIGIN,
    methods: ["GET", "POST"],
    credentials: true,
  },
  transports: ["websocket"],
  pingTimeout: 20000,
  pingInterval: 25000,
});

io.on("connection", (socket) => {
  const user = authenticateSocket(socket);

  if (!user) {
    console.warn("[socket] Connection rejected: invalid token");
    socket.disconnect(true);
    return;
  }

  console.log(`[socket] ${user.userName} connected (${socket.id})`);
  registerHandlers(socket, io, user);
});

httpServer.listen(PORT, "::", () => {
  console.log(`[socket] Socket.IO server listening on port ${PORT}`);
  console.log(`[socket] CORS origin: ${CORS_ORIGIN}`);
  console.log(
    `[socket] Internal secret: ${INTERNAL_SECRET ? "configured" : "NOT SET (emit disabled)"}`,
  );
});
