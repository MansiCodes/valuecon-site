/**
 * Role-based access control: the single source of truth for who can do what.
 * The API enforces these permissions; the client receives them to shape its UI.
 */

export const PERMISSIONS = Object.freeze({
  DASHBOARD_VIEW: "dashboard:view",
  ORDERS_VIEW: "orders:view",
  ORDERS_UPDATE: "orders:update",
  PRODUCTS_VIEW: "products:view",
  PRODUCTS_WRITE: "products:write",
  PRODUCTS_DELETE: "products:delete",
  CUSTOMERS_VIEW: "customers:view",
  CUSTOMERS_MANAGE: "customers:manage",
  STAFF_MANAGE: "staff:manage",
  VISITORS_VIEW: "visitors:view",
  POLICIES_MANAGE: "policies:manage",
});

const P = PERMISSIONS;

export const ROLES = Object.freeze({
  USER: "user",
  SUPERADMIN: "superadmin",
});

export const ROLE_LIST = Object.values(ROLES);

/** To add a limited staff role later, add it to ROLES and give it a subset of PERMISSIONS here. */
export const ROLE_PERMISSIONS = Object.freeze({
  [ROLES.USER]: Object.freeze([]),
  [ROLES.SUPERADMIN]: Object.freeze(Object.values(P)),
});

export const isStaffRole = (role) => role !== ROLES.USER && ROLE_LIST.includes(role);

function envList(name) {
  return String(process.env[name] || "")
    .split(",")
    .map((v) => v.trim().toLowerCase())
    .filter(Boolean);
}

function envPhones() {
  return envList("SUPERADMIN_PHONES").map((p) => {
    const digits = p.replace(/\D/g, "");
    return digits.length === 10 ? `91${digits}` : digits;
  });
}

/** Stored role, upgraded to superadmin for accounts listed in SUPERADMIN_EMAILS / SUPERADMIN_PHONES. */
export function roleOf(user) {
  if (!user) return ROLES.USER;
  if (user.email && envList("SUPERADMIN_EMAILS").includes(String(user.email).toLowerCase())) return ROLES.SUPERADMIN;
  if (user.phone && envPhones().includes(user.phone)) return ROLES.SUPERADMIN;
  return ROLE_LIST.includes(user.role) ? user.role : ROLES.USER;
}

export const permissionsOf = (user) => ROLE_PERMISSIONS[roleOf(user)];

export const can = (user, permission) => permissionsOf(user).includes(permission);

/** Superadmins manage other accounts, never their own (so nobody can lock themselves out). */
export function canManageAccount(actor, target) {
  if (!actor || !target) return false;
  if (String(actor._id) === String(target._id)) return false;
  return roleOf(actor) === ROLES.SUPERADMIN;
}
