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

export function getDefaultDashboardPath(role, collegeCode) {
  if (!role) return "/auth/login";

  switch (role) {
    case "admin":
      return "/admin/dashboard";
    case "principal":
      return collegeCode ? `/institutions/${collegeCode}/dashboard` : "/college/dashboard";
    case "mentor":
      return "/mentor/dashboard";
    default:
      return "/dashboard";
  }
}

export function getRoleRoutePrefix(role) {
  switch (role) {
    case "admin":
      return "/admin/dashboard/applications";
    case "mentor":
      return "/mentor/dashboard/applications";
    default:
      return "/admin/dashboard/applications"; // default/fallback
  }
}


