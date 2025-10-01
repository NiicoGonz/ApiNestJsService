import 'reflect-metadata';

export const DTO_METADATA = 'dto:metadata';

export function EntityDTOs(createDto: any, updateDto: any) {
  return function <T extends new (...args: any[]) => any>(constructor: T) {
    Reflect.defineMetadata(DTO_METADATA, { createDto, updateDto }, constructor);
    return constructor;
  };
}

export function getDTOMetadata(
  target: any,
): { createDto: any; updateDto: any } | undefined {
  return Reflect.getMetadata(DTO_METADATA, target.constructor);
}
