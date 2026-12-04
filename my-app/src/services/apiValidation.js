import {
  DELIVERABLE_STATUSES,
  MILESTONE_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_TYPES,
  PROJECT_PRIORITIES,
  PROJECT_STATUSES,
  TASK_STATUSES,
} from "../constants/projectData";
import { ApiError } from "../lib/api/responses";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^\+?[\d\s().-]{7,20}$/;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const resourceNames = {
  clients: "Client",
  projects: "Project",
  tasks: "Task",
  milestones: "Milestone",
  deliverables: "Deliverable",
  payments: "Payment",
};

function isValidDate(value) {
  if (typeof value !== "string" || !datePattern.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function requiredString(value, label) {
  if (typeof value !== "string" || !value.trim()) {
    throw new ApiError(`${label} is required.`);
  }
  return value.trim();
}

function requiredDate(value, label) {
  if (!isValidDate(value)) {
    throw new ApiError(`${label} must be a valid date in YYYY-MM-DD format.`);
  }
  return value;
}

function requiredEnum(value, values, label) {
  if (!values.includes(value)) {
    throw new ApiError(`${label} must be one of: ${values.join(", ")}.`);
  }
  return value;
}

function optionalString(value, label) {
  if (value === undefined || value === null) return "";
  if (typeof value !== "string") {
    throw new ApiError(`${label} must be a string.`);
  }
  return value.trim();
}

function requiredPositiveNumber(value, label) {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) {
    throw new ApiError(`${label} must be a number greater than zero.`);
  }
  return number;
}

function nonNegativeNumber(value, label) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) {
    throw new ApiError(`${label} must be a valid non-negative number.`);
  }
  return number;
}

function optionalArray(value, label) {
  if (value === undefined) return undefined;
  if (!Array.isArray(value)) throw new ApiError(`${label} must be an array.`);
  return value;
}

