const express = require("express");
const Chat = require("../models/chat.js");
const { userAuth } = require("../middlewares/userAuth.js");
const canChat = require("../utils/canChat.js");

const chatRouter = express.Router();

chatRouter.get("/chat/:targetUser", userAuth, async (req, res) => {
  try {
    
    const userId = req.user._id;
    const { targetUser } = req.params;

    if (!(await canChat(userId, targetUser))) {
      return res.status(403).json({ message: "Not allowed" });
    }

    const chat = await Chat.findOne({
      participants: { $all: [userId, targetUser] },
    });

    res.json({ messages: chat?.messages ?? [] });
  } catch (err) {
    console.error("Error fetching chat messages:", err);
    res.status(500).json({ message: "Something went wrong" });
  }
});

module.exports = chatRouter;
