# Profile Entity

## Descripción
La entidad Profile maneja la información detallada de los perfiles de los partners, incluyendo descripciones, imágenes, seguros, licencias y más.

## Estructura de Datos

```typescript
{
  "_id": "ObjectId",
  "partner_id": "string", // ID del partner asociado
  "description": "string", // Descripción detallada del negocio
  "slogan": "string", // Slogan o frase característica
  "qualities": "string", // Cualidades y servicios ofrecidos
  "insurance": "string", // Información de seguros
  "licenses": "string", // Licencias y certificaciones
  "workers_comp": "string", // Compensación de trabajadores
  "profile_image": "string", // URL de la imagen de perfil
  "banner_image": "string", // URL de la imagen de banner
  "created_at": "Date",
  "updated_at": "Date",
  "status": "string" // ACTIVE, INACTIVE, etc.
}
```

## Endpoints Disponibles

### CRUD Básico
- `GET /api/profile` - Obtener todos los perfiles
- `GET /api/profile/:id` - Obtener un perfil por ID
- `POST /api/profile` - Crear un nuevo perfil
- `PUT /api/profile/:id` - Actualizar un perfil
- `DELETE /api/profile/:id` - Eliminar un perfil

### Endpoints Específicos
- `GET /api/profile/partner/:partnerId` - Obtener perfil por partner_id
- `POST /api/profile/partner/:partnerId` - Crear o actualizar perfil por partner_id

## Ejemplo de Uso

### Crear un perfil
```json
POST /api/profile
{
  "partner_id": "6710883c4603084cc063a220",
  "description": "Whether you have a cozy courtyard or a sprawling outdoor oasis, at Broward Exterior Design we specialize in crafting the perfect outdoor design elements such as pergolas, outdoor kitchens, outdoor lighting, artificial turf, and more.",
  "slogan": "Design - install - Maintenance.",
  "qualities": "We offer Hard & Soft Landscape Solutions. Whether you are looking for pergolas, outside kitchens, exterior lightning, artificial turf, paving, or landscaping services, at Broward Exterior Design, we have you covered.",
  "insurance": "Liability of 5 million",
  "licenses": "Architecture and General contractor",
  "workers_comp": "Workers comp",
  "profile_image": "https://api.asedapp.com/storage/.../profile/image.jpg",
  "banner_image": "https://api.asedapp.com/storage/.../banner/image.png"
}
```

### Obtener perfil por partner
```json
GET /api/profile/partner/6710883c4603084cc063a220
```

## Validaciones

- `partner_id`: Requerido, debe ser un string válido
- `description`: Opcional, string
- `slogan`: Opcional, string
- `qualities`: Opcional, string
- `insurance`: Opcional, string
- `licenses`: Opcional, string
- `workers_comp`: Opcional, string
- `profile_image`: Opcional, debe ser una URL válida
- `banner_image`: Opcional, debe ser una URL válida

## Métodos Especiales

### `findByPartnerId(partnerId: string)`
Busca un perfil por el ID del partner asociado.

### `createOrUpdateByPartnerId(partnerId: string, data: CreateProfileDto)`
Crea un nuevo perfil o actualiza uno existente basado en el partner_id. Útil para operaciones de upsert.
