export interface ICrudService<T, CreateDto, UpdateDto> {
  create(data: CreateDto): Promise<T>;
  findAll(where?: any, include?: any): Promise<T[]>;
  findOne(id: number | string, include?: any): Promise<T | null>;
  search(options: FindOptions): Promise<PaginatedResult<T>>;
  update(id: number | string, data: UpdateDto): Promise<T>;
  remove(id: number | string): Promise<T>;
  count(where?: any): Promise<number>;
}

export interface PaginationOptions {
  skip?: number;
  take?: number;
}

export interface FindOptions {
  select?: any;
  where?: any;
  pagination?: PaginationOptions;
  order_by?: any;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}
