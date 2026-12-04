import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    description: { type: String, required: true, trim: true, maxlength: 10000 },
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: true,
      index: true,
    },
    budget: { type: Number, required: true, min: 0.01 },
    agreedPayment: { type: Number, required: true, min: 0, default: 0 },
    paidTotal: { type: Number, required: true, min: 0, default: 0 },
    startDate: { type: Date, required: true },
    deadline: { type: Date, required: true },
    status: {
      type: String,
      enum: ["Planning", "In Progress", "On Hold", "Completed", "Cancelled"],
      required: true,
      default: "Planning",
    },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High", "Urgent"],
      required: true,
      default: "Medium",
    },
    progress: { type: Number, min: 0, max: 100, default: 0 },
  },
  { timestamps: true, versionKey: false },
);

const Project =
  mongoose.models.Project || mongoose.model("Project", projectSchema);

export default Project;
