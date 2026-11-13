const jwt = require("jsonwebtoken");
const User = require("../models/user");

const userAuth = async (req, res, next) => {
  try {
    const { token } = req.cookies;

    if (!token) {
      return res.status(401).send("Please login first");
    }

    const decoded = jwt.verify(token, 'DEVConnect@#!246765875645');
    console.log(decoded)
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).send("User not found");
    }

    req.user = user;
    next();
  } catch (err) {
    res.status(401).send(`Invalid or expired token ${err.message}`);
  }
};

module.exports = { userAuth };