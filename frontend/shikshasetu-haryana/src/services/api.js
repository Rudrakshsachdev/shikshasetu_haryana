/**
 * API Service — centralized API communication layer.
 *
 * Base URL points to the Django backend running on port 8000.
 * All responses follow the shape: { success, message, data?, errors? }
 */

const API_BASE = "http://localhost:8000/api";

/**
 * Low-level fetch wrapper with JSON handling and error normalization.
 */
async function request(endpoint, { method = "GET", body, token } = {}) {
  const headers = { "Content-Type": "application/json" };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const json = await res.json();

  if (!res.ok) {
    // Backend always returns { success, message, errors }
    const error = new Error(json.message || "Something went wrong");
    error.status = res.status;
    error.errors = json.errors || null;
    throw error;
  }

  return json; // { success: true, message, data }
}

/* ── Auth API ────────────────────────────────────── */

/**
 * Fetch the list of active colleges for the registration dropdown.
 * @returns {Promise<Array<{id: number, name: string, code: string}>>}
 */
export async function fetchColleges() {
  const json = await request("/colleges/");
  return json.data;
}

/**
 * Register a new institutional user.
 * @param {{ email: string, password: string, confirm_password: string, phone_number: string, college: number }} payload
 * @returns {Promise<{ user: object, tokens: { access: string, refresh: string } }>}
 */
export async function registerUser(payload) {
  const json = await request("/auth/register/", {
    method: "POST",
    body: payload,
  });
  return json.data;
}

/**
 * Log in with email + password.
 * @param {{ email: string, password: string }} credentials
 * @returns {Promise<{ user: object, tokens: { access: string, refresh: string } }>}
 */
export async function loginUser(credentials) {
  const json = await request("/auth/login/", {
    method: "POST",
    body: credentials,
  });
  return json.data;
}

/**
 * Refresh the access token.
 * @param {string} refreshToken
 * @returns {Promise<{ access: string }>}
 */
export async function refreshToken(refreshToken) {
  const json = await request("/auth/token/refresh/", {
    method: "POST",
    body: { refresh: refreshToken },
  });
  return json.data;
}

/**
 * Get the authenticated user's profile.
 * @param {string} token — JWT access token
 * @returns {Promise<object>}
 */
export async function fetchProfile(token) {
  const json = await request("/auth/profile/", { token });
  return json.data;
}

/**
 * Get college dashboard payload.
 * @param {string} token
 * @returns {Promise<object>}
 */
export async function fetchCollegeDashboard(token) {
  const json = await request("/dashboard/college/", { token });
  return json.data;
}

/**
 * Get admin dashboard payload.
 * @param {string} token
 * @returns {Promise<object>}
 */
export async function fetchAdminDashboard(token) {
  const json = await request("/dashboard/admin/", { token });
  return json.data;
}
