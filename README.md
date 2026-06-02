# Online Complaint Portal

Full-stack complaint portal with:

- User complaint submission
- Public status tracking by tracking ID
- Separate admin REST endpoints for complaint updates
- Admin login with credentials from `application.properties`
- Email notifications after complaint creation and complaint closure
- Spring Boot + MySQL backend
- React + Vite frontend

## Project Structure

```text
backend/   Spring Boot REST API
frontend/  React app
```

## Backend Setup

1. Create or start a local MySQL server.
2. Update `backend/src/main/resources/application.properties` with your MySQL username and password.
3. Configure SMTP settings in the same file. For Gmail, use an app password.
4. Admin credentials are configured in the same file:

```properties
app.admin.username=admin
app.admin.password=password
```

5. Start the backend:

```bash
cd backend
mvn spring-boot:run
```

The API runs at `http://localhost:8080`.

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The React app runs at `http://localhost:5173`.

## REST Endpoints

Public endpoints:

```http
POST /api/complaints
GET  /api/complaints/track/{trackingId}
```

Admin endpoints:

```http
POST  /api/admin/login
POST  /api/admin/logout
GET   /api/admin/complaints
GET   /api/admin/complaints/{id}
PATCH /api/admin/complaints/{id}/status
GET   /api/admin/complaints/statuses
```

Admin complaint endpoints are secured with a bearer token returned by `/api/admin/login`. The default development login is:

```text
username: admin
password: password
```

Example admin status update:

```json
{
  "status": "CLOSED",
  "adminNotes": "Issue resolved and verified by department staff."
}
```

When a complaint is created, the backend sends a creation email. When an admin changes a complaint to `CLOSED`, the backend sends a closure email.

## Notes

Change the default admin password before deploying publicly.