export function validateRecord(resource, input, existing = {}, context = {}) {
  const data = { ...existing, ...input };
  const now = new Date().toISOString();
  const createdAt = existing.createdAt || data.createdAt || now;

  switch (resource) {
    case "clients": {
      const name = requiredString(data.name, "Client name");
      const email = requiredString(data.email, "Client email").toLowerCase();
      if (!emailPattern.test(email)) throw new ApiError("Client email must be valid.");
      const phone = requiredString(data.phone, "Client phone number");
      if (!phonePattern.test(phone) || phone.replace(/\D/g, "").length < 7) {
        throw new ApiError("Client phone number must be valid.");
      }
      if (!["Active", "Inactive"].includes(data.status || "Active")) {
        throw new ApiError("Client status must be Active or Inactive.");
      }
      return {
        ...data,
        name,
        email,
        phone,
        company: requiredString(data.company, "Company name"),
        address: optionalString(data.address, "Address"),
        status: data.status || "Active",
        notes: optionalString(data.notes, "Notes"),
        createdAt,
      };
    }
    case "projects": {
      const title = requiredString(data.title, "Project title");
      const clientId = requiredString(data.clientId, "Client ID");
      if (!context.clientExists(clientId)) {
        throw new ApiError("Client ID does not match an existing client.");
      }
      const startDate = requiredDate(data.startDate, "Start date");
      const deadline = requiredDate(data.deadline, "Deadline");
      if (deadline < startDate) {
        throw new ApiError("Deadline cannot be before the start date.");
      }
      return {
        ...data,
        title,
        description: requiredString(data.description, "Project description"),
        clientId,
        budget: requiredPositiveNumber(data.budget, "Project budget"),
        agreedPayment: nonNegativeNumber(data.agreedPayment ?? 0, "Agreed payment"),
        startDate,
        deadline,
        status: requiredEnum(data.status || "Planning", PROJECT_STATUSES, "Project status"),
        priority: requiredEnum(data.priority || "Medium", PROJECT_PRIORITIES, "Project priority"),
        progress: Number.isFinite(Number(data.progress)) ? Number(data.progress) : 0,
        tasks: optionalArray(data.tasks, "Tasks") ?? existing.tasks ?? [],
        milestones: optionalArray(data.milestones, "Milestones") ?? existing.milestones ?? [],
        deliverables: optionalArray(data.deliverables, "Deliverables") ?? existing.deliverables ?? [],
        payments: optionalArray(data.payments, "Payments") ?? existing.payments ?? [],
        createdAt,
        updatedAt: now,
      };
    }
    case "tasks": {
      const projectId = requiredString(data.projectId, "Project ID");
      if (!context.projectExists(projectId)) {
        throw new ApiError("Project ID does not match an existing project.");
      }
      return {
        ...data,
        title: requiredString(data.title, "Task title"),
        description: requiredString(data.description, "Task description"),
        projectId,
        dueDate: requiredDate(data.dueDate, "Due date"),
        priority: requiredEnum(data.priority, PROJECT_PRIORITIES, "Task priority"),
        status: requiredEnum(data.status, TASK_STATUSES, "Task status"),
        createdAt,
        updatedAt: now,
      };
    }
    case "milestones": {
      const projectId = requiredString(data.projectId, "Project ID");
      if (!context.projectExists(projectId)) {
        throw new ApiError("Project ID does not match an existing project.");
      }
      return {
        ...data,
        title: requiredString(data.title, "Milestone title"),
        description: requiredString(data.description, "Milestone description"),
        projectId,
        targetDate: requiredDate(data.targetDate, "Target date"),
        status: requiredEnum(data.status || "Pending", MILESTONE_STATUSES, "Milestone status"),
        createdAt,
        updatedAt: now,
      };
    }
    case "deliverables": {
      const projectId = requiredString(data.projectId, "Project ID");
      if (!context.projectExists(projectId)) {
        throw new ApiError("Project ID does not match an existing project.");
      }
      return {
        ...data,
        title: requiredString(data.title, "Deliverable title"),
        description: requiredString(data.description, "Deliverable description"),
        projectId,
        submissionDate: requiredDate(data.submissionDate, "Submission date"),
        status: requiredEnum(data.status || "Pending", DELIVERABLE_STATUSES, "Deliverable status"),
        attachments: optionalArray(data.attachments, "Attachments") ?? existing.attachments ?? [],
        externalLinks: optionalArray(data.externalLinks, "External links") ?? existing.externalLinks ?? [],
        history: optionalArray(data.history, "History") ?? existing.history ?? [],
        createdAt,
        updatedAt: now,
      };
    }
    case "payments": {
      const projectId = requiredString(data.projectId, "Project ID");
      const project = context.getProject(projectId);
      if (!project) throw new ApiError("Project ID does not match an existing project.");
      const paymentDate = requiredDate(data.paymentDate, "Payment date");
      const amount = requiredPositiveNumber(data.amount, "Payment amount");
      const paymentType = requiredEnum(data.paymentType, PAYMENT_TYPES, "Payment type");
      const paymentMethod = requiredEnum(data.paymentMethod, PAYMENT_METHODS, "Payment method");
      const alreadyPaid = (project.payments || []).reduce(
        (total, payment) =>
          total + (payment.id === existing.id ? 0 : Number(payment.amount) || 0),
        0,
      );
      const remaining = Math.max(Number(project.agreedPayment) - alreadyPaid, 0);
      if (amount > remaining) {
        throw new ApiError(
          `Payment amount cannot exceed the remaining agreed balance of ${remaining}.`,
        );
      }
      return {
        ...data,
        projectId,
        clientId: project.clientId,
        amount,
        paymentDate,
        paymentType,
        paymentMethod,
        transactionReference: optionalString(data.transactionReference, "Transaction reference"),
        notes: optionalString(data.notes, "Notes"),
        createdAt,
      };
    }
    default:
      throw new ApiError(`Unsupported API resource: ${resource}.`, 404);
  }
}

export function resourceName(resource) {
  return resourceNames[resource] || "Record";
}
