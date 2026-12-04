"use client";

import { useCallback } from "react";
import { DELIVERABLE_STATUSES } from "../constants/projectData";
import useProjects from "./useProjects";
import {
  removeDeliverableFile,
  saveDeliverableFile,
} from "../lib/deliverableFiles";

function createDeliverableId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return `deliverable-${crypto.randomUUID()}`;
  }
  return `deliverable-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function historyEntry(action, message, status, date) {
  return {
    id: `history-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    action,
    message,
    status,
    date,
  };
}

async function removeFilesSafely(files) {
  const results = await Promise.allSettled(
    files.map((file) => removeDeliverableFile(file.id)),
  );
  const failures = results.filter((result) => result.status === "rejected");
  if (failures.length) {
    failures.forEach((result) =>
      console.error("Unable to remove a deliverable attachment from IndexedDB.", result.reason),
    );
    return "Some stored file data could not be removed from this browser.";
  }
  return "";
}

export default function useDeliverables() {
  const { projects, setProjects, ready, storageError } = useProjects();

  const saveDeliverable = useCallback(
    async (values, existing = null) => {
      const newAttachments = [];
      try {
        for (const file of values.files || []) {
          newAttachments.push(await saveDeliverableFile(file));
        }
      } catch (error) {
        await removeFilesSafely(newAttachments);
        console.error("Unable to store a deliverable attachment.", error);
        throw new Error(
          error instanceof Error
            ? `The attachment could not be stored: ${error.message}`
            : "The attachment could not be stored.",
        );
      }

      const now = new Date().toISOString();
      const id = existing?.id || createDeliverableId();
      const attachments = [...(values.attachments || []), ...newAttachments];
      const deliverable = {
        id,
        title: values.title,
        description: values.description,
        projectId: values.projectId,
        submissionDate: values.submissionDate,
        status: existing?.status || "Pending",
        attachments,
        externalLinks: values.externalLinks || [],
        history: existing
          ? [
              ...(existing.history || []),
              historyEntry(
                "updated",
                "Deliverable details updated.",
                existing.status,
                now,
              ),
            ]
          : [historyEntry("created", "Deliverable created.", "Pending", now)],
        createdAt: existing?.createdAt || now,
        updatedAt: now,
      };

      const saved = setProjects((current) =>
        current.map((project) => {
          const currentDeliverables = Array.isArray(project.deliverables)
            ? project.deliverables
            : [];
          const containsExisting = currentDeliverables.some(
            (item) => item.id === id,
          );
          if (!containsExisting && project.id !== deliverable.projectId) {
            return project;
          }
          const nextDeliverables = currentDeliverables.filter(
            (item) => item.id !== id,
          );
          if (project.id === deliverable.projectId) {
            nextDeliverables.unshift(deliverable);
          }
          return { ...project, deliverables: nextDeliverables };
        }),
      );

      if (!saved) {
        await removeFilesSafely(newAttachments);
        return {
          ok: false,
          error: "The deliverable could not be saved to browser storage.",
        };
      }

      const retainedIds = new Set(attachments.map((file) => file.id));
      const removedFiles = (existing?.attachments || []).filter(
        (file) => !retainedIds.has(file.id),
      );
      const cleanupError = await removeFilesSafely(removedFiles);

      return { ok: true, deliverable, cleanupError };
    },
    [setProjects],
  );

  const updateStatus = useCallback(
    (id, status) => {
      if (!DELIVERABLE_STATUSES.includes(status)) {
        return { ok: false, error: "Choose a valid deliverable status." };
      }
      const now = new Date().toISOString();
      let found = false;
      const saved = setProjects((current) =>
        current.map((project) => {
          if (!project.deliverables?.some((item) => item.id === id)) {
            return project;
          }
          found = true;
          return {
            ...project,
            deliverables: project.deliverables.map((item) =>
              item.id === id
                ? {
                    ...item,
                    status,
                    updatedAt: now,
                    history: [
                      ...(item.history || []),
                      historyEntry(
                        "status",
                        `Status changed to ${status}.`,
                        status,
                        now,
                      ),
                    ],
                  }
                : item,
            ),
          };
        }),
      );
      if (!saved) {
        return { ok: false, error: "The status change could not be saved." };
      }
      if (!found) {
        return { ok: false, error: "This deliverable could not be found." };
      }
      return { ok: true };
    },
    [setProjects],
  );

  const deleteDeliverable = useCallback(
    async (id) => {
      const existing = projects
        .flatMap((project) => project.deliverables || [])
        .find((item) => item.id === id);
      if (!existing) {
        return { ok: false, error: "This deliverable could not be found." };
      }

      const saved = setProjects((current) =>
        current.map((project) => ({
          ...project,
          deliverables: (project.deliverables || []).filter(
            (item) => item.id !== id,
          ),
        })),
      );
      if (!saved) {
        return { ok: false, error: "The deliverable could not be deleted." };
      }

      const cleanupError = await removeFilesSafely(existing.attachments || []);
      return { ok: true, cleanupError };
    },
    [projects, setProjects],
  );

  return {
    projects,
    ready,
    storageError,
    saveDeliverable,
    updateStatus,
    deleteDeliverable,
  };
}
