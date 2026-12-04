"use client";

import { useState } from "react";
import { AlertCircle, Link2, Plus, X } from "lucide-react";
import { DELIVERABLE_STATUSES } from "../../constants/projectData";
import FileAttachment from "./FileAttachment";

const inputClassName =
  "mt-1.5 h-10 w-full rounded-lg border border-[#e7e5ef] bg-white px-3 text-[12px] text-[#323247] outline-none transition placeholder:text-[#b2b1bd] focus:border-violet-400 focus:ring-2 focus:ring-violet-100";

const allowedExtensions = new Set([
  "pdf", "doc", "docx", "png", "jpg", "jpeg", "zip", "xls", "xlsx",
  "ppt", "pptx", "csv", "txt", "svg", "fig", "psd", "ai", "sketch",
  "json", "md", "mp4", "mov",
]);
const maximumFileSize = 5 * 1024 * 1024;

function createLocalId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return `local-file-${crypto.randomUUID()}`;
  }
  return `local-file-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function isValidExternalUrl(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
}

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

function ModalFrame({ title, description, onClose, children }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#201b34]/45 p-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        aria-labelledby="deliverable-form-title"
        aria-modal="true"
        className="max-h-[min(92vh,860px)] w-full max-w-[700px] overflow-y-auto rounded-2xl bg-white shadow-2xl"
        role="dialog"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-[#f0eff5] bg-white px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-[17px] font-semibold text-[#29283d]" id="deliverable-form-title">
              {title}
            </h2>
            <p className="mt-1 text-[11px] text-[#85869a]">{description}</p>
          </div>
          <button
            aria-label="Close deliverable form"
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

export default function DeliverableModal({
  deliverable,
  projects,
  initialProjectId = "",
  onClose,
  onSubmit,
}) {
  const [values, setValues] = useState(() => ({
    title: deliverable?.title || "",
    description: deliverable?.description || "",
    projectId: deliverable?.projectId || initialProjectId,
    submissionDate: deliverable?.submissionDate || "",
  }));
  const [attachments, setAttachments] = useState(deliverable?.attachments || []);
  const [newFiles, setNewFiles] = useState([]);
  const [externalLinks, setExternalLinks] = useState(
    deliverable?.externalLinks || [],
  );
  const [linkValue, setLinkValue] = useState("");
  const [attachmentType, setAttachmentType] = useState(() => {
    if (deliverable?.attachments?.length && deliverable?.externalLinks?.length) {
      return "Both";
    }
    if (deliverable?.externalLinks?.length) return "External Link";
    return "File Upload";
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [operationError, setOperationError] = useState("");
  const isEditing = Boolean(deliverable);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  function addExternalLink() {
    const url = linkValue.trim();
    if (!isValidExternalUrl(url)) {
      setErrors((current) => ({
        ...current,
        link: "Enter a valid http or https URL.",
      }));
      return false;
    }
    if (externalLinks.some((link) => link.url === url)) {
      setErrors((current) => ({ ...current, link: "This link is already attached." }));
      return false;
    }
    setExternalLinks((current) => [
      ...current,
      {
        id: `link-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        url,
        label: new URL(url).hostname.replace(/^www\./, ""),
      },
    ]);
    setLinkValue("");
    setErrors((current) => ({ ...current, link: "" }));
    return true;
  }

  function addFiles(event) {
    const validFiles = [];
    const rejected = [];
    for (const file of Array.from(event.target.files || [])) {
      const extension = file.name.split(".").pop()?.toLowerCase();
      if (!extension || !allowedExtensions.has(extension)) {
        rejected.push(`${file.name}: unsupported file type`);
      } else if (file.size > maximumFileSize) {
        rejected.push(`${file.name}: exceeds the 5 MB limit`);
      } else {
        validFiles.push({ key: createLocalId(), file });
      }
    }
    setNewFiles((current) => [...current, ...validFiles]);
    setErrors((current) => ({
      ...current,
      file: rejected.length ? rejected.join(". ") : "",
    }));
    event.target.value = "";
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!values.title.trim()) nextErrors.title = "Deliverable title is required.";
    if (!values.description.trim()) {
      nextErrors.description = "Description is required.";
    }
    if (!values.projectId) nextErrors.projectId = "Select a project.";
    if (!values.submissionDate) {
      nextErrors.submissionDate = "Submission date is required.";
    }

    let nextLinks = externalLinks;
    const typedLink = linkValue.trim();
    if (typedLink) {
      if (!isValidExternalUrl(typedLink)) {
        nextErrors.link = "Enter a valid http or https URL.";
      } else if (externalLinks.some((link) => link.url === typedLink)) {
        nextErrors.link = "This link is already attached.";
      } else {
        nextLinks = [
          ...externalLinks,
          {
            id: `link-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            url: typedLink,
            label: new URL(typedLink).hostname.replace(/^www\./, ""),
          },
        ];
      }
    }
    if (attachments.length + newFiles.length === 0 && nextLinks.length === 0) {
      nextErrors.attachments = "Attach a file or add an external link.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    setOperationError("");
    try {
      await onSubmit({
        title: values.title.trim(),
        description: values.description.trim(),
        projectId: values.projectId,
        submissionDate: values.submissionDate,
        attachments,
        files: newFiles.map((item) => item.file),
        externalLinks: nextLinks,
      });
    } catch (error) {
      setOperationError(
        error instanceof Error ? error.message : "The deliverable could not be saved.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ModalFrame
      description={isEditing ? "Update submission details and attachments." : "Prepare a project submission for review."}
      onClose={onClose}
      title={isEditing ? "Edit deliverable" : "Add new deliverable"}
    >
      <form className="space-y-4 px-5 py-5 sm:px-6" noValidate onSubmit={handleSubmit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField className="sm:col-span-2" error={errors.title} id="deliverable-title" label="Deliverable Title *">
            <input
              aria-invalid={Boolean(errors.title)}
              className={inputClassName}
              id="deliverable-title"
              name="title"
              onChange={updateField}
              placeholder="e.g. Homepage UI Design"
              value={values.title}
            />
          </FormField>
          <FormField
            className="sm:col-span-2"
            error={errors.description}
            id="deliverable-description"
            label="Description *"
          >
            <textarea
              aria-invalid={Boolean(errors.description)}
              className="mt-1.5 min-h-[82px] w-full resize-y rounded-lg border border-[#e7e5ef] bg-white px-3 py-2.5 text-[12px] text-[#323247] outline-none transition placeholder:text-[#b2b1bd] focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
              id="deliverable-description"
              name="description"
              onChange={updateField}
              placeholder="Describe what is included in this submission."
              value={values.description}
            />
          </FormField>
          <FormField error={errors.projectId} id="deliverable-project" label="Project *">
            <select
              aria-invalid={Boolean(errors.projectId)}
              className={inputClassName}
              id="deliverable-project"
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
          <FormField error={errors.submissionDate} id="deliverable-submission-date" label="Submission Date *">
            <input
              aria-invalid={Boolean(errors.submissionDate)}
              className={inputClassName}
              id="deliverable-submission-date"
              name="submissionDate"
              onChange={updateField}
              type="date"
              value={values.submissionDate}
            />
          </FormField>
          <FormField className="sm:col-span-2" id="deliverable-attachment-type" label="Attachment Type">
            <select
              className={inputClassName}
              id="deliverable-attachment-type"
              onChange={(event) => setAttachmentType(event.target.value)}
              value={attachmentType}
            >
              <option>File Upload</option>
              <option>External Link</option>
              <option>Both</option>
            </select>
          </FormField>
        </div>

        {(attachmentType === "File Upload" || attachmentType === "Both") && (
          <section className="rounded-xl border border-[#eeedf4] p-4">
            <div className="mb-3">
              <h3 className="text-[11px] font-semibold text-[#55556a]">Upload files</h3>
              <p className="mt-1 text-[9px] text-[#9999a9]">
                PDF, Office, image, archive, design, and common project files · max 5 MB each.
              </p>
            </div>
            <input
              accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.zip,.xls,.xlsx,.ppt,.pptx,.csv,.txt,.svg,.fig,.psd,.ai,.sketch,.json,.md,.mp4,.mov"
              aria-label="Upload deliverable files"
              className="block w-full text-[10px] text-[#77788b] file:mr-3 file:rounded-lg file:border-0 file:bg-violet-50 file:px-3 file:py-2 file:text-[10px] file:font-semibold file:text-violet-700 hover:file:bg-violet-100"
              multiple
              onChange={addFiles}
              type="file"
            />
            {attachments.length + newFiles.length > 0 && (
              <div className="mt-3 space-y-2">
                {attachments.map((attachment) => (
                  <FileAttachment
                    attachment={attachment}
                    key={attachment.id}
                    onRemove={() =>
                      setAttachments((current) =>
                        current.filter((file) => file.id !== attachment.id),
                      )
                    }
                  />
                ))}
                {newFiles.map(({ key, file }) => (
                  <FileAttachment
                    attachment={{
                      id: key,
                      name: file.name,
                      size: file.size,
                      type: file.type,
                    }}
                    file={file}
                    key={key}
                    onRemove={() =>
                      setNewFiles((current) =>
                        current.filter((item) => item.key !== key),
                      )
                    }
                  />
                ))}
              </div>
            )}
            {errors.file && <p className="mt-2 text-[10px] text-rose-600">{errors.file}</p>}
          </section>
        )}

        {(attachmentType === "External Link" || attachmentType === "Both") && (
          <section className="rounded-xl border border-[#eeedf4] p-4">
            <div className="mb-3">
              <h3 className="text-[11px] font-semibold text-[#55556a]">External links</h3>
              <p className="mt-1 text-[9px] text-[#9999a9]">
                Attach a Google Drive, GitHub, Figma, or other project URL.
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                aria-label="External deliverable link"
                aria-invalid={Boolean(errors.link)}
                className={`${inputClassName} mt-0 min-w-0 flex-1`}
                onChange={(event) => {
                  setLinkValue(event.target.value);
                  setErrors((current) => ({ ...current, link: "" }));
                }}
                placeholder="https://..."
                type="url"
                value={linkValue}
              />
              <button
                className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#e7e5ef] px-3 text-[10px] font-semibold text-violet-700 transition hover:bg-violet-50"
                onClick={addExternalLink}
                type="button"
              >
                <Plus size={13} /> Add link
              </button>
            </div>
            {errors.link && <p className="mt-1 text-[10px] text-rose-600">{errors.link}</p>}
            {externalLinks.length > 0 && (
              <ul className="mt-3 space-y-2">
                {externalLinks.map((link) => (
                  <li className="flex items-center gap-2 rounded-lg bg-[#faf9fd] px-3 py-2" key={link.id || link.url}>
                    <Link2 className="shrink-0 text-violet-600" size={13} />
                    <a
                      className="min-w-0 flex-1 truncate text-[10px] font-medium text-violet-700 hover:underline"
                      href={link.url}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      {link.label || link.url}
                    </a>
                    <button
                      aria-label={`Remove link ${link.label || link.url}`}
                      className="flex h-6 w-6 items-center justify-center rounded text-[#9999a9] hover:bg-rose-50 hover:text-rose-600"
                      onClick={() =>
                        setExternalLinks((current) =>
                          current.filter((item) => item.id !== link.id),
                        )
                      }
                      type="button"
                    >
                      <X size={13} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {errors.attachments && (
          <p className="flex items-center gap-1.5 text-[10px] text-rose-600" role="alert">
            <AlertCircle size={12} /> {errors.attachments}
          </p>
        )}
        {operationError && (
          <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[10px] text-rose-700" role="alert">
            {operationError}
          </p>
        )}
        <div className="flex justify-end gap-2 border-t border-[#f0eff5] pt-4">
          <button
            className="h-10 rounded-lg border border-[#e7e5ef] px-4 text-[11px] font-semibold text-[#66667b] transition hover:bg-[#f8f7fb]"
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
          <button
            className="h-10 rounded-lg bg-violet-600 px-4 text-[11px] font-semibold text-white shadow-sm shadow-violet-200 transition hover:bg-violet-700 disabled:cursor-wait disabled:opacity-60"
            disabled={submitting}
            type="submit"
          >
            {submitting ? "Saving…" : isEditing ? "Save Changes" : "Add Deliverable"}
          </button>
        </div>
      </form>
    </ModalFrame>
  );
}

export { DELIVERABLE_STATUSES };
