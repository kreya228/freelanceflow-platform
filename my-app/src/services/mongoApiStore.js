import Client from "../models/Client";
import Deliverable from "../models/Deliverable";
import Milestone from "../models/Milestone";
import Payment from "../models/Payment";
import Project from "../models/Project";
import Task from "../models/Task";
import { ApiError } from "../lib/api/responses";
import { validateRecord } from "./apiValidation";
import { notifyProjectOwner } from "./notificationService";

const objectIdPattern = /^[a-f\d]{24}$/i;
const models = {
  clients: Client,
  projects: Project,
  tasks: Task,
  milestones: Milestone,
  deliverables: Deliverable,
  payments: Payment,
};
const populatedReferences = {
  projects: ["clientId", "name email company"],
  tasks: ["projectId", "title clientId"],
  milestones: ["projectId", "title clientId"],
  deliverables: ["projectId", "title clientId"],
  payments: ["projectId", "title clientId", "clientId", "name email company"],
};

function assertObjectId(value, label = "ID") {
  if (typeof value !== "string" || !objectIdPattern.test(value)) {
    throw new ApiError(`${label} must be a valid MongoDB ObjectId.`, 400);
  }
}

function idOf(value) {
  if (!value) return "";
  if (typeof value === "string") return value;
  return value._id?.toString?.() || value.toString();
}

