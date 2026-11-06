import { clearAuthSession, getAuthToken, setAuthSession } from "./auth.js";

// Remove the trailing slash so URLs are joined consistently.
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "/api").replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(message, status = 0, errors = {}, retryAfter = null) {
    super(message); this.name = "ApiError"; this.status = status; this.errors = errors; this.retryAfter = retryAfter;
  }
}

export async function apiRequest(path, options = {}) {
  const { authenticated = true, invalidateSession = true, unwrapData = true, ...requestOptions } = options;
  const cleanPath = path.replace(/^\/+/, "");
  const requestToken = authenticated ? getAuthToken() : null;
  if (authenticated && !requestToken) throw new ApiError("Please sign in to continue.", 401);
  const headers = new Headers(requestOptions.headers);
  headers.set("Accept", "application/json");
  if (requestOptions.body && !(requestOptions.body instanceof FormData)) headers.set("Content-Type", "application/json");
  if (requestToken) headers.set("Authorization", `Bearer ${requestToken}`);
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/${cleanPath}`, { ...requestOptions, headers, credentials: "omit", signal: requestOptions.signal ?? AbortSignal.timeout(15000) });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new ApiError(error.name === "TimeoutError" ? "The request timed out. Please try again." : "Unable to reach SmartSales. Check your connection and try again.");
  }
  const result = await response.json().catch(() => null);
  if (response.status === 401 && requestToken && invalidateSession) clearAuthSession("Your session has ended. Please sign in again.", requestToken);
  if (!response.ok) {
    const validationErrors = result?.errors ? Object.values(result.errors).flat().join(" ") : null;
    throw new ApiError(validationErrors || result?.message || `API request failed with status ${response.status}`, response.status, result?.errors ?? {}, response.headers.get("Retry-After"));
  }
  if (authenticated && requestToken !== getAuthToken()) throw new ApiError("Your session has changed. Please try again.", 401);
  if (result === null && response.status !== 204) throw new ApiError("The server returned an invalid response. Please try again.", response.status);
  return unwrapData ? (result?.data ?? result) : result;
}

export async function login(email, password) {
  const data = await apiRequest("login", { method: "POST", authenticated: false, body: JSON.stringify({ email, password }) });
  setAuthSession(data);
}
export async function logout() {
  const requestToken = getAuthToken(); if (!requestToken) return;
  let message = null;
  try { await apiRequest("logout", { method: "POST", invalidateSession: false }); }
  catch (error) { if (error.status !== 401) message = "You are signed out on this device, but the server could not confirm logout. The previous token may remain valid until it expires."; }
  finally { clearAuthSession(message, requestToken); }
}
export function getCurrentUser() { return apiRequest("user"); }
export async function gotProducts() { return apiRequest("products"); }
export async function getDashboardSummary(period = "30d") { return apiRequest(`dashboard/summary?${new URLSearchParams({ period })}`); }
export async function getSalesPerformance(period = "30d") { return apiRequest(`dashboard/sales-performance?${new URLSearchParams({ period })}`); }
export async function getTopProducts(period = "30d") { return apiRequest(`dashboard/top-products?${new URLSearchParams({ period })}`); }
export async function getForecast() { return apiRequest("dashboard/forecast"); }
export async function getRecentSales() { return apiRequest("dashboard/recent-sales"); }
export function getProducts(page = 1, signal) { return apiRequest(`products?page=${page}`, { unwrapData: false, signal }); }
export function createSale(sale) { return apiRequest("sales", { method: "POST", body: JSON.stringify(sale) }); }

export function getSales(filters = {}, signal) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== "" && value != null) params.set(key, String(value));
  }
<<<<<<< HEAD
  return apiRequest(`sales?${params}`, { unwrapData: false, signal });
=======
}

export function getCurrentUser() {
  return apiRequest("user");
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

export async function getProducts(signal) {
  const items = [];
  let page = 1;
  let lastPage;

  do {
    const result = await apiRequest(`products?page=${page}`, {
      unwrapData: false,
      signal,
    });
    items.push(...result.data);
    lastPage = result.last_page;
    page += 1;
  } while (page <= lastPage);

  return items;
>>>>>>> 6719fd3ac153805d0bbd55dcf472b92c2919e95b
}
