/**
 * API Service — centralized API communication layer.
 *
 * Base URL points to the Django backend running on port 8000.
 * All responses follow the shape: { success, message, data?, errors? }
 */

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000/api";


/**
 * Low-level fetch wrapper with JSON handling and error normalization.
 */
async function request(endpoint, { method = "GET", body } = {}) {
  const upperMethod = method.toUpperCase();

  const headers = { "Content-Type": "application/json" };
  const accessToken = localStorage.getItem("access_token");
  if (accessToken) {
    headers["Authorization"] = `Bearer ${accessToken}`;
  }

  let res = await fetch(`${API_BASE}${endpoint}`, {
    method: upperMethod,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  // Handle automatic token refresh on 401 Unauthorized
  if (res.status === 401 && endpoint !== "/auth/login/" && endpoint !== "/auth/token/refresh/") {
    const refreshVal = localStorage.getItem("refresh_token");
    if (refreshVal) {
      try {
        const refreshRes = await fetch(`${API_BASE}/auth/token/refresh/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refresh: refreshVal }),
        });

        if (refreshRes.ok) {
          const refreshJson = await refreshRes.json();
          const newAccess = refreshJson.data.access;
          const newRefresh = refreshJson.data.refresh || refreshVal;

          localStorage.setItem("access_token", newAccess);
          localStorage.setItem("refresh_token", newRefresh);

          // Retry the request with the new access token
          headers["Authorization"] = `Bearer ${newAccess}`;
          res = await fetch(`${API_BASE}${endpoint}`, {
            method: upperMethod,
            headers,
            body: body ? JSON.stringify(body) : undefined,
          });
        }
      } catch (err) {
        console.error("Token refresh failed:", err);
      }
    }
  }

  const json = await res.json();

  if (!res.ok) {
    if (res.status === 401) {
      localStorage.removeItem("user");
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      if (window.location.pathname !== "/auth/login") {
        window.location.href = "/auth/login";
      }
    }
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
  const refresh = localStorage.getItem("refresh_token");
  await request("/auth/logout/", {
    method: "POST",
    body: { refresh },
  });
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
 * Update college/institution settings.
 * @param {object} payload
 * @returns {Promise<object>}
 */
export async function updateInstitutionSettings(payload) {
  const json = await request("/dashboard/college/", {
    method: "PUT",
    body: payload,
  });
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
 * Get mentor dashboard payload.
 * @returns {Promise<object>}
 */
export async function fetchMentorDashboard() {
  const json = await request("/dashboard/mentor/");
  return json.data;
}

/**
 * Get mentor's assigned colleges.
 * @returns {Promise<Array>}
 */
export async function fetchMentorAssignments() {
  const json = await request("/mentor/assignments/");
  return json.data;
}

/**
 * Get mentor review for a specific college application.
 * @param {number|string} collegeUserId
 * @returns {Promise<object>}
 */
export async function getMentorReview(collegeUserId) {
  const json = await request(`/mentor/review/${collegeUserId}/`);
  return json.data;
}

/**
 * Create or update a mentor review for a college application.
 * @param {number|string} collegeUserId
 * @param {object} data
 * @returns {Promise<object>}
 */
export async function saveMentorReview(collegeUserId, data) {
  const json = await request(`/mentor/review/${collegeUserId}/`, {
    method: "PUT",
    body: data,
  });
  return json.data;
}

/**
 * Get review history for a college application.
 * Accessible by mentors, admins, and principals.
 * @param {number|string} collegeUserId
 * @returns {Promise<Array>}
 */
export async function fetchMentorReviewHistory(collegeUserId) {
  const json = await request(`/mentor/review/${collegeUserId}/history/`);
  return json.data;
}

/* ── Admin Mentor Management API ────────────────────────────── */

/**
 * Fetch all mentors (Admin only).
 * @returns {Promise<Array>}
 */
export async function fetchAdminMentors() {
  const json = await request("/admin/mentors/");
  return json.data;
}

/**
 * Fetch all mentor assignments (Admin only).
 * @param {number} [mentorId] - optional filter
 * @returns {Promise<Array>}
 */
export async function fetchAdminMentorAssignments(mentorId) {
  const query = mentorId ? `?mentor_id=${mentorId}` : "";
  const json = await request(`/admin/mentor-assignments/${query}`);
  return json.data;
}

/**
 * Create a mentor-college assignment (Admin only).
 * @param {{ mentor_id: number, college_id: number, notes?: string }} payload
 * @returns {Promise<object>}
 */
export async function createMentorAssignment(payload) {
  const json = await request("/admin/mentor-assignments/", {
    method: "POST",
    body: payload,
  });
  return json.data;
}

/**
 * Delete (deactivate) a mentor assignment (Admin only).
 * @param {number} assignmentId
 * @returns {Promise<void>}
 */
export async function deleteMentorAssignment(assignmentId) {
  await request(`/admin/mentor-assignments/${assignmentId}/`, {
    method: "DELETE",
  });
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

/* ── College Profile API ────────────────────────────────────── */

export async function saveCollegeProfile(data) {
  return await request("/college/profile/", {
    method: "POST",
    body: data,
  });
}

export async function getCollegeProfile(id = null) {
  if (!id || id === "new") {
    // If no ID is provided, try to create/get an empty draft using POST
    return await request("/college/profile/", {
      method: "POST",
      body: {}
    });
  }
  
  return await request(`/college/profile/${id}/?compare=true`, {
    method: "GET"
  });
}

export async function updateCollegeProfile(id, data) {
  return await request(`/college/profile/${id}/`, {
    method: "PUT",
    body: data,
  });
}

export async function submitCollegeProfile(id) {
  return await request(`/college/profile/${id}/submit/`, {
    method: "POST",
  });
}

/* ── Self-Assessment (Annexure II) API ──────────────────────── */

export async function saveSelfAssessment(data) {
  return await request("/college/self-assessment/", {
    method: "POST",
    body: data,
  });
}

export async function getSelfAssessment(id = null) {
  if (!id || id === "new") {
    return await request("/college/self-assessment/", {
      method: "POST",
      body: {}
    });
  }
  return await request(`/college/self-assessment/${id}/?compare=true`, {
    method: "GET"
  });
}

export async function updateSelfAssessment(id, data) {
  return await request(`/college/self-assessment/${id}/`, {
    method: "PUT",
    body: data,
  });
}

export async function submitSelfAssessment(id) {
  return await request(`/college/self-assessment/${id}/submit/`, {
    method: "POST",
  });
}

/* ── Annual Action Plan (Annexure III) ──────────────────────────── */

export async function saveActionPlan(data) {
  return await request('/college/action-plan/', {
    method: 'POST',
    body: data,
  });
}

export async function getActionPlan(id = null) {
  if (!id || id === "new") {
    return await request('/college/action-plan/', {
      method: 'POST',
      body: {},
    });
  }
  return await request(`/college/action-plan/${id}/?compare=true`, {
    method: 'GET',
  });
}

export async function updateActionPlan(id, data) {
  return await request(`/college/action-plan/${id}/`, {
    method: 'PUT',
    body: data,
  });
}

export async function submitActionPlan(id) {
  return await request(`/college/action-plan/${id}/submit/`, {
    method: 'POST',
  });
}

export async function fetchActionPlanBenchmarks() {
  const json = await request('/action-plan-benchmarks/');
  return json.data;
}

export async function fetchActionPlanMatrix() {
  const json = await request('/college/action-plan/matrix/');
  return json.data;
}

async function downloadFileRequest(url) {
  let token = localStorage.getItem("access_token");
  let response = await fetch(url, {
    method: "GET",
    headers: {
      "Authorization": token ? `Bearer ${token}` : ""
    }
  });

  // Handle automatic token refresh on 401 Unauthorized
  if (response.status === 401) {
    const refreshVal = localStorage.getItem("refresh_token");
    if (refreshVal) {
      try {
        const refreshRes = await fetch(`${API_BASE}/auth/token/refresh/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refresh: refreshVal }),
        });

        if (refreshRes.ok) {
          const refreshJson = await refreshRes.json();
          const newAccess = refreshJson.data.access;
          const newRefresh = refreshJson.data.refresh || refreshVal;

          localStorage.setItem("access_token", newAccess);
          localStorage.setItem("refresh_token", newRefresh);

          // Retry the request with the new access token
          response = await fetch(url, {
            method: "GET",
            headers: {
              "Authorization": `Bearer ${newAccess}`
            }
          });
        }
      } catch (err) {
        console.error("Token refresh failed:", err);
      }
    }
  }

  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem("user");
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      if (window.location.pathname !== "/auth/login") {
        window.location.href = "/auth/login";
      }
      throw new Error("Session expired. Please log in again.");
    }

    // Try parsing backend error messages
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      try {
        const json = await response.json();
        throw new Error(json.message || json.detail || "Server error occurred during report generation");
      } catch (e) {
        throw new Error("Failed to parse error message from server");
      }
    } else {
      try {
        const text = await response.text();
        throw new Error(text || "Server error occurred during report generation");
      } catch (e) {
        throw new Error("Failed to read server error response");
      }
    }
  }

  return await response.blob();
}

