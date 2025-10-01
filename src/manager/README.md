# Manager Controller - API Documentation

Este controlador proporciona operaciones CRUD genéricas para todas las entidades del sistema.

## Endpoints Disponibles

### 🔴 CREATE OPERATIONS

#### 1. Create Single Entity
```http
POST /manager/:entity
```
**Descripción:** Crea una nueva entidad
**Parámetros:**
- `entity`: Nombre de la entidad (ej: user, category, service)
- `Body`: DTO de creación de la entidad

**Ejemplo:**
```bash
curl -X POST http://localhost:3000/manager/user \
  -H "Content-Type: application/json" \
  -d '{"name": "John Doe", "email": "john@example.com"}'
```

#### 2. Create Batch
```http
POST /manager/:entity/batch
```
**Descripción:** Crea múltiples entidades en lote
**Parámetros:**
- `entity`: Nombre de la entidad
- `Body`: Array de DTOs de creación

**Ejemplo:**
```bash
curl -X POST http://localhost:3000/manager/user/batch \
  -H "Content-Type: application/json" \
  -d '{
    "data": [
      {"name": "John Doe", "email": "john@example.com"},
      {"name": "Jane Smith", "email": "jane@example.com"}
    ]
  }'
```

### 🔵 UPDATE OPERATIONS

#### 3. Update Single Entity
```http
PATCH /manager/:entity/:id
```
**Descripción:** Actualiza una entidad existente
**Parámetros:**
- `entity`: Nombre de la entidad
- `id`: ID de la entidad a actualizar
- `Body`: DTO de actualización

**Ejemplo:**
```bash
curl -X PATCH http://localhost:3000/manager/user/123 \
  -H "Content-Type: application/json" \
  -d '{"name": "John Updated"}'
```

#### 4. Update Batch
```http
PATCH /manager/:entity/batch
```
**Descripción:** Actualiza múltiples entidades en lote
**Parámetros:**
- `entity`: Nombre de la entidad
- `Body`: 
  - `where`: Condiciones para filtrar entidades
  - `data`: Datos a actualizar

**Ejemplo:**
```bash
curl -X PATCH http://localhost:3000/manager/user/batch \
  -H "Content-Type: application/json" \
  -d '{
    "where": {"status": "inactive"},
    "data": {"status": "active"}
  }'
```

### 🟠 DELETE OPERATIONS

#### 5. Delete Single Entity
```http
DELETE /manager/:entity/:id
```
**Descripción:** Elimina una entidad
**Parámetros:**
- `entity`: Nombre de la entidad
- `id`: ID de la entidad a eliminar

**Ejemplo:**
```bash
curl -X DELETE http://localhost:3000/manager/user/123
```

#### 6. Delete Batch
```http
DELETE /manager/:entity/batch
```
**Descripción:** Elimina múltiples entidades en lote
**Parámetros:**
- `entity`: Nombre de la entidad
- `Body`: `where` - Condiciones para filtrar entidades

**Ejemplo:**
```bash
curl -X DELETE http://localhost:3000/manager/user/batch \
  -H "Content-Type: application/json" \
  -d '{"where": {"status": "inactive"}}'
```

### 🟢 READ OPERATIONS

#### 7. Find By ID
```http
GET /manager/:entity/:id
```
**Descripción:** Busca una entidad por su ID
**Parámetros:**
- `entity`: Nombre de la entidad
- `id`: ID de la entidad

**Ejemplo:**
```bash
curl http://localhost:3000/manager/user/123
```

#### 8. Find By IDs
```http
GET /manager/:entity/find/by-ids?ids=1,2,3
```
**Descripción:** Busca múltiples entidades por sus IDs
**Parámetros:**
- `entity`: Nombre de la entidad
- `ids`: IDs separados por comas

**Ejemplo:**
```bash
curl "http://localhost:3000/manager/user/find/by-ids?ids=1,2,3"
```

#### 9. Search (Principal Method)
```http
POST /manager/:entity/search
```
**Descripción:** **Método principal** para buscar entidades. Soporta tanto paginación como obtener todos los registros.
**Parámetros:**
- `entity`: Nombre de la entidad
- `Body`: Opciones de búsqueda (SearchRequest)

**Estructura del Body:**
```json
{
  "where": {"status": "active"},
  "select": {"id": true, "name": true},
  "pagination": {"skip": 0, "take": 10},
  "order_by": {"name": "asc"},
  "search": "john"
}
```

