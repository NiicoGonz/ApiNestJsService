import { BadRequestException } from '@nestjs/common';
import {
  MANAGER_CONFIG,
  VALIDATION_SCHEMAS,
  ERROR_MESSAGES,
  SortOrder,
} from '../config/manager.config';
import { EntityName } from '../types/manager.types';

export class ManagerValidator {
  /**
   * Validates entity name
   */
  static validateEntityName(entity: string): entity is EntityName {
    if (
      !MANAGER_CONFIG.ENTITIES.ALLOWED_ENTITIES.includes(entity as EntityName)
    ) {
      throw new BadRequestException(ERROR_MESSAGES.INVALID_ENTITY_NAME(entity));
    }
    return true;
  }

  /**
   * Validates ID format
   */
  static validateId(id: string): boolean {
    if (
      !id ||
      id.length < VALIDATION_SCHEMAS.ID.MIN_LENGTH ||
      id.length > VALIDATION_SCHEMAS.ID.MAX_LENGTH
    ) {
      throw new BadRequestException(ERROR_MESSAGES.INVALID_ID(id));
    }

    if (!VALIDATION_SCHEMAS.ID.PATTERN.test(id)) {
      throw new BadRequestException(ERROR_MESSAGES.INVALID_ID(id));
    }

    return true;
  }

  /**
   * Validates search term
   */
  static validateSearchTerm(search?: string): string | undefined {
    if (!search) return undefined;

    if (
      search.length < VALIDATION_SCHEMAS.SEARCH.MIN_LENGTH ||
      search.length > VALIDATION_SCHEMAS.SEARCH.MAX_LENGTH
    ) {
      throw new BadRequestException(ERROR_MESSAGES.INVALID_SEARCH(search));
    }

    return search.trim();
  }

  /**
   * Validates sort parameters
   */
  static validateSortParams(
    sortBy?: string,
    sortOrder?: string,
  ): { sortBy?: string; sortOrder?: SortOrder } | undefined {
    if (!sortBy) return undefined;

    const order = sortOrder?.toLowerCase();
    if (
      order &&
      order !== MANAGER_CONFIG.SORT_ORDER.ASC &&
      order !== MANAGER_CONFIG.SORT_ORDER.DESC
    ) {
      throw new BadRequestException(ERROR_MESSAGES.INVALID_SORT_ORDER(order));
    }

    return {
      sortBy,
      sortOrder: (order as SortOrder) || MANAGER_CONFIG.SORT_ORDER.ASC,
    };
  }

  /**
   * Validates batch operation size
   */
  static validateBatchSize(
    operation: 'create' | 'update' | 'delete',
    size: number,
  ): boolean {
    let maxSize: number;

    switch (operation) {
      case 'create':
        maxSize = VALIDATION_SCHEMAS.BATCH.CREATE.MAX_SIZE;
        break;
      case 'update':
        maxSize = VALIDATION_SCHEMAS.BATCH.UPDATE.MAX_SIZE;
        break;
      case 'delete':
        maxSize = VALIDATION_SCHEMAS.BATCH.DELETE.MAX_SIZE;
        break;
      default:
        maxSize = 50;
    }

    if (size > maxSize) {
      throw new BadRequestException(
        ERROR_MESSAGES.BATCH_SIZE_EXCEEDED(operation, size, maxSize),
      );
    }

    return true;
  }

  /**
   * Validates where clause for batch operations
   */
  static validateWhereClause(where: any): boolean {
    if (!where || typeof where !== 'object') {
      throw new BadRequestException('Where clause must be a valid object');
    }

    // Prevent dangerous operations
    const dangerousKeys = ['$where', '$ne', '$regex', '$text', '$search'];
    const hasDangerousKeys = dangerousKeys.some((key) =>
      Object.keys(where).some((k) =>
        k.toLowerCase().includes(key.toLowerCase()),
      ),
    );

    if (hasDangerousKeys) {
      throw new BadRequestException('Where clause contains invalid operators');
    }

    return true;
  }

  /**
   * Validates update data for batch operations
   */
  static validateUpdateData(data: any): boolean {
    if (!data || typeof data !== 'object') {
      throw new BadRequestException('Update data must be a valid object');
    }

    // Prevent updating critical fields
    const criticalFields = ['id', 'createdAt', 'updatedAt'];
    const hasCriticalFields = criticalFields.some((field) =>
      Object.keys(data).includes(field),
    );

    if (hasCriticalFields) {
      throw new BadRequestException(
        'Cannot update critical fields: id, createdAt, updatedAt',
      );
    }

    return true;
  }

  /**
   * Validates IDs array for findByIds operation
   */
  static validateIdsArray(ids: string): string[] {
    if (!ids) {
      throw new BadRequestException('IDs parameter is required');
    }

    const idArray = ids.split(',');

    if (idArray.length === 0) {
      throw new BadRequestException('At least one ID must be provided');
    }

    if (idArray.length > VALIDATION_SCHEMAS.BATCH.CREATE.MAX_SIZE) {
      throw new BadRequestException(
        `Maximum ${VALIDATION_SCHEMAS.BATCH.CREATE.MAX_SIZE} IDs allowed per request`,
      );
    }

    // Validate each ID
    idArray.forEach((id) => this.validateId(id.trim()));

    return idArray.map((id) => id.trim());
  }

  /**
   * Comprehensive validation for batch operations
   */
  static validateBatchOperation(
    operation: 'create' | 'update' | 'delete',
    data: any,
  ) {
    switch (operation) {
      case 'create':
        if (!Array.isArray(data)) {
          throw new BadRequestException('Create batch data must be an array');
        }
        this.validateBatchSize('create', data.length);
        break;

      case 'update':
        if (!data.where || !data.data) {
          throw new BadRequestException(
            'Update batch requires where and data properties',
          );
        }
        this.validateWhereClause(data.where);
        this.validateUpdateData(data.data);
        break;

      case 'delete':
        if (!data.where) {
          throw new BadRequestException('Delete batch requires where property');
        }
        this.validateWhereClause(data.where);
        break;
    }

    return true;
  }
}
