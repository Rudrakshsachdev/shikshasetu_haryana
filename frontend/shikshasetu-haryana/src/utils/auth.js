export function getStoredUser() {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function getAccessToken() {
  return localStorage.getItem("access_token");
}

export function getRefreshToken() {
  return localStorage.getItem("refresh_token");
}

export function isAuthenticated() {
  return Boolean(getAccessToken());
}

export function clearSession() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("user");
}

export function getDefaultDashboardPath() {
  const user = getStoredUser();
  if (!user) return "/login";
  return user.role === "admin" ? "/admin/dashboard" : "/dashboard";
}
