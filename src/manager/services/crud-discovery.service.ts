import { Injectable, OnModuleInit } from '@nestjs/common';
import { DiscoveryService, Reflector } from '@nestjs/core';
import { CRUD_ENTITY_METADATA } from '../decorators/crud-entity.decorator';
import { DTO_METADATA } from '../decorators/entity-dtos.decorator';
import { GenericCrudService } from '../manager.service';

@Injectable()
export class CrudDiscoveryService implements OnModuleInit {
  private readonly services = new Map<
    string,
    GenericCrudService<any, any, any>
  >();
  private readonly dtos = new Map<string, { createDto: any; updateDto: any }>();

  constructor(
    private readonly discoveryService: DiscoveryService,
    private readonly reflector: Reflector,
  ) {}

  async onModuleInit() {
    await this.discoverCrudServices();
  }

  private async discoverCrudServices() {
    const providers = this.discoveryService.getProviders();

    for (const wrapper of providers) {
      const { instance, metatype } = wrapper;

      if (!instance || !metatype) continue;

      const entityName = this.reflector.get<string>(
        CRUD_ENTITY_METADATA,
        metatype,
      );
      const dtoMetadata = this.reflector.get<{
        createDto: any;
        updateDto: any;
      }>(DTO_METADATA, metatype);

      if (entityName && instance instanceof GenericCrudService) {
        this.services.set(entityName.toLowerCase(), instance);

        if (dtoMetadata) {
          this.dtos.set(entityName.toLowerCase(), dtoMetadata);
        }
      }
    }
  }

  getService(
    entityName: string,
  ): GenericCrudService<any, any, any> | undefined {
    return this.services.get(entityName.toLowerCase());
  }

  getAllServices(): Map<string, GenericCrudService<any, any, any>> {
    return new Map(this.services);
  }

  hasEntity(entityName: string): boolean {
    return this.services.has(entityName.toLowerCase());
  }

  getDTOs(entityName: string): { createDto: any; updateDto: any } | undefined {
    return this.dtos.get(entityName.toLowerCase());
  }
}
