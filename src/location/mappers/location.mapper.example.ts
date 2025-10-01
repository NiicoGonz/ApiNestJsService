import {
  mapLocationModelToLocation,
  mapLocationToLocationModel,
} from './location.mapper';
import { Location } from '../domain/location.domain';
import { LocationModel } from '../schema/location.schema';

// Ejemplo de uso del mapper
export function mapperExample() {
  // Ejemplo: convertir de LocationModel a Location
  const locationModel: LocationModel = {
    _id: '507f1f77bcf86cd799439011',
    name: 'Colombia',
    code: 'CO',
    reference_id: 1,
    level: 1,
    parent: 0,
  } as any;

  const location: Location = mapLocationModelToLocation(locationModel);
  console.log('Location from model:', location);

  // Ejemplo: convertir de Location a LocationModel (para operaciones de BD)
  const locationData: Location = new Location(
    '507f1f77bcf86cd799439011',
    'CO-DC',
    'Bogotá D.C.',
    2,
    2,
    1,
  );

  const locationModelData = mapLocationToLocationModel(locationData);
  console.log('LocationModel from location:', locationModelData);
}
