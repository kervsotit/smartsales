// src/services/api.js

// Remove the trailing slash so URLs are joined consistently.
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000/api"
).replace(/\/+$/, "");

// Reusable function for sending requests to Laravel.
async function apiRequest(path, options = {}) {
  const cleanPath = path.replace(/^\/+/, "");

  const response = await fetch(`${API_BASE_URL}/${cleanPath}`, {
    ...options,
    headers: {
      Accept: "application/json",

      // Add this header only when a request sends a body.
      ...(options.body ? { "Content-Type": "application/json" } : {}),

      ...options.headers,
    },
  });

  // Laravel usually responds with JSON.
  const result = await response.json().catch(() => null);

  // Turn failed HTTP responses into useful JavaScript errors.
  if (!response.ok) {
    const validationErrors = result?.errors
      ? Object.values(result.errors).flat().join(" ")
      : null;

    throw new Error(
      validationErrors ||
        result?.message ||
        `API request failed with status ${response.status}`,
    );
  }

  // Most Laravel endpoints wrap their response in { data: ... }.
  return result?.data ?? result;
}

// Keep product fetching available for existing code.
export async function gotProducts() {
  return apiRequest("products");
}

// ACTION 1: Summary cards.
export async function getDashboardSummary(period = "30d") {
  return apiRequest(`dashboard/summary?${new URLSearchParams({ period })}`);
}

// ACTION 2: Sales chart.
export async function getSalesPerformance(period = "30d") {
  return apiRequest(
    `dashboard/sales-performance?${new URLSearchParams({ period })}`,
  );
}

// ACTION 3: Top-selling products.
export async function getTopProducts(period = "30d") {
  return apiRequest(
    `dashboard/top-products?${new URLSearchParams({ period })}`,
  );
}

// ACTION 4: Forecast card.
export async function getForecast() {
  return apiRequest("dashboard/forecast");
}

// ACTION 5: Recent sales table.
export async function getRecentSales() {
  return apiRequest("dashboard/recent-sales");
}
