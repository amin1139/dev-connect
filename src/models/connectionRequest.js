const mongoose = require("mongoose");

const connectionRequestSchema = new mongoose.Schema(
  {
    fromUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    toUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      required: true,
      enum: {
        values: ["interested", "ignored", "accepted", "rejected"],
        message: "{VALUE} is not a valid status",
      },
    },
  },
  { timestamps: true }
);

// Ek direction mein ek hi record
connectionRequestSchema.index({ fromUserId: 1, toUserId: 1 }, { unique: true });
// received list aur friends queries tez karne ke liye
connectionRequestSchema.index({ toUserId: 1, status: 1 });

connectionRequestSchema.pre("save", function () {
  if (this.fromUserId.equals(this.toUserId)) {
    throw new Error("You cannot send a request to yourself");
  }
});

module.exports = mongoose.model("ConnectionRequest", connectionRequestSchema);