function dateOnly(value) {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

function plain(document) {
  if (!document) return null;
  const result = document.toObject
    ? document.toObject({ versionKey: false })
    : { ...document };
  result.id = idOf(result._id || result.id);
  delete result._id;
  delete result.__v;
  for (const reference of ["clientId", "projectId"]) {
    if (result[reference]) result[reference] = idOf(result[reference]);
  }
  for (const field of ["startDate", "deadline", "dueDate", "targetDate", "submissionDate", "paymentDate"]) {
    if (result[field]) result[field] = dateOnly(result[field]);
  }

  if (result.dueDate && document.constructor?.modelName === "Milestone") {
    result.targetDate = result.dueDate;
  }
  if (result.reference !== undefined) {
    result.transactionReference = result.reference;
  }
  if (result.externalLink && !result.externalLinks?.length) {
    result.externalLinks = [{ url: result.externalLink, label: result.externalLink }];
  }
  return result;
}

function getModel(resource) {
  const Model = models[resource];
  if (!Model) throw new ApiError(`Unsupported API resource: ${resource}.`, 404);
  return Model;
}

function mapInput(resource, input) {
  const data = { ...input };
  delete data.id;
  delete data._id;
  delete data.__v;
  delete data.createdAt;
  delete data.updatedAt;

  if (resource === "milestones") {
    data.targetDate = data.targetDate || data.dueDate;
    delete data.dueDate;
  }
  if (resource === "payments") {
    data.transactionReference =
      data.transactionReference ?? data.reference ?? "";
    delete data.reference;
  }
  if (resource === "deliverables") {
    if (!data.externalLinks && data.externalLink) {
      data.externalLinks = [{ url: data.externalLink, label: data.externalLink }];
    }
  }
  return data;
}

function modelPayload(resource, data) {
  switch (resource) {
    case "clients":
      return {
        name: data.name,
        email: data.email,
        phone: data.phone,
        company: data.company,
        address: data.address,
        status: data.status,
        notes: data.notes,
      };
    case "projects":
      return {
        title: data.title,
        description: data.description,
        clientId: data.clientId,
        budget: data.budget,
        agreedPayment: data.agreedPayment,
        startDate: new Date(`${data.startDate}T00:00:00.000Z`),
        deadline: new Date(`${data.deadline}T00:00:00.000Z`),
        status: data.status,
        priority: data.priority,
      };
    case "tasks":
      return {
        title: data.title,
        description: data.description,
        projectId: data.projectId,
        dueDate: new Date(`${data.dueDate}T00:00:00.000Z`),
        priority: data.priority,
        status: data.status,
      };
    case "milestones":
      return {
        title: data.title,
        description: data.description,
        projectId: data.projectId,
        dueDate: new Date(`${data.targetDate}T00:00:00.000Z`),
        status: data.status,
      };
    case "deliverables":
      return {
        title: data.title,
        description: data.description,
        projectId: data.projectId,
        submissionDate: new Date(`${data.submissionDate}T00:00:00.000Z`),
        status: data.status,
        attachmentUrl: data.attachmentUrl || data.attachments?.[0]?.url || "",
        externalLink: data.externalLink || data.externalLinks?.[0]?.url || "",
        attachments: data.attachments,
        externalLinks: data.externalLinks,
        history: data.history,
      };
    case "payments":
      return {
        projectId: data.projectId,
        clientId: data.clientId,
        amount: data.amount,
        paymentDate: new Date(`${data.paymentDate}T00:00:00.000Z`),
        paymentType: data.paymentType,
        paymentMethod: data.paymentMethod,
        reference: data.transactionReference,
        notes: data.notes,
      };
    default:
      throw new ApiError(`Unsupported API resource: ${resource}.`, 404);
  }
}

async function validateMongoRecord(resource, input, existing = null) {
  const data = mapInput(resource, input);
  let projectForValidation = null;
  let clientExists = false;
  let projectExists = false;

  if (resource === "projects") {
    assertObjectId(data.clientId, "Client ID");
    clientExists = Boolean(await Client.exists({ _id: data.clientId }));
  }

  if (["tasks", "milestones", "deliverables", "payments"].includes(resource)) {
    assertObjectId(data.projectId, "Project ID");
    projectForValidation = await Project.findById(data.projectId).lean();
    projectExists = Boolean(projectForValidation);
  }

  if (resource === "payments" && projectForValidation) {
    const recordedPayments = await Payment.find({ projectId: data.projectId }).lean();
    projectForValidation.payments = recordedPayments.map((payment) => ({
      ...payment,
      id: payment._id.toString(),
    }));
  }

  const existingPlain = existing ? plain(existing) : {};
  const normalized = validateRecord(
    resource,
    data,
    existingPlain,
    {
      clientExists: () => clientExists,
      projectExists: () => projectExists,
      getProject: () => projectForValidation,
    },
  );

  if (resource === "projects") {
    const paid = existing?._id
      ? Number(
          await Payment.aggregate([
            { $match: { projectId: existing._id } },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ]).then((rows) => rows[0]?.total || 0),
        )
      : 0;
    if (normalized.agreedPayment < paid) {
      throw new ApiError("Agreed payment cannot be less than payments already received.");
    }
  }

  return modelPayload(resource, normalized);
}

async function populatedQuery(resource, query) {
  const Model = getModel(resource);
  let request = Model.find(query).sort({ createdAt: -1 });
  const populate = populatedReferences[resource];
  if (populate) {
    for (let index = 0; index < populate.length; index += 2) {
      request = request.populate(populate[index], populate[index + 1]);
    }
  }
  return request;
}

async function withProjectChildren(projects) {
  return Promise.all(
    projects.map(async (project) => {
      const projectId = project._id;
      const [tasks, milestones, deliverables, payments] = await Promise.all([
        Task.find({ projectId }).sort({ createdAt: -1 }),
        Milestone.find({ projectId }).sort({ createdAt: -1 }),
        Deliverable.find({ projectId }).sort({ createdAt: -1 }),
        Payment.find({ projectId }).sort({ paymentDate: -1 }),
      ]);
      return {
        ...plain(project),
        tasks: tasks.map(plain),
        milestones: milestones.map(plain),
        deliverables: deliverables.map(plain),
        payments: payments.map(plain),
      };
    }),
  );
}

export async function listRecords(resource, filters = {}) {
  getModel(resource);
  const query = {};
  if (filters.projectId) {
    assertObjectId(filters.projectId, "Project ID");
    query.projectId = filters.projectId;
  }
  if (filters.clientId) {
    assertObjectId(filters.clientId, "Client ID");
    if (resource === "clients") {
      query._id = filters.clientId;
    } else if (resource === "projects" || resource === "payments") {
      query.clientId = filters.clientId;
    } else {
      const projectIds = await Project.distinct("_id", {
        clientId: filters.clientId,
      });
      query.projectId = { $in: projectIds };
    }
  }

  if (resource === "clients") {
    const clients = await Client.find(query).sort({ createdAt: -1 });
    return Promise.all(
      clients.map(async (client) => {
        const projects = await Project.find({ clientId: client._id }).sort({ createdAt: -1 });
        const payments = await Payment.find({ clientId: client._id }).sort({ paymentDate: -1 });
        return {
          ...plain(client),
          projects: await withProjectChildren(projects),
          payments: payments.map(plain),
        };
      }),
    );
  }

  const records = await populatedQuery(resource, query);
  if (resource === "projects") return withProjectChildren(records);
  return records.map(plain);
}

export async function getRecord(resource, id) {
  assertObjectId(id);
  const Model = getModel(resource);
  let request = Model.findById(id);
  const populate = populatedReferences[resource];
  if (populate) {
    for (let index = 0; index < populate.length; index += 2) {
      request = request.populate(populate[index], populate[index + 1]);
    }
  }
  const record = await request;
  if (!record) return null;

  if (resource === "projects") {
    const children = await withProjectChildren([record]);
    return children[0];
  }
  if (resource === "clients") {
    const [projects, payments] = await Promise.all([
      Project.find({ clientId: record._id }).sort({ createdAt: -1 }),
      Payment.find({ clientId: record._id }).sort({ paymentDate: -1 }),
    ]);
    return {
      ...plain(record),
      projects: await withProjectChildren(projects),
      payments: payments.map(plain),
    };
  }
  return plain(record);
}

export async function createRecord(resource, input, context = {}) {
  const Model = getModel(resource);
  const payload = await validateMongoRecord(resource, input);

  if (resource === "projects") payload.userId = context.userId;

  if (resource === "payments") {
    const payment = await createPayment(Model, payload);
    try {
      await notifyProjectOwner(payload.projectId, {
        title: "Payment received",
        message: `A payment of ${new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 0,
        }).format(payload.amount)} was recorded.`,
        type: "Payment Received",
        relatedId: payment.id,
        relatedModel: "Payment",
        eventKey: `payment-received:${payment.id}`,
      });
    } catch (error) {
      console.error("Payment was saved, but its notification could not be created.", error);
    }
    return payment;
  }

  const record = await Model.create(payload);
  if (resource === "tasks") {
    await recalculateProjectProgress(record.projectId);
  }
  return plain(record);
}

async function recalculateProjectProgress(projectId) {
  const [totalTasks, completedTasks] = await Promise.all([
    Task.countDocuments({ projectId }),
    Task.countDocuments({ projectId, status: "Completed" }),
  ]);
  const progress = totalTasks
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;
  await Project.updateOne({ _id: projectId }, { $set: { progress } });
}

async function reservePaymentBalance(projectId, amount) {
  const project = await Project.findOneAndUpdate(
    {
      _id: projectId,
      $expr: {
        $lte: [
          { $add: [{ $ifNull: ["$paidTotal", 0] }, amount] },
          "$agreedPayment",
        ],
      },
    },
    { $inc: { paidTotal: amount } },
    { new: true },
  );
  if (project) return project;
  const exists = await Project.exists({ _id: projectId });
  if (!exists) throw new ApiError("Project not found.", 404);
  throw new ApiError("Payment amount exceeds the remaining agreed project balance.");
}

async function releasePaymentBalance(projectId, amount) {
  if (!amount) return;
  const result = await Project.updateOne(
    {
      _id: projectId,
      $expr: { $gte: [{ $ifNull: ["$paidTotal", 0] }, amount] },
    },
    { $inc: { paidTotal: -amount } },
  );
  if (!result.modifiedCount) {
    throw new ApiError("Project payment totals could not be reconciled.", 409);
  }
}

async function createPayment(Model, payload) {
  await reservePaymentBalance(payload.projectId, payload.amount);
  try {
    const payment = await Model.create(payload);
    return plain(payment);
  } catch (error) {
    await releasePaymentBalance(payload.projectId, payload.amount);
    throw error;
  }
}

export async function updateRecord(resource, id, input) {
  assertObjectId(id);
  const Model = getModel(resource);
  const existing = await Model.findById(id);
  if (!existing) return null;
  const oldProjectId = existing.projectId?.toString();
  const oldDeliverableStatus = resource === "deliverables" ? existing.status : "";
  const payload = await validateMongoRecord(resource, input, existing);

  if (resource === "clients" && payload.email !== existing.email) {
    const duplicate = await Client.exists({
      email: payload.email,
      _id: { $ne: existing._id },
    });
    if (duplicate) throw new ApiError("A client with this email already exists.", 409);
  }
  if (resource === "projects") {
    const paid = Number(existing.paidTotal) || 0;
    if (payload.agreedPayment < paid) {
      throw new ApiError("Agreed payment cannot be less than payments already received.");
    }
  }

  if (resource === "payments") {
    return updatePayment(existing, payload);
  }

  Object.assign(existing, payload);
  await existing.save();
  if (resource === "tasks") {
    const newProjectId = existing.projectId.toString();
    await recalculateProjectProgress(oldProjectId);
    if (newProjectId !== oldProjectId) {
      await recalculateProjectProgress(newProjectId);
    }
  }
  if (
    resource === "deliverables" &&
    oldDeliverableStatus !== existing.status &&
    ["Approved", "Revision Required"].includes(existing.status)
  ) {
    try {
      await notifyProjectOwner(existing.projectId, {
        title: existing.status === "Approved" ? "Deliverable approved" : "Revision requested",
        message: `${existing.title} was marked ${existing.status.toLowerCase()}.`,
        type: "Deliverable Update",
        relatedId: existing._id,
        relatedModel: "Deliverable",
        eventKey: `deliverable-status:${existing._id}:${existing.status}:${existing.updatedAt.getTime()}`,
      });
    } catch (error) {
      console.error("Deliverable was updated, but its notification could not be created.", error);
    }
  }
  return plain(existing);
}

async function updatePayment(existing, payload) {
  const currentProjectId = existing.projectId.toString();
  const nextProjectId = payload.projectId.toString();
  const oldAmount = Number(existing.amount);
  const newAmount = Number(payload.amount);

  if (currentProjectId === nextProjectId) {
    const delta = newAmount - oldAmount;
    if (delta > 0) await reservePaymentBalance(nextProjectId, delta);
    else if (delta < 0) await releasePaymentBalance(currentProjectId, -delta);
  } else {
    await reservePaymentBalance(nextProjectId, newAmount);
    try {
      await releasePaymentBalance(currentProjectId, oldAmount);
    } catch (error) {
      await releasePaymentBalance(nextProjectId, newAmount);
      throw error;
    }
  }

  try {
    Object.assign(existing, payload);
    await existing.save();
    return plain(existing);
  } catch (error) {
    if (currentProjectId === nextProjectId) {
      const delta = newAmount - oldAmount;
      if (delta > 0) await releasePaymentBalance(nextProjectId, delta);
      else if (delta < 0) await reservePaymentBalance(currentProjectId, -delta);
    } else {
      await reservePaymentBalance(currentProjectId, oldAmount);
      await releasePaymentBalance(nextProjectId, newAmount);
    }
    throw error;
  }
}

export async function deleteRecord(resource, id) {
  assertObjectId(id);
  const Model = getModel(resource);
  const record = await Model.findById(id);
  if (!record) return null;

  if (resource === "clients") {
    const hasProjects = await Project.exists({ clientId: record._id });
    if (hasProjects) {
      throw new ApiError(
        "Client cannot be deleted while projects are associated with them.",
        409,
      );
    }
  }

  if (resource === "projects") {
    await Promise.all([
      Task.deleteMany({ projectId: record._id }),
      Milestone.deleteMany({ projectId: record._id }),
      Deliverable.deleteMany({ projectId: record._id }),
      Payment.deleteMany({ projectId: record._id }),
    ]);
  }

  if (resource === "payments") {
    await releasePaymentBalance(record.projectId, Number(record.amount));
  }

  await record.deleteOne();
  if (resource === "tasks") {
    await recalculateProjectProgress(record.projectId);
  }
  return plain(record);
}

export function isValidObjectId(value) {
  return typeof value === "string" && objectIdPattern.test(value);
}
