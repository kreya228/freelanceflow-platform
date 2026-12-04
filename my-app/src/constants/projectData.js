const projectSeeds = [
  ["project-01", "E-commerce Website", "Build an online shopping experience with a refined product catalog and checkout.", "client-01", 45000, 40000, "2026-12-01", "2026-12-15", "In Progress", "High", 65],
  ["project-02", "Portfolio Website", "Create a polished portfolio that showcases recent work and client testimonials.", "client-02", 25000, 22000, "2026-11-28", "2026-12-20", "Planning", "Medium", 20],
  ["project-03", "Mobile Application", "Design and deliver a companion mobile app for existing customers.", "client-03", 80000, 70000, "2026-11-20", "2026-12-25", "On Hold", "High", 40],
  ["project-04", "CRM Product Landing Page", "Create a conversion-focused launch page for a new CRM product.", "client-04", 38000, 35000, "2026-10-12", "2026-12-18", "In Progress", "Urgent", 72],
  ["project-05", "Festival Campaign Microsite", "Build a short-term campaign site with event details and registration.", "client-05", 32000, 30000, "2026-10-18", "2026-12-22", "In Progress", "High", 58],
  ["project-06", "SaaS Onboarding Redesign", "Improve the onboarding journey for new software customers.", "client-06", 56000, 52000, "2026-09-22", "2026-12-28", "In Progress", "Medium", 81],
  ["project-07", "Coffee Subscription Store", "Design a subscription storefront for a growing independent coffee brand.", "client-10", 62000, 58000, "2026-10-05", "2026-12-29", "In Progress", "High", 48],
  ["project-08", "Investor Presentation", "Create a concise investor presentation and supporting visual system.", "client-15", 28000, 26000, "2026-11-01", "2026-12-12", "In Progress", "Urgent", 88],
  ["project-09", "Product Catalog Refresh", "Refresh product pages and catalog layouts across key collections.", "client-12", 42000, 39000, "2026-10-20", "2026-12-24", "In Progress", "Medium", 61],
  ["project-10", "Studio Website", "Develop a responsive agency website with a modular case-study library.", "client-04", 52000, 48000, "2026-09-15", "2026-12-30", "In Progress", "Low", 74],
  ["project-11", "Fitness App Dashboard", "Plan an intuitive progress dashboard for a fitness mobile app.", "client-07", 36000, 33000, "2026-12-03", "2027-01-20", "Planning", "Medium", 10],
  ["project-12", "Little Fern Brand Guide", "Document the visual identity, typography, and packaging direction.", "client-18", 29000, 27000, "2026-12-02", "2027-01-12", "Planning", "Low", 15],
  ["project-13", "Coastline Travel Blog", "Create a flexible editorial experience for travel stories and guides.", "client-17", 44000, 41000, "2026-12-01", "2027-02-02", "Planning", "High", 25],
  ["project-14", "Community Portal", "Design a member portal with event listings and a resource library.", "client-11", 68000, 64000, "2026-10-10", "2027-01-10", "On Hold", "Low", 35],
  ["project-15", "Product Launch Campaign", "Deliver launch creative and a coordinated set of digital assets.", "client-05", 34000, 32000, "2026-05-04", "2026-08-20", "Completed", "High", 100],
  ["project-16", "Client Portal Interface", "Design a secure-feeling customer portal and account overview.", "client-01", 51000, 48000, "2026-04-12", "2026-09-02", "Completed", "Medium", 100],
  ["project-17", "Event Booking Website", "Build an event discovery and booking experience for local venues.", "client-07", 74000, 70000, "2026-03-08", "2026-08-14", "Completed", "High", 100],
  ["project-18", "Real Estate Website Refresh", "Modernize property discovery pages and agent profile layouts.", "client-09", 59000, 55000, "2026-02-16", "2026-07-26", "Completed", "Medium", 100],
  ["project-19", "Digital Magazine Layout", "Create a reusable editorial system for a quarterly digital magazine.", "client-08", 31000, 29000, "2026-03-20", "2026-06-30", "Completed", "Low", 100],
  ["project-20", "Wellness App Prototype", "Prototype key user journeys for an upcoming wellness app.", "client-14", 48000, 45000, "2026-01-12", "2026-06-12", "Completed", "High", 100],
  ["project-21", "Recipe Discovery Platform", "Build a searchable recipe site with a friendly editorial feel.", "client-10", 64000, 60000, "2026-01-20", "2026-05-30", "Completed", "Medium", 100],
  ["project-22", "Email Template System", "Deliver a flexible email component library for campaign production.", "client-16", 26000, 24000, "2026-02-02", "2026-05-04", "Completed", "Low", 100],
  ["project-23", "Local Marketplace MVP", "Design the first release of a neighborhood makers marketplace.", "client-13", 82000, 76000, "2026-01-05", "2026-04-28", "Completed", "Urgent", 100],
  ["project-24", "Social Listening Dashboard", "Create an analytics dashboard concept for brand monitoring.", "client-06", 47000, 42000, "2026-03-12", "2026-04-18", "Cancelled", "Low", 25],
  ["project-25", "Photography Portfolio", "Build a visual portfolio for a travel and lifestyle photographer.", "client-08", 33000, 30000, "2026-02-18", "2026-04-05", "Cancelled", "Medium", 10],
];

