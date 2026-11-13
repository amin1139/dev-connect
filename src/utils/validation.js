const validator = require("validator");

const GENDERS = ["male", "female", "other"];
const ALLOWED_UPDATE_FIELDS = ["firstName", "lastName", "gender", "age", "photoURL", "bio", "skill"];

const isString = (v) => typeof v === "string";
const lengthBetween = (v, min, max) =>
  isString(v) && v.trim().length >= min && v.trim().length <= max;

// Each rule returns an error message, or null if the value is valid
const rules = {
  firstName: (v) => (lengthBetween(v, 2, 50) ? null : "First name must be 2-50 characters"),
  lastName: (v) => (lengthBetween(v, 1, 50) ? null : "Last name must be 1-50 characters"),
  email: (v) => (isString(v) && validator.isEmail(v) ? null : "Invalid email"),
  password: (v) =>
    isString(v) && v.length >= 8 && v.length <= 72 ? null : "Password must be 8-72 characters",
  gender: (v) => (GENDERS.includes(v) ? null : `Gender must be one of: ${GENDERS.join(", ")}`),
  age: (v) => {
    const n = Number(v);
    const okType = typeof v === "number" || (isString(v) && v.trim() !== "");
    return okType && Number.isInteger(n) && n >= 18 && n <= 120
      ? null
      : "Age must be a whole number between 18 and 120";
  },
  photoURL: (v) =>
    isString(v) && validator.isURL(v, { protocols: ["http", "https"], require_protocol: true })
      ? null
      : "Photo URL must be a valid http/https link",
  bio: (v) => (isString(v) && v.length >= 5 && v.length <= 300 ? null : "Bio must be 5-300 characters"),
  skill: (v) =>
    Array.isArray(v) && v.length <= 10 && v.every((s) => lengthBetween(s, 1, 30))
      ? null
      : "Skill must be an array of up to 10 items, each 1-30 characters",
};

const isEmpty = (v) => v === undefined || v === null || (isString(v) && v.trim() === "");

// Runs the rules for the given fields. Optional fields are skipped if not sent.
const validateFields = (data, fields, required = []) => {
  const missing = required.filter((f) => isEmpty(data[f]));
  if (missing.length) {
    throw new Error(`Missing required field(s): ${missing.join(", ")}`);
  }
  for (const field of fields) {
    if (data[field] === undefined) continue;
    const error = rules[field](data[field]); //rule.lastName(data)
    if (error) throw new Error(error);
  }
};

const signupValidation = (req) => {
  validateFields(
    req.body || {},
    ["firstName", "lastName", "email", "password", "gender", "age", "photoURL", "bio", "skill"],
    ["firstName", "email", "password", "gender", "age"]
  );
};

const loginValidation = (req) => {
  const body = req.body || {};
  validateFields(body, ["email"], ["email", "password"]);
  // login must not enforce the min length, only a sane max
  if (!isString(body.password) || body.password.length > 72) {
    throw new Error("Invalid password");
  }
};

const profileUpdateValidation = (req) => {
  const data = req.body;
  if (!data || Object.keys(data).length === 0) {
    throw new Error("No data provided to update");
  }
  const invalid = Object.keys(data).filter((k) => !ALLOWED_UPDATE_FIELDS.includes(k));
  if (invalid.length) {
    throw new Error(`These fields cannot be updated: ${invalid.join(", ")}`);
  }
  validateFields(data, ALLOWED_UPDATE_FIELDS);
};

module.exports = { signupValidation, loginValidation, profileUpdateValidation };