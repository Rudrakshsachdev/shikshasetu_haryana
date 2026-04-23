export function getStoredUser() {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function isAuthenticated() {
  return Boolean(getStoredUser());
}

export function clearSession() {
  localStorage.removeItem("user");
}

export function getDefaultDashboardPath() {
  const user = getStoredUser();
  if (!user) return "/login";
  return user.role === "admin" ? "/admin/dashboard" : "/dashboard";
}
