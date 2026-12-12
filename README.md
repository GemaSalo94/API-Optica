# Mi Óptica — Gestión de citas

Aplicación web para la reserva y gestión de citas en una óptica.  
Monorepo con backend Spring Boot y frontend React.

## Tecnologías

| Capa                  | Tecnología                                                        |
| :-------------------- | :---------------------------------------------------------------- |
| **Backend**           | Java 25 · Spring Boot 4 · Spring Security (JWT) · Spring Data JPA |
| **Base de datos**     | MySQL 8                                                           |
| **Frontend**          | React · Vite · Tailwind CSS · Axios · React Router                |
| **Documentación API** | Swagger (springdoc)                                               |

## Requisitos

- JDK 25
- Node.js 20+
- MySQL 8 (XAMPP vale)
- Maven (incluido el wrapper `mvnw`)

## Puesta en marcha

### 1. Base de datos

Crea la base de datos en MySQL:

```sql
CREATE DATABASE mioptica;
```

Configura las credenciales en `mioptica/src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/mioptica
spring.datasource.username=root
spring.datasource.password=
```

Las tablas se crean automáticamente (`ddl-auto=update`) y el `DataInitializer` inserta datos de prueba si la base de datos está vacía.

### 2. Backend

```bash
cd mioptica
./mvnw spring-boot:run        # Linux/Mac
mvnw.cmd spring-boot:run      # Windows
```

- **API:** http://localhost:8080
- **Swagger:** http://localhost:8080/swagger-ui.html

### 3. Frontend

```bash
cd front
npm install
npm run dev
```

- **Web:** http://localhost:5173

## Usuarios de prueba

| Email                  | Contraseña     | Rol       |
| :--------------------- | :------------- | :-------- |
| `admin@mioptica.com`   | `admin0123456` | `ADMIN`   |
| `cliente@mioptica.com` | `cliente1234`  | `CLIENTE` |

## Estructura

```text
API-OPTICA/
├── mioptica/                  # Backend
│   └── src/main/java/com/example/mioptica/
│       ├── model/             # Entidades JPA
│       ├── repository/        # Spring Data
│       ├── service/           # Lógica de negocio
│       ├── controller/        # Endpoints REST
│       ├── dto/               # Request / Response
│       ├── config/            # Seguridad, Swagger, datos iniciales
│       └── exceptions/        # Manejo global de errores
└── front/                     # Frontend
    └── src/
        ├── services/          # Llamadas a la API
        ├── context/           # Estado global (auth)
        ├── components/        # Componentes reutilizables
        └── views/             # Pantallas
```

## Endpoints principales

| Método                            | Ruta                        | Rol                            |
| :-------------------------------- | :-------------------------- | :----------------------------- |
| `POST`                            | `/api/auth/registro`        | Público                        |
| `POST`                            | `/api/auth/login`           | Público                        |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/clientes`             | Autenticado                    |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/servicios`            | Autenticado                    |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/tramos`               | Autenticado                    |
| `GET` / `POST` / `PUT`            | `/api/citas`                | Autenticado (filtrado por rol) |
| `PATCH`                           | `/api/citas/{id}/estado`    | Autenticado                    |
| `DELETE`                          | `/api/citas/{id}`           | `ADMIN`                        |
| `GET`                             | `/api/citas/disponibilidad` | Autenticado                    |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/usuarios`             | `ADMIN`                        |

## Seguridad

- Autenticación con JWT (HS256). El secreto y la caducidad se configuran en `application.properties`:

```properties
jwt.secret=mioptica-clave-secreta-super-larga-2026-abcdef123456
jwt.expiration-ms=86400000
```

- Contraseñas cifradas con BCrypt.
- Roles: `ADMIN` y `CLIENTE`.
- El rol `CLIENTE` solo puede ver y cancelar sus propias citas.

## Ramas Principales

- `main`: versiones estables.
- `desarrollo`: trabajo diario.
