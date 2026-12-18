# Synap

**Synap** (marca visible: *Pulso*): SaaS multitenant de agenda para clínicas (citas, disponibilidad, pacientes, personal, tablero en tiempo real, reserva pública para invitados, configuración regional por clínica; países BO y BR). Notificaciones por email (Brevo) y WhatsApp.

## Stack
- **Backend** (`backend/`): Spring Boot 4, Java 26, JPA + PostgreSQL, Flyway, Spring Security + JWT, WebSocket/STOMP (simple broker), MapStruct, Lombok, Bucket4j + Caffeine.
- **Frontend** (`frontend/`): Angular 22 standalone, TypeScript 6, Tailwind CSS 4, Angular CDK, RxStomp, Vitest.
- **Infra**: `docker-compose.yml` (app en :4200, backend en :8080, PostgreSQL del host).

## Convenciones generales
- **Sin comentarios en el código** (`//`, `/** */`, `<!-- -->`, `--` en SQL), incluidos los tests.
- **Sin código muerto**: nada de métodos, constantes, exports ni imports sin uso.

## Testing
- **Backend** (JUnit 5 + Mockito): los tests replican el paquete de la clase probada. Services con `@ExtendWith(MockitoExtension.class)`. Controllers con `@WebMvcTest(controllers = X.class, properties = "rate-limit.enabled=false")` + `@Import(SecurityConfig, JacksonConfig, LocaleConfig, ...)` + `@MockitoBean`; tokens en `controller/SliceTokens`.
- **Frontend** (Vitest): los specs viven en `src/test/app/` replicando `src/app/`. No agregar `@playwright/test`; la verificación en navegador se hace con el Playwright MCP.
- **Verificación local**: `docker compose up -d --build` antes del UI review. El login tiene rate limit; se resetea con `docker compose restart backend`.

## Comandos

| Tarea | Backend (`cd backend`) | Frontend (`cd frontend`) |
|-------|------------------------|--------------------------|
| Compilar | `./gradlew compileJava compileTestJava` | `npm run build` |
| Tests | `./gradlew test` | `npm run test:ci` |
| Build completo | `./gradlew build` | `npm run build` |
| Formato | — | `npm run format:check` / `npm run format` |
| Levantar | `./gradlew bootRun` (http://localhost:8080) | `npm start` (http://localhost:4200) |

- Variables de entorno: `backend/.env` y `frontend/.env` (plantillas en `.env.example`). El backend necesita PostgreSQL (`DB_URL`, `DB_USERNAME`, `DB_PASSWORD`) y `JWT_SECRET`.
- Swagger UI disponible al levantar el backend (springdoc).
