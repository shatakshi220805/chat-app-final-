import express from "express";
import "dotenv/config";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";

import messageRouter from "./routes/messageRoutes.js";
import userRouter from "./routes/userRoutes.js";
import { connectDB } from "./lib/db.js";

const app = express();
const server = http.createServer(app);

// ✅ Initialize Socket.io before using it
export const io = new Server(server, {
  cors: {
    origin: "*", // allow all origins
  },
});

// ✅ Maintain a map of userId → socketId
export const userSocketMap = {};

// ✅ Socket.io connection handler
io.on("connection", (socket) => {
  const userId = socket.handshake.query.userId;
  console.log("User Connected:", userId);

  if (userId) userSocketMap[userId] = socket.id;

  // send current online users list
  io.emit("getOnlineUsers", Object.keys(userSocketMap));

  // ✅ Listen for message events
  socket.on("sendMessage", ({ senderId, receiverId, message }) => {
    if (!receiverId) {
      console.error("receiverId is not defined");
      return;
    }

    const receiverSocketId = userSocketMap[receiverId];
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("receiveMessage", { senderId, message });
    } else {
      console.log(`User ${receiverId} is offline`);
    }
  });

  // ✅ When a user disconnects
  socket.on("disconnect", () => {
    console.log("User Disconnected:", userId);
    delete userSocketMap[userId];
    io.emit("getOnlineUsers", Object.keys(userSocketMap));
  });
});

// ✅ Middleware setup
app.use(express.json({ limit: "4mb" }));
app.use(cors());

// ✅ API routes
app.use("/api/auth", userRouter);
app.use("/api/messages", messageRouter);

// ✅ Status check route
app.get("/api/status", (req, res) => res.send("Server is live 🚀"));

// ✅ Connect to MongoDB
await connectDB();

// ✅ Start the server
const PORT = process.env.PORT || 5001;
server.listen(PORT, () => console.log(`✅ Server is running on PORT: ${PORT}`));