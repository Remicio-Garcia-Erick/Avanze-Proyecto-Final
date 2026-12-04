# UrbanStyle — Spring Boot

Migración del proyecto HTML/JavaScript original a **Spring Boot 3.3 + Java 17 + PostgreSQL**. Se conserva el frontend y sus recursos en `src/main/resources/static`.

## Ejecutar (PowerShell)
1. Crear las 10 tablas con el SQL entregado (Tienda, Categoria, usuario, Producto, carrito_compras, pedido, detalle_carrito_compras, detallePedido, pago, entrega) en la BD `proyectoIntegrador`.
2. Definir la contraseña de PostgreSQL **en la terminal donde ejecutarás Maven**:
   `$env:DB_PASSWORD="TU_PASSWORD"`
   Opcionalmente: `$env:DB_USER="postgres"` y `$env:DB_URL="jdbc:postgresql://localhost:5432/proyectoIntegrador"`.
3. En esta carpeta (donde está `pom.xml`): `mvn spring-boot:run`.
4. Abrir `http://localhost:8080/`.

## Endpoints implementados
- `POST /api/auth/registro`: `{ "nombre":"Ana", "apellido":"Perez", "correo":"ana@example.com", "contrasena":"clave", "telefono":999888777, "direccion":"Lima" }`.
- `POST /api/auth/login`: `{ "correo":"ana@example.com", "contrasena":"clave" }`.
- `GET /api/productos`: lista de productos de PostgreSQL.

Se crearon las **10 entidades JPA** y sus repositorios. Los flujos transaccionales de carrito, checkout, pagos y entregas **no están implementados** todavía. La página de entregas mantiene su simulación original; no persiste pedidos. El catálogo original estático se mantiene y se agrega una sección de productos de BD.

**Seguridad:** las nuevas contraseñas se guardan con BCrypt. Si hay usuarios previos con contraseñas en texto plano, deben migrarse. El login actual verifica credenciales y muestra una bienvenida, pero **no crea una sesión autenticada en el servidor**: no es todavía un sistema de autenticación de producción. No exponer endpoints de escritura ni información privada sin añadir Spring Security y autorización. No subir contraseñas a Git.

Hibernate usa `ddl-auto=validate` para comprobar el esquema existente sin modificarlo. Si hay diferencias en el esquema real, revisa los mensajes de validación.
