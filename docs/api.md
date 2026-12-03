# Documentación de la API · NovaStock

Base URL: `http://localhost:4000/api`

La API trabaja con JSON. Las rutas marcadas con ** Protegido** requieren el header:

```
Authorization: Bearer <token>
```

El token se obtiene en el login y vive en memoria del servidor (al reiniciar el backend hay que volver a iniciar sesión).

---

## Autenticación

### POST /auth/login

Inicia sesión y devuelve el token.

```json
{
  "username": "admin",
  "password": "demo1234"
}
```

Respuesta `200`:

```json
{
  "message": "Sesión iniciada correctamente",
  "token": "2f1c0e3a-...",
  "user": { "id": 1, "username": "admin", "name": "Tomoki", "role": "Administrador" }
}
```

Errores: `400` si faltan datos, `401` si las credenciales son incorrectas.

### POST /auth/logout  **Protegido**

Cierra la sesión del token actual.

### GET /auth/me  **Protegido**

Devuelve el usuario dueño del token.

---

## Productos

### GET /products

Lista productos. Query params opcionales:

| Parametro | Ejemplo | Descripción |
| --- | --- | --- |
| `search` | `?search=logi` | Busca por nombre, código o categoría |
| `lowStock` | `?lowStock=true` | Solo productos con `stock <= minStock` |

Respuesta:

```json
{
  "products": [
    {
      "id": 1,
      "code": "NV-001",
      "name": "Laptop ASUS VivoBook 15",
      "category": "Electrónica",
      "price": 1250,
      "stock": 8,
      "minStock": 5
    }
  ]
}
```

### GET /products/:id

Devuelve un producto por su id. Error `404` si no existe.

### POST /products  **Protegido**

Crea un producto. Body:

```json
{
  "code": "NV-008",
  "name": "Cable HDMI 2.0",
  "category": "Accesorios",
  "price": 45.5,
  "stock": 20,
  "minStock": 5
}
```

Respuesta `201` con el producto creado. Error `409` si el código ya existe.

### PUT /products/:id  **Protegido**

Actualiza uno o varios campos. Acepta los mismos campos del create (todos opcionales).

### DELETE /products/:id  **Protegido**

Elimina el producto.

---

## Ventas

### POST /sales  **Protegido**

Registra una venta, descuenta stock y devuelve el comprobante.

```json
{
  "items": [
    { "productId": 1, "quantity": 1 },
    { "productId": 3, "quantity": 2 }
  ],
  "discount": 50
}
```

Respuesta `201`:

```json
{
  "message": "Venta registrada correctamente",
  "sale": {
    "id": 1,
    "code": "NV-0001",
    "date": "2026-11-28T12:30:00.000Z",
    "items": [
      { "productId": 1, "name": "Laptop ASUS VivoBook 15", "price": 1250, "quantity": 1 }
    ],
    "subtotal": 1890,
    "discount": 50,
    "total": 1840,
    "seller": "Tomoki"
  }
}
```

Errores: `400` si el carrito está vacío o no hay stock suficiente, `404` si algún producto no existe.

### GET /sales  **Protegido**

Devuelve el historial de ventas, de la más reciente a la más antigua.

---

## Errores

Todas las respuestas de error tienen el mismo formato:

```json
{ "message": "Descripción del error" }
```

| Código | Significado |
| --- | --- |
| 400 | Datos inválidos o stock insuficiente |
| 401 | Token faltante o sesión vencida |
| 404 | Recurso no encontrado |
| 409 | Conflicto (código de producto duplicado) |
| 500 | Error interno del servidor |

---

## Ruta de prueba

`GET /health` → `{ "ok": true, "service": "NovaStock API", "time": "..." }`
