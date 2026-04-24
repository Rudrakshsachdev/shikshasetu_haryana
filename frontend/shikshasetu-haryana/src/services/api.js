/**
 * API Service — centralized API communication layer.
 *
 * Base URL points to the Django backend running on port 8000.
 * All responses follow the shape: { success, message, data?, errors? }
 */

const API_BASE = "http://localhost:8000/api";

function getCookie(name) {
  const cookies = document.cookie ? document.cookie.split(";") : [];
  for (const cookie of cookies) {
    const [key, ...rest] = cookie.trim().split("=");
    if (key === name) {
      return decodeURIComponent(rest.join("="));
    }
  }
  return "";
}

let csrfInitialized = false;

export async function ensureCsrfCookie() {
  if (csrfInitialized && getCookie("csrftoken")) {
    return;
  }

  await fetch(`${API_BASE}/auth/csrf/`, {
    method: "GET",
    credentials: "include",
  });
  csrfInitialized = true;
}

/**
 * Low-level fetch wrapper with JSON handling and error normalization.
 */
async function request(endpoint, { method = "GET", body } = {}) {
  const upperMethod = method.toUpperCase();
  const isUnsafe = !["GET", "HEAD", "OPTIONS", "TRACE"].includes(upperMethod);

  if (isUnsafe) {
    await ensureCsrfCookie();
  }

  const headers = { "Content-Type": "application/json" };

  if (isUnsafe) {
    const csrfToken = getCookie("csrftoken");
    if (csrfToken) {
      headers["X-CSRFToken"] = csrfToken;
    }
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: upperMethod,
    headers,
    credentials: "include",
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
  const body = refreshToken ? { refresh: refreshToken } : undefined;
  const json = await request("/auth/token/refresh/", { method: "POST", body });
  return json.data;
}

/**
 * Log out and clear server-side JWT cookies.
 * @returns {Promise<void>}
 */
export async function logoutUser() {
  await request("/auth/logout/", { method: "POST" });
}

/**
 * Get the authenticated user's profile.
 * @param {string} token — JWT access token
 * @returns {Promise<object>}
 */
export async function fetchProfile() {
  const json = await request("/auth/profile/");
  return json.data;
}

/**
 * Get college dashboard payload.
 * @param {string} token
 * @returns {Promise<object>}
 */
export async function fetchCollegeDashboard() {
  const json = await request("/dashboard/college/");
  return json.data;
}

/**
 * Get admin dashboard payload.
 * @param {string} token
 * @returns {Promise<object>}
 */
export async function fetchAdminDashboard() {
  const json = await request("/dashboard/admin/");
  return json.data;
}

/**
 * Request a password reset link for the given email.
 * Returns a generic success message for security (no email enumeration).
 * @param {{ email: string }} payload
 * @returns {Promise<void>}
 */
export async function forgotPassword(payload) {
  await request("/auth/forgot-password/", {
    method: "POST",
    body: payload,
  });
}

/**
 * Reset password using a valid reset token.
 * @param {{ uid: string, token: string, password: string, confirm_password: string }} payload
 * @returns {Promise<void>}
 */
export async function resetPassword(payload) {
  await request("/auth/reset-password/", {
    method: "POST",
    body: payload,
  });
}

/**
 * Validate a password reset token before showing the reset form.
 * @param {{ uid: string, token: string }} payload
 * @returns {Promise<void>}
 */
export async function validateResetToken(payload) {
  await request("/auth/reset-password/validate-token/", {
    method: "POST",
    body: payload,
  });
}
