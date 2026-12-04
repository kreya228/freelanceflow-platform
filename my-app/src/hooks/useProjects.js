"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import {
  INITIAL_PROJECTS,
  PROJECT_PRIORITIES,
  PROJECT_STATUSES,
  PROJECT_STORAGE_KEY,
} from "../constants/projectData";
import { calculateProjectProgress } from "../lib/taskUtils";

const PROJECTS_UPDATED_EVENT = "freelanceflow:projects-updated";
const STORAGE_ERROR_PREFIX = "\u0000storage-error:";
const EMPTY_STORAGE_SNAPSHOT = "\u0000empty";

function isProjectList(value) {
  return (
    Array.isArray(value) &&
    value.every(
      (project) =>
        project &&
        typeof project.id === "string" &&
        typeof project.title === "string" &&
        typeof project.description === "string" &&
        typeof project.clientId === "string" &&
        Number.isFinite(project.budget) &&
        Number.isFinite(project.agreedPayment) &&
        typeof project.startDate === "string" &&
        typeof project.deadline === "string" &&
        PROJECT_STATUSES.includes(project.status) &&
        PROJECT_PRIORITIES.includes(project.priority) &&
        Number.isFinite(project.progress),
    )
  );
}

function getSnapshot() {
  try {
    return (
      window.localStorage.getItem(PROJECT_STORAGE_KEY) ?? EMPTY_STORAGE_SNAPSHOT
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Storage is unavailable.";
    return `${STORAGE_ERROR_PREFIX}${message}`;
  }
}

function getServerSnapshot() {
  return null;
}

function normalizeProject(project) {
  const tasks = Array.isArray(project.tasks)
    ? project.tasks.map((task) => ({
        ...task,
        projectId: project.id,
        description: task.description || task.title,
        status: task.status === "Pending" ? "To Do" : task.status,
        createdAt: task.createdAt || project.createdAt,
      }))
    : [];
  const legacyDeliverableStatuses = {
    Delivered: "Approved",
    "Ready for review": "Submitted",
    "In progress": "Pending",
    Upcoming: "Pending",
  };
  const deliverables = Array.isArray(project.deliverables)
    ? project.deliverables.map((deliverable, index) => {
        const createdAt = deliverable.createdAt || project.createdAt;
        const status =
          legacyDeliverableStatuses[deliverable.status] ||
          deliverable.status ||
          "Pending";
        const history = Array.isArray(deliverable.history)
          ? deliverable.history
          : [
              {
                id: `${deliverable.id}-history-created`,
                action: "created",
                status: "Pending",
                message: "Deliverable created.",
                date: createdAt,
              },
              ...(status === "Pending"
                ? []
                : [
                    {
                      id: `${deliverable.id}-history-status`,
                      action: "status",
                      status,
                      message: `Status changed to ${status}.`,
                      date: createdAt,
                    },
                  ]),
            ];
        return {
          ...deliverable,
          id: deliverable.id || `${project.id}-deliverable-${index + 1}`,
          projectId: project.id,
          description:
            deliverable.description || `${deliverable.title} for ${project.title}.`,
          submissionDate:
            deliverable.submissionDate || deliverable.dueDate || project.deadline,
          status: ["Pending", "Submitted", "Approved", "Revision Required"].includes(
            status,
          )
            ? status
            : "Pending",
          attachments: Array.isArray(deliverable.attachments)
            ? deliverable.attachments
            : [],
          externalLinks: Array.isArray(deliverable.externalLinks)
            ? deliverable.externalLinks
            : [],
          history,
          createdAt,
          updatedAt: deliverable.updatedAt || createdAt,
        };
      })
    : [];
  const payments = Array.isArray(project.payments)
    ? project.payments.map((payment, index) => {
        const paymentDate = payment.paymentDate || payment.date || project.createdAt;
        const amount = Number(payment.amount) || 0;
        return {
          ...payment,
          id: payment.id || `${project.id}-payment-${index + 1}`,
          projectId: project.id,
          clientId: project.clientId,
          amount,
          paymentDate: paymentDate.slice(0, 10),
          paymentType:
            payment.paymentType ||
            (amount >= project.agreedPayment
              ? "Final"
              : index === 0
                ? "Advance"
                : "Partial"),
          paymentMethod:
            payment.paymentMethod ||
            (payment.method || "Other")
              .toLowerCase()
              .replace(/\b\w/g, (letter) => letter.toUpperCase()),
          transactionReference: payment.transactionReference || "",
          notes: payment.notes || payment.description || "",
          createdAt: payment.createdAt || paymentDate,
          status: "Received",
        };
      })
    : [];

  return {
    ...project,
    tasks,
    milestones: Array.isArray(project.milestones) ? project.milestones : [],
    deliverables,
    payments,
    progress: calculateProjectProgress({ tasks }),
  };
}

function subscribe(callback) {
  window.addEventListener("storage", callback);
  window.addEventListener(PROJECTS_UPDATED_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(PROJECTS_UPDATED_EVENT, callback);
  };
}

export default function useProjects() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [writeError, setWriteError] = useState("");

  const storedState = useMemo(() => {
    if (snapshot === null || snapshot === EMPTY_STORAGE_SNAPSHOT) {
      return { projects: INITIAL_PROJECTS, error: "" };
    }

    if (snapshot.startsWith(STORAGE_ERROR_PREFIX)) {
      return {
        projects: INITIAL_PROJECTS,
        error: "Browser storage is unavailable. Project changes cannot be saved.",
      };
    }

    try {
      const projects = JSON.parse(snapshot);
      if (!isProjectList(projects)) {
        throw new Error("Saved project data does not have the expected format.");
      }
      return { projects: projects.map(normalizeProject), error: "" };
    } catch (error) {
      console.error("Unable to read FreelanceFlow project data from localStorage.", error);
      return {
        projects: INITIAL_PROJECTS,
        error: "Saved project data could not be loaded. Changes may replace invalid saved data.",
      };
    }
  }, [snapshot]);

  const setProjects = useCallback(
    (update) => {
      const nextProjects =
        typeof update === "function" ? update(storedState.projects) : update;

      try {
        if (!isProjectList(nextProjects)) {
          throw new Error("Project updates must contain valid project records.");
        }

        window.localStorage.setItem(
          PROJECT_STORAGE_KEY,
          JSON.stringify(nextProjects),
        );
        window.dispatchEvent(new Event(PROJECTS_UPDATED_EVENT));
        setWriteError("");
        return true;
      } catch (error) {
        console.error("Unable to save FreelanceFlow project data to localStorage.", error);
        setWriteError(
          "Project changes could not be saved in this browser. Check your storage settings.",
        );
        return false;
      }
    },
    [storedState.projects],
  );

  return {
    projects: storedState.projects,
    setProjects,
    ready: snapshot !== null,
    storageError: storedState.error || writeError,
  };
}
