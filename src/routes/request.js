const mongoose = require("mongoose");
const express = require("express");
const { userAuth } = require("../middlewares/userAuth");
const User = require("../models/user");
const ConnectionRequest = require("../models/connectionRequest");
const requestRouter = express.Router();

const getConflictMessage = (existing, fromUserId) => {
  const sentByMe = existing.fromUserId.equals(fromUserId);
  const { status } = existing;

  if (status === "accepted") return "You are already friends";

  if (sentByMe) {
    if (status === "ignored") return "You have already ignored this user";
    return "Request already sent"; // "interested" aur "rejected" dono par
  }

  if (status === "rejected")
    return "You have already rejected this user's request";
  return "Unable to send request to this user"; // B ne A ko ignore kiya hai
};

requestRouter.post( "/requests/:status/:toUserId",
  userAuth,
  async (req, res) => {
    try {
      const { status, toUserId } = req.params;
      const fromUserId = req.user._id;

      // 1. status aur id validate
      if (!["interested", "ignored"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      if (!mongoose.isValidObjectId(toUserId)) {
        return res.status(400).json({ message: "Invalid user id" });
      }
      if (fromUserId.equals(toUserId)) {
        return res
          .status(400)
          .json({ message: "You cannot send a request to yourself" });
      }

      // 2. target user exist karta hai?
      const toUser = await User.findById(toUserId);
      if (!toUser) {
        return res.status(404).json({ message: "User not found" });
      }

      // 3. samne wale ki pending request hai? -> accept (match) ya reject

      const pendingReq = await ConnectionRequest.findOneAndUpdate(
        { fromUserId: toUserId, toUserId: fromUserId, status: "interested" },
        { status: status === "interested" ? "accepted" : "rejected" },
        { new: true },
      );
      if (pendingReq) {
        const matched = status === "interested";
        return res.json({
          message: matched
            ? "It's a match! You are now friends"
            : "Request rejected",
          matched,
        });
      }

      // 4. dono directions mein koi aur record pehle se hai?
      const existing = await ConnectionRequest.findOne({
        $or: [
          { fromUserId, toUserId },
          { fromUserId: toUserId, toUserId: fromUserId },
        ],
      });
      if (existing) {
        return res
          .status(409)
          .json({ message: getConflictMessage(existing, fromUserId) });
      }

      // 5. naya record
      await new ConnectionRequest({ fromUserId, toUserId, status }).save();

      res.json({
        message:
          status === "interested"
            ? "Request sent successfully"
            : "User ignored",
        matched: false,
      });
    } catch (err) {
      if (err.code === 11000) {
        return res.status(409).json({ message: "Connection already exists" });
      }
      console.error(err);
      res.status(500).json({ message: "Something went wrong" });
    }
  },
);

requestRouter.post(
  "/requests/review/:status/:requestId",
  userAuth,
  async (req, res) => {
    try {
      const { status, requestId } = req.params;

      // 1. validate
      if (!["accepted", "rejected"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      if (!mongoose.isValidObjectId(requestId)) {
        return res.status(400).json({ message: "Invalid request id" });
      }

      // 2. sirf meri, sirf pending request update ho (ek atomic step)
      const request = await ConnectionRequest.findOneAndUpdate(
        {
          _id: requestId,
          toUserId: req.user._id,
          status: "interested",
        },
        { status },
        { new: true },
      );

      if (!request) {
        return res.status(404).json({ message: "Request not found" });
      }

      res.json({
        message:
          status === "accepted"
            ? "Request accepted, you are now friends"
            : "Request rejected",
        status: request.status,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Something went wrong" });
    }
  },
);

module.exports = requestRouter;
