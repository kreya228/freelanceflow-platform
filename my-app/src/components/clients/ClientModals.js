"use client";

import { useState } from "react";
import { AlertTriangle, X } from "lucide-react";

const emptyClient = {
  name: "",
  email: "",
  phone: "",
  company: "",
  address: "",
  status: "Active",
  notes: "",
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

export function ClientFormModal({ client, onClose, onSubmit }) {
  const [values, setValues] = useState(() => ({
    ...emptyClient,
    ...(client || {}),
  }));
  const [errors, setErrors] = useState({});
  const isEditing = Boolean(client);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    const name = values.name.trim();
    const email = values.email.trim();
    const phone = values.phone.trim();
    const company = values.company.trim();

    if (!name) nextErrors.name = "Full name is required.";
    if (!email) {
      nextErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!phone) nextErrors.phone = "Phone number is required.";
    if (!company) nextErrors.company = "Company name is required.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSubmit({
      name,
      email,
      phone,
      company,
      address: values.address.trim(),
      status: values.status,
      notes: values.notes.trim(),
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
        aria-labelledby="client-form-title"
        aria-modal="true"
        className="max-h-[min(90vh,760px)] w-full max-w-[620px] overflow-y-auto rounded-2xl bg-white shadow-2xl"
        role="dialog"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-[#f0eff5] bg-white px-5 py-4 sm:px-6">
          <div>
            <h2
              className="text-[17px] font-semibold text-[#29283d]"
              id="client-form-title"
            >
              {isEditing ? "Edit client" : "Add new client"}
            </h2>
            <p className="mt-1 text-[11px] text-[#85869a]">
              {isEditing
                ? "Update this client’s contact and account details."
                : "Add a client to keep their work and contact details together."}
            </p>
          </div>
          <button
            aria-label="Close client form"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#88889a] transition hover:bg-[#f5f4fa] hover:text-[#45455b]"
            onClick={onClose}
            type="button"
          >
            <X size={17} />
          </button>
        </div>

        <form className="space-y-4 px-5 py-5 sm:px-6" noValidate onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="client-name" label="Full Name *" error={errors.name}>
              <input
                autoComplete="name"
                aria-describedby={errors.name ? "client-name-error" : undefined}
                aria-invalid={Boolean(errors.name)}
                className={inputClassName}
                id="client-name"
                name="name"
                onChange={updateField}
                placeholder="e.g. Rahul Sharma"
                value={values.name}
              />
            </FormField>
            <FormField id="client-email" label="Email Address *" error={errors.email}>
              <input
                autoComplete="email"
                aria-describedby={errors.email ? "client-email-error" : undefined}
                aria-invalid={Boolean(errors.email)}
                className={inputClassName}
                id="client-email"
                name="email"
                onChange={updateField}
                placeholder="name@company.com"
                type="email"
                value={values.email}
              />
            </FormField>
            <FormField id="client-phone" label="Phone Number *" error={errors.phone}>
              <input
                autoComplete="tel"
                aria-describedby={errors.phone ? "client-phone-error" : undefined}
                aria-invalid={Boolean(errors.phone)}
                className={inputClassName}
                id="client-phone"
                name="phone"
                onChange={updateField}
                placeholder="+91 98765 43210"
                type="tel"
                value={values.phone}
              />
            </FormField>
            <FormField id="client-company" label="Company Name *" error={errors.company}>
              <input
                autoComplete="organization"
                aria-describedby={errors.company ? "client-company-error" : undefined}
                aria-invalid={Boolean(errors.company)}
                className={inputClassName}
                id="client-company"
                name="company"
                onChange={updateField}
                placeholder="Company or organization"
                value={values.company}
              />
            </FormField>
            <FormField className="sm:col-span-2" id="client-address" label="Address">
              <input
                autoComplete="street-address"
                className={inputClassName}
                id="client-address"
                name="address"
                onChange={updateField}
                placeholder="City, state, country"
                value={values.address}
              />
            </FormField>
            <FormField className="sm:col-span-2" id="client-status" label="Client Status">
              <select
                className={inputClassName}
                id="client-status"
                name="status"
                onChange={updateField}
                value={values.status}
              >
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </FormField>
            <FormField className="sm:col-span-2" id="client-notes" label="Notes">
              <textarea
                className="mt-1.5 min-h-[88px] w-full resize-y rounded-lg border border-[#e7e5ef] bg-white px-3 py-2.5 text-[12px] text-[#323247] outline-none transition placeholder:text-[#b2b1bd] focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                id="client-notes"
                name="notes"
                onChange={updateField}
                placeholder="Add helpful context about this client..."
                value={values.notes}
              />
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
              {isEditing ? "Save Changes" : "Add Client"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export function DeleteClientDialog({ client, onCancel, onConfirm }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#201b34]/45 p-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <section
        aria-labelledby="delete-client-title"
        aria-modal="true"
        className="w-full max-w-[420px] rounded-2xl bg-white p-6 shadow-2xl"
        role="alertdialog"
      >
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <AlertTriangle size={20} />
        </div>
        <h2
          className="text-[16px] font-semibold text-[#29283d]"
          id="delete-client-title"
        >
          Delete {client.name}?
        </h2>
        <p className="mt-2 text-[12px] leading-5 text-[#77788b]">
          This will remove this client and their saved details from your local
          workspace. This action cannot be undone.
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
            Delete Client
          </button>
        </div>
      </section>
    </div>
  );
}
