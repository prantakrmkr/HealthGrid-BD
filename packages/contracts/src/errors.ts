export const ERROR_CODES = {
  AUTH_INVALID_CREDENTIALS: 'auth.invalid_credentials',
  AUTH_ACCOUNT_LOCKED: 'auth.account_locked',
  AUTH_TOKEN_EXPIRED: 'auth.token_expired',
  AUTH_TOKEN_INVALID: 'auth.token_invalid',
  TENANTS_NOT_FOUND: 'tenants.not_found',
  TENANTS_DUPLICATE_CODE: 'tenants.duplicate_code',
  FACILITIES_NOT_FOUND: 'facilities.not_found',
  FACILITIES_DUPLICATE_CODE: 'facilities.duplicate_code',
  USERS_EMAIL_TAKEN: 'users.email_taken',
  RBAC_FORBIDDEN: 'rbac.forbidden',
  TENANT_MISMATCH: 'tenant.mismatch',
  VALIDATION_FAILED: 'validation.failed',
  INTERNAL_ERROR: 'internal.error',
} as const;

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];
