import Notification from "../models/Notification";
import Project from "../models/Project";
import Task from "../models/Task";
import Payment from "../models/Payment";
import Deliverable from "../models/Deliverable";
import User from "../models/User";

const notificationTypes = [
  "Project Deadline",
  "Task Reminder",
  "Overdue Task",
  "Payment Reminder",
  "Payment Received",
  "Deliverable Update",
  "General Notification",
];
const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function dayStart(value) {
  return new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate()));
}

function dayKey(value) {
  return value.toISOString().slice(0, 10);
}

function addDays(value, days) {
  const date = new Date(value);
  date.setUTCDate(date.getUTCDate() + days);
  return date;
}

async function sendEmailIfConfigured(userId, notification) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) return;

  try {
    const user = await User.findById(userId).select("name email").lean();
    if (!user?.email) return;

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": notification.eventKey,
      },
      body: JSON.stringify({
        from,
        to: [user.email],
        subject: notification.title,
        text: `${notification.message}\n\nSign in to FreelanceFlow to view details.`,
      }),
    });

    if (!response.ok) {
      console.error(`Optional notification email failed with status ${response.status}.`);
      return;
    }

    await Notification.updateOne(
      { _id: notification._id, emailSentAt: { $exists: false } },
      { $set: { emailSentAt: new Date() } },
    );
  } catch (error) {
    console.error("Optional notification email could not be sent.", error);
  }
}

export async function createNotification({
  userId,
  title,
  message,
  type,
  relatedId,
  relatedModel,
  eventKey,
}) {
  if (!userId || !notificationTypes.includes(type) || !eventKey) return null;

  let notification;
  try {
    notification = await Notification.create({
      userId,
      title,
      message,
      type,
      relatedId,
      relatedModel,
      eventKey,
    });
  } catch (error) {
    if (error?.code === 11000) return null;
    throw error;
  }

  await sendEmailIfConfigured(userId, notification);
  return notification;
}

export async function notifyProjectOwner(projectId, details) {
  const project = await Project.findById(projectId).select("userId title").lean();
  if (!project?.userId) return null;

  return createNotification({
    userId: project.userId,
    ...details,
    relatedId: details.relatedId || project._id,
    relatedModel: details.relatedModel || "Project",
  });
}

export async function processScheduledReminders(now = new Date()) {
  const today = dayStart(now);
  const tomorrow = addDays(today, 1);
  const projectOwnerFilter = { userId: { $type: "objectId" } };
  let created = 0;

  async function add(details) {
    if (await createNotification(details)) created += 1;
  }

  for (const daysBefore of [3, 1]) {
    const dueDate = addDays(today, daysBefore);
    const projects = await Project.find({
      ...projectOwnerFilter,
      deadline: { $gte: dueDate, $lt: addDays(dueDate, 1) },
      status: { $nin: ["Completed", "Cancelled"] },
    })
      .select("userId title deadline")
      .lean();

    for (const project of projects) {
      await add({
        userId: project.userId,
        title: "Project deadline approaching",
        message: `${project.title} is due in ${daysBefore} day${daysBefore === 1 ? "" : "s"}.`,
        type: "Project Deadline",
        relatedId: project._id,
        relatedModel: "Project",
        eventKey: `project-deadline:${project._id}:${daysBefore}:${dayKey(dueDate)}`,
      });
    }
  }

  const overdueProjects = await Project.find({
    ...projectOwnerFilter,
    deadline: { $lt: today },
    status: { $nin: ["Completed", "Cancelled"] },
  })
    .select("userId title deadline")
    .lean();
  for (const project of overdueProjects) {
    await add({
      userId: project.userId,
      title: "Project is overdue",
      message: `${project.title} passed its deadline on ${dayKey(new Date(project.deadline))}.`,
      type: "Project Deadline",
      relatedId: project._id,
      relatedModel: "Project",
      eventKey: `project-overdue:${project._id}:${dayKey(new Date(project.deadline))}`,
    });
  }

  const ownedProjectIds = await Project.distinct("_id", projectOwnerFilter);
  const dueTasks = await Task.find({
    projectId: { $in: ownedProjectIds },
    status: { $ne: "Completed" },
    dueDate: { $gte: tomorrow, $lt: addDays(tomorrow, 1) },
  })
    .populate("projectId", "title userId")
    .lean();
  for (const task of dueTasks) {
    const project = task.projectId;
    if (!project?.userId) continue;
    await add({
      userId: project.userId,
      title: "Task due tomorrow",
      message: `${task.title} for ${project.title} is due tomorrow.`,
      type: "Task Reminder",
      relatedId: task._id,
      relatedModel: "Task",
      eventKey: `task-due:${task._id}:${dayKey(new Date(task.dueDate))}`,
    });
  }

  const overdueTasks = await Task.find({
    projectId: { $in: ownedProjectIds },
    status: { $ne: "Completed" },
    dueDate: { $lt: today },
  })
    .populate("projectId", "title userId")
    .lean();
  for (const task of overdueTasks) {
    const project = task.projectId;
    if (!project?.userId) continue;
    await add({
      userId: project.userId,
      title: "Task is overdue",
      message: `${task.title} for ${project.title} passed its due date on ${dayKey(new Date(task.dueDate))}.`,
      type: "Overdue Task",
      relatedId: task._id,
      relatedModel: "Task",
      eventKey: `task-overdue:${task._id}:${dayKey(new Date(task.dueDate))}`,
    });
  }

  const ownedProjects = await Project.find({
    ...projectOwnerFilter,
    agreedPayment: { $gt: 0 },
  })
    .select("userId title agreedPayment")
    .lean();
  const paymentTotals = await Payment.aggregate([
    { $match: { projectId: { $in: ownedProjects.map((project) => project._id) } } },
    { $group: { _id: "$projectId", total: { $sum: "$amount" } } },
  ]);
  const paidByProject = new Map(
    paymentTotals.map((payment) => [payment._id.toString(), payment.total]),
  );
  for (const project of ownedProjects) {
    const outstanding = Number(project.agreedPayment) -
      (Number(paidByProject.get(project._id.toString())) || 0);
    if (outstanding <= 0) continue;
    await add({
      userId: project.userId,
      title: "Payment outstanding",
      message: `${project.title} has ${currency.format(outstanding)} remaining.`,
      type: "Payment Reminder",
      relatedId: project._id,
      relatedModel: "Project",
      eventKey: `payment-reminder:${project._id}:${dayKey(today)}`,
    });
  }

  const pendingDeliverables = await Deliverable.find({
    projectId: { $in: ownedProjectIds },
    status: "Pending",
    submissionDate: { $lt: addDays(tomorrow, 1) },
  })
    .populate("projectId", "title userId")
    .lean();
  for (const deliverable of pendingDeliverables) {
    const project = deliverable.projectId;
    if (!project?.userId) continue;
    await add({
      userId: project.userId,
      title: "Deliverable needs attention",
      message: `${deliverable.title} for ${project.title} is still pending.`,
      type: "Deliverable Update",
      relatedId: deliverable._id,
      relatedModel: "Deliverable",
      eventKey: `deliverable-pending:${deliverable._id}:${dayKey(today)}`,
    });
  }

  return { created };
}
