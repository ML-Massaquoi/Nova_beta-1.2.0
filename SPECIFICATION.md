## Nova Platform Technical Specification

### 1. Vision & Scope
- **Product**: Nova – full-stack food ordering, delivery, and operations suite covering consumers (web), restaurants, delivery agents, and admins.
- **Primary goals**: real-time ordering, omnichannel notifications, theming + profile personalization, media-rich menu browsing, analytics for operators, end-to-end security/compliance.
- **Non-goals (v1)**: native mobile clients, multi-tenant white labeling, third-party marketplace integrations beyond payments/email/image CDN already listed.

### 2. High-Level Architecture
- **Frontend**: Angular 20 SPA with SSR-ready configuration, PrimeNG UI kit, Bootstrap 5 layout, Chart.js analytics, Leaflet map layers, ngx-image-cropper for avatars, SweetAlert2 UX modals.
- **Backend**: Spring Boot 3 (Java 21) modular monolith exposing REST + WebSocket endpoints, JWT-secured, PostgreSQL 17 persistence via Spring Data JPA, Liquibase migrations, Cloudinary & SendGrid integrations.
- **Async Messaging**: Spring ApplicationEvents (in-process) + WebSocket topics for client push (e.g., `/topic/orders/{orderId}`).
- **CI/CD**: GitHub Actions (or Azure Pipelines) running `./gradlew test` and `npm run test` + Docker image builds; deployment to container-orchestrated environment (Kubernetes or ECS) with config via environment variables.

### 3. Backend Specification

#### 3.1 Modules & Packages
- `com.nova.backend`
  - `config`: security, CORS, JWT, WebSocket, Mail, Cloudinary, OpenAPI config.
  - `auth`: controllers, DTOs, OTP service, JWT service.
  - `users`: profile management, theme preference, avatar processing metadata.
  - `menu`: categories, items, availability schedules, Cloudinary image references.
  - `orders`: order aggregate, order items, timeline events, kitchen order board.
  - `payments`: payment intent, status webhooks, reconciliation.
  - `notifications`: email + websocket + toast dispatch abstraction.
  - `tracking`: delivery assignment, status updates, map coordinates.
  - `reviews`: ratings + comments.
  - `files`: Cloudinary upload proxy, signed URL handling.

#### 3.2 Dependencies (Gradle)
Already provided base; add:
```gradle
implementation 'org.springframework.boot:spring-boot-starter-validation'
implementation 'org.springframework.boot:spring-boot-starter-actuator'
implementation 'io.jsonwebtoken:jjwt-impl:0.11.5'
implementation 'io.jsonwebtoken:jjwt-jackson:0.11.5'
implementation 'com.sendgrid:sendgrid-java:4.10.4'
implementation 'org.mapstruct:mapstruct:1.5.5.Final'
annotationProcessor 'org.mapstruct:mapstruct-processor:1.5.5.Final'
testImplementation 'org.springframework.boot:spring-boot-starter-test'
```

#### 3.3 Configuration (.properties)
- `spring.datasource.*` mapped to env vars.
- `spring.jpa.hibernate.ddl-auto=validate`.
- `spring.liquibase.change-log=classpath:db/changelog/db.changelog-master.yaml`.
- `springdoc.api-docs.path=/api/docs`.
- `jwt.secret`, `jwt.expiration`, `sendgrid.api-key`, `cloudinary.*`.

#### 3.4 Entity Model (PostgreSQL 17)
| Entity | Attributes (key fields) | Notes |
| --- | --- | --- |
| `users` | id (UUID), email, password_hash, profile_picture_url, theme_preference, role (enum), verified, phone, created_at | Spring Security `UserDetails` |
| `otps` | id, user_id, code, expires_at, attempts, purpose | TTL index |
| `menu_categories` | id, name, description, slug, sort_order | |
| `menu_items` | id, category_id, name, description, price, tags, availability_schedule, image_url, calories, spicy_level | |
| `orders` | id, user_id, status, total_amount, payment_status, delivery_address_json, instructions, created_at | |
| `order_items` | id, order_id, menu_item_id, quantity, unit_price, notes | |
| `order_tracking` | id, order_id, status, location (POINT), eta, message, created_at | |
| `payments` | id, order_id, provider_ref, method, amount, currency, status, failure_code, metadata | |
| `reviews` | id, order_id, rating, comment, photos[], visibility | |
| `notifications` | id, user_id, channel (EMAIL/IN_APP), payload_json, read_at | |

#### 3.5 Liquibase Strategy
- `db/changelog/db.changelog-master.yaml` includes sequential change sets for schema.
- Use `formattedSql` or XML with rollback statements.
- Seed tables for demo data: roles, sample categories, menu items.

