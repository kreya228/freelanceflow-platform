import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    type: {
      type: String,
      required: true,
      enum: [
        "Project Deadline",
        "Task Reminder",
        "Overdue Task",
        "Payment Reminder",
        "Payment Received",
        "Deliverable Update",
        "General Notification",
      ],
    },
    relatedId: { type: mongoose.Schema.Types.ObjectId, refPath: "relatedModel" },
    relatedModel: {
      type: String,
      enum: ["Project", "Task", "Payment", "Deliverable"],
    },
    isRead: { type: Boolean, default: false, required: true },
    eventKey: { type: String, required: true, unique: true, maxlength: 300 },
    emailSentAt: { type: Date },
  },
  { timestamps: true, versionKey: false },
);

notificationSchema.index({ userId: 1, createdAt: -1 });
notificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });

const Notification =
  mongoose.models.Notification ||
  mongoose.model("Notification", notificationSchema);

export default Notification;