export async function downloadActionPlanExcel(colleges, year) {
  return await downloadFileRequest(`${API_BASE}/college/action-plan/export/?colleges=${colleges}&year=${year}`);
}

export async function downloadActionPlanPDF(colleges, year) {
  return await downloadFileRequest(`${API_BASE}/college/action-plan/export-pdf/?colleges=${colleges}&year=${year}`);
}

export async function downloadPerformanceReport({ colleges, year, format, district, type, search }) {
  const query = new URLSearchParams();
  if (colleges) query.append("colleges", colleges);
  if (year) query.append("year", year);
  if (format) query.append("export_format", format);
  if (district) query.append("district", district);
  if (type) query.append("type", type);
  if (search) query.append("search", search);

  const qStr = query.toString() ? `?${query.toString()}` : "";
  return await downloadFileRequest(`${API_BASE}/college/action-plan/export-performance/${qStr}`);
}



/* ── College Documents API ──────────────────────────────────── */

/**
 * Upload a file directly to Cloudinary (unsigned, using upload preset).
 * Returns the Cloudinary response object: { secure_url, public_id, bytes, format, original_filename }
 *
 * @param {File}   file     - The File object to upload
 * @param {string} userId   - Used to set a folder path on Cloudinary
 * @param {function} onProgress - Optional (progress: 0–100) callback
 */
