"use client";

import { useMemo, useState } from "react";
import { IndianRupee, X } from "lucide-react";
import { PAYMENT_METHODS, PAYMENT_TYPES } from "../../constants/projectData";
import { formatINR } from "../../lib/clientUtils";
import { getProjectPaymentTotals } from "../../lib/paymentUtils";

const inputClassName =
  "mt-1.5 h-10 w-full rounded-lg border border-[#e7e5ef] bg-white px-3 text-[12px] text-[#323247] outline-none transition placeholder:text-[#b2b1bd] focus:border-violet-400 focus:ring-2 focus:ring-violet-100";

function FormField({ id, label, error, className = "", children }) {
  return (
    <div className={className}>
      <label className="text-[11px] font-medium text-[#55556a]" htmlFor={id}>
        {label}
      </label>
      {children}
      {error && <p className="mt-1 text-[10px] text-rose-600">{error}</p>}
    </div>
  );
}

export default function PaymentModal({
  projects,
  clients,
  initialProjectId = "",
  onClose,
  onSubmit,
}) {
  const [values, setValues] = useState({
    projectId: initialProjectId,
    amount: "",
    paymentDate: new Date().toISOString().slice(0, 10),
    paymentType: "Advance",
    paymentMethod: "UPI",
    transactionReference: "",
    notes: "",
  });
  const [errors, setErrors] = useState({});
  const selectedProject = useMemo(
    () => projects.find((project) => project.id === values.projectId),
    [projects, values.projectId],
  );
  const selectedClient = clients.find(
    (client) => client.id === selectedProject?.clientId,
  );
  const balance = selectedProject
    ? getProjectPaymentTotals(selectedProject)
    : null;

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    const amount = Number(values.amount);
    if (!values.projectId) nextErrors.projectId = "Select a project.";
    if (!Number.isFinite(amount) || amount <= 0) {
      nextErrors.amount = "Enter an amount greater than zero.";
    } else if (balance && amount > balance.outstanding) {
      nextErrors.amount = `Amount cannot exceed the remaining balance of ${formatINR(balance.outstanding)}.`;
    }
    if (!values.paymentDate) nextErrors.paymentDate = "Payment date is required.";
    if (!values.paymentType) nextErrors.paymentType = "Payment type is required.";
    if (!values.paymentMethod) nextErrors.paymentMethod = "Payment method is required.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const result = onSubmit({
      ...values,
      amount,
      transactionReference: values.transactionReference.trim(),
      notes: values.notes.trim(),
    });
    if (result?.ok === false) {
      setErrors((current) => ({ ...current, form: result.error }));
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#201b34]/45 p-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        aria-labelledby="payment-form-title"
        aria-modal="true"
        className="max-h-[min(90vh,780px)] w-full max-w-[620px] overflow-y-auto rounded-2xl bg-white shadow-2xl"
        role="dialog"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-[#f0eff5] bg-white px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-[17px] font-semibold text-[#29283d]" id="payment-form-title">
              Record Payment
            </h2>
            <p className="mt-1 text-[11px] text-[#85869a]">
              Add a received payment to a project balance.
            </p>
          </div>
          <button
            aria-label="Close payment form"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#88889a] transition hover:bg-[#f5f4fa] hover:text-[#45455b]"
            onClick={onClose}
            type="button"
          >
            <X size={17} />
          </button>
        </div>
        <form className="space-y-4 px-5 py-5 sm:px-6" noValidate onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField className="sm:col-span-2" error={errors.projectId} id="payment-project" label="Project *">
              <select
                aria-invalid={Boolean(errors.projectId)}
                className={inputClassName}
                id="payment-project"
                name="projectId"
                onChange={updateField}
                value={values.projectId}
              >
                <option value="">Select a project</option>
                {projects.map((project) => {
                  const projectBalance = getProjectPaymentTotals(project);
                  return (
                    <option key={project.id} value={project.id}>
                      {project.title} · {formatINR(projectBalance.outstanding)} remaining
                    </option>
                  );
                })}
              </select>
            </FormField>
            <FormField id="payment-client-name" label="Client">
              <input
                className={`${inputClassName} bg-[#faf9fd]`}
                id="payment-client-name"
                readOnly
                value={selectedClient?.name || "Select a project"}
              />
            </FormField>
            <FormField error={errors.amount} id="payment-amount" label="Payment Amount (₹) *">
              <div className="relative">
                <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9999a9]" size={14} />
                <input
                  aria-invalid={Boolean(errors.amount)}
                  className={`${inputClassName} pl-9`}
                  id="payment-amount"
                  max={balance?.outstanding || undefined}
                  min="0.01"
                  name="amount"
                  onChange={updateField}
                  placeholder="15000"
                  step="0.01"
                  type="number"
                  value={values.amount}
                />
              </div>
              {balance && (
                <p className="mt-1.5 text-[9px] text-[#9999a9]">
                  Remaining agreed balance: <span className="font-semibold text-[#55556a]">{formatINR(balance.outstanding)}</span>
                </p>
              )}
            </FormField>
            <FormField error={errors.paymentDate} id="payment-date" label="Payment Date *">
              <input
                aria-invalid={Boolean(errors.paymentDate)}
                className={inputClassName}
                id="payment-date"
                name="paymentDate"
                onChange={updateField}
                type="date"
                value={values.paymentDate}
              />
            </FormField>
            <FormField error={errors.paymentType} id="payment-type" label="Payment Type *">
              <select
                aria-invalid={Boolean(errors.paymentType)}
                className={inputClassName}
                id="payment-type"
                name="paymentType"
                onChange={updateField}
                value={values.paymentType}
              >
                {PAYMENT_TYPES.map((type) => <option key={type}>{type}</option>)}
              </select>
            </FormField>
            <FormField error={errors.paymentMethod} id="payment-method" label="Payment Method *">
              <select
                aria-invalid={Boolean(errors.paymentMethod)}
                className={inputClassName}
                id="payment-method"
                name="paymentMethod"
                onChange={updateField}
                value={values.paymentMethod}
              >
                {PAYMENT_METHODS.map((method) => <option key={method}>{method}</option>)}
              </select>
            </FormField>
            <FormField className="sm:col-span-2" id="payment-reference" label="Transaction Reference">
              <input
                className={inputClassName}
                id="payment-reference"
                name="transactionReference"
                onChange={updateField}
                placeholder="Optional reference ID"
                value={values.transactionReference}
              />
            </FormField>
            <FormField className="sm:col-span-2" id="payment-notes" label="Notes">
              <textarea
                className="mt-1.5 min-h-[72px] w-full resize-y rounded-lg border border-[#e7e5ef] bg-white px-3 py-2.5 text-[12px] text-[#323247] outline-none transition placeholder:text-[#b2b1bd] focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                id="payment-notes"
                name="notes"
                onChange={updateField}
                placeholder="Optional payment notes"
                value={values.notes}
              />
            </FormField>
          </div>
          {errors.form && (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[10px] text-rose-700" role="alert">
              {errors.form}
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
              className="h-10 rounded-lg bg-violet-600 px-4 text-[11px] font-semibold text-white shadow-sm shadow-violet-200 transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!projects.length}
              type="submit"
            >
              Save Payment
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
