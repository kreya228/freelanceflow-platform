"use client";

import { useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import { PROJECT_PRIORITIES, PROJECT_STATUSES } from "../../constants/projectData";

const emptyProject = {
  title: "",
  description: "",
  clientId: "",
  budget: "",
  agreedPayment: "",
  startDate: "",
  deadline: "",
  status: "Planning",
  priority: "Medium",
};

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

export function ProjectFormModal({ project, clients, onClose, onSubmit }) {
  const [values, setValues] = useState(() => ({
    ...emptyProject,
    ...(project
      ? {
          ...project,
          budget: String(project.budget),
          agreedPayment: String(project.agreedPayment),
        }
      : {}),
  }));
  const [errors, setErrors] = useState({});
  const isEditing = Boolean(project);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    const budget = Number(values.budget);
    const agreedPayment = Number(values.agreedPayment);

    if (!values.title.trim()) nextErrors.title = "Project title is required.";
    if (!values.description.trim()) {
      nextErrors.description = "Project description is required.";
    }
    if (!values.clientId) nextErrors.clientId = "Select a client for this project.";
    if (!Number.isFinite(budget) || budget <= 0) {
      nextErrors.budget = "Budget must be a positive number.";
    }
    if (
      values.agreedPayment.trim() === "" ||
      !Number.isFinite(agreedPayment) ||
      agreedPayment < 0
    ) {
      nextErrors.agreedPayment = "Enter a valid agreed payment amount.";
    }
    if (!values.startDate) nextErrors.startDate = "Start date is required.";
    if (!values.deadline) {
      nextErrors.deadline = "Deadline is required.";
    } else if (values.startDate && values.deadline < values.startDate) {
      nextErrors.deadline = "Deadline cannot be before the start date.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSubmit({
      title: values.title.trim(),
      description: values.description.trim(),
      clientId: values.clientId,
      budget,
      agreedPayment,
      startDate: values.startDate,
      deadline: values.deadline,
      status: values.status,
      priority: values.priority,
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#201b34]/45 p-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        aria-labelledby="project-form-title"
        aria-modal="true"
        className="max-h-[min(90vh,820px)] w-full max-w-[700px] overflow-y-auto rounded-2xl bg-white shadow-2xl"
        role="dialog"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-[#f0eff5] bg-white px-5 py-4 sm:px-6">
          <div>
            <h2
              className="text-[17px] font-semibold text-[#29283d]"
              id="project-form-title"
            >
              {isEditing ? "Edit project" : "Create new project"}
            </h2>
            <p className="mt-1 text-[11px] text-[#85869a]">
              {isEditing
                ? "Update the project details and schedule."
                : "Set up the details, client, and timeline for this project."}
            </p>
          </div>
          <button
            aria-label="Close project form"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#88889a] transition hover:bg-[#f5f4fa] hover:text-[#45455b]"
            onClick={onClose}
            type="button"
          >
            <X size={17} />
          </button>
        </div>

        <form className="space-y-4 px-5 py-5 sm:px-6" noValidate onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              className="sm:col-span-2"
              error={errors.title}
              id="project-title"
              label="Project Title *"
            >
              <input
                aria-describedby={errors.title ? "project-title-error" : undefined}
                aria-invalid={Boolean(errors.title)}
                className={inputClassName}
                id="project-title"
                name="title"
                onChange={updateField}
                placeholder="e.g. E-commerce Website"
                value={values.title}
              />
            </FormField>
            <FormField
              className="sm:col-span-2"
              error={errors.description}
              id="project-description"
              label="Project Description *"
            >
              <textarea
                aria-describedby={
                  errors.description ? "project-description-error" : undefined
                }
                aria-invalid={Boolean(errors.description)}
                className="mt-1.5 min-h-[82px] w-full resize-y rounded-lg border border-[#e7e5ef] bg-white px-3 py-2.5 text-[12px] text-[#323247] outline-none transition placeholder:text-[#b2b1bd] focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                id="project-description"
                name="description"
                onChange={updateField}
                placeholder="What are you building for this client?"
                value={values.description}
              />
            </FormField>
            <FormField
              error={errors.clientId}
              id="project-client"
              label="Client *"
            >
              <select
                aria-describedby={errors.clientId ? "project-client-error" : undefined}
                aria-invalid={Boolean(errors.clientId)}
                className={inputClassName}
                id="project-client"
                name="clientId"
                onChange={updateField}
                value={values.clientId}
              >
                <option value="">Select a client</option>
                {isEditing &&
                  values.clientId &&
                  !clients.some((client) => client.id === values.clientId) && (
                    <option value={values.clientId}>
                      Existing client (no longer available)
                    </option>
                  )}
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name} · {client.company}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField error={errors.budget} id="project-budget" label="Project Budget (₹) *">
              <input
                aria-describedby={errors.budget ? "project-budget-error" : undefined}
                aria-invalid={Boolean(errors.budget)}
                className={inputClassName}
                id="project-budget"
                min="0.01"
                name="budget"
                onChange={updateField}
                placeholder="45000"
                step="0.01"
                type="number"
                value={values.budget}
              />
            </FormField>
            <FormField
              error={errors.agreedPayment}
              id="project-agreed-payment"
              label="Agreed Payment (₹) *"
            >
              <input
                aria-describedby={
                  errors.agreedPayment ? "project-agreed-payment-error" : undefined
                }
                aria-invalid={Boolean(errors.agreedPayment)}
                className={inputClassName}
                id="project-agreed-payment"
                min="0"
                name="agreedPayment"
                onChange={updateField}
                placeholder="40000"
                step="0.01"
                type="number"
                value={values.agreedPayment}
              />
            </FormField>
            <FormField
              error={errors.startDate}
              id="project-start-date"
              label="Start Date *"
            >
              <input
                aria-describedby={errors.startDate ? "project-start-date-error" : undefined}
                aria-invalid={Boolean(errors.startDate)}
                className={inputClassName}
                id="project-start-date"
                name="startDate"
                onChange={updateField}
                type="date"
                value={values.startDate}
              />
            </FormField>
            <FormField
              error={errors.deadline}
              id="project-deadline"
              label="Deadline *"
            >
              <input
                aria-describedby={errors.deadline ? "project-deadline-error" : undefined}
                aria-invalid={Boolean(errors.deadline)}
                className={inputClassName}
                id="project-deadline"
                name="deadline"
                onChange={updateField}
                type="date"
                value={values.deadline}
              />
            </FormField>
            <FormField id="project-status" label="Project Status">
              <select
                className={inputClassName}
                id="project-status"
                name="status"
                onChange={updateField}
                value={values.status}
              >
                {PROJECT_STATUSES.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </FormField>
            <FormField id="project-priority" label="Project Priority">
              <select
                className={inputClassName}
                id="project-priority"
                name="priority"
                onChange={updateField}
                value={values.priority}
              >
                {PROJECT_PRIORITIES.map((priority) => (
                  <option key={priority}>{priority}</option>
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
              {isEditing ? "Save Changes" : "Create Project"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export function DeleteProjectDialog({ project, onCancel, onConfirm }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#201b34]/45 p-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <section
        aria-labelledby="delete-project-title"
        aria-modal="true"
        className="w-full max-w-[420px] rounded-2xl bg-white p-6 shadow-2xl"
        role="alertdialog"
      >
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <AlertTriangle size={20} />
        </div>
        <h2
          className="text-[16px] font-semibold text-[#29283d]"
          id="delete-project-title"
        >
          Delete {project.title}?
        </h2>
        <p className="mt-2 text-[12px] leading-5 text-[#77788b]">
          This will remove the project and its saved tasks, deliverables, and
          payment history from your local workspace.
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
            Delete Project
          </button>
        </div>
      </section>
    </div>
  );
}