#### 3.6 Security & Auth
- Password hashing via `BCryptPasswordEncoder`.
- JWT: Access (15 min) + Refresh (7 days). Refresh endpoint rotates tokens.
- OTP: SendGrid email using templated HTML; optional SMS hook placeholder.
- Authorization: Roles `ROLE_USER`, `ROLE_ADMIN`, `ROLE_RIDER`. Method-level security with `@PreAuthorize`.
- CORS: allow SPA origin, support credentials for WebSocket handshake.

#### 3.7 Services & Use Cases
- **AuthService**: register (creates user + OTP), login (JWT issuance), refresh, password reset.
- **OTPService**: generate numeric codes, store hashed, send email, validate attempts.
- **UserService**: update profile, theme preference, avatar metadata, Cloudinary public IDs.
- **MenuService**: CRUD categories/items with admin guard, image handling, availability toggle.
- **OrderService**: cart validation, price calc, create order, status transitions, timeline events.
- **PaymentService**: create intent (provider TBD), update from webhook, refund.
- **NotificationService**: orchestrates email + WebSocket + `p-toast` payloads.
- **TrackingService**: updates rider location via WebSocket, publishes to `/topic/orders/{id}`.
- **ReviewService**: allow reviews after order completion.

#### 3.8 Controllers & Endpoints
- `/api/auth/register`, `/login`, `/refresh`, `/otp/verify`, `/password/reset`.
- `/api/users/me`: GET profile, PATCH theme, PATCH avatar, PUT profile details.
- `/api/upload/avatar`: POST multipart -> Cloudinary.
- `/api/menu/categories|items`: GET public listing, admin CRUD (POST/PUT/DELETE).
- `/api/orders`: POST new order (cart), GET list, GET `{id}`, PATCH status (admin/rider).
- `/api/orders/{id}/timeline`: GET events; WebSocket pushes updates.
- `/api/payments` : POST create intent; `/webhook/payments` for provider callbacks.
- `/api/reviews`: POST, GET by menu item.
- `/api/notifications`: GET unread, PATCH mark read.
- `/actuator/**`: health, metrics (secured).
- **WebSocket**: endpoint `/ws` with STOMP topics:
  - `/topic/orders/{orderId}` for status/timeline.
  - `/queue/notifications/{userId}` for personal events.
  - `/topic/kitchen-board` for kitchen order list (PrimeNG `p-orderList`).

#### 3.9 OpenAPI & Docs
- SpringDoc auto-scans controllers; annotate DTOs with validation.
- Provide `@SecurityRequirement(name = "bearer-jwt")`.
- Expose Swagger UI at `/api/docs`.

#### 3.10 Observability
- Actuator health, metrics, info endpoints.
- Request/response logging via `CommonsRequestLoggingFilter`.
- Structured logs (JSON) configurable by profile.

### 4. Frontend Specification

#### 4.1 Project Structure
- `src/app`
  - `core`: interceptors (JWT, error), auth services, guards, config tokens.
  - `shared`: UI atoms (buttons, cards), pipes (currency, rating), directives (AOS triggers).
  - `features`
    - `auth`: login/register/otp components.
    - `menu`: landing page, category filter, galleria, carousel.
    - `cart`: offcanvas cart, checkout steps.
    - `orders`: history, details, tracking timeline + Leaflet map.
    - `profile`: profile dashboard, avatar modal, theme settings.
    - `admin`: dashboards, menu management, order board, charts.
  - `state`: NgRx store slices (auth, menu, cart, orders, ui).

#### 4.2 Styling & Theming
- `styles.scss`: import Bootstrap + PrimeFlex + PrimeIcons + custom variables.
- CSS custom properties (`--nova-bg`, `--nova-text`) toggled via `ThemeService`.
- Theme stored in `localStorage`, respects `prefers-color-scheme`.
- Smooth transitions using `transition: color 0.2s ease, background 0.2s ease`.

#### 4.3 Key UI Elements
- **Navbar**: Bootstrap responsive, theme toggle button, user avatar dropdown, cart badge.
- **Offcanvas panels**: cart, user profile, mobile menu.
- **Modals**: OTP, order details, profile picture cropper (Bootstrap + ngx-image-cropper).
- **Toasts**: Bootstrap + PrimeNG `p-toast` for system notifications.
- **Timelines**: `p-timeline` showing order progress synchronized with WebSocket updates.
- **Galleria & Carousel**: featured restaurants, promotions.
- **DataTable**: admin order table with filtering, row expansion.
- **Order Steps**: `p-steps` for checkout flow (cart → delivery → payment → summary).
- **Chart.js dashboards**: revenue, order volume, top items.
- **Leaflet**: map showing rider location, order route, user location markers.
- **Floating User Menu**: bottom-right, bootstrap dropdown with avatar, theme switch, profile, logout.

