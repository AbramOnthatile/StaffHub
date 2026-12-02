# StaffHub

StaffHub is a full-stack employee management system built for maintaining an employee directory and viewing live workforce statistics. The React client uses a Django REST API; employee records persist in SQLite. This repository is also intended to support hands-on manual software testing.

## Features

- Database-backed dashboard totals, department count, status statistics, and recently added employees.
- Employee create, read, update, and delete workflows.
- Search across employee identity, contact, department, and job information.
- Department and employment-status filters with paginated results.
- Backend and browser-side validation, including unique employee identifiers/emails and a hire-date limit.
- Visible loading, empty, and error states; success/error notifications; and deletion confirmation.
- OpenAPI schema and Swagger UI for API exploration.

Authentication, payroll, attendance, and recruitment are not part of this version.

## Technology

- Frontend: React, Vite, JavaScript, Bootstrap 5, React Router, Axios, React Icons.
- Backend: Python, Django, Django REST Framework, `django-filter`, `drf-spectacular`.
- Database: SQLite at `backend/db.sqlite3`, managed with Django migrations.

## Architecture

```text
backend/
  config/       Django settings, root URLs, ASGI/WSGI entry points
  employees/    Employee model, serializer, REST endpoints, tests, migrations
  manage.py
  requirements.txt
frontend/
  src/
    components/ Reusable employee form, page header, and status badge
    hooks/      Shared toast notifications
    layouts/    Responsive application shell and navigation
    pages/      Dashboard, directory, employee form, employee profile
    services/   Axios API client and endpoint functions
  package.json
  vite.config.js
```

The Django API is independent of the React client and does not render the application UI. SQLite stores the employee records, and dashboard data is calculated from those records on each request. The employee department is a required text value; departments are not a separate entity.

## Requirements

- Python 3.10 or later (tested with Python 3.13).
- Node.js and npm.

## Backend setup

From the repository root in PowerShell:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r backend\requirements.txt
python backend\manage.py migrate
python backend\manage.py runserver 127.0.0.1:8000
```

The SQLite database file is created by the migration command. The first employee schema migration is `backend/employees/migrations/0001_initial.py`.

Optional: run the Django checks and API tests from the root:

```powershell
python backend\manage.py check
python backend\manage.py test employees
```

## Frontend setup

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://127.0.0.1:5173`). The frontend uses `http://127.0.0.1:8000/api` by default. To point it elsewhere, create `frontend\.env.local` with:

```text
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

The Django CORS allowlist defaults to the local Vite origins `http://localhost:5173` and `http://127.0.0.1:5173`. Configure `CORS_ALLOWED_ORIGINS` when using a different frontend origin.

## Running and persistence

Start the backend and frontend in separate terminals. The UI is served by Vite; the API and Swagger UI are served by Django. Data remains in `backend/db.sqlite3` across application restarts. The database file and local environment files are ignored by Git.

For production, set a private `DJANGO_SECRET_KEY`, configure `DJANGO_DEBUG=false`, and set appropriate `DJANGO_ALLOWED_HOSTS` and `CORS_ALLOWED_ORIGINS`; the development defaults are not production security settings.

## REST API

All endpoints are under `/api/`:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/employees/` | List employees with pagination, search, and filters |
| `POST` | `/api/employees/` | Create an employee (`201 Created`) |
| `GET` | `/api/employees/{id}/` | Retrieve an employee |
| `PUT` | `/api/employees/{id}/` | Replace an employee |
| `PATCH` | `/api/employees/{id}/` | Partially update an employee |
| `DELETE` | `/api/employees/{id}/` | Delete an employee (`204 No Content`) |
| `GET` | `/api/dashboard/stats/` | Retrieve live workforce statistics |
| `GET` | `/api/schema/` | OpenAPI schema |
| `GET` | `/api/docs/` | Swagger UI |

### Directory query parameters

- `search`: partial match on employee number, name, email, phone, department, or job title.
- `department`: exact department match.
- `employment_status`: `ACTIVE` or `INACTIVE`.
- `page`: 1-based page number (10 records per page).
- `ordering`: optional `employee_number`, `first_name`, `last_name`, or `hire_date`; prefix with `-` for descending order.

List responses use the standard DRF pagination shape: `count`, `next`, `previous`, and `results`. Invalid employee data returns HTTP `400` with field-keyed JSON messages. A missing employee returns HTTP `404`; successful deletion returns `204`.

### Employee fields

Create and update requests accept `employee_number`, `first_name`, `last_name`, `email`, `phone_number`, `department`, `job_title`, `hire_date` (`YYYY-MM-DD`), and `employment_status` (`ACTIVE` or `INACTIVE`). The API returns those values plus `id`, `created_at`, and `updated_at`. The employee number and email must be unique; hire dates cannot be in the future.

## Manual API exploration

With Django running, open `http://127.0.0.1:8000/api/docs/` to explore the schema in Swagger UI, or use Postman with the endpoint table above. No manual testing evidence is claimed by this project.
