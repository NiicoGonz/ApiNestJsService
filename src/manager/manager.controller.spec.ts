import { Test, TestingModule } from '@nestjs/testing';
import { ManagerController } from './manager.controller';
import { CrudDiscoveryService } from './services/crud-discovery.service';
import { GenericCrudService } from './manager.service';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { EntityName } from './types/manager.types';

describe('ManagerController', () => {
  let controller: ManagerController;
  let crudDiscoveryService: jest.Mocked<CrudDiscoveryService>;
  let mockService: jest.Mocked<GenericCrudService<any, any, any>>;

  beforeEach(async () => {
    // Create mock service
    mockService = {
      create: jest.fn(),
      findOne: jest.fn(),
      findByIds: jest.fn(),
      findAll: jest.fn(),
      search: jest.fn(),
      findWithOptions: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
      removeMany: jest.fn(),
      updateMany: jest.fn(),
      count: jest.fn(),
      buildSearchFilter: jest.fn(),
    } as any;

    // Create mock discovery service
    crudDiscoveryService = {
      getService: jest.fn(),
      getAllServices: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ManagerController],
      providers: [
        {
          provide: CrudDiscoveryService,
          useValue: crudDiscoveryService,
        },
      ],
    }).compile();

    controller = module.get<ManagerController>(ManagerController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getService', () => {
    it('should return service when entity exists', () => {
      const entity = 'user' as EntityName;
      crudDiscoveryService.getService.mockReturnValue(mockService);

      const result = (controller as any).getService(entity);

      expect(result).toBe(mockService);
      expect(crudDiscoveryService.getService).toHaveBeenCalledWith(entity);
    });

    it('should throw NotFoundException when entity does not exist', () => {
      const entity = 'nonexistent' as EntityName;
      crudDiscoveryService.getService.mockReturnValue(undefined);
      crudDiscoveryService.getAllServices.mockReturnValue(
        new Map([['user', mockService]]),
      );

      expect(() => (controller as any).getService(entity)).toThrow(
        NotFoundException,
      );
    });

    it('should throw BadRequestException for invalid entity names', () => {
      const entity = 'invalid-entity!' as any;

      expect(() => (controller as any).getService(entity)).toThrow(
        BadRequestException,
      );
    });
  });

  describe('create', () => {
    it('should create a single entity', async () => {
      const entity = 'user' as EntityName;
      const createDto = { name: 'John Doe', email: 'john@example.com' };
      const expectedResult = { id: 1, ...createDto };

      crudDiscoveryService.getService.mockReturnValue(mockService);
      mockService.create.mockResolvedValue(expectedResult);

      const result = await controller.create(entity, createDto);

      expect(result).toEqual(expectedResult);
      expect(mockService.create).toHaveBeenCalledWith(createDto);
    });
  });

  describe('createBatch', () => {
    it('should create multiple entities in batch', async () => {
      const entity = 'user' as EntityName;
      const createDtos = [
        { name: 'John Doe', email: 'john@example.com' },
        { name: 'Jane Smith', email: 'jane@example.com' },
      ];
      const createBatchRequest = { data: createDtos };
      const expectedResults = [
        { id: 1, ...createDtos[0] },
        { id: 2, ...createDtos[1] },
      ];

      crudDiscoveryService.getService.mockReturnValue(mockService);
      mockService.create
        .mockResolvedValueOnce(expectedResults[0])
        .mockResolvedValueOnce(expectedResults[1]);

      const result = await controller.createBatch(entity, createBatchRequest);

      expect(result).toEqual(expectedResults);
      expect(mockService.create).toHaveBeenCalledTimes(2);
    });

    it('should throw BadRequestException for batch size exceeding limit', async () => {
      const entity = 'user' as EntityName;
      const largeBatch = { data: Array(101).fill({ name: 'User' }) };

      crudDiscoveryService.getService.mockReturnValue(mockService);

      await expect(controller.createBatch(entity, largeBatch)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('update', () => {
    it('should update an entity', async () => {
      const entity = 'user' as EntityName;
      const id = '123';
      const updateDto = { name: 'John Updated' };
      const expectedResult = { id, ...updateDto };

      crudDiscoveryService.getService.mockReturnValue(mockService);
      mockService.update.mockResolvedValue(expectedResult);

      const result = await controller.update(entity, id, updateDto);

      expect(result).toEqual(expectedResult);
      expect(mockService.update).toHaveBeenCalledWith(id, updateDto);
    });

    it('should throw BadRequestException for invalid ID format', async () => {
      const entity = 'user' as EntityName;
      const invalidId = 'invalid-id!';

      await expect(controller.update(entity, invalidId, {})).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('updateBatch', () => {
    it('should update multiple entities in batch', async () => {
      const entity = 'user' as EntityName;
      const updateBatchRequest = {
        where: { status: 'inactive' },
        data: { status: 'active' },
      };
      const expectedResult = { count: 5 };

      crudDiscoveryService.getService.mockReturnValue(mockService);
      mockService.updateMany.mockResolvedValue(expectedResult);

      const result = await controller.updateBatch(entity, updateBatchRequest);

      expect(result).toEqual(expectedResult);
      expect(mockService.updateMany).toHaveBeenCalledWith(
        updateBatchRequest.where,
        updateBatchRequest.data,
      );
    });

    it('should throw BadRequestException for invalid where clause', async () => {
      const entity = 'user' as EntityName;
      const invalidRequest = {
        where: { $where: 'dangerous' },
        data: { status: 'active' },
      };

      await expect(
        controller.updateBatch(entity, invalidRequest),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('delete', () => {
    it('should delete an entity', async () => {
      const entity = 'user' as EntityName;
      const id = '123';

      crudDiscoveryService.getService.mockReturnValue(mockService);
      mockService.remove.mockResolvedValue({ id });

      await controller.delete(entity, id);

      expect(mockService.remove).toHaveBeenCalledWith(id);
    });
  });

  describe('deleteBatch', () => {
    it('should delete multiple entities in batch', async () => {
      const entity = 'user' as EntityName;
      const deleteBatchRequest = { where: { status: 'inactive' } };
      const expectedResult = { count: 3 };

      crudDiscoveryService.getService.mockReturnValue(mockService);
      mockService.removeMany.mockResolvedValue(expectedResult);

      const result = await controller.deleteBatch(entity, deleteBatchRequest);

      expect(result).toEqual(expectedResult);
      expect(mockService.removeMany).toHaveBeenCalledWith(
        deleteBatchRequest.where,
      );
    });
  });

  describe('findById', () => {
    it('should find entity by ID', async () => {
      const entity = 'user' as EntityName;
      const id = '123';
      const expectedResult = { id, name: 'John Doe' };

      crudDiscoveryService.getService.mockReturnValue(mockService);
      mockService.findOne.mockResolvedValue(expectedResult);

      const result = await controller.findById(entity, id);

      expect(result).toEqual(expectedResult);
      expect(mockService.findOne).toHaveBeenCalledWith(id);
    });
  });

  describe('findByIds', () => {
    it('should find entities by IDs', async () => {
      const entity = 'user' as EntityName;
      const query = { ids: '1,2,3' };
      const expectedResults = [
        { id: '1', name: 'John' },
        { id: '2', name: 'Jane' },
        { id: '3', name: 'Bob' },
      ];

      crudDiscoveryService.getService.mockReturnValue(mockService);
      mockService.findByIds.mockResolvedValue(expectedResults);

      const result = await controller.findByIds(entity, query);

      expect(result).toEqual(expectedResults);
      expect(mockService.findByIds).toHaveBeenCalledWith(['1', '2', '3']);
    });

    it('should throw BadRequestException for empty IDs', async () => {
      const entity = 'user' as EntityName;
      const query = { ids: '' };

      await expect(controller.findByIds(entity, query)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('search', () => {
    it('should search entities with pagination', async () => {
      const entity = 'user' as EntityName;
      const searchRequest = {
        where: { status: 'active' },
        pagination: { skip: 0, take: 10 },
      };
      const expectedResult = {
        data: [{ id: 1, name: 'John' }],
        total: 1,
        page: 1,
        limit: 10,
        total_pages: 1,
      };

      crudDiscoveryService.getService.mockReturnValue(mockService);
      mockService.search.mockResolvedValue(expectedResult);

      const result = await controller.search(entity, searchRequest);

      expect(result).toEqual(expectedResult);
      expect(mockService.search).toHaveBeenCalledWith(searchRequest);
    });

    it('should return all entities when no pagination is specified', async () => {
      const entity = 'user' as EntityName;
      const searchRequest = {
        where: { status: 'active' },
        // No pagination specified
      };
      const expectedResults = [
        { id: 1, name: 'John' },
        { id: 2, name: 'Jane' },
      ];

      crudDiscoveryService.getService.mockReturnValue(mockService);
      mockService.findAll.mockResolvedValue(expectedResults);

      const result = await controller.search(entity, searchRequest);

      expect(result).toEqual(expectedResults);
      expect(mockService.findAll).toHaveBeenCalledWith(searchRequest.where);
      expect(mockService.search).not.toHaveBeenCalled();
    });

    it('should handle search with complex filters', async () => {
      const entity = 'user' as EntityName;
      const searchRequest = {
        where: {
          AND: [{ status: 'active' }, { age: { gte: 18 } }],
        },
        pagination: { skip: 0, take: 20 },
        order_by: { name: 'asc' as const },
      };
      const expectedResult = {
        data: [{ id: 1, name: 'John', age: 25 }],
        total: 1,
        page: 1,
        limit: 20,
        total_pages: 1,
      };

      crudDiscoveryService.getService.mockReturnValue(mockService);
      mockService.search.mockResolvedValue(expectedResult);

      const result = await controller.search(entity, searchRequest);

      expect(result).toEqual(expectedResult);
      expect(mockService.search).toHaveBeenCalledWith(searchRequest);
    });

    it('should handle search with text search term', async () => {
      const entity = 'user' as EntityName;
      const searchRequest = {
        search: 'john',
        pagination: { skip: 0, take: 10 },
      };
      const expectedResult = {
        data: [{ id: 1, name: 'John Doe' }],
        total: 1,
        page: 1,
        limit: 10,
        total_pages: 1,
      };

      crudDiscoveryService.getService.mockReturnValue(mockService);
      mockService.search.mockResolvedValue(expectedResult);

      const result = await controller.search(entity, searchRequest);

      expect(result).toEqual(expectedResult);
      expect(mockService.search).toHaveBeenCalledWith(searchRequest);
    });
  });

  describe('count', () => {
    it('should count entities with where clause', async () => {
      const entity = 'user' as EntityName;
      const query = { where: '{"status":"active"}' };
      const expectedCount = 5;

      crudDiscoveryService.getService.mockReturnValue(mockService);
      mockService.count.mockResolvedValue(expectedCount);

      const result = await controller.count(entity, query);

      expect(result).toBe(expectedCount);
      expect(mockService.count).toHaveBeenCalledWith({ status: 'active' });
    });

    it('should count all entities when no where clause', async () => {
      const entity = 'user' as EntityName;
      const query = {};
      const expectedCount = 10;

      crudDiscoveryService.getService.mockReturnValue(mockService);
      mockService.count.mockResolvedValue(expectedCount);

      const result = await controller.count(entity, query);

      expect(result).toBe(expectedCount);
      expect(mockService.count).toHaveBeenCalledWith(undefined);
    });
  });
});