const taskTitles = [
  "Confirm project scope",
  "Prepare initial concepts",
  "Review client feedback",
  "Complete final handoff",
];

function getTaskStatuses(projectStatus, projectIndex) {
  if (projectStatus === "Completed") return ["Completed"];
  if (projectStatus === "Cancelled") return ["To Do"];
  if (projectStatus === "Planning" || projectStatus === "On Hold") {
    return ["To Do", "To Do"];
  }
  if (projectIndex === 0) {
    return ["Completed", "In Progress", "In Progress", "To Do"];
  }
  if (projectIndex === 3) {
    return ["Completed", "In Progress", "In Progress"];
  }
  if (projectIndex >= 4 && projectIndex <= 7) {
    return ["Completed", "In Progress", "To Do"];
  }
  return ["In Progress", "In Progress", "To Do"];
}

function createTasks(projectId, projectTitle, projectIndex, firstToDoIndex) {
  let toDoIndex = firstToDoIndex;

  return getTaskStatuses(projectSeeds[projectIndex][8], projectIndex).map(
    (status, index) => {
      let dueDate = "2026-12-15";
      if (status === "Completed") {
        dueDate = "2026-11-30";
      } else if (status === "In Progress") {
        dueDate = `2026-12-${String(8 + ((projectIndex + index) % 12)).padStart(2, "0")}`;
      } else if (toDoIndex < 5) {
        dueDate = "2026-12-02";
        toDoIndex += 1;
      } else {
        dueDate = `2026-12-${String(10 + ((toDoIndex - 5) % 18)).padStart(2, "0")}`;
        toDoIndex += 1;
      }

      return {
        id: `${projectId}-task-${index + 1}`,
        title: `${projectTitle}: ${taskTitles[index]}`,
        description: `${taskTitles[index]} for ${projectTitle}.`,
        projectId,
        dueDate,
        priority: index === 0 ? "High" : "Medium",
        status,
        createdAt: new Date(
          Date.UTC(2026, 10, 4 + projectIndex * 2 + index),
        ).toISOString(),
      };
    },
  );
}

function createPayments(projectId, clientId, agreedPayment, status, createdAt) {
  const ratio = {
    Planning: 0,
    "In Progress": 0.4,
    "On Hold": 0.25,
    Completed: 1,
    Cancelled: 0.15,
  }[status];

  if (!ratio) return [];

  const received = Math.round((agreedPayment * ratio) / 1000) * 1000;
  return [
    {
      id: `${projectId}-payment-1`,
      projectId,
      clientId,
      amount: received,
      paymentDate: createdAt.slice(0, 10),
      paymentType:
        status === "Completed" ? "Final" : ratio <= 0.25 ? "Advance" : "Partial",
      paymentMethod: status === "Completed" ? "Bank Transfer" : "UPI",
      transactionReference: `${projectId.toUpperCase()}-TXN-01`,
      notes: "Sample project milestone payment.",
      createdAt,
      description: "Project milestone payment",
      method: "Bank transfer",
      status: "Received",
      date: createdAt,
    },
  ];
}

function createDeliverable(
  projectId,
  title,
  description,
  submissionDate,
  status,
  createdAt,
  index,
) {
  const history = [
    {
      id: `${projectId}-deliverable-${index}-history-created`,
      action: "created",
      status: "Pending",
      message: "Deliverable created.",
      date: createdAt,
    },
  ];

  if (status !== "Pending") {
    history.push({
      id: `${projectId}-deliverable-${index}-history-status`,
      action: "status",
      status,
      message: `Status changed to ${status}.`,
      date: createdAt,
    });
  }

  return {
    id: `${projectId}-deliverable-${index}`,
    title,
    description,
    projectId,
    submissionDate,
    status,
    attachments: [],
    externalLinks: [],
    history,
    createdAt,
    updatedAt: createdAt,
  };
}

