const express = require("express");
const { signupValidation, loginValidation } = require("../utils/validation");
const User = require("../models/user");
const bcrypt = require("bcrypt");
const authRouter = express.Router();

authRouter.post("/signup", async (req, res) => {
  try {
    signupValidation(req);

    const { firstName, lastName, email, password, gender, age } = req.body;
    const passwordHash = await bcrypt.hash(password, 10);

    const user = new User({
      firstName,
      lastName,
      email,
      password: passwordHash,
      gender,
      age,
    });

    await user.save();
    res.status(201).send("User saved successfully");
  } catch (err) {
    res.status(400).send(`Not saved: ${err.message}`);
  }
});

authRouter.post("/login", async (req, res) => {
  try {
    loginValidation(req);

    const { email, password } = req.body;

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");

    if (!user) {
      return res.status(401).send("Invalid credentials");
    }

    const isMatch = await user.verifyPassword(password);

    if (!isMatch) {
      return res.status(401).send("Invalid credentials");
    }

    var token = user.getJWT();

    res.cookie("token", token, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });

    const { password: _removed, ...safeUser } = user.toObject();

    res.status(200).json({
      message: "Login successful",
      user: safeUser,
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

authRouter.post("/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logged out successfully" });
});

module.exports = authRouter;