export async function uploadToCloudinary(file, userId, onProgress) {
  const cloudName   = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    throw new Error("Cloudinary environment variables not configured.");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);
  // formData.append("folder", `msc-scheme/documents/${userId}`); // Often causes 400 error on unsigned uploads

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    if (onProgress) {
      xhr.upload.addEventListener("progress", (e) => {
        if (e.lengthComputable) {
          onProgress(Math.round((e.loaded / e.total) * 100));
        }
      });
    }

    xhr.addEventListener("load", () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(JSON.parse(xhr.responseText));
      } else {
        const err = new Error("Cloudinary upload failed.");
        err.status = xhr.status;
        try {
          err.detail = JSON.parse(xhr.responseText);
          console.error("Cloudinary error detail:", JSON.stringify(err.detail, null, 2));
        } catch (_) { /* ignore */ }
        reject(err);
      }
    });

    xhr.addEventListener("error", () => reject(new Error("Network error during Cloudinary upload.")));
    xhr.addEventListener("abort", () => reject(new Error("Upload aborted.")));

    xhr.open("POST", `https://api.cloudinary.com/v1_1/${cloudName}/raw/upload`);
    xhr.send(formData);
  });
}

/**
 * Save Cloudinary document metadata to Django after a successful upload.
 *
 * @param {{ document_type, original_name, cloudinary_url, cloudinary_public_id, file_size, file_format }} payload
 */
export async function saveDocumentMetadata(payload) {
  const json = await request("/college/documents/", {
    method: "POST",
    body: payload,
  });
  return json.data;
}

/**
 * Fetch all active documents for the authenticated principal.
 * @returns {Promise<Array>}
 */
export async function fetchMyDocuments() {
  const json = await request("/college/documents/my/");
  return json.data;
}

/**
 * Fetch documents for a specific college user (admin/committee only).
 * @param {number} collegeUserId
 */
export async function fetchCollegeDocuments(collegeUserId) {
  const json = await request(`/college/documents/college/${collegeUserId}/`);
  return json.data;
}

/**
 * Soft-delete a document.
 * @param {number} documentId
 */
