
const API_BASE_URL = "http://127.0.0.1:8000";

// Common API response handler
async function handleResponse(response) {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = Array.isArray(data.detail)
      ? data.detail.map((item) => item.msg).join(", ")
      : data.detail || "Something went wrong";

    throw new Error(message);
  }

  return data;
}

// Get all transactions with optional filters
export async function getTransactions(filters = {}) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.append(key, value);
    }
  });

  const query = params.toString();

  const response = await fetch(
    `${API_BASE_URL}/transactions${query ? `?${query}` : ""}`
  );

  return handleResponse(response);
}

// Get a transaction by Transaction ID
export async function getTransactionById(transactionId) {
  const response = await fetch(
    `${API_BASE_URL}/transactions/by-id/${encodeURIComponent(transactionId)}`
  );

  return handleResponse(response);
}

// Add a new transaction
export async function createTransaction(transaction) {
  const response = await fetch(`${API_BASE_URL}/transactions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(transaction),
  });

  return handleResponse(response);
}

// Update an existing transaction
export async function updateTransaction(transactionId, updates) {
  const response = await fetch(
    `${API_BASE_URL}/transactions/${encodeURIComponent(transactionId)}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updates),
    }
  );

  return handleResponse(response);
}

// Delete a transaction
export async function deleteTransaction(transactionId) {
  const response = await fetch(
    `${API_BASE_URL}/transactions/${encodeURIComponent(transactionId)}`,
    {
      method: "DELETE",
    }
  );

  return handleResponse(response);
}

// Bulk delete transactions
export async function bulkDeleteTransactions(transactionIds) {
  const response = await fetch(
    `${API_BASE_URL}/transactions/bulk-delete`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        transaction_ids: transactionIds,
      }),
    }
  );

  return handleResponse(response);
}

// Get transaction summary (all 20 metrics)
export async function getTransactionSummary() {
  const response = await fetch(
    `${API_BASE_URL}/transactions/summary`
  );

  return handleResponse(response);
}
