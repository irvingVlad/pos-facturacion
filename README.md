# POS Facturación

[![CI](https://github.com/irvingVlad/pos-facturacion/actions/workflows/ci.yml/badge.svg)](https://github.com/irvingVlad/pos-facturacion/actions/workflows/ci.yml)

Sistema de punto de venta y facturación para un minisúper: venta en caja con lector de código de barras, ticket PDF con número correlativo, apertura y cierre de caja con arqueo, roles de **Administrador** y **Cajero**, y reportes de ventas.

Proyecto full-stack construido con **Spring Boot 4 (Java 21)**, **PostgreSQL 16** y **React 19 + TypeScript**.

![Pantalla de caja](docs/capturas/caja.png)

## Capturas

| Venta registrada | Ticket PDF (80 mm) |
|---|---|
| ![Venta registrada](docs/capturas/venta.png) | ![Ticket](docs/capturas/ticket.png) |

| Cierre de caja con arqueo | Reportes |
|---|---|
| ![Cierre de caja](docs/capturas/cierre.png) | ![Reportes](docs/capturas/reportes.png) |

| Productos | Inicio de sesión |
|---|---|
| ![Productos](docs/capturas/productos.png) | ![Login](docs/capturas/login.png) |

## Funcionalidades

**Cajero**
- Apertura de caja con fondo inicial para dar cambio.
- Venta con lector de código de barras (o teclado): carrito, cantidades, total con IVA incluido y cálculo del cambio al instante.
- Ticket PDF de 80 mm con número correlativo (`T-000001`, `T-000002`…).
- Cierre de caja con arqueo: efectivo esperado contra contado, con resultado **cuadra**, **sobrante** o **faltante**.

**Administrador**
- Catálogo de productos: crear, editar, buscar y desactivar, con aviso de stock bajo.
- Gestión de usuarios con rol Administrador o Cajero.
- Reportes por rango de fechas: total vendido, IVA, ticket promedio, ventas por día y por cajero, e historial de cajas cerradas.

## Tecnologías

| Capa | Tecnologías |
|---|---|
| Backend | Java 21, Spring Boot 4, Spring Web MVC, Spring Data JPA (Hibernate), Spring Security, Bean Validation, JJWT, OpenPDF, Lombok |
| Base de datos | PostgreSQL 16 (Docker) |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, React Router 7 |
| Pruebas | JUnit 5, Mockito, AssertJ |
| CI | GitHub Actions (PostgreSQL como servicio, pruebas del backend y build del frontend) |

## Decisiones técnicas

| Problema | Solución |
|---|---|
| Errores de redondeo con dinero (`0.1 + 0.2 ≠ 0.3`) | `BigDecimal` en el backend y cálculos en centavos enteros en el frontend. |
| Una venta debe guardarse completa o no guardarse | Toda la venta (detalle, descuento de stock, número de ticket) ocurre en una sola transacción `@Transactional`. Si un producto no tiene stock, se deshace todo. |
| Dos cajeros venden la última unidad al mismo tiempo | Bloqueo optimista con `@Version` en `Producto`: uno de los dos recibe un 409 y el stock nunca queda negativo. |
| Los números de factura no deben tener huecos | Contador en una tabla propia, bloqueado con `SELECT ... FOR UPDATE` dentro de la transacción de la venta. A diferencia de una secuencia, si la venta falla el número no se consume. |
| Las facturas viejas deben conservar el precio con el que se vendió | El detalle de venta guarda una copia del nombre y del precio unitario. |
| Productos vendidos no se pueden borrar | Borrado lógico con el campo `activo`. |
| Nadie debe registrar ventas a nombre de otro | El cajero se obtiene del token JWT, nunca del cuerpo de la petición. |
| Contraseñas seguras | BCrypt. El login responde el mismo mensaje para usuario inexistente y contraseña incorrecta. |
| Reportes eficientes | Agregaciones en la base de datos (`group by`) con proyecciones a DTO, e intervalos de fecha semiabiertos `[inicio, fin)`. |
| Errores claros para el cliente | `@RestControllerAdvice` convierte las excepciones en JSON con 400, 401, 403, 404 o 409 y mensajes por campo. |

## Arquitectura

El backend está organizado **por funcionalidad** (*package by feature*): cada módulo agrupa su entidad, repositorio, servicio, controlador y DTO.

```
backend/src/main/java/com/irving/pos/
├── auth/        Login, generación y validación de JWT
├── caja/        Apertura, cierre y arqueo
├── comun/       Excepciones y manejador global de errores
├── config/      Seguridad y datos iniciales
├── producto/    Catálogo de productos
├── reporte/     Consultas agregadas de solo lectura
├── usuario/     Usuarios y roles
└── venta/       Venta, detalle, correlativo y ticket PDF

frontend/src/
├── api/         Cliente HTTP (token, errores, sesión expirada)
├── auth/        Contexto de sesión y rutas protegidas por rol
├── componentes/ Punto de venta, apertura y cierre de caja, formularios
├── paginas/     Login, inicio, caja, productos, reportes
└── util/        Dinero, fechas y arqueo
```

## Cómo ejecutarlo

**Requisitos:** Java 21, Node.js 22 y Docker Desktop.

1. Clonar el repositorio y crear el archivo de variables a partir del ejemplo:

   ```bash
   git clone https://github.com/irvingVlad/pos-facturacion.git
   cd pos-facturacion
   cp .env.example .env    # en Windows: copy .env.example .env
   ```

   Edita `.env` con tus propios valores. `JWT_SECRET` debe tener al menos 32 caracteres.

2. Levantar PostgreSQL:

   ```bash
   docker compose --env-file .env up -d
   ```

3. Arrancar el backend (puerto 8082), con las mismas variables del `.env`:

   ```powershell
   cd backend
   $env:DB_PASSWORD='...'
   $env:JWT_SECRET='...'
   $env:ADMIN_PASSWORD='...'
   ./mvnw spring-boot:run
   ```

   Al primer arranque se crea el usuario **`admin`** con la contraseña de `ADMIN_PASSWORD`.

4. Arrancar el frontend (puerto 5173), en otra terminal:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

5. Abrir http://localhost:5173 e iniciar sesión como `admin`. Desde la API se pueden crear cajeros (`POST /api/usuarios`).

## API

| Método | Ruta | Rol |
|---|---|---|
| POST | `/api/auth/login` | Público |
| GET | `/api/productos?nombre=` | Admin, Cajero |
| GET | `/api/productos/codigo/{codigo}` | Admin, Cajero |
| POST · PUT · DELETE | `/api/productos`, `/api/productos/{id}` | Admin |
| GET · POST | `/api/usuarios` | Admin |
| POST | `/api/caja/abrir` | Admin, Cajero |
| GET | `/api/caja/actual` | Admin, Cajero |
| POST | `/api/caja/cerrar` | Admin, Cajero |
| POST | `/api/ventas` | Admin, Cajero |
| GET | `/api/ventas/{id}` | Admin, Cajero |
| GET | `/api/ventas/{id}/ticket` | Admin, Cajero |
| GET | `/api/reportes/ventas?desde=&hasta=` | Admin |
| GET | `/api/reportes/cajas?desde=&hasta=` | Admin |

## Pruebas

```bash
cd backend
./mvnw test
```

Pruebas unitarias con Mockito de las reglas de negocio principales: cálculo de IVA y cambio, descuento de stock, productos repetidos en el carrito, correlativo, rechazo por stock o efectivo insuficiente, venta sin caja abierta y arqueo (cuadra, faltante y sobrante). GitHub Actions las ejecuta en cada `push` contra un PostgreSQL real.

## Próximas mejoras

- Pruebas de integración con Testcontainers para la transacción de venta y el bloqueo del correlativo.
- Migraciones de base de datos con Flyway.
- Pantalla de gestión de usuarios en el frontend.
- Otros medios de pago (tarjeta, transferencia) y devoluciones.
- Facturación electrónica (DTE) según la normativa del Ministerio de Hacienda de El Salvador.

## Autor

**Irving** · Estudiante de Ingeniería de Desarrollo de Software, Universidad de El Salvador · [GitHub](https://github.com/irvingVlad)
