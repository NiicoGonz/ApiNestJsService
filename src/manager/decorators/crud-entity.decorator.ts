import 'reflect-metadata';

export const CRUD_ENTITY_METADATA = 'crud:entity';

export function CrudEntity(entityName: string) {
  return function <T extends new (...args: any[]) => any>(constructor: T) {
    Reflect.defineMetadata(CRUD_ENTITY_METADATA, entityName, constructor);
    return constructor;
  };
}

export function getCrudEntityName(target: any): string | undefined {
  return Reflect.getMetadata(CRUD_ENTITY_METADATA, target.constructor);
}
