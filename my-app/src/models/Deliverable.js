import mongoose from "mongoose";

const deliverableSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    description: { type: String, required: true, trim: true, maxlength: 10000 },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    submissionDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ["Pending", "Submitted", "Approved", "Revision Required"],
      required: true,
      default: "Pending",
    },
    attachmentUrl: { type: String, trim: true, default: "", maxlength: 2048 },
    externalLink: { type: String, trim: true, default: "", maxlength: 2048 },
    attachments: { type: [mongoose.Schema.Types.Mixed], default: [] },
    externalLinks: { type: [mongoose.Schema.Types.Mixed], default: [] },
    history: { type: [mongoose.Schema.Types.Mixed], default: [] },
  },
  { timestamps: true, versionKey: false },
);

const Deliverable =
  mongoose.models.Deliverable ||
  mongoose.model("Deliverable", deliverableSchema);

export default Deliverable;
