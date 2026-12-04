"use client";

import { useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import {
  MILESTONE_STATUSES,
  PROJECT_PRIORITIES,
  TASK_STATUSES,
} from "../../constants/projectData";

const inputClassName =
  "mt-1.5 h-10 w-full rounded-lg border border-[#e7e5ef] bg-white px-3 text-[12px] text-[#323247] outline-none transition placeholder:text-[#b2b1bd] focus:border-violet-400 focus:ring-2 focus:ring-violet-100";

function FormField({ id, label, error, className = "", children }) {
  return (
    <div className={className}>
      <label className="text-[11px] font-medium text-[#55556a]" htmlFor={id}>
        {label}
      </label>
      {children}
      {error && (
        <p className="mt-1 text-[10px] text-rose-600" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

function ModalFrame({ title, description, onClose, children, labelledBy }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#201b34]/45 p-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        aria-labelledby={labelledBy}
        aria-modal="true"
        className="max-h-[min(90vh,820px)] w-full max-w-[620px] overflow-y-auto rounded-2xl bg-white shadow-2xl"
        role="dialog"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-[#f0eff5] bg-white px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-[17px] font-semibold text-[#29283d]" id={labelledBy}>
              {title}
            </h2>
            <p className="mt-1 text-[11px] text-[#85869a]">{description}</p>
          </div>
          <button
            aria-label={`Close ${title.toLowerCase()}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#88889a] transition hover:bg-[#f5f4fa] hover:text-[#45455b]"
            onClick={onClose}
            type="button"
          >
            <X size={17} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

export function TaskFormModal({ task, projects, onClose, onSubmit }) {
  const [values, setValues] = useState(() => ({
    title: task?.title || "",
    description: task?.description || "",
    projectId: task?.projectId || "",
    dueDate: task?.dueDate || "",
    priority: task?.priority || "Medium",
    status: task?.status || "To Do",
  }));
  const [errors, setErrors] = useState({});
  const isEditing = Boolean(task);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!values.title.trim()) nextErrors.title = "Task title is required.";
    if (!values.description.trim()) {
      nextErrors.description = "Task description is required.";
    }
    if (!values.projectId) nextErrors.projectId = "Select a project.";
    if (!values.dueDate) nextErrors.dueDate = "Due date is required.";
    if (!values.priority) nextErrors.priority = "Priority is required.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    onSubmit({
      title: values.title.trim(),
      description: values.description.trim(),
      projectId: values.projectId,
      dueDate: values.dueDate,
      priority: values.priority,
      status: values.status,
    });
  }

  return (
    <ModalFrame
      description={isEditing ? "Update task details and progress." : "Add a task to one of your projects."}
      labelledBy="task-form-title"
      onClose={onClose}
      title={isEditing ? "Edit task" : "Add new task"}
    >
      <form className="space-y-4 px-5 py-5 sm:px-6" noValidate onSubmit={handleSubmit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField className="sm:col-span-2" error={errors.title} id="task-title" label="Task Title *">
            <input
              aria-invalid={Boolean(errors.title)}
              className={inputClassName}
              id="task-title"
              name="title"
              onChange={updateField}
              placeholder="e.g. Homepage UI Design"
              value={values.title}
            />
          </FormField>
          <FormField
            className="sm:col-span-2"
            error={errors.description}
            id="task-description"
            label="Task Description *"
          >
            <textarea
              aria-invalid={Boolean(errors.description)}
              className="mt-1.5 min-h-[82px] w-full resize-y rounded-lg border border-[#e7e5ef] bg-white px-3 py-2.5 text-[12px] text-[#323247] outline-none transition placeholder:text-[#b2b1bd] focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
              id="task-description"
              name="description"
              onChange={updateField}
              placeholder="Describe the work to be completed."
              value={values.description}
            />
          </FormField>
          <FormField error={errors.projectId} id="task-project" label="Project *">
            <select
              aria-invalid={Boolean(errors.projectId)}
              className={inputClassName}
              id="task-project"
              name="projectId"
              onChange={updateField}
              value={values.projectId}
            >
              <option value="">Select a project</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.title}
                </option>
              ))}
            </select>
          </FormField>
          <FormField error={errors.dueDate} id="task-due-date" label="Due Date *">
            <input
              aria-invalid={Boolean(errors.dueDate)}
              className={inputClassName}
              id="task-due-date"
              name="dueDate"
              onChange={updateField}
              type="date"
              value={values.dueDate}
            />
          </FormField>
          <FormField error={errors.priority} id="task-priority" label="Priority *">
            <select
              aria-invalid={Boolean(errors.priority)}
              className={inputClassName}
              id="task-priority"
              name="priority"
              onChange={updateField}
              value={values.priority}
            >
              {PROJECT_PRIORITIES.map((priority) => (
                <option key={priority}>{priority}</option>
              ))}
            </select>
          </FormField>
          <FormField id="task-status" label="Status">
            <select
              className={inputClassName}
              id="task-status"
              name="status"
              onChange={updateField}
              value={values.status}
            >
              {TASK_STATUSES.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </FormField>
        </div>
        <div className="flex justify-end gap-2 border-t border-[#f0eff5] pt-4">
          <button
            className="h-10 rounded-lg border border-[#e7e5ef] px-4 text-[11px] font-semibold text-[#66667b] transition hover:bg-[#f8f7fb]"
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
          <button
            className="h-10 rounded-lg bg-violet-600 px-4 text-[11px] font-semibold text-white shadow-sm shadow-violet-200 transition hover:bg-violet-700"
            type="submit"
          >
            {isEditing ? "Save Changes" : "Add Task"}
          </button>
        </div>
      </form>
    </ModalFrame>
  );
}

export function MilestoneFormModal({ milestone, projects, onClose, onSubmit }) {
  const [values, setValues] = useState(() => ({
    title: milestone?.title || "",
    description: milestone?.description || "",
    projectId: milestone?.projectId || "",
    targetDate: milestone?.targetDate || "",
    status: milestone?.status || "Pending",
  }));
  const [errors, setErrors] = useState({});
  const isEditing = Boolean(milestone);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!values.title.trim()) nextErrors.title = "Milestone title is required.";
    if (!values.description.trim()) {
      nextErrors.description = "Milestone description is required.";
    }
    if (!values.projectId) nextErrors.projectId = "Select a project.";
    if (!values.targetDate) nextErrors.targetDate = "Target date is required.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    onSubmit({
      title: values.title.trim(),
      description: values.description.trim(),
      projectId: values.projectId,
      targetDate: values.targetDate,
      status: values.status,
    });
  }

  return (
    <ModalFrame
      description={isEditing ? "Update this project milestone." : "Define a meaningful project checkpoint."}
      labelledBy="milestone-form-title"
      onClose={onClose}
      title={isEditing ? "Edit milestone" : "Add milestone"}
    >
      <form className="space-y-4 px-5 py-5 sm:px-6" noValidate onSubmit={handleSubmit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField className="sm:col-span-2" error={errors.title} id="milestone-title" label="Milestone Title *">
            <input
              aria-invalid={Boolean(errors.title)}
              className={inputClassName}
              id="milestone-title"
              name="title"
              onChange={updateField}
              placeholder="e.g. Design approval"
              value={values.title}
            />
          </FormField>
          <FormField
            className="sm:col-span-2"
            error={errors.description}
            id="milestone-description"
            label="Description *"
          >
            <textarea
              aria-invalid={Boolean(errors.description)}
              className="mt-1.5 min-h-[82px] w-full resize-y rounded-lg border border-[#e7e5ef] bg-white px-3 py-2.5 text-[12px] text-[#323247] outline-none transition placeholder:text-[#b2b1bd] focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
              id="milestone-description"
              name="description"
              onChange={updateField}
              placeholder="What should be achieved at this checkpoint?"
              value={values.description}
            />
          </FormField>
          <FormField error={errors.projectId} id="milestone-project" label="Project *">
            <select
              aria-invalid={Boolean(errors.projectId)}
              className={inputClassName}
              id="milestone-project"
              name="projectId"
              onChange={updateField}
              value={values.projectId}
            >
              <option value="">Select a project</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.title}
                </option>
              ))}
            </select>
          </FormField>
          <FormField error={errors.targetDate} id="milestone-target-date" label="Target Date *">
            <input
              aria-invalid={Boolean(errors.targetDate)}
              className={inputClassName}
              id="milestone-target-date"
              name="targetDate"
              onChange={updateField}
              type="date"
              value={values.targetDate}
            />
          </FormField>
          <FormField className="sm:col-span-2" id="milestone-status" label="Status">
            <select
              className={inputClassName}
              id="milestone-status"
              name="status"
              onChange={updateField}
              value={values.status}
            >
              {MILESTONE_STATUSES.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </FormField>
        </div>
        <div className="flex justify-end gap-2 border-t border-[#f0eff5] pt-4">
          <button
            className="h-10 rounded-lg border border-[#e7e5ef] px-4 text-[11px] font-semibold text-[#66667b] transition hover:bg-[#f8f7fb]"
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
          <button
            className="h-10 rounded-lg bg-violet-600 px-4 text-[11px] font-semibold text-white shadow-sm shadow-violet-200 transition hover:bg-violet-700"
            type="submit"
          >
            {isEditing ? "Save Changes" : "Add Milestone"}
          </button>
        </div>
      </form>
    </ModalFrame>
  );
}

export function DeleteTaskItemDialog({ itemName, itemType, onCancel, onConfirm }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#201b34]/45 p-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <section
        aria-labelledby="delete-task-item-title"
        aria-modal="true"
        className="w-full max-w-[420px] rounded-2xl bg-white p-6 shadow-2xl"
        role="alertdialog"
      >
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <AlertTriangle size={20} />
        </div>
        <h2 className="text-[16px] font-semibold text-[#29283d]" id="delete-task-item-title">
          Delete {itemName}?
        </h2>
        <p className="mt-2 text-[12px] leading-5 text-[#77788b]">
          This will permanently remove this {itemType} from your local workspace.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            className="h-10 rounded-lg border border-[#e7e5ef] px-4 text-[11px] font-semibold text-[#66667b] transition hover:bg-[#f8f7fb]"
            onClick={onCancel}
            type="button"
          >
            Cancel
          </button>
          <button
            className="h-10 rounded-lg bg-rose-600 px-4 text-[11px] font-semibold text-white transition hover:bg-rose-700"
            onClick={onConfirm}
            type="button"
          >
            Delete {itemType}
          </button>
        </div>
      </section>
    </div>
  );
}
