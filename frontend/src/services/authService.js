import { TASK_STATUS } from "../data/tasks";

/**
 * Demo authentication & authorization helpers.
 * Structured as async-ready service functions for future Spring Boot JWT integration.
 */

export const DEMO_ACCOUNTS = {
  Admin: {
    id: "USR-07",
    name: "Vikram Malhotra",
    email: "admin@worksphere.io",
    role: "Admin",
  },
  Manager: {
    id: "USR-02",
    name: "Priya Sharma",
    email: "manager@worksphere.io",
    role: "Manager",
  },
  Employee: {
    id: "USR-01",
    name: "Arshdeep Singh",
    email: "employee@worksphere.io",
    role: "Employee",
  },
};

export function authenticateDemoUser(email, password, users = []) {
  const normalized = email.trim().toLowerCase();

  // Check demo credentials first
  const demoMatch = Object.values(DEMO_ACCOUNTS).find(
    (acc) => acc.email.toLowerCase() === normalized
  );
  if (demoMatch) {
    if (password.length < 6) {
      return { ok: false, error: "Invalid credentials." };
    }
    return { ok: true, user: demoMatch };
  }

  // Otherwise match against registered/created users in workspace state
  const found = users.find((u) => u.email.toLowerCase() === normalized);
  if (!found) {
    return {
      ok: false,
      error: "No account found for this email. Try demo credentials or register.",
    };
  }
  if (found.status === "Inactive") {
    return {
      ok: false,
      error: "This account has been deactivated by an Administrator.",
    };
  }
  if (password.length < 6) {
    return { ok: false, error: "Invalid password." };
  }

  return {
    ok: true,
    user: {
      id: found.id,
      name: found.name,
      email: found.email,
      role: found.role,
    },
  };
}

export function registerDemoUser({ email }, users = []) {
  const normalized = email.trim().toLowerCase();
  const existsInUsers = users.some(
    (u) => u.email.toLowerCase() === normalized
  );
  const existsInDemo = Object.values(DEMO_ACCOUNTS).some(
    (acc) => acc.email.toLowerCase() === normalized
  );
  if (existsInUsers || existsInDemo) {
    return {
      ok: false,
      error: "An account with this email already exists. Please sign in.",
    };
  }
  return { ok: true };
}

const TRANSITION_RULES = {
  [TASK_STATUS.TODO]: {
    next: [TASK_STATUS.IN_PROGRESS],
    roles: ["Employee", "Manager"],
  },
  [TASK_STATUS.IN_PROGRESS]: {
    next: [TASK_STATUS.SUBMITTED],
    roles: ["Employee"],
  },
  [TASK_STATUS.SUBMITTED]: {
    next: [TASK_STATUS.IN_REVIEW],
    roles: ["Manager"],
  },
  [TASK_STATUS.IN_REVIEW]: {
    next: [TASK_STATUS.COMPLETED, TASK_STATUS.CHANGES_REQUESTED],
    roles: ["Manager"],
  },
  [TASK_STATUS.CHANGES_REQUESTED]: {
    next: [TASK_STATUS.IN_PROGRESS],
    roles: ["Employee"],
  },
  [TASK_STATUS.COMPLETED]: {
    next: [],
    roles: [],
  },
};

export function canTransitionTask(currentStatus, nextStatus, actorRole) {
  const rule = TRANSITION_RULES[currentStatus];
  if (!rule) return false;
  return rule.next.includes(nextStatus) && rule.roles.includes(actorRole);
}

