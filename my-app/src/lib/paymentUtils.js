export function getProjectPayments(project) {
  return Array.isArray(project?.payments) ? project.payments : [];
}

export function getAllPayments(projects) {
  return projects.flatMap((project) =>
    getProjectPayments(project).map((payment) => ({
      ...payment,
      projectId: project.id,
      projectTitle: project.title,
      clientId: project.clientId,
    })),
  );
}

export function getProjectPaymentTotals(project) {
  const agreedPayment = Math.max(Number(project?.agreedPayment) || 0, 0);
  const received = getProjectPayments(project).reduce(
    (total, payment) => total + Math.max(Number(payment.amount) || 0, 0),
    0,
  );
  const outstanding = Math.max(agreedPayment - received, 0);

  return {
    agreedPayment,
    received,
    outstanding,
    status:
      agreedPayment <= 0
        ? "Pending"
        : outstanding === 0
          ? "Paid"
          : received > 0
            ? "Partial"
            : "Pending",
  };
}

export function getPaymentTotals(projects, today) {
  const payments = getAllPayments(projects);
  const monthPrefix = today.slice(0, 7);

  return {
    payments,
    received: payments.reduce(
      (total, payment) => total + (Number(payment.amount) || 0),
      0,
    ),
    outstanding: projects.reduce(
      (total, project) =>
        total + getProjectPaymentTotals(project).outstanding,
      0,
    ),
    thisMonth: payments.reduce(
      (total, payment) =>
        payment.paymentDate?.slice(0, 7) === monthPrefix
          ? total + (Number(payment.amount) || 0)
          : total,
      0,
    ),
  };
}
