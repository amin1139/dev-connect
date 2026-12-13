const socket = require("socket.io");
const crypto = require("crypto");
const Chat = require("../models/chat.js");
const canChat = require("./canChat.js");

const getRoomId = (userId, targetUser) =>
  crypto
    .createHash("sha256")
    .update([userId, targetUser].sort().join("-"))
    .digest("hex");

const initializeSocket = (server) => {
  const io = socket(server, {
    cors: {
      origin: "http://localhost:5173",
    },
  });

  io.on("connection", (socket) => {
    socket.on("joinChat", async ({ userId, targetUser }) => {
      if (!(await canChat(userId, targetUser))) return;

      const room = getRoomId(userId, targetUser);
      socket.join(room);
    });

    socket.on("sendMessage", async ({ userId, targetUser, text }, ack) => {
      try {

        if (!(await canChat(userId, targetUser))) {
      return ack?.({ ok: false });
    }

        const room = getRoomId(userId, targetUser);
        const time = Date.now();

        let chat = await Chat.findOne({
          participants: { $all: [userId, targetUser] },
        });

        if (!chat) {
          chat = await Chat.create({
            participants: [userId, targetUser],
            messages: [],
          });
        }

        chat.messages.push({ senderId: userId, text, time });
        await chat.save();

        // sender ko chhod kar doosre ko bhejo
        socket
          .to(room)
          .emit("receiveMessage", { senderId: userId, text, time });

        ack?.({ ok: true });
      } catch (err) {
        console.error("sendMessage error:", err);
        ack?.({ ok: false });
      }
    });

    socket.on("disconnect", () => {
      
    });
  });
};

module.exports = initializeSocket;
