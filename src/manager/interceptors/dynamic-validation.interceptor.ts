import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  BadRequestException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { CrudDiscoveryService } from '../services/crud-discovery.service';

@Injectable()
export class DynamicValidationInterceptor implements NestInterceptor {
  constructor(private readonly crudDiscovery: CrudDiscoveryService) {}

  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest();
    const { entity } = request.params;
    const method = request.method;
    const url = request.url;

    if (!entity || (method !== 'POST' && method !== 'PATCH')) {
      return next.handle();
    }

    if (url.includes('/search')) {
      return next.handle();
    }

    const dtoMetadata = this.crudDiscovery.getDTOs(entity);
    if (!dtoMetadata) {
      return next.handle();
    }

    const DtoClass =
      method === 'POST' ? dtoMetadata.createDto : dtoMetadata.updateDto;

    if (DtoClass) {
      const dto = plainToInstance(DtoClass, request.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        const errorMessages = errors
          .map((error) => Object.values(error.constraints || {}).join(', '))
          .join('; ');

        throw new BadRequestException(`Validation failed: ${errorMessages}`);
      }

      request.body = dto;
    }

    return next.handle();
  }
}
