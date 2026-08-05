const { Server } = require("socket.io");
const pool = require("../models/db");

let io;

/**
 * CORS note:
 *   The frontend connects via the Vite dev-server proxy (/socket.io →
 *   localhost:3001), so from the browser's point of view it is a
 *   same-origin request.  The Origin header that reaches this server will
 *   therefore be http://localhost:5000 (the Vite port).
 *   We list that explicitly instead of using "*" so credentialed upgrades
 *   (if ever needed) remain spec-compliant.
 */
const ALLOWED_ORIGINS = [
  "http://localhost:5000",
  "http://127.0.0.1:5000",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:3000",
];

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: ALLOWED_ORIGINS,
      methods: ["GET", "POST"],
      credentials: false, // matches withCredentials: false on the client
    },
    // Allow both transports; WebSocket is preferred, polling is the fallback
    transports: ["websocket", "polling"],
  });

  io.on("connection", (socket) => {
    console.log(`[Socket] User connected: ${socket.id}`);

    // ── Group room ────────────────────────────────────────────────────────
    // Frontend emits "join_discussion" with a groupId.
    // Room name convention: "discussion_<groupId>"
    socket.on("join_discussion", (groupId) => {
      const room = `discussion_${groupId}`;
      socket.join(room);
      console.log(`[Socket] ${socket.id} joined group room: ${room}`);
    });

    // ── Thread room ───────────────────────────────────────────────────────
    // Frontend emits "join_thread" with a threadId.
    // Room name convention: "thread_<threadId>"
    socket.on("join_thread", (threadId) => {
      const room = `thread_${threadId}`;
      socket.join(room);
      console.log(`[Socket] ${socket.id} joined thread room: ${room}`);
    });

    // ── Collaborative draft update (via socket) ───────────────────────────
    socket.on("update_draft", async (data) => {
      const { threadId, content } = data;
      try {
        await pool.query(
          "UPDATE discussion_threads SET draft_content = $1 WHERE id = $2",
          [content, threadId]
        );
        // Broadcast to others in the thread room (not back to sender)
        socket.to(`thread_${threadId}`).emit("draft_updated", {
          content,
          contributor: { name: "A Peer", avatar_url: null },
        });
      } catch (err) {
        console.error("[Socket] update_draft error:", err.message);
      }
    });

    // ── Leave thread ──────────────────────────────────────────────────────
    socket.on("leave_thread", (threadId) => {
      socket.leave(`thread_${threadId}`);
      console.log(`[Socket] ${socket.id} left thread room: thread_${threadId}`);
    });

    socket.on("disconnect", (reason) => {
      console.log(`[Socket] User disconnected: ${socket.id} (${reason})`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) throw new Error("Socket.io not initialized!");
  return io;
};

// ── Emit helpers used by controllers ─────────────────────────────────────────

/**
 * Emit an event to everyone in a discussion GROUP room.
 * Room convention: "discussion_<groupId>"
 */
const emitToGroup = (groupId, event, data) => {
  if (io) {
    io.to(`discussion_${groupId}`).emit(event, data);
  }
};

/**
 * Emit an event to everyone in a THREAD room.
 * Room convention: "thread_<threadId>"
 */
const emitToThread = (threadId, event, data) => {
  if (io) {
    io.to(`thread_${threadId}`).emit(event, data);
  }
};

module.exports = { initSocket, getIO, emitToGroup, emitToThread };
