/**
 * Role constants — must stay in sync with server/models/User.js ROLES.
 * Centralizing these avoids typo-prone string literals scattered across
 * route guards, UI conditionals, and forms.
 */
export const ROLES = Object.freeze({
  ADMIN: 'admin',
  EDITOR: 'editor',
  VIEWER: 'viewer',
});

export const ALL_ROLES = Object.values(ROLES);

/** Human-friendly labels for displaying roles in the UI. */
export const ROLE_LABELS = {
  [ROLES.ADMIN]: 'Admin',
  [ROLES.EDITOR]: 'Editor',
  [ROLES.VIEWER]: 'Viewer',
};
