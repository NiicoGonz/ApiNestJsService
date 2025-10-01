import { Injectable } from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { LocationModel } from '../schema/location.schema';
import { Model } from 'mongoose';
import { RestClient } from '../../infraestructure/restclient/restclient';
import { mapLocationModelToLocation } from '../mappers/location.mapper';

const API_GEONAMES = 'http://api.geonames.org/';
const USERNAME = 'devniico';

@Injectable()
export class LocationService {
  constructor(
    @InjectModel(LocationModel.name)
    private readonly locationModel: Model<LocationModel>,
    private restClient: RestClient,
  ) {}

  async getLocationByLevel(
    level: number,
    code: number,
    country?: string,
    lang: string = 'es',
  ): Promise<any> {
    let location;

    if (level == 0) {
      location = await this.locationModel.find({
        code: country,
        level,
      });
    } else {
      location = await this.locationModel.find({
        parent: code,
        level,
      });
    }

    if (location.length > 0) {
      return location.map((item: any) => mapLocationModelToLocation(item));
    }

    let response;

    try {
      if (level == 0) {
        response = await this.restClient.get<any>(
          `${API_GEONAMES}countryInfoJSON?country=${country}&username=${USERNAME}&lang=${lang}`,
        );
      } else {
        response = await this.restClient.get<any>(
          `${API_GEONAMES}childrenJSON?geonameId=${code}&username=${USERNAME}&lang=${lang}`,
        );
      }
    } catch (error) {
      console.error('Error al llamar a la API de GeoNames:', error);
      return [];
    }

    // Validar que la respuesta tenga la estructura esperada
    if (!response.data || !response.data.geonames) {
      console.error('Error: Respuesta inválida de GeoNames API', response.data);
      return [];
    }

    const locations = response.data.geonames;

    // Validar que locations sea un array
    if (!Array.isArray(locations)) {
      console.error('Error: geonames no es un array', locations);
      return [];
    }

    const list = locations.map((location: any) => {
      const payload: any = {
        name: level == 0 ? location.countryName : location.name,
        code: level == 0 ? location.countryCode : location.geonameId.toString(),
        reference_id: location.geonameId,
        level: level,
      };

      if (level > 0) {
        payload.parent = Number(code);
      }

      return payload;
    });

    // Solo insertar si hay datos válidos
    if (list.length > 0) {
      try {
        await this.locationModel.insertMany(list);
      } catch (error) {
        console.error(
          'Error al insertar ubicaciones en la base de datos:',
          error,
        );
        // Continuar y devolver los datos aunque falle la inserción
      }
    }

    return list;
  }
}
