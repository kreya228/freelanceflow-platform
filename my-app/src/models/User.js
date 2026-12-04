import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
      unique: true,
    },
    password: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ["freelancer", "admin"],
      default: "freelancer",
      required: true,
    },
  },
  { timestamps: true, versionKey: false },
);

const User = mongoose.models.User || mongoose.model("User", userSchema);

export default User;
