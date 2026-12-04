import mongoose from "mongoose";

const milestoneSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    description: { type: String, required: true, trim: true, maxlength: 10000 },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    dueDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ["Pending", "Completed"],
      required: true,
      default: "Pending",
    },
  },
  { timestamps: true, versionKey: false },
);

const Milestone =
  mongoose.models.Milestone || mongoose.model("Milestone", milestoneSchema);

export default Milestone;
