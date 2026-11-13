const express = require("express");
const { userAuth } = require("../middlewares/userAuth");
const User = require("../models/user");
const { profileUpdateValidation } = require("../utils/validation")
const bcrypt = require("bcrypt");
const validator = require("validator");
const profileRouter = express.Router();

profileRouter.get("/profile", userAuth, (req, res) => {
  res.send(req.user);
});

profileRouter.patch("/profile", userAuth, async (req, res) => {
  try {
    profileUpdateValidation(req)
    const { _id } = req.user;
    const user = await User.findByIdAndUpdate(_id, req.body);
    res.send(user);
  } catch (err) {
    res.status(400).send(err.message);
  }
});

profileRouter.delete("/profile", userAuth, async (req, res) => {
  try {
    const { _id } = req.user;
    const user = await User.findByIdAndDelete(_id)
    res.send("user deleted");
  } catch (err) {
    res.status(400).send(err.message);
  }
});

profileRouter.patch("/password-reset", userAuth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).send("Current and new password are required");
    }

    if (!validator.isStrongPassword(newPassword)) {
      return res.status(400).send("New password is not strong enough");
    }

    // password has select:false, so load it explicitly
    const user = await User.findById(req.user._id).select("+password");

    const isMatch = await user.verifyPassword(currentPassword);
    if (!isMatch) {
      return res.status(401).send("Current password is incorrect");
    }

    if (currentPassword === newPassword) {
      return res.status(400).send("New password must be different");
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.send("Password updated successfully");
  } catch (err) {
    res.status(500).send("Something went wrong: " + err.message);
  }
});

module.exports = profileRouter;
