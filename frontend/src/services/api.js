const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8080/api";
const API_ORIGIN = API_BASE.replace(/\/api\/?$/, "");
const TOKEN_KEY = "worksphere_token_v1";

export function buildAuthFileUrl(url) {
  if (!url) return "";
  if (url.startsWith("blob:") || url.startsWith("data:")) return url;
  const resolved = url.startsWith("/") ? `${API_ORIGIN}${url}` : url;
  const token = getToken();
  return token ? `${resolved}?token=${encodeURIComponent(token)}` : resolved;
}

export function getToken() {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    if (token) {
      sessionStorage.setItem(TOKEN_KEY, token);
    } else {
      sessionStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    const msg =
      (data && (data.message || data.error)) ||
      `Request failed (${res.status})`;
    throw new Error(msg);
  }

  return data;
}

export const authApi = {
  login: (email, password) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (name, email, password) =>
    request("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),
  me: () => request("/auth/me"),
  updateProfile: (name, email, avatarUrl) =>
    request("/auth/profile", {
      method: "PUT",
      body: JSON.stringify({ name, email, avatarUrl }),
    }),
};

export const adminApi = {
  getUsers: () => request("/admin/users"),
  createUser: (payload) =>
    request("/admin/users", { method: "POST", body: JSON.stringify(payload) }),
  updateUser: (id, payload) =>
    request(`/admin/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  toggleUserStatus: (id) =>
    request(`/admin/users/${id}/status`, { method: "PATCH" }),
  resetUserPassword: (id, newPassword) =>
    request(`/admin/users/${id}/reset-password`, {
      method: "POST",
      body: JSON.stringify({ newPassword }),
    }),
  getTeams: () => request("/admin/teams"),
  createTeam: (payload) =>
    request("/admin/teams", { method: "POST", body: JSON.stringify(payload) }),
  updateTeam: (id, payload) =>
    request(`/admin/teams/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  getProjects: () => request("/admin/projects"),
  createProject: (payload) =>
    request("/admin/projects", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateProject: (id, payload) =>
    request(`/admin/projects/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  getTasks: () => request("/admin/tasks"),
  getActivities: () => request("/admin/activities"),
};

export const managerApi = {
  getProjects: () => request("/manager/projects"),
  completeProject: (id, payload) =>
    request(`/manager/projects/${id}/complete`, {
      method: "POST",
      body: JSON.stringify(payload || {}),
    }),
  getTasks: () => request("/manager/tasks"),
  createTask: (payload) =>
    request("/manager/tasks", { method: "POST", body: JSON.stringify(payload) }),
  reassignTask: (id, assigneeId) =>
    request(`/manager/tasks/${id}/reassign`, {
      method: "PATCH",
      body: JSON.stringify({ assigneeId }),
    }),
  cancelTask: (id) =>
    request(`/manager/tasks/${id}/cancel`, { method: "PATCH" }),
  openReview: (id) =>
    request(`/manager/tasks/${id}/open-review`, { method: "POST" }),
  approveTask: (id, feedback) =>
    request(`/manager/tasks/${id}/approve`, {
      method: "POST",
      body: JSON.stringify({ feedback }),
    }),
  requestChanges: (id, feedback) =>
    request(`/manager/tasks/${id}/request-changes`, {
      method: "POST",
      body: JSON.stringify({ feedback }),
    }),
  getTeam: () => request("/manager/team"),
  addTeamMember: (employeeId) =>
    request(`/manager/team/${employeeId}`, { method: "POST" }),
  removeTeamMember: (employeeId) =>
    request(`/manager/team/${employeeId}`, { method: "DELETE" }),
  getActivities: () => request("/manager/activities"),
  getQueries: () => request("/manager/queries"),
  replyQuery: (id, reply) =>
    request(`/manager/queries/${id}/reply`, {
      method: "POST",
      body: JSON.stringify({ reply }),
    }),
};

export const notificationsApi = {
  list: () => request("/notifications"),
  markAllRead: () => request("/notifications/read-all", { method: "POST" }),
};

export const employeeApi = {
  getTasks: () => request("/employee/tasks"),
  startTask: (id) =>
    request(`/employee/tasks/${id}/start`, { method: "POST" }),
  submitWork: (id, payload) =>
    request(`/employee/tasks/${id}/submit`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getTeam: () => request("/employee/team"),
  getActivities: () => request("/employee/activities"),
  getTaskQueries: (id) => request(`/employee/tasks/${id}/queries`),
  askTaskQuery: (id, question) =>
    request(`/employee/tasks/${id}/queries`, {
      method: "POST",
      body: JSON.stringify({ question }),
    }),
};

export const filesApi = {
  upload: async (file) => {
    const token = getToken();
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch(`${API_BASE}/files/upload`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    const text = await res.text();
    let data;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }
    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        throw new Error("Session expired or unauthorized. Please sign out and sign in again.");
      }
      throw new Error(data?.message || data?.error || `File upload failed (${res.status}).`);
    }
    return data;
  },
};
