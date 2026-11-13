const mongoose = require("mongoose");
const validator = require("validator");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");


const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, "First name is required"],
      trim: true,
      minLength: 2,
      maxLength: 50,
      index: true,
    },
    lastName: {
      type: String,
      trim: true,
      maxLength: 50,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: [true, "Email already exist"],
      lowercase: true,
      trim: true,
      index: true,
      validate(data) {
        if(!validator.isEmail(data)){
          throw new Error('Email is not Valid')
        }
      }
    },
    password: {
      type: String,
      required: true,
      minLength: 8,
      select: false,
    },
    gender: {
      type: String,
      required: true,
      enum: {
        values: ["male", "female", "other"],
        message: "{VALUE} is not a valid gender",
      },
    },
    age: {
      type: Number,
      required: true,
      min: [18, "You must be at least 18"],
    },
    photoURL: {
      type: String,
      trim: true,
      default:
        "https://res.cloudinary.com/u6vvenqq/image/upload/f_auto,q_auto/Gemini_Generated_Image_iv18iiiv18iiiv18",
    },
    bio: {
      type: String,
      trim: true,
      default: "hey!!! i am software engineer",
    },
    skill: {
      type: [{ type: String, trim: true, lowercase: true, maxLength: 30 }],
    },
  },
  {
    timestamps: true,
  },
);

userSchema.methods.getJWT = function(){
  const user = this

  var token = jwt.sign({ id: user._id }, 'DEVConnect@#!246765875645', {expiresIn: "7d"});

  return token
}

userSchema.methods.verifyPassword = async function(inputPassword){
  const user = this;
  const passwordHash = user.password
  const isMatch = await bcrypt.compare(inputPassword, passwordHash);

  return isMatch
}

const User = mongoose.model("User", userSchema);
module.exports = User;
