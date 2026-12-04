import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: true,
      index: true,
    },
    amount: { type: Number, required: true, min: 0.01 },
    paymentDate: { type: Date, required: true },
    paymentType: {
      type: String,
      enum: ["Advance", "Partial", "Final"],
      required: true,
    },
    paymentMethod: {
      type: String,
      enum: ["Cash", "Bank Transfer", "UPI", "Other"],
      required: true,
    },
    reference: { type: String, trim: true, default: "", maxlength: 200 },
    notes: { type: String, trim: true, default: "", maxlength: 4000 },
  },
  { timestamps: true, versionKey: false },
);

const Payment =
  mongoose.models.Payment || mongoose.model("Payment", paymentSchema);

export default Payment;