#### 4.4 State Management & Data Flow
- Use NgRx Store + Effects for auth/cart/order modules; query services for simple modules.
- HTTP client attaches JWT via interceptor, refresh token handled by effect.
- WebSocket service using `@stomp/ng2-stompjs` (or custom RxJS wrapper) for real-time events.
- Notification service dispatches toasts and updates store.

#### 4.5 Routing
- Lazy-loaded feature modules with guards:
  - `/auth`, `/menu`, `/cart`, `/orders`, `/orders/:id`, `/profile`, `/admin`.
- Admin routes protected by `RoleGuard`.
- SSR-friendly route definitions using Angular standalone APIs already scaffolded.

#### 4.6 Forms & Validation
- Reactive forms with `FormBuilder`.
- Masked inputs for phone, OTP.
- Floating labels using `form-floating`.
- Async validators for email uniqueness.

#### 4.7 Asset & Media Handling
- Upload avatars via PrimeNG `p-fileUpload`, preview within modal, pass cropped image to backend.
- Cloudinary direct upload (unsigned preset) or backend-signed requests.
- Default avatars generated from initials (PrimeNG `p-avatar`).

#### 4.8 Notifications & Alerts
- SweetAlert2 for:
  - OTP input modal with countdown.
  - Payment confirmation (success, failure).
  - Delete confirmations (admin).
  - Theme change preview.
- PrimeNG `p-toast` integrated with backend notifications for order updates.

#### 4.9 Accessibility & Performance
- Follow WCAG AA: proper aria labels, focus trapping in modals/offcanvas.
- Lazy-load images with `loading="lazy"`, Cloudinary transformation for responsive sizes.
- Preload vital routes using Angular `RouteConfigLoadEnd`.
- Use `ngx-skeleton-loader` (optional) for placeholders besides Bootstrap spinners.

### 5. Integration Contracts

#### 5.1 DTOs (samples)
- `AuthResponse`: `{ accessToken, refreshToken, user: UserSummary }`.
- `MenuItemDto`: `{ id, category, name, description, price, tags[], imageUrl, isFeatured }`.
- `OrderDto`: `{ id, status, items: OrderItemDto[], total, timeline[], deliveryLocation }`.
- `NotificationDto`: `{ id, type, title, message, createdAt, read }`.

#### 5.2 Error Model
```json
{
  "timestamp": "2025-11-20T10:00:00Z",
  "path": "/api/orders",
  "status": 400,
  "error": "VALIDATION_FAILED",
  "message": "Menu item 123 unavailable",
  "details": ["itemId:123 out of stock"]
}
```

#### 5.3 WebSocket Messages
- Order event:
```json
{
  "type": "ORDER_STATUS",
  "orderId": "3b2a...",
  "status": "OUT_FOR_DELIVERY",
  "timestamp": "2025-11-20T09:32:00Z",
  "location": { "lat": -1.283, "lng": 36.821 },
  "etaMinutes": 12
}
```
- Notification event:
```json
{
  "type": "NOTIFICATION",
  "title": "Rider Assigned",
  "message": "James will deliver your order.",
  "action": { "label": "Track", "url": "/orders/123" }
}
```

### 6. Deployment & Environments
- **Profiles**: `dev`, `staging`, `prod`.
- **Secrets management**: environment variables via Kubernetes secrets or Azure Key Vault.
- **Build commands**:
  - Backend: `./gradlew clean build -x test` (CI includes tests).
  - Frontend: `npm install`, `npm run build`.
- **Docker**:
  - Backend image with multi-stage OpenJDK 21.
  - Frontend built to static assets served via Nginx or deployed to Vercel/S3+CloudFront.
- **Database migrations**: run Liquibase on startup gated by profile.

### 7. Testing Strategy
- **Backend**:
  - Unit: JUnit 5 + Mockito (services, utils).
  - Integration: Slice tests for controllers (`@WebMvcTest`), repositories (`@DataJpaTest` with Testcontainers PostgreSQL).
  - Contract tests for WebSocket & REST (RestAssured).
  - Liquibase changelog validation in CI.
- **Frontend**:
  - Unit tests via Jest/Karma (Angular default).
  - Component testing with Cypress Component Test or Storybook snapshots.
  - E2E with Cypress covering auth, ordering, checkout, admin flows.
  - Visual regression via Percy (optional).

### 8. Future Enhancements
- Multilingual support via Transloco.
- Loyalty program + promo codes.
- Push notifications via Firebase Cloud Messaging.
- Rider mobile app (Ionic/Capacitor) sharing backend APIs.

---
This specification transforms the provided feature list into concrete architecture, dependency, and implementation contracts for Nova. Backend and frontend folders now have a roadmap to implement features incrementally while maintaining consistency, security, and scalability.

