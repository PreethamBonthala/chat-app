import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  username: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  avatar: { type: String, default: "" },
  status: { type: String, default: "offline" },
  lastSeen: { type: Date, default: Date.now }
});

export default mongoose.model("User", userSchema);