export async function deleteDocument(documentId) {
  const json = await request(`/college/documents/${documentId}/delete/`, {
    method: "DELETE",
  });
  return json;
}

/* ── Application Tracker API ────────────────────────────────── */

/**
 * Fetch the current principal's application (auto-creates draft if needed).
 * @returns {Promise<object>}
 */
export async function fetchDashboardData() {
  const json = await request("/dashboard/college/");
  return json.data;
}

/**
 * Update a specific section's completion and recalculate overall.
 * @param {string} section - Section key, e.g. 'basicInfo'
 * @param {{ total: number, filled: number }} fields
 * @returns {Promise<object>}
 */
export async function updateSectionCompletion(section, fields) {
  const json = await request("/application/completion/", {
    method: "PUT",
    body: { section, fields },
  });
  return json.data;
}

/**
 * Submit the application with declaration acceptance.
 * @param {boolean} declarationAccepted
 * @returns {Promise<object>}
 */
export async function submitApplication(declarationAccepted) {
  const json = await request("/application/submit/", {
    method: "POST",
    body: { declaration_accepted: declarationAccepted },
  });
  return json.data;
}

/**
 * Fetch a specific college's application details (Admin/Committee).
 * @param {number} collegeUserId
 * @returns {Promise<object>}
 */
export async function fetchApplicationStatus(collegeUserId) {
  const json = await request(`/application/status/${collegeUserId}/`);
  return json.data;
}

/**
 * Update the status of an application (Admin/Committee).
 * @param {number} collegeUserId 
 * @param {string} status 
 * @param {string} remarks 
 * @returns {Promise<object>}
 */
export async function updateApplicationStatus(collegeUserId, status, remarks = "") {
  const json = await request(`/application/status/${collegeUserId}/`, {
    method: "PUT",
    body: { status, remarks },
  });
  return json.data;
}

/* ── News & Notices API ────────────────────────────────────── */

/**
 * Fetch published active news and notices for the public home page.
 * @returns {Promise<Array>}
 */
export async function fetchPublicNewsNotices() {
  const json = await request("/public/news-notices/");
  return json.data;
}

/**
 * Fetch all news and notices for the Admin Dashboard management.
 * @returns {Promise<Array>}
 */
export async function fetchAdminNewsNotices() {
  const json = await request("/admin/news-notices/");
  return json.data;
}

/**
 * Create a new news/notice entry (Admin only).
 * @param {object} payload
 * @returns {Promise<object>}
 */
export async function createNewsNotice(payload) {
  const json = await request("/admin/news-notices/", {
    method: "POST",
    body: payload,
  });
  return json.data;
}

/**
 * Update an existing news/notice entry (Admin only).
 * @param {number} id
 * @param {object} payload
 * @returns {Promise<object>}
 */
export async function updateNewsNotice(id, payload) {
  const json = await request(`/admin/news-notices/${id}/`, {
    method: "PUT",
    body: payload,
  });
  return json.data;
}

/**
 * Delete a news/notice entry (Admin only).
 * @param {number} id
 * @returns {Promise<void>}
 */
export async function deleteNewsNotice(id) {
  await request(`/admin/news-notices/${id}/`, {
    method: "DELETE",
  });
}


/* ── Events API ────────────────────────────────────────────── */

/**
 * Fetch public events.
 * @param {object} params - search or upcoming flags
 * @returns {Promise<Array>}
 */
export async function fetchPublicEvents(params = {}) {
  const query = new URLSearchParams();
  if (params.search) query.append("search", params.search);
  if (params.upcoming) query.append("upcoming", params.upcoming);
  const qStr = query.toString() ? `?${query.toString()}` : "";
  const json = await request(`/public/events/${qStr}`);
  return json.data;
}

/**
 * Fetch public event detail.
 * @param {number} id
 * @returns {Promise<object>}
 */
export async function fetchPublicEventDetail(id) {
  const json = await request(`/public/events/${id}/`);
  return json.data;
}

/**
 * Fetch all events for Admin Dashboard.
 * @returns {Promise<Array>}
 */
export async function fetchAdminEvents() {
  const json = await request("/admin/events/");
  return json.data;
}

/**
 * Create a new event record (Admin only).
 * @param {object} payload
 * @returns {Promise<object>}
 */
