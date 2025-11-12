import express from "express";
import http from "http";
import { Server } from "socket.io";

const PORT = process.env.PORT || 5000;
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

// rooms structure:
// Map<roomId, { users: Set<string>, code: string, language: string }>
const rooms = new Map();



io.on("connection", (socket) => {
  let currentRoom = null;
  let currentUser = null;

  // Join Room
  socket.on("join", ({ roomId, userName }) => {
    // if already in another room, leave
    if (currentRoom) {
      socket.leave(currentRoom);
      rooms.get(currentRoom)?.users.delete(currentUser);
      io.to(currentRoom).emit(
        "User Joined",
        Array.from(rooms.get(currentRoom)?.users || [])
      );
    }

    currentRoom = roomId;
    currentUser = userName;
    socket.join(roomId);

    // initialize room if doesn't exist
    if (!rooms.has(roomId)) {
      rooms.set(roomId, {
        users: new Set(),
        code: "// Write your code here",
        language: "javascript",
        output: "Console ready. Click 'Run Code' to execute your JavaScript.",
      });
    }

    // add user to room
    rooms.get(roomId).users.add(userName);

    // send updated user list to room (excluding the joining user)
    const userList = Array.from(rooms.get(roomId).users);
    console.log(`Notifying room ${roomId} about new user. Users:`, userList);
    socket.to(roomId).emit(
      "User Joined",
      userList
    );

    // send existing code + language + console to new user
    socket.emit("code-update", rooms.get(roomId).code);
    socket.emit("language-change", rooms.get(roomId).language);
    socket.emit("console-update", rooms.get(roomId).output || "Console ready. Click 'Run Code' to execute your JavaScript.");
    
    // send current user list to the joining user
    console.log(`User ${userName} joined room ${roomId}. Current users:`, userList);
    socket.emit("user-list", userList);
  });

  // Code Update
  socket.on("code-update", ({ roomId, code }) => {
    if (rooms.has(roomId)) {
      rooms.get(roomId).code = code; // store code
    }
    socket.to(roomId).emit("code-update", code);
  });

  // Leave Room
  socket.on("leave-room", ({ roomId }) => {
    if (currentRoom && currentUser) {
      const leftUser = currentUser;
      rooms.get(currentRoom)?.users.delete(currentUser);

      io.to(currentRoom).emit(
        "User Left",
        {
          users: Array.from(rooms.get(currentRoom)?.users || []),
          leftUser: leftUser
        }
      );

      socket.leave(currentRoom);
      currentRoom = null;
      currentUser = null;
    }
  });

  // Typing
  socket.on("typing", ({ roomId, userName }) => {
    socket.to(roomId).emit("typing", userName);
  });

  // Language Change
  socket.on("language-change", ({ roomId, language }) => {
    if (rooms.has(roomId)) {
      rooms.get(roomId).language = language; // store language
    }
    socket.to(roomId).emit("language-change", language);
  });



  // Console Output Update
  socket.on("console-update", ({ roomId, output }) => {
    if (rooms.has(roomId)) {
      rooms.get(roomId).output = output; // store console output
    }
    socket.to(roomId).emit("console-update", output);
  });

  // Request User List
  socket.on("request-user-list", ({ roomId }) => {
    if (rooms.has(roomId)) {
      const userList = Array.from(rooms.get(roomId).users);
      console.log(`Sending user list to ${currentUser} for room ${roomId}:`, userList);
      socket.emit("user-list", userList);
    }
  });

  // Disconnect
  socket.on("disconnect", () => {
    if (currentRoom && currentUser) {
      const leftUser = currentUser;
      rooms.get(currentRoom)?.users.delete(currentUser);

      io.to(currentRoom).emit(
        "User Left",
        {
          users: Array.from(rooms.get(currentRoom)?.users || []),
          leftUser: leftUser
        }
      );
    }
  });
});

server.listen(PORT, () => {
  console.log(`✅ Server is running on port ${PORT}`);
});