function createDeliverables(projectId, projectTitle, status, progress, dates, createdAt) {
  const [conceptsDate, handoffDate] = dates;
  const conceptsStatus =
    status === "Completed" ? "Approved" : progress > 0 ? "Submitted" : "Pending";
  const handoffStatus = status === "Completed" ? "Approved" : "Pending";

  return [
    createDeliverable(
      projectId,
      "Initial project concepts",
      `First-round concepts and direction for ${projectTitle}.`,
      conceptsDate,
      conceptsStatus,
      createdAt,
      1,
    ),
    createDeliverable(
      projectId,
      "Final project handoff",
      `Production-ready files and handoff materials for ${projectTitle}.`,
      handoffDate,
      handoffStatus,
      createdAt,
      2,
    ),
  ];
}

function createProject(seed, index, firstToDoIndex) {
  const [
    id,
    title,
    description,
    clientId,
    budget,
    agreedPayment,
    startDate,
    deadline,
    status,
    priority,
  ] = seed;
  const createdAt = new Date(Date.UTC(2026, index % 12, 2 + index)).toISOString();
  const tasks = createTasks(id, title, index, firstToDoIndex);
  const progress = tasks.length
    ? Math.round(
        (tasks.filter((task) => task.status === "Completed").length /
          tasks.length) *
          100,
      )
    : 0;
  const payments = createPayments(id, clientId, agreedPayment, status, createdAt);
  const taskDueDate = new Date(
    new Date(`${deadline}T00:00:00.000Z`).getTime() - 3 * 24 * 60 * 60 * 1000,
  ).toISOString();

  const activity = [
    {
      id: `${id}-activity-created`,
      type: "created",
      message: "Project was created.",
      date: createdAt,
    },
  ];

  if (status !== "Planning") {
    activity.push({
      id: `${id}-activity-status`,
      type: "status",
      message: `Project status is ${status}.`,
      date: createdAt,
    });
  }
  if (tasks.some((task) => task.status === "Completed")) {
    activity.push({
      id: `${id}-activity-task`,
      type: "task",
      message: "A project task was completed.",
      date: createdAt,
    });
  }
  if (payments.length) {
    activity.push({
      id: `${id}-activity-payment`,
      type: "payment",
      message: `A payment of ₹${payments[0].amount.toLocaleString("en-IN")} was received.`,
      date: createdAt,
    });
  }

  const milestones =
    index % 3 === 0
      ? [
          {
            id: `${id}-milestone-1`,
            title: "Project kickoff",
            description: "Confirm the scope and project direction.",
            projectId: id,
            targetDate: startDate,
            status: index === 0 ? "Completed" : "Pending",
            createdAt,
          },
        ]
      : [];

  return {
    id,
    title,
    description,
    clientId,
    budget,
    agreedPayment,
    startDate,
    deadline,
    status,
    priority,
    progress,
    createdAt,
    tasks,
    milestones,
    deliverables: createDeliverables(
      id,
      title,
      status,
      progress,
      [taskDueDate.slice(0, 10), deadline],
      createdAt,
    ),
    payments,
    activity,
  };
}

export const PROJECT_STORAGE_KEY = "freelanceflow-projects-v1";

export const PROJECT_STATUSES = [
  "Planning",
  "In Progress",
  "On Hold",
  "Completed",
  "Cancelled",
];

export const PROJECT_PRIORITIES = ["Low", "Medium", "High", "Urgent"];
export const TASK_STATUSES = ["To Do", "In Progress", "Completed"];
export const MILESTONE_STATUSES = ["Pending", "Completed"];
export const DELIVERABLE_STATUSES = [
  "Pending",
  "Submitted",
  "Approved",
  "Revision Required",
];
export const PAYMENT_TYPES = ["Advance", "Partial", "Final"];
export const PAYMENT_METHODS = ["Cash", "Bank Transfer", "UPI", "Other"];

function createInitialProjects() {
  let toDoCount = 0;
  return projectSeeds.map((seed, index) => {
    const project = createProject(seed, index, toDoCount);
    toDoCount += project.tasks.filter((task) => task.status === "To Do").length;
    return project;
  });
}

export const INITIAL_PROJECTS = createInitialProjects();
