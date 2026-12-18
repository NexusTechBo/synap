# Guía para Claude

Este archivo tiene dos partes:
1. **Contexto del proyecto**: lo específico de este repositorio. Es lo único que hay que reescribir al reutilizar esta configuración en otro proyecto.
2. **Flujo de trabajo**: genérico para cualquier proyecto Spring Boot + Angular. Se copia tal cual junto con `.claude/skills/`.

---

# Parte 1 — Contexto del proyecto

## Descripción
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

---

# Parte 2 — Flujo de trabajo (reutilizable)

Skills (`.claude/skills/`): `java-springboot` (backend) y `angular-developer` (frontend). Cárgalas con la herramienta Skill antes de escribir código en su área y lee las `references/` relevantes a la tarea; sus reglas son obligatorias.

## Flujo obligatorio para desarrollo (feature, bug, refactor)

### 1. Análisis
1. Analiza el requerimiento y explora el código relevante.
2. Determina el alcance: **backend**, **frontend** o **ambos**. En full-stack, define primero el contrato de API (endpoints, DTOs, códigos de error) e implementa el backend antes que el frontend.
3. Si hay ambigüedades que cambian la implementación, pregunta antes de empezar.

### 2. Implementación
- **Detecta, no asumas**: revisa features similares del mismo dominio y replica sus convenciones.
- Ante APIs nuevas, cambiadas o poco habituales, consulta la documentación oficial de la versión instalada (`build.gradle`, `package.json`). Si contradice la skill, gana la documentación.
- **Backend**: SOLID, inyección por constructor, DTOs como records, `@Transactional` en services (readOnly en consultas), Bean Validation, errores vía el handler global, cambios de esquema en migraciones nuevas (nunca editar una aplicada), aislamiento multitenant.
- **Frontend**: standalone, `OnPush`, `input()`/`output()`/`model()`, `inject()`, estado con signals (`computed`, `linkedSignal`, `resource`), control flow nativo con `track`, sin `subscribe` sin limpieza, lógica en servicios/stores, estados loading/vacío/error/éxito, responsive y accesible.
- No agregues dependencias ni subas versiones salvo que el requerimiento lo pida.

### 3. Autorrevisión
Revisa el `git diff` completo con ojo crítico de code reviewer antes de seguir:
- SOLID y patrones bien aplicados; sin god classes, duplicación ni lógica en templates/controllers.
- Seguridad: autorización en endpoints, validación de entrada, sin exponer entidades, sin IDOR entre tenants, sin `innerHTML`/`bypassSecurityTrust*` innecesarios.
- Persistencia: sin N+1, fetch correcto.
- TypeScript estricto, sin `any`.
- Convenciones de la Parte 1 (sin comentarios, sin código muerto).
- Compila y pasa formato (comandos de la Parte 1).

Corrige todo BLOCKER (bug, seguridad, no compila, rompe contrato) y MAJOR (violación clara de buenas prácticas, rendimiento, fuga de memoria) antes de continuar.

### 4. Tests
- Escribe tests del código nuevo/modificado siguiendo las convenciones de **Testing** de la Parte 1 y el estilo de los tests existentes: camino feliz, casos borde, entradas inválidas y errores; un comportamiento por test (AAA).
- Backend: services con Mockito; controllers con `@WebMvcTest` (200/400/401/403/404 y cuerpo); `@DataJpaTest` para queries propias.
- Frontend: `HttpTestingController` para servicios; `TestBed` + `setInput` para componentes (estados y outputs); guards, interceptores, pipes y stores. Sin dependencias nuevas.
- Ejecuta **la suite completa** del área afectada. Si un test falla por un bug de producción, corrige el código (no el test) y vuelve al paso 3.

### 5. UI review (si hay cambios de frontend)
Levanta la app (ver Parte 1) y, con el Playwright MCP, revisa cada vista afectada:
- Consola sin errores ni warnings NG0xxx; sin requests fallidas inesperadas.
- Layout correcto en 375×812, 768×1024 y 1440×900.
- Estados loading/vacío/error/éxito, sin `undefined`/`null`/`[object Object]` en pantalla.
- Interacción: formularios, diálogos, validaciones, sin dobles envíos.
- Accesibilidad: teclado (Tab/Enter/Escape), foco visible y atrapado en diálogos, labels y roles.
- Consistencia visual y textos sin claves i18n sin traducir.

Si encuentras defectos, corrígelos y repite los pasos 3–5.

## Reglas
- Si tras 3 vueltas de corrección sigue habiendo problemas, detente y presenta al usuario el estado y lo pendiente.
- Tareas triviales (typo, texto, config de una línea) o preguntas no requieren el flujo completo.
- No hagas commit ni push salvo que el usuario lo pida.

## Reporte final al usuario
- Qué se implementó y archivos principales modificados.
- Hallazgos relevantes corregidos en la autorrevisión/UI review.
- Tests creados y resultado de las suites.
- Resultado del UI review y cualquier punto "no verificado" o MINOR pendiente.
