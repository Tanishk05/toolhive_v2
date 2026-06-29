export type Role =
  | 'GUEST'
  | 'USER'
  | 'PREMIUM_USER'
  | 'VERIFIED_CREATOR'
  | 'AUTHOR'
  | 'SUPPORT'
  | 'ANALYTICS_VIEWER'
  | 'MODERATOR'
  | 'EDITOR'
  | 'PLATFORM_ADMIN'
  | 'SUPER_ADMIN';

export type Permission =
  // Tools
  | 'CREATE_TOOL'
  | 'EDIT_OWN_TOOL'
  | 'EDIT_ANY_TOOL'
  | 'DELETE_OWN_TOOL'
  | 'DELETE_ANY_TOOL'
  // Workflows
  | 'CREATE_WORKFLOW'
  | 'EDIT_OWN_WORKFLOW'
  | 'EDIT_ANY_WORKFLOW'
  // Collections
  | 'CREATE_COLLECTION'
  // Moderation
  | 'APPROVE_REVIEWS'
  | 'BAN_USERS'
  // Admin
  | 'ACCESS_ADMIN_PANEL'
  | 'MANAGE_SETTINGS';

const baseUserPerms: Permission[] = [
  'CREATE_TOOL',
  'EDIT_OWN_TOOL',
  'DELETE_OWN_TOOL',
  'CREATE_WORKFLOW',
  'EDIT_OWN_WORKFLOW',
  'CREATE_COLLECTION',
];

const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  GUEST: [],
  USER: [...baseUserPerms],
  PREMIUM_USER: [...baseUserPerms],
  VERIFIED_CREATOR: [...baseUserPerms],
  AUTHOR: [...baseUserPerms],
  SUPPORT: [...baseUserPerms],
  ANALYTICS_VIEWER: [...baseUserPerms, 'ACCESS_ADMIN_PANEL'],
  MODERATOR: [
    ...baseUserPerms,
    'EDIT_ANY_TOOL',
    'EDIT_ANY_WORKFLOW',
    'APPROVE_REVIEWS',
    'ACCESS_ADMIN_PANEL',
  ],
  EDITOR: [
    ...baseUserPerms,
    'EDIT_ANY_TOOL',
    'EDIT_ANY_WORKFLOW',
    'DELETE_ANY_TOOL',
    'APPROVE_REVIEWS',
    'ACCESS_ADMIN_PANEL',
  ],
  PLATFORM_ADMIN: [
    ...baseUserPerms,
    'EDIT_ANY_TOOL',
    'EDIT_ANY_WORKFLOW',
    'DELETE_ANY_TOOL',
    'APPROVE_REVIEWS',
    'BAN_USERS',
    'ACCESS_ADMIN_PANEL',
    'MANAGE_SETTINGS',
  ],
  SUPER_ADMIN: [
    ...baseUserPerms,
    'EDIT_ANY_TOOL',
    'EDIT_ANY_WORKFLOW',
    'DELETE_ANY_TOOL',
    'APPROVE_REVIEWS',
    'BAN_USERS',
    'ACCESS_ADMIN_PANEL',
    'MANAGE_SETTINGS',
  ],
};

export function hasPermission(role: Role | undefined | null, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.includes(permission) || false;
}

export function hasRole(userRole: Role | undefined | null, requiredRole: Role | Role[]): boolean {
  if (!userRole) return false;

  if (Array.isArray(requiredRole)) {
    return requiredRole.includes(userRole);
  }
  return userRole === requiredRole;
}
