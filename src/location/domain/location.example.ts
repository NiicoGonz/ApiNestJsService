import { Location } from './location.domain';

// Ejemplo de uso del dominio Location
export function createLocationExample(): Location {
  return new Location('1', 'CO', 'Colombia', 1, 1, 0);
}

export function createLocationChildExample(): Location {
  return new Location('2', 'CO-DC', 'Bogotá D.C.', 2, 2, 1);
}
