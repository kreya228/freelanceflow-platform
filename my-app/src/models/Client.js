import mongoose from "mongoose";

const clientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
      unique: true,
      index: true,
    },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    company: { type: String, required: true, trim: true, maxlength: 160 },
    address: { type: String, default: "", trim: true, maxlength: 500 },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
      required: true,
    },
    notes: { type: String, default: "", trim: true, maxlength: 4000 },
  },
  { timestamps: true, versionKey: false },
);

const Client =
  mongoose.models.Client || mongoose.model("Client", clientSchema);

export default Client;