**Ejemplos de uso:**

**1. Con paginación (recomendado para listas grandes):**
```bash
curl -X POST http://localhost:3000/manager/user/search \
  -H "Content-Type: application/json" \
  -d '{
    "where": {"status": "active"},
    "pagination": {"skip": 0, "take": 10},
    "order_by": {"name": "asc"}
  }'
```

**2. Sin paginación (obtener todos los registros):**
```bash
curl -X POST http://localhost:3000/manager/user/search \
  -H "Content-Type: application/json" \
  -d '{
    "where": {"status": "active"},
    "order_by": {"name": "asc"}
  }'
```

**3. Búsqueda de texto simple:**
```bash
curl -X POST http://localhost:3000/manager/user/search \
  -H "Content-Type: application/json" \
  -d '{
    "search": "john",
    "pagination": {"skip": 0, "take": 20}
  }'
```

**4. Filtros complejos:**
```bash
curl -X POST http://localhost:3000/manager/user/search \
  -H "Content-Type: application/json" \
  -d '{
    "where": {
      "AND": [
        {"status": "active"},
        {"age": {"gte": 18}},
        {"OR": [
          {"role": "admin"},
          {"role": "moderator"}
        ]}
      ]
    },
    "pagination": {"skip": 0, "take": 50},
    "order_by": {"createdAt": "desc"}
  }'
```

### 🟣 UTILITY OPERATIONS

#### 10. Count Total
```http
GET /manager/:entity/count/total?where={"status":"active"}
```
**Descripción:** Cuenta el total de entidades que cumplan con las condiciones
**Parámetros Query:**
- `where`: Condiciones de filtro (JSON string)

**Ejemplo:**
```bash
curl "http://localhost:3000/manager/user/count/total?where={\"status\":\"active\"}"
```

## Estructura de Respuestas

### Respuesta de Paginación
```json
{
  "data": [...],
  "total": 100,
  "page": 1,
  "limit": 10,
  "total_pages": 10
}
```

### Respuesta de Operaciones en Lote
```json
{
  "count": 5
}
```

### Respuesta de Búsqueda sin Paginación
```json
[
  {"id": 1, "name": "John Doe"},
  {"id": 2, "name": "Jane Smith"}
]
```

## Parámetros de SearchRequest

| Parámetro | Tipo | Descripción | Requerido |
|------------|------|-------------|-----------|
| `where` | Object | Condiciones de filtro (Prisma where) | No |
| `select` | Object | Campos a retornar | No |
| `pagination` | Object | Configuración de paginación | No |
| `order_by` | Object | Ordenamiento de resultados | No |
| `search` | String | Término de búsqueda de texto | No |

### Paginación
```json
{
  "pagination": {
    "skip": 0,    // Registros a saltar
    "take": 10    // Registros a tomar
  }
}
```

### Ordenamiento
```json
{
  "order_by": {
    "name": "asc",      // Campo y dirección
    "createdAt": "desc" // Múltiples campos soportados
  }
}
```

### Filtros Where (Prisma)
```json
{
  "where": {
    "status": "active",
    "age": {"gte": 18, "lte": 65},
    "email": {"contains": "@gmail.com"},
    "OR": [
      {"role": "admin"},
      {"role": "moderator"}
    ]
  }
}
```

## Manejo de Errores

- **404 Not Found**: Entidad no encontrada o no registrada
- **400 Bad Request**: Datos de entrada inválidos
- **500 Internal Server Error**: Error interno del servidor

## Notas de Implementación

- **Search es el método principal** para obtener entidades
- **Sin paginación** = obtener todos los registros
- **Con paginación** = obtener registros paginados
- Todos los endpoints utilizan interceptores para validación dinámica
- El controlador descubre automáticamente los servicios disponibles
- Las operaciones en lote son transaccionales
- La búsqueda es case-insensitive por defecto
- Todos los endpoints soportan CORS

## Migración desde findAll

Si estás migrando desde el método `findAll` anterior:

**Antes (GET con query params):**
```bash
GET /manager/user?page=1&limit=10&search=john&sort_by=name&sort_order=asc
```

**Ahora (POST con body):**
```bash
POST /manager/user/search
{
  "search": "john",
  "pagination": {"skip": 0, "take": 10},
  "order_by": {"name": "asc"}
}
```

**Para obtener todos los registros:**
```bash
POST /manager/user/search
{
  "where": {"status": "active"}
}
``` 