export async function createEvent(payload) {
  const json = await request("/admin/events/", {
    method: "POST",
    body: payload,
  });
  return json.data;
}

/**
 * Update an existing event record (Admin only).
 * @param {number} id
 * @param {object} payload
 * @returns {Promise<object>}
 */
export async function updateEvent(id, payload) {
  const json = await request(`/admin/events/${id}/`, {
    method: "PUT",
    body: payload,
  });
  return json.data;
}

/**
 * Delete an event record (Admin only).
 * @param {number} id
 * @returns {Promise<void>}
 */
export async function deleteEvent(id) {
  await request(`/admin/events/${id}/`, {
    method: "DELETE",
  });
}


/* ── Downloads API ─────────────────────────────────────────── */

/**
 * Fetch published downloads list.
 * @param {object} params - category or search filters
 * @returns {Promise<Array>}
 */
export async function fetchPublicDownloads(params = {}) {
  const query = new URLSearchParams();
  if (params.category) query.append("category", params.category);
  if (params.search) query.append("search", params.search);
  const qStr = query.toString() ? `?${query.toString()}` : "";
  const json = await request(`/public/downloads/${qStr}`);
  return json.data;
}

/**
 * Track a document download (increments counter).
 * @param {number} id
 * @returns {Promise<object>}
 */
export async function trackDownload(id) {
  const json = await request(`/public/downloads/${id}/track/`, {
    method: "POST",
  });
  return json.data;
}

/**
 * Fetch all documents for Admin Dashboard.
 * @returns {Promise<Array>}
 */
export async function fetchAdminDownloads() {
  const json = await request("/admin/downloads/");
  return json.data;
}

/**
 * Register a new document (Admin only).
 * @param {object} payload
 * @returns {Promise<object>}
 */
export async function createDownload(payload) {
  const json = await request("/admin/downloads/", {
    method: "POST",
    body: payload,
  });
  return json.data;
}

/**
 * Update an existing document configuration (Admin only).
 * @param {number} id
 * @param {object} payload
 * @returns {Promise<object>}
 */
export async function updateDownload(id, payload) {
  const json = await request(`/admin/downloads/${id}/`, {
    method: "PUT",
    body: payload,
  });
  return json.data;
}

/**
 * Delete a document configuration (Admin only).
 * @param {number} id
 * @returns {Promise<void>}
 */
export async function deleteDownload(id) {
  await request(`/admin/downloads/${id}/`, {
    method: "DELETE",
  });
}


/* ── Public Map and Stats API ───────────────────────────────── */

/**
 * Fetch public college list with optional filters.
 * @param {object} params — { district, type, naac, model_sanskriti, search, sort }
 */
export async function fetchPublicColleges(params = {}) {
  const query = new URLSearchParams();
  if (params.district) query.append("district", params.district);
  if (params.type) query.append("type", params.type);
  if (params.naac) query.append("naac", params.naac);
  if (params.model_sanskriti) query.append("model_sanskriti", params.model_sanskriti);
  if (params.search) query.append("search", params.search);
  if (params.sort) query.append("sort", params.sort);
  const qStr = query.toString() ? `?${query.toString()}` : "";
  const json = await request(`/public/colleges/${qStr}`);
  return json.data;
}

/**
 * Fetch district college count statistics.
 */
export async function fetchPublicDistrictStats() {
  const json = await request("/public/districts/");
  return json.data;
}


/* ── Hero Section Configuration API ────────────────────────── */

/**
 * Fetch the active Hero Section configuration.
 */
export async function fetchHeroConfig() {
  return await request("/hero-config/");
}

/**
 * Update the Hero Section configuration (Admin only).
 */
export async function updateHeroConfig(payload) {
  return await request("/hero-config/", {
    method: "PUT",
    body: payload,
  });
}


/* ── Form Configurations API (Admin only) ────────────────────── */

/**
 * Fetch all college form permission configurations.
 */
export async function fetchFormConfigurations() {
  const json = await request("/admin/form-configurations/");
  return json.data;
}

/**
 * Update form permission configuration for a college.
 */
export async function updateFormConfiguration(collegeId, payload) {
  const json = await request(`/admin/form-configurations/${collegeId}/`, {
    method: "POST",
    body: payload,
  });
  return json.data;
}





