import { createServer } from "node:http";
import next from "next";
import { Server as SocketIOServer } from "socket.io";

const dev = process.env.NODE_ENV !== "production" && !process.argv.includes("--prod");
const hostname = process.env.HOSTNAME || "0.0.0.0";
const port = Number.parseInt(process.env.PORT || "3000", 10);

const app = next({ dev, hostname, port });
const handler = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer(handler);

  const io = new SocketIOServer(httpServer, {
    path: "/socket.io",
    cors: {
      origin: process.env.NEXT_PUBLIC_APP_URL || true,
      credentials: true,
    },
  });

  globalThis.__tilluIo = io;

  io.on("connection", (socket) => {
    socket.on("join:event", (eventId) => {
      if (typeof eventId === "string" && eventId.length > 0) {
        socket.join(`event:${eventId}`);
      }
    });

    socket.on("join:user", (userId) => {
      if (typeof userId === "string" && userId.length > 0) {
        socket.join(`user:${userId}`);
      }
    });

    socket.on("join:session", (sessionId) => {
      if (typeof sessionId === "string" && sessionId.length > 0) {
        socket.join(`session:${sessionId}`);
      }
    });
  });

  httpServer
    .once("error", (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, () => {
      console.log(`> Tillu SaaS server ready on http://localhost:${port}`);
    });
});
