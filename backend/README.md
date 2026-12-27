# WorkSphere — Backend (`Spring Boot + Supabase PostgreSQL`)

REST API and business-logic server for WorkSphere built with **Java 21**, **Spring Boot 4**, **Spring Security (JWT + BCrypt)**, **Spring Data JPA / Hibernate**, and **Supabase PostgreSQL**.

---

## Architecture (`src/main/java/worksphere/`)
- `config/DataInitializer.java` — Seeds initial Admin, Managers, Employees, Teams, Projects, Tasks, and Activities when `users` is empty, and protects the primary Admin account.
- `security/` — `SecurityConfig`, `JwtService`, `JwtAuthFilter` (stateless JWT auth, BCrypt `PasswordEncoder`, configurable CORS).
- `entity/` — `User`, `Team`, `Project`, `Task`, `TaskSubmission`, `TaskQuery`, `UploadedFile` (`bytea`), `Notification`, `ActivityLog`, `Role`, `TaskStatus`.
- `repository/` — Spring Data JPA repositories.
- `service/` — `AuthService`, `AdminService`, `WorkflowService` (enforced task transitions, scoped manager/employee access, project handover, task queries), `TaskService`, `ActivityService`, `DtoMapper`.
- `controller/` — `AuthController`, `AdminController`, `ManagerController`, `EmployeeController`, `TaskController` (`ADMIN` only), `FileController`, `NotificationController`.
- `exception/` — `ApiException` & `GlobalExceptionHandler`.

---

## Configuration
Copy `src/main/resources/application.properties.example` to `src/main/resources/application.properties` (excluded from Git via `.gitignore`):

| Env Var | Property | Example / Default |
| :--- | :--- | :--- |
| `DB_URL` | `spring.datasource.url` | `jdbc:postgresql://<pooler-host>:5432/postgres?sslmode=require` |
| `DB_USER` | `spring.datasource.username` | `postgres.<project-ref>` |
| `DB_PASSWORD` | `spring.datasource.password` | Your Supabase DB password |
| `JWT_SECRET` | `app.jwt.secret` | 32+ character signing key |
| `FRONTEND_URL` | `app.cors.allowed-origins` | `http://localhost:5173,http://127.0.0.1:5173` |
| `PORT` | `server.port` | `8080` |

---

## Commands
```bash
# Run Spring Boot locally (Windows: .\mvnw.cmd spring-boot:run)
./mvnw spring-boot:run

# Run test suite (BackendApplicationTests + WorkflowServiceUnitTest)
./mvnw test

# Build production JAR
./mvnw clean package -DskipTests
```
