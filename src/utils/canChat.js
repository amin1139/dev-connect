const ConnectionRequest = require("../models/connectionRequest");

const canChat = async (userId, targetUser) => {
  if (String(userId) === String(targetUser)) return false;   // khud se nahi

  const conn = await ConnectionRequest.findOne({
    status: "accepted",
    $or: [
      { fromUserId: userId, toUserId: targetUser },
      { fromUserId: targetUser, toUserId: userId },
    ],
  });
  return !!conn;
};

module.exports = canChat;