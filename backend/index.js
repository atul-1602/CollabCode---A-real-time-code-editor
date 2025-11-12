import express from "express";
import http from "http";
import { Server } from "socket.io";

const {
  PORT = 5000,
  COLLABCODE_ALLOWED_ORIGINS = "*",
  COLLABCODE_DEFAULT_CODE = "// Write your code here",
  COLLABCODE_DEFAULT_LANGUAGE = "javascript",
  COLLABCODE_DEFAULT_OUTPUT = "Console ready. Click 'Run Code' to execute your JavaScript.",
} = process.env;

const allowedOrigins = COLLABCODE_ALLOWED_ORIGINS.split(",").map((origin) =>
  origin.trim()
);

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
  },
});

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    uptime: process.uptime(),
    rooms: rooms.size,
  });
});

// rooms structure:
// Map<roomId, { users: Set<string>, code: string, language: string, output: string }>
const rooms = new Map();

const sanitizeString = (value) =>
  typeof value === "string" ? value.trim().slice(0, 64) : "";

const getRoomState = (roomId) => {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, {
      users: new Set(),
      code: COLLABCODE_DEFAULT_CODE,
      language: COLLABCODE_DEFAULT_LANGUAGE,
      output: COLLABCODE_DEFAULT_OUTPUT,
    });
  }

  return rooms.get(roomId);
};

const emitUserList = (roomId) => {
  const room = rooms.get(roomId);
  if (!room) return;
  const users = Array.from(room.users);
  io.to(roomId).emit("user-list", users);
  return users;
};

const cleanupRoomIfEmpty = (roomId) => {
  const room = rooms.get(roomId);
  if (room && room.users.size === 0) {
    rooms.delete(roomId);
    console.log(`🧹 Cleared empty room ${roomId}`);
  }
};

io.on("connection", (socket) => {
  let currentRoom = null;
  let currentUser = null;

  socket.on("join", (payload = {}) => {
    try {
      const roomId = sanitizeString(payload.roomId);
      const userName = sanitizeString(payload.userName);

      if (!roomId || !userName) {
        socket.emit("error-message", "Room ID and user name are required.");
        return;
      }

      if (currentRoom) {
        socket.leave(currentRoom);
        rooms.get(currentRoom)?.users.delete(currentUser);
        emitUserList(currentRoom);
        cleanupRoomIfEmpty(currentRoom);
      }

      currentRoom = roomId;
      currentUser = userName;
      socket.join(roomId);

      const roomState = getRoomState(roomId);
      roomState.users.add(userName);

      console.log(`✅ ${userName} joined room ${roomId}`);

      socket.to(roomId).emit("User Joined", Array.from(roomState.users));

      socket.emit("code-update", roomState.code);
      socket.emit("language-change", roomState.language);
      socket.emit("console-update", roomState.output);
      socket.emit("user-list", Array.from(roomState.users));
    } catch (error) {
      console.error("join handler error:", error);
      socket.emit("error-message", "Unable to join the room. Please retry.");
    }
  });

  socket.on("code-update", ({ roomId, code } = {}) => {
    const safeRoomId = sanitizeString(roomId);
    if (!safeRoomId || typeof code !== "string") return;

    const roomState = getRoomState(safeRoomId);
    roomState.code = code;
    socket.to(safeRoomId).emit("code-update", code);
  });

  socket.on("typing", ({ roomId, userName } = {}) => {
    const safeRoomId = sanitizeString(roomId);
    const safeUserName = sanitizeString(userName);
    if (!safeRoomId || !safeUserName) return;
    socket.to(safeRoomId).emit("typing", safeUserName);
  });

  socket.on("language-change", ({ roomId, language } = {}) => {
    const safeRoomId = sanitizeString(roomId);
    const safeLanguage = sanitizeString(language);
    if (!safeRoomId || !safeLanguage) return;

    const roomState = getRoomState(safeRoomId);
    roomState.language = safeLanguage;
    socket.to(safeRoomId).emit("language-change", safeLanguage);
  });

  socket.on("console-update", ({ roomId, output } = {}) => {
    const safeRoomId = sanitizeString(roomId);
    if (!safeRoomId || typeof output !== "string") return;

    const roomState = getRoomState(safeRoomId);
    roomState.output = output;
    socket.to(safeRoomId).emit("console-update", output);
  });

  socket.on("request-user-list", ({ roomId } = {}) => {
    const safeRoomId = sanitizeString(roomId);
    if (!safeRoomId) return;

    const users = emitUserList(safeRoomId);
    if (users) {
      console.log(`📤 User list requested for ${safeRoomId}:`, users);
    }
  });

  socket.on("leave-room", ({ roomId } = {}) => {
    const safeRoomId = sanitizeString(roomId || currentRoom);
    if (!safeRoomId || !currentUser) return;

    const roomState = rooms.get(safeRoomId);
    if (roomState) {
      roomState.users.delete(currentUser);
      io.to(safeRoomId).emit("User Left", {
        users: Array.from(roomState.users),
        leftUser: currentUser,
      });
      cleanupRoomIfEmpty(safeRoomId);
    }

    socket.leave(safeRoomId);
    console.log(`👋 ${currentUser} left room ${safeRoomId}`);
    currentRoom = null;
    currentUser = null;
  });

  socket.on("disconnect", (reason) => {
    if (currentRoom && currentUser) {
      const roomState = rooms.get(currentRoom);
      roomState?.users.delete(currentUser);

      io.to(currentRoom).emit("User Left", {
        users: Array.from(roomState?.users || []),
        leftUser: currentUser,
      });

      cleanupRoomIfEmpty(currentRoom);
      console.log(`⚠️ ${currentUser} disconnected from ${currentRoom} (${reason})`);
    }
  });

  socket.on("error", (error) => {
    console.error("Socket error:", error);
    socket.emit("error-message", "A socket error occurred. Please retry.");
  });
});

server.listen(PORT, () => {
  console.log(`✅ CollabCode server listening on port ${PORT}`);
  console.log(`✅ Allowed origins: ${allowedOrigins.join(", ")}`);
});
