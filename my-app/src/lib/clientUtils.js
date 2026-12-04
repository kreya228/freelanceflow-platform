const rupeeFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatINR(amount) {
  return rupeeFormatter.format(Number(amount) || 0);
}

export function getClientProjects(client) {
  return Array.isArray(client?.projects) ? client.projects : [];
}

export function getClientPayments(client) {
  return Array.isArray(client?.payments) ? client.payments : [];
}

export function getClientPaymentTotal(client) {
  return getClientPayments(client).reduce(
    (total, payment) => total + (Number(payment.amount) || 0),
    0,
  );
}

export function getClientBudgetTotal(client) {
  return getClientProjects(client).reduce(
    (total, project) => total + (Number(project.budget) || 0),
    0,
  );
}
