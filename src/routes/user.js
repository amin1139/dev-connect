const express = require("express");
const { userAuth } = require("../middlewares/userAuth");
const ConnectionRequest = require("../models/connectionRequest");
const User = require("../models/user");

const userRouter = express.Router();

const SAFE_FIELDS = "firstName lastName photoURL bio skill";

userRouter.get("/user/requests/received", userAuth, async (req, res) => {
  try {
    const query = { toUserId: req.user._id, status: "interested" };

    const connection = await ConnectionRequest.find(query).populate(
      "fromUserId",
      SAFE_FIELDS,
    );

    res.json({ data: connection });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Something went wrong" });
  }
});

userRouter.get("/user/friends", userAuth, async (req, res) => {
  try {
    const loggedInUserId = req.user._id;

    const connections = await ConnectionRequest.find({
      status: "accepted",
      $or: [{ toUserId: loggedInUserId }, { fromUserId: loggedInUserId }],
    })
      .populate("fromUserId", SAFE_FIELDS)
      .populate("toUserId", SAFE_FIELDS);

    const friends = connections.map((c) =>
      c.fromUserId._id.toString() === loggedInUserId.toString()
        ? c.toUserId
        : c.fromUserId,
    );

    return res.status(200).json({ friends });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Something went wrong" });
  }
});

userRouter.get("/feed", userAuth, async (req, res) => {
  try {
    const loggedInUser = req.user._id;

    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);

    const connnection = await ConnectionRequest.find({
      $or: [{ fromUserId: loggedInUser._id }, { toUserId: loggedInUser._id }],
    }).select("fromUserId toUserId status");

    const hideUser = new Set([loggedInUser.toString()]);

    console.log(hideUser);

    connnection.forEach((c) => {
      if (c.toUserId.equals(loggedInUser) && c.status === "interested") return;

      hideUser.add(c.fromUserId.toString());
      hideUser.add(c.toUserId.toString());
    });

    console.log(hideUser);

    const user = await User.find({
      _id: { $nin: Array.from(hideUser) },
    })
      .select(SAFE_FIELDS)
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({ data: user });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Something went wrong" });
  }
});

module.exports = userRouter;
