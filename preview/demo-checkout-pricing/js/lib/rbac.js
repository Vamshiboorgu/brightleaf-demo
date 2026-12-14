// Permission map. Gate on a permission string, never on a role name in a page.
export const PERMISSIONS = {
  guest: ["catalog:read", "cart:write", "code:apply", "order:create"],
  customer: ["order:read:own"],
  staff: ["order:read:all", "order:update"],
  admin: ["refund", "product:write", "code:write", "user:write"],
};

// Each role inherits the one before it.
const ORDER = ["guest", "customer", "staff", "admin"];
for (let i = 1; i < ORDER.length; i++) {
  PERMISSIONS[ORDER[i]] = [...PERMISSIONS[ORDER[i - 1]], ...PERMISSIONS[ORDER[i]]];
}

export const ROLES = ORDER;

export function can(session, action) {
  const role = session?.role ?? "guest";
  return (PERMISSIONS[role] ?? PERMISSIONS.guest).includes(action);
}
