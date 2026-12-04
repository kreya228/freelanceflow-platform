"use client";

import { useCallback, useMemo } from "react";
import {
  PAYMENT_METHODS,
  PAYMENT_TYPES,
} from "../constants/projectData";
import { getAllPayments, getProjectPaymentTotals } from "../lib/paymentUtils";
import useProjects from "./useProjects";

function createPaymentId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return `payment-${crypto.randomUUID()}`;
  }
  return `payment-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function usePayments() {
  const { projects, setProjects, ready, storageError } = useProjects();
  const payments = useMemo(() => getAllPayments(projects), [projects]);

  const recordPayment = useCallback(
    (values) => {
      const project = projects.find((item) => item.id === values.projectId);
      if (!project) {
        return { ok: false, error: "Select an existing project." };
      }

      const amount = Number(values.amount);
      if (!Number.isFinite(amount) || amount <= 0) {
        return { ok: false, error: "Payment amount must be greater than zero." };
      }
      if (!values.paymentDate) {
        return { ok: false, error: "Payment date is required." };
      }
      if (!PAYMENT_TYPES.includes(values.paymentType)) {
        return { ok: false, error: "Choose a valid payment type." };
      }
      if (!PAYMENT_METHODS.includes(values.paymentMethod)) {
        return { ok: false, error: "Choose a valid payment method." };
      }

      const balance = getProjectPaymentTotals(project);
      if (project.agreedPayment <= 0) {
        return {
          ok: false,
          error: "This project has no agreed payment balance to collect.",
        };
      }
      if (amount > balance.outstanding) {
        return {
          ok: false,
          error: `Payment exceeds the remaining agreed balance of ${new Intl.NumberFormat(
            "en-IN",
            { style: "currency", currency: "INR", maximumFractionDigits: 0 },
          ).format(balance.outstanding)}.`,
        };
      }

      const now = new Date().toISOString();
      const payment = {
        id: createPaymentId(),
        projectId: project.id,
        clientId: project.clientId,
        amount,
        paymentDate: values.paymentDate,
        paymentType: values.paymentType,
        paymentMethod: values.paymentMethod,
        transactionReference: values.transactionReference.trim(),
        notes: values.notes.trim(),
        createdAt: now,
        status: "Received",
      };
      let validationError = "";
      const saved = setProjects((current) =>
        current.map((item) => {
          if (item.id !== payment.projectId) return item;
          const currentBalance = getProjectPaymentTotals(item);
          if (payment.amount > currentBalance.outstanding) {
            validationError =
              "The project balance changed before this payment could be recorded. Review the remaining balance and try again.";
            return item;
          }
          return {
            ...item,
            payments: [...(item.payments || []), payment],
            activity: [
              {
                id: `${payment.id}-activity`,
                type: "payment",
                message: `Payment of ${new Intl.NumberFormat("en-IN", {
                  style: "currency",
                  currency: "INR",
                  maximumFractionDigits: 0,
                }).format(amount)} recorded.`,
                date: now,
              },
              ...(item.activity || []),
            ],
          };
        }),
      );
      if (!saved) {
        return {
          ok: false,
          error: "Payment could not be saved in browser storage.",
        };
      }
      if (validationError) return { ok: false, error: validationError };
      return { ok: true, payment };
    },
    [projects, setProjects],
  );

  const deletePayment = useCallback(
    (paymentId) => {
      let found = false;
      const saved = setProjects((current) =>
        current.map((project) => {
          if (!project.payments?.some((payment) => payment.id === paymentId)) {
            return project;
          }
          found = true;
          const payment = project.payments.find((item) => item.id === paymentId);
          return {
            ...project,
            payments: project.payments.filter((item) => item.id !== paymentId),
            activity: [
              {
                id: `${paymentId}-deleted-${Date.now()}`,
                type: "payment",
                message: `Payment of ${new Intl.NumberFormat("en-IN", {
                  style: "currency",
                  currency: "INR",
                  maximumFractionDigits: 0,
                }).format(payment.amount)} was deleted.`,
                date: new Date().toISOString(),
              },
              ...(project.activity || []),
            ],
          };
        }),
      );
      if (!saved) {
        return { ok: false, error: "Payment could not be deleted." };
      }
      if (!found) return { ok: false, error: "This payment could not be found." };
      return { ok: true };
    },
    [setProjects],
  );

  return { projects, payments, ready, storageError, recordPayment, deletePayment };
}
