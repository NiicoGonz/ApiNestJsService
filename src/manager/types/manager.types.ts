// Types for Manager Controller operations

export interface CreateBatchRequest<T> {
  data: T[];
}

export interface UpdateBatchRequest<T> {
  where: Record<string, any>;
  data: Partial<T>;
}

export interface DeleteBatchRequest {
  where: Record<string, any>;
}

export interface SearchRequest {
  where?: Record<string, any>;
  select?: Record<string, boolean>;
  pagination?: {
    skip: number;
    take: number;
  };
  order_by?: Record<string, 'asc' | 'desc'>;
  search?: string; // Optional search term for text search
}

export interface PaginationQuery {
  page?: string;
  limit?: string;
  search?: string;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
  all?: string;
}

export interface CountQuery {
  where?: string;
}

export interface FindByIdsQuery {
  ids: string;
}

// Response types
export interface BatchResponse {
  count: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

// Entity types for better type safety
export type EntityName =
  | 'user'
  | 'category'
  | 'service'
  | 'partner'
  | 'profile'
  | 'submission'
  | 'briefcase'
  | 'webpage';

// Generic entity type
export interface BaseEntity {
  id: string | number;
  createdAt?: Date;
  updatedAt?: Date;
}

// Service interface that all entity services must implement
export interface IEntityService<T extends BaseEntity, CreateDto, UpdateDto> {
  create(data: CreateDto): Promise<T>;
  findOne(id: string | number): Promise<T>;
  findByIds(ids: (string | number)[]): Promise<T[]>;
  findAll(where?: any): Promise<T[]>;
  search(options: SearchRequest): Promise<PaginatedResponse<T>>;
  findWithOptions(options: SearchRequest): Promise<PaginatedResponse<T>>;
  update(id: string | number, data: UpdateDto): Promise<T>;
  remove(id: string | number): Promise<T>;
  removeMany(where: any): Promise<BatchResponse>;
  updateMany(where: any, data: Partial<UpdateDto>): Promise<BatchResponse>;
  count(where?: any): Promise<number>;
  buildSearchFilter?(search: string): any;
}

// Controller method signatures
export interface IManagerController {
  // Create operations
  create(entity: EntityName, createDto: any): Promise<any>;
  createBatch(entity: EntityName, createDtos: any[]): Promise<any[]>;

  // Update operations
  update(entity: EntityName, id: string, updateDto: any): Promise<any>;
  updateBatch(
    entity: EntityName,
    where: any,
    data: any,
  ): Promise<BatchResponse>;

  // Delete operations
  delete(entity: EntityName, id: string): Promise<void>;
  deleteBatch(entity: EntityName, where: any): Promise<BatchResponse>;

  // Read operations
  findById(entity: EntityName, id: string): Promise<any>;
  findByIds(entity: EntityName, ids: string): Promise<any[]>;
  search(
    entity: EntityName,
    searchRequest: SearchRequest,
  ): Promise<PaginatedResponse<any> | any[]>;

  // Utility operations
  count(entity: EntityName, where?: string): Promise<number>;
}

// Error types
export interface ManagerError {
  message: string;
  code: string;
  details?: any;
}

// Validation types
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

// Search filter types
export interface SearchFilter {
  OR?: Array<Record<string, any>>;
  AND?: Array<Record<string, any>>;
  [key: string]: any;
}

// Batch operation result
export interface BatchOperationResult<T> {
  success: T[];
  failed: Array<{
    data: any;
    error: string;
  }>;
  total: number;
  successCount: number;
  failureCount: number;
}
