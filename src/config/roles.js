// Roles
const ROLES = Object.freeze({
  VIEWER:  'viewer',
  ANALYST: 'analyst',
  ADMIN:   'admin',
});


const PERMISSIONS = Object.freeze({
  // Record operations
  CREATE_RECORD:  [ROLES.ADMIN],
  UPDATE_RECORD:  [ROLES.ADMIN],
  DELETE_RECORD:  [ROLES.ADMIN],
  VIEW_RECORDS:   [ROLES.VIEWER, ROLES.ANALYST, ROLES.ADMIN],

  // Dashboard / analytics
  VIEW_SUMMARY:   [ROLES.ANALYST, ROLES.ADMIN],
  VIEW_TRENDS:    [ROLES.ANALYST, ROLES.ADMIN],
  VIEW_RECENT:    [ROLES.VIEWER, ROLES.ANALYST, ROLES.ADMIN],

  // User management
  MANAGE_USERS:   [ROLES.ADMIN],
  VIEW_USERS:     [ROLES.ADMIN],
});

export { ROLES, PERMISSIONS };