# WorkSphere — Complete Technology Stack

This document lists the technologies, frameworks, libraries, and infrastructure used across every layer of **WorkSphere**.

---

## 1. Frontend
- **Framework & UI:** React (`19.3.1`), React DOM (`19.3.1`)
- **Build Tool & Dev Server:** Vite (`8.4.5`) with `@vitejs/plugin-react` (`6.3.1`)
- **Styling:** Custom CSS3 Design System (CSS variables, responsive Flexbox/Grid, Light & Dark themes)
- **Browser APIs:**
  - `fetch` REST API client (`src/services/api.js`)
  - `sessionStorage` (per-tab JWT isolation and instant refresh cache)
  - `localStorage` (theme persistence)
  - `BroadcastChannel` (instant cross-tab workspace synchronization)
- **Code Quality & Linting:** ESLint (`10.17.0`), `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`

---

## 2. Backend
- **Language & Runtime:** Java 21 (`eclipse-temurin:21-jdk-alpine` / `21-jre-alpine`)
- **Framework:** Spring Boot (`4.0.11`), Spring WebMVC (embedded Tomcat 11)
- **ORM & Data Access:** Spring Data JPA / Hibernate (`7.2.26`), HikariCP connection pooling
- **Validation:** Spring Boot Starter Validation (Jakarta Bean Validation)
- **Build Tool:** Apache Maven (Maven Wrapper `mvnw` / `mvnw.cmd`)

---

## 3. Security & Authentication
- **Security Framework:** Spring Security (stateless `SessionCreationPolicy.STATELESS`, `@EnableMethodSecurity` / `@PreAuthorize`)
- **Token Management:** JSON Web Tokens via `jjwt` (`0.12.6` — `jjwt-api`, `jjwt-impl`, `jjwt-jackson`)
- **Password Hashing:** `BCryptPasswordEncoder`
- **CORS:** Environment-configurable origin rules (`SecurityConfig.java`)

---

## 4. Database & File Storage
- **Database:** **Supabase PostgreSQL** (via `org.postgresql:postgresql` `42.7.15`, Session Pooler over SSL)
- **File Storage:** PostgreSQL `bytea` (`uploaded_files` table via Hibernate `@JdbcTypeCode(SqlTypes.BINARY)`)

---

## 5. Testing
- **Backend Testing:** JUnit 5 (JUnit Platform), Mockito (`@ExtendWith(MockitoExtension.class)`), Spring Boot Test (`@SpringBootTest`)
- **API Testing:** Postman

---

## 6. Deployment, DevOps & Tooling
- **Frontend Hosting:** **Vercel**
- **Backend Hosting:** **Render** (multi-stage **Docker** container)
- **Version Control:** Git & GitHub
- **Documentation:** Markdown (`README.md`, `docs/`) with rendered PNG architecture diagrams (`docs/images/`)
