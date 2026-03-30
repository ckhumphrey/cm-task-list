# Task List App

A task list application with JWT auth, built with Spring Boot and React.

## Running Locally

### Prerequisites

- Java 21+
- Maven 3.8+
- Node 18+
- npm 9+

### Backend

```bash
cd backend
mvn spring-boot:run
```

The API starts on http://localhost:8080

#### Demo users

- `admin` / `letmein123`
- `user` / `letmein123`

#### H2 Console

- in-memory DB, resets on restart
- URL: http://localhost:8080/h2-console
- JDBC URL: `jdbc:h2:mem:taskdb`
- Username: `sa` / Password: *(leave blank)*

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The app opens on http://localhost:3000

---

## Environment Variables

No environment variables are required to run locally. All configuration is hardcoded for demo purposes:

| | |
|---|---|
| `app.jwt.secret` | `backend/src/main/resources/application.properties` |
| `app.jwt.expiration-ms` | `backend/src/main/resources/application.properties` |
| `APP_CORS_ORIGIN` | `backend/src/main/java/com/tasklist/config/SecurityConfig.java` |
| `VITE_API_BASE` | `frontend/src/api/tasks.js` |

---

## How Authentication Works

JWT-based auth via Spring Security - avoids storing any session state on the server.

Auth is enforced at the API level. Unauthenticated requests to any `/api/tasks` endpoint are rejected.

**Flow:**
1. User submits credentials on the login page
2. Frontend posts to `/api/auth/login`
3. Spring Security authenticates against the hardcoded user store and returns a signed JWT
4. Frontend stores the token in `localStorage` and attaches it as a `Bearer` header on future requests
5. `JwtAuthFilter` intercepts each request, validates the token, and sets the Spring Security context. Missing or invalid tokens are rejected with a 401
6. On 401, the frontend clears the token and returns the user to the login page

**Token expiration:** tokens expire after 24 hours. Refresh is not implemented, on expiry the user is logged out and must sign in again. Steps to add refresh: intercept 401 responses in the frontend, hit a `/api/auth/refresh` endpoint and retry the original request.

---

## API Reference


| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/login` | Get JWT token |
| GET | `/api/tasks[?filter=all\|active\|completed][&sortBy=createdAt][&sortOrder=asc\|desc]` | List tasks |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/{id}` | Update task |
| DELETE | `/api/tasks/{id}` | Delete task |
| POST | `/api/dev/seed` | Insert sample tasks |

---

## Known Limitations / What I'd Do Next

- **Per-user task scoping** - all authenticated users currently share one task list. Next step would be a `userId` foreign key on the `tasks` table and scoping queries to the authenticated user.
- **Hardcoded users** - users live in `backend/src/main/java/com/tasklist/config/SecurityConfig.java`. Next steps would be a `users` table, a `UserRepository`, and an `/api/auth/register` endpoint.
- **No tests** - I'd add unit tests for `TaskService` and `JwtService`, and integration tests for the controllers.
- **H2 in development only** - database resets on every restart. A production level app would need a real database and secrets pulled from environment variables instead of baked into the properties file.
- **`/api/dev/seed`** - concenience endpoint for demo purposes. It inserts a set of sample tasks directly and can be called multiple times (will produce duplicates). Frontend includes a [Load Sample Data] button.
- **Due dates** - The backend is structured to make it straightforward to add a `dueDate` field on `Task`, and `sortBy=dueDate` would work without any other API contract changes since `sortBy` is already a param.

---

## Key Design Decisions

- **Filter and sort handled server-side** - keeping both on the backend means the frontend always gets exactly what it asks for and adding pagination won't require rethinking either one.

- **Single `TaskDto.java`** - request and response shapes all live in one file rather than a separate file per DTO. For a project this size, I opted for reduced noise, but for a larger codebase, these would probably need to be split into separate files.

- **`@Lazy` in `JwtAuthFilter`** - injecting `UserDetailsService` directly into the filter created a circular dependency with `SecurityConfig`. Marking it `@Lazy` tells Spring to inject a proxy and only resolve the real bean when it's first used.

- **No routing library on the frontend** - there are only two views, so `App.jsx` just conditionally renders based on auth state. React Router for two views would be overkill and swapping it in later would be a small change if this became a larger app.

- **Inline task editing** - edits happen directly on the card instead of in a modal or separate page. For a list with simple tasks, this keeps the interaction tight and avoids unnecessary navigation.

- **Toast notifications** - errors and confirmations displayed as toasts rather than static text tied to a specific element. Keeps the layout stable and gives consistent feedback regardless of where the action came from.