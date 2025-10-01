import { Location } from '../domain/location.domain';
import { LocationModel } from '../schema/location.schema';

export function mapLocationModelToLocation(
  locationModel: LocationModel,
): Location {
  const { _id, code, name, reference_id, parent, level } = locationModel;
  return {
    id: _id as string,
    code,
    name,
    reference_id,
    parent,
    level,
  };
}

export function mapLocationToLocationModel(
  location: Location,
): Partial<LocationModel> {
  const { code, name, reference_id, parent, level } = location;
  return {
    code,
    name,
    reference_id,
    parent,
    level,
  };
}
