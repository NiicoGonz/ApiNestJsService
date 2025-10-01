// Manager Module - Main exports

// Controller
export { ManagerController } from './manager.controller';

// Service
export { GenericCrudService } from './manager.service';

// Types
export * from './types/manager.types';

// Configuration (excluding EntityName to avoid conflict)
export {
  MANAGER_CONFIG,
  VALIDATION_SCHEMAS,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  SortOrder,
} from './config/manager.config';

// Validators
export { ManagerValidator } from './validators/manager.validator';

// Interfaces
export * from './interfaces/crud.interface';

// Services
export { CrudDiscoveryService } from './services/crud-discovery.service';

// Interceptors
export { DynamicValidationInterceptor } from './interceptors/dynamic-validation.interceptor';

// Decorators
export * from './decorators/crud-entity.decorator';
export * from './decorators/entity-dtos.decorator';
