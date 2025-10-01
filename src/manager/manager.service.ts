import { Injectable, NotFoundException } from '@nestjs/common';
import { Model } from 'mongoose';

import {
  ICrudService,
  FindOptions,
  PaginatedResult,
} from './interfaces/crud.interface';

import { MongoService } from 'src/infraestructure/mongo/mongo.service';

@Injectable()
export class GenericCrudService<T, CreateDto, UpdateDto>
  implements ICrudService<T, CreateDto, UpdateDto>
{
  constructor(
    protected mongoService: MongoService,
    protected modelName: string,
  ) {}

  buildSearchFilter?(search: string): any;

  protected getModel() {
    return this.mongoService[
      this.modelName as keyof MongoService
    ] as Model<any>;
  }

  /**
   * Converts Prisma-style queries to MongoDB queries
   */
  protected convertPrismaToMongoQuery(query: any): any {
    if (!query || typeof query !== 'object') {
      return query;
    }

    const mongoQuery = { ...query };

    // Convert Prisma 'contains' to MongoDB '$regex'
    for (const [field, condition] of Object.entries(mongoQuery)) {
      if (
        condition &&
        typeof condition === 'object' &&
        'contains' in condition
      ) {
        mongoQuery[field] = {
          $regex: condition.contains,
          $options: 'i', // case insensitive
        };
      }
    }

    return mongoQuery;
  }

  /**
   * Converts Prisma-style order_by to MongoDB sort format
   */
  protected convertOrderBy(orderBy: any): Record<string, 1 | -1> {
    if (!orderBy) return {};

    // Handle array format: [{ "first_name": "asc" }]
    if (Array.isArray(orderBy)) {
      const sortObj: Record<string, 1 | -1> = {};
      orderBy.forEach((order) => {
        Object.entries(order).forEach(([field, direction]) => {
          sortObj[field] = direction === 'asc' ? 1 : -1;
        });
      });
      return sortObj;
    }

    // Handle object format: { "first_name": "asc" }
    if (typeof orderBy === 'object') {
      const sortObj: Record<string, 1 | -1> = {};
      Object.entries(orderBy).forEach(([field, direction]) => {
        sortObj[field] = direction === 'asc' ? 1 : -1;
      });
      return sortObj;
    }

    return {};
  }

  async create(data: CreateDto): Promise<T> {
    const model = this.getModel();
    return model.create(data) as Promise<T>;
  }

  async findAll(where?: any, include?: any): Promise<T[]> {
    const model = this.getModel();
    const mongoWhere = this.convertPrismaToMongoQuery(where);
    let query = model.find(mongoWhere);

    if (include) {
      query = query.populate(include);
    }

    return query.exec() as Promise<T[]>;
  }

  async search(options: FindOptions = {}): Promise<PaginatedResult<T>> {
    const model = this.getModel();
    const { where, select, pagination, order_by } = options;

    const page = pagination?.skip
      ? Math.floor(pagination.skip / (pagination.take || 10)) + 1
      : 1;
    const limit = pagination?.take || 10;
    const skip = pagination?.skip || 0;

    const mongoWhere = this.convertPrismaToMongoQuery(where);
    let query = model.find(mongoWhere);

    if (select) {
      query = query.select(select);
    }

    const sortObj = this.convertOrderBy(order_by);
    if (Object.keys(sortObj).length > 0) {
      query = query.sort(sortObj);
    }

    query = query.skip(skip).limit(limit);

    const [data, total] = await Promise.all([
      query.exec() as Promise<T[]>,
      model.countDocuments(mongoWhere),
    ]);

    return {
      data,
      total,
      page,
      limit,
      total_pages: Math.ceil(total / limit),
    };
  }

  async findWithOptions(
    options: FindOptions = {},
  ): Promise<PaginatedResult<T>> {
    const model = this.getModel();
    const { where, select, pagination, order_by } = options;

    const page = pagination?.skip
      ? Math.floor(pagination.skip / (pagination.take || 10)) + 1
      : 1;
    const limit = pagination?.take || 10;
    const skip = pagination?.skip || 0;

    const mongoWhere = this.convertPrismaToMongoQuery(where);
    let query = model.find(mongoWhere);

    if (select) {
      query = query.select(select);
    }

    const sortObj = this.convertOrderBy(order_by);
    if (Object.keys(sortObj).length > 0) {
      query = query.sort(sortObj);
    }

    query = query.skip(skip).limit(limit);

    const [data, total] = await Promise.all([
      query.exec() as Promise<T[]>,
      model.countDocuments(mongoWhere),
    ]);

    return {
      data,
      total,
      page,
      limit,
      total_pages: Math.ceil(total / limit),
    };
  }

  async findOne(id: number | string, include?: any): Promise<T | null> {
    const model = this.getModel();
    let query = model.findById(id);

    if (include) {
      query = query.populate(include);
    }

    const entity = (await query.exec()) as T | null;

    if (!entity) {
      throw new NotFoundException(`${this.modelName} with ID ${id} not found`);
    }

    return entity;
  }

  async update(id: number | string, data: UpdateDto): Promise<T> {
    const model = this.getModel();
    await this.findOne(id);
    return model
      .findByIdAndUpdate(id, data as any, { new: true })
      .exec() as Promise<T>;
  }

  async remove(id: number | string): Promise<T> {
    const model = this.getModel();
    await this.findOne(id);
    return model.findByIdAndDelete(id).exec() as Promise<T>;
  }

  async count(where?: any): Promise<number> {
    const model = this.getModel();
    const mongoWhere = this.convertPrismaToMongoQuery(where);
    return model.countDocuments(mongoWhere);
  }

  async findByIds(ids: (number | string)[], include?: any): Promise<T[]> {
    const model = this.getModel();
    // Convert string IDs to ObjectIds for MongoDB
    const objectIds = ids.map((id) =>
      typeof id === 'string' ? id : String(id),
    );
    return model
      .find({
        _id: {
          $in: objectIds,
        },
      })
      .populate(include)
      .exec() as Promise<T[]>;
  }

  async removeMany(where: any): Promise<{ count: number }> {
    const model = this.getModel();
    const mongoWhere = this.convertPrismaToMongoQuery(where);
    const result = await model.deleteMany(mongoWhere);
    return { count: result.deletedCount };
  }

  async updateMany(
    where: any,
    data: Partial<UpdateDto>,
  ): Promise<{ count: number }> {
    const model = this.getModel();
    const mongoWhere = this.convertPrismaToMongoQuery(where);
    const result = await model.updateMany(mongoWhere, data);
    return { count: result.modifiedCount };
  }
}
