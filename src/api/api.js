
const BASE_URL = "http://localhost:8080/api";

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.message ||
      data?.detail ||
      data?.error ||
      `Request failed: ${response.status}`
    );
  }

  return data;
}

// AUTH API
export const authAPI = {
  register: (userData) =>
    apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify(userData),
    }),

  login: (loginData) =>
    apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify(loginData),
    }),

  getCurrentUser: () =>
    apiRequest("/auth/me"),

  logout: () =>
    apiRequest("/auth/logout", {
      method: "POST",
    }),
};

// CONTACT API
export const contactAPI = {
  getAll: () =>
    apiRequest("/contacts"),

  add: (contactData) =>
    apiRequest("/contacts", {
      method: "POST",
      body: JSON.stringify(contactData),
    }),

  update: (id, contactData) =>
    apiRequest(`/contacts/${id}`, {
      method: "PUT",
      body: JSON.stringify(contactData),
    }),

  delete: (id) =>
    apiRequest(`/contacts/${id}`, {
      method: "DELETE",
    }),
};

// TRANSACTION API
export const transactionAPI = {
  getAll: () =>
    apiRequest("/transactions"),

  add: (transactionData) =>
    apiRequest("/transactions", {
      method: "POST",
      body: JSON.stringify(transactionData),
    }),
};

// DASHBOARD API
export const dashboardAPI = {
  getSummary: () =>
    apiRequest("/dashboard/summary"),
};
