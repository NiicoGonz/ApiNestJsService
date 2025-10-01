import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
  NotFoundException,
  UseInterceptors,
} from '@nestjs/common';
import { GenericCrudService } from './manager.service';
import { CrudDiscoveryService } from './services/crud-discovery.service';
import { DynamicValidationInterceptor } from './interceptors/dynamic-validation.interceptor';
import {
  EntityName,
  CreateBatchRequest,
  UpdateBatchRequest,
  DeleteBatchRequest,
  SearchRequest,
  CountQuery,
  FindByIdsQuery,
  BatchResponse,
  PaginatedResponse,
} from './types/manager.types';
import { ManagerValidator } from './validators/manager.validator';

@Controller('manager')
@UseInterceptors(DynamicValidationInterceptor)
export class ManagerController {
  constructor(private readonly crudDiscovery: CrudDiscoveryService) {}

  private getService(entity: EntityName): GenericCrudService<any, any, any> {
    ManagerValidator.validateEntityName(entity);

    const service = this.crudDiscovery.getService(entity);
    if (!service) {
      const availableEntities = Array.from(
        this.crudDiscovery.getAllServices().keys(),
      );
      throw new NotFoundException(
        `Entity '${entity}' not found or not registered. Available entities: [${availableEntities.join(', ')}]`,
      );
    }
    return service;
  }

  // ========================================
  // CREATE OPERATIONS
  // ========================================

  @Post(':entity')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Param('entity') entity: EntityName,
    @Body() createDto: any,
  ): Promise<any> {
    const service = this.getService(entity);
    return service.create(createDto);
  }

  @Post(':entity/batch')
  @HttpCode(HttpStatus.CREATED)
  async createBatch(
    @Param('entity') entity: EntityName,
    @Body() createBatchRequest: CreateBatchRequest<any>,
  ): Promise<any[]> {
    // Validate batch operation
    ManagerValidator.validateBatchOperation('create', createBatchRequest.data);

    const service = this.getService(entity);
    const results = await Promise.all(
      createBatchRequest.data.map((dto) => service.create(dto)),
    );
    return results;
  }

  // ========================================
  // UPDATE OPERATIONS
  // ========================================

  @Patch(':entity/:id')
  async update(
    @Param('entity') entity: EntityName,
    @Param('id') id: string,
    @Body() updateDto: any,
  ): Promise<any> {
    // Validate ID
    ManagerValidator.validateId(id);

    const service = this.getService(entity);
    return service.update(id, updateDto);
  }

  @Patch(':entity/batch')
  @HttpCode(HttpStatus.OK)
  async updateBatch(
    @Param('entity') entity: EntityName,
    @Body() updateBatchRequest: UpdateBatchRequest<any>,
  ): Promise<BatchResponse> {
    // Validate batch operation
    ManagerValidator.validateBatchOperation('update', updateBatchRequest);

    const service = this.getService(entity);
    return service.updateMany(
      updateBatchRequest.where,
      updateBatchRequest.data,
    );
  }

  // ========================================
  // DELETE OPERATIONS
  // ========================================

  @Delete(':entity/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(
    @Param('entity') entity: EntityName,
    @Param('id') id: string,
  ): Promise<void> {
    // Validate ID
    ManagerValidator.validateId(id);

    const service = this.getService(entity);
    await service.remove(id);
  }

  @Delete(':entity/batch')
  @HttpCode(HttpStatus.OK)
  async deleteBatch(
    @Param('entity') entity: EntityName,
    @Body() deleteBatchRequest: DeleteBatchRequest,
  ): Promise<BatchResponse> {
    // Validate batch operation
    ManagerValidator.validateBatchOperation('delete', deleteBatchRequest);

    const service = this.getService(entity);
    return service.removeMany(deleteBatchRequest.where);
  }

  // ========================================
  // READ OPERATIONS
  // ========================================

  @Get(':entity/:id')
  async findById(
    @Param('entity') entity: EntityName,
    @Param('id') id: string,
  ): Promise<any> {
    // Validate ID
    ManagerValidator.validateId(id);

    const service = this.getService(entity);
    return service.findOne(id);
  }

  @Get(':entity/find/by-ids')
  async findByIds(
    @Param('entity') entity: EntityName,
    @Query() query: FindByIdsQuery,
  ): Promise<any[]> {
    // Validate IDs array
    const idArray = ManagerValidator.validateIdsArray(query.ids);

    const service = this.getService(entity);
    return service.findByIds(idArray);
  }

  @Post(':entity/search')
  @HttpCode(HttpStatus.OK)
  async search(
    @Param('entity') entity: EntityName,
    @Body() searchRequest: SearchRequest,
  ): Promise<PaginatedResponse<any> | any[]> {
    const service = this.getService(entity);

    // If no pagination is specified, return all records
    if (!searchRequest.pagination) {
      return service.findAll(searchRequest.where);
    }

    // Otherwise, return paginated results
    return service.search(searchRequest);
  }

  // ========================================
  // UTILITY OPERATIONS
  // ========================================

  @Get(':entity/count/total')
  async count(
    @Param('entity') entity: EntityName,
    @Query() query: CountQuery,
  ): Promise<number> {
    const service = this.getService(entity);
    const whereCondition = query.where ? JSON.parse(query.where) : undefined;
    return service.count(whereCondition);
  }

  // ========================================
  // SPECIFIC ENDPOINTS
  // ========================================

  @Get('profile/partner/:partnerId')
  async getProfileByPartnerId(
    @Param('partnerId') partnerId: string,
  ): Promise<any> {
    const service = this.getService('profile') as any;
    return service.findByPartnerId(partnerId);
  }
}
