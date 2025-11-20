import express from "express";
import { protectRoute } from "../middleware/auth.js";
import {
  getMessages,
  getUsersForSidebar,
  markMessageAsSeen,
  sendMessage, // ✅ added this import
} from "../controllers/messageController.js";

const messageRouter = express.Router();

// ✅ Get all users except the logged-in user (for sidebar)
messageRouter.get("/users", protectRoute, getUsersForSidebar);

// ✅ Get messages between logged-in user and selected user
messageRouter.get("/:id", protectRoute, getMessages);

// ✅ Mark messages as seen (or one message by ID)
messageRouter.put("/mark/:id", protectRoute, markMessageAsSeen);

// ✅ Send a new message
messageRouter.post("/send/:id", protectRoute, sendMessage);

export default messageRouter;