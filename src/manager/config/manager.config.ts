// Configuration constants for Manager Controller

export const MANAGER_CONFIG = {
  // Default pagination values
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 10,
    MAX_LIMIT: 100,
    MIN_LIMIT: 1,
  },

  // HTTP Status codes
  HTTP_STATUS: {
    CREATED: 201,
    OK: 200,
    NO_CONTENT: 204,
    BAD_REQUEST: 400,
    NOT_FOUND: 404,
    INTERNAL_SERVER_ERROR: 500,
  },

  // Sort order options
  SORT_ORDER: {
    ASC: 'asc',
    DESC: 'desc',
  } as const,

  // Search configuration
  SEARCH: {
    MIN_SEARCH_LENGTH: 2,
    MAX_SEARCH_LENGTH: 100,
    DEFAULT_SEARCH_FIELDS: ['name', 'description', 'title'],
  },

  // Batch operation limits
  BATCH: {
    MAX_CREATE_BATCH_SIZE: 100,
    MAX_UPDATE_BATCH_SIZE: 50,
    MAX_DELETE_BATCH_SIZE: 50,
  },

  // Entity validation
  ENTITIES: {
    MIN_ID_LENGTH: 1,
    MAX_ID_LENGTH: 50,
    ALLOWED_ENTITIES: [
      'user',
      'category',
      'service',
      'partner',
      'profile',
      'submission',
      'briefcase',
      'webpage',
    ] as const,
  },

  // Cache configuration
  CACHE: {
    TTL: 300, // 5 minutes
    MAX_ITEMS: 1000,
  },

  // Rate limiting
  RATE_LIMIT: {
    WINDOW_MS: 15 * 60 * 1000, // 15 minutes
    MAX_REQUESTS: 100,
  },

  // Logging
  LOGGING: {
    ENABLE_REQUEST_LOGGING: true,
    ENABLE_RESPONSE_LOGGING: false,
    ENABLE_ERROR_LOGGING: true,
    LOG_LEVEL: 'info',
  },
} as const;

// Type for sort order
export type SortOrder =
  (typeof MANAGER_CONFIG.SORT_ORDER)[keyof typeof MANAGER_CONFIG.SORT_ORDER];

// Validation schemas
export const VALIDATION_SCHEMAS = {
  ID: {
    MIN_LENGTH: MANAGER_CONFIG.ENTITIES.MIN_ID_LENGTH,
    MAX_LENGTH: MANAGER_CONFIG.ENTITIES.MAX_ID_LENGTH,
    PATTERN: /^[a-zA-Z0-9-_]+$/,
  },

  PAGINATION: {
    PAGE: {
      MIN: 1,
      MAX: 10000,
    },
    LIMIT: {
      MIN: MANAGER_CONFIG.PAGINATION.MIN_LIMIT,
      MAX: MANAGER_CONFIG.PAGINATION.MAX_LIMIT,
    },
  },

  SEARCH: {
    MIN_LENGTH: MANAGER_CONFIG.SEARCH.MIN_SEARCH_LENGTH,
    MAX_LENGTH: MANAGER_CONFIG.SEARCH.MAX_SEARCH_LENGTH,
  },

  BATCH: {
    CREATE: {
      MAX_SIZE: MANAGER_CONFIG.BATCH.MAX_CREATE_BATCH_SIZE,
    },
    UPDATE: {
      MAX_SIZE: MANAGER_CONFIG.BATCH.MAX_UPDATE_BATCH_SIZE,
    },
    DELETE: {
      MAX_SIZE: MANAGER_CONFIG.BATCH.MAX_DELETE_BATCH_SIZE,
    },
  },
} as const;

// Error messages
export const ERROR_MESSAGES = {
  ENTITY_NOT_FOUND: (entity: string, available: string[]) =>
    `Entity '${entity}' not found or not registered. Available entities: [${available.join(', ')}]`,

  INVALID_ID: (id: string) =>
    `Invalid ID format: ${id}. ID must be alphanumeric and may contain hyphens and underscores.`,

  INVALID_PAGINATION: (page: number, limit: number) =>
    `Invalid pagination parameters. Page must be >= 1, limit must be between ${VALIDATION_SCHEMAS.PAGINATION.LIMIT.MIN} and ${VALIDATION_SCHEMAS.PAGINATION.LIMIT.MAX}.`,

  INVALID_SEARCH: (search: string) =>
    `Invalid search term. Must be between ${VALIDATION_SCHEMAS.SEARCH.MIN_LENGTH} and ${VALIDATION_SCHEMAS.SEARCH.MAX_LENGTH} characters.`,

  BATCH_SIZE_EXCEEDED: (operation: string, size: number, max: number) =>
    `${operation} batch size ${size} exceeds maximum allowed size of ${max}.`,

  INVALID_SORT_ORDER: (order: string) =>
    `Invalid sort order: ${order}. Must be 'asc' or 'desc'.`,

  INVALID_ENTITY_NAME: (entity: string) =>
    `Invalid entity name: ${entity}. Must be one of: [${MANAGER_CONFIG.ENTITIES.ALLOWED_ENTITIES.join(', ')}]`,
} as const;

// Success messages
export const SUCCESS_MESSAGES = {
  CREATED: (entity: string, count: number = 1) =>
    `${count} ${entity}${count > 1 ? 's' : ''} created successfully.`,

  UPDATED: (entity: string, count: number = 1) =>
    `${count} ${entity}${count > 1 ? 's' : ''} updated successfully.`,

  DELETED: (entity: string, count: number = 1) =>
    `${count} ${entity}${count > 1 ? 's' : ''} deleted successfully.`,

  FOUND: (entity: string, count: number) =>
    `Found ${count} ${entity}${count > 1 ? 's' : ''}.`,
} as const;
