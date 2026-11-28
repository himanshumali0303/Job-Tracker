# Job Tracker

A beginner-friendly, interview-ready job application tracker built with **Django REST Framework** and **React (Vite)**. Each user has a private list of job applications, protected by JWT authentication.

## Tech Stack

| Layer    | Tools                                                              |
| -------- | ------------------------------------------------------------------ |
| Backend  | Django 4.2, Django REST Framework, SimpleJWT, django-cors-headers |
| Database | SQLite                                                             |
| Frontend | React 19, Vite, React Router, Axios, plain CSS                     |

## Folder Structure

```
Job Tracker/
├── Backend/
│   ├── applications/
│   │   ├── migrations/
│   │   ├── models.py          # JobApplication model
│   │   ├── serializers.py     # Job + registration validation
│   │   ├── views.py           # Auth and user-scoped CRUD views
│   │   ├── urls.py            # /api/ routes
│   │   └── tests.py           # API tests (auth, CRUD, isolation)
│   ├── config/
│   │   ├── settings.py        # DRF, JWT, CORS configuration
│   │   └── urls.py
│   ├── manage.py
│   └── requirements.txt
├── Frontend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── axios.js       # Central Axios instance + token refresh
│   │   │   └── jobs.js        # Job API functions
│   │   ├── components/        # Navbar, FilterBar, JobCard, JobForm, ...
│   │   ├── context/           # Auth context, provider, useAuth hook
│   │   ├── pages/             # Login, Register, Dashboard
│   │   ├── utils/             # Error parsing and formatting helpers
│   │   ├── App.jsx            # Routes
│   │   ├── index.css          # Plain CSS design system
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Prerequisites

- Python 3.10+
- Node.js 18+ and npm

## Run the Backend

```bash
cd Backend

# Optional: create and activate a virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux

pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

The API runs at `http://127.0.0.1:8000/api/`.

Optional admin access:

```bash
python manage.py createsuperuser
# then open http://127.0.0.1:8000/admin/
```

## Run the Frontend

```bash
cd Frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The backend must be running for requests to succeed.

The API URL defaults to `http://127.0.0.1:8000/api`. To override it, create `Frontend/.env`:

```env
VITE_API_URL=http://127.0.0.1:8000/api
```

CORS is already configured in Django for `http://localhost:5173` and `http://127.0.0.1:5173`.

## API Endpoints

| Method              | Endpoint                | Auth | Description                              |
| ------------------- | ----------------------- | ---- | ---------------------------------------- |
| POST                | `/api/register/`        | No   | Create a user (validates password/email) |
| POST                | `/api/login/`           | No   | Return `access` and `refresh` tokens     |
| POST                | `/api/token/refresh/`   | No   | Exchange a refresh token for an access token |
| GET                 | `/api/jobs/`            | Yes  | List only the current user's jobs        |
| POST                | `/api/jobs/`            | Yes  | Create a job linked to `request.user`    |
| GET                 | `/api/jobs/<id>/`       | Yes  | Retrieve an owned job                    |
| PUT / PATCH         | `/api/jobs/<id>/`       | Yes  | Update an owned job                      |
| DELETE              | `/api/jobs/<id>/`       | Yes  | Delete an owned job                      |

### Validation Rules

- `company_name`, `job_role`, `location`, and `applied_date` are required.
- `applied_date` cannot be in the future.
- Registration validates passwords with Django's password validators.
- Username and email must be unique (case-insensitive check).
- Errors return `400 Bad Request` with human-readable field messages.

## End-to-End Flow (Interview Walkthrough)

### 1. Registration and login

1. The user submits the register form. React calls `POST /api/register/`.
2. Django validates the data, creates the user, and returns `201`.
3. The frontend immediately logs in with `POST /api/login/`.
4. SimpleJWT returns `access` and `refresh` tokens. Both are stored in `localStorage`.
5. The user is redirected to the protected dashboard.

### 2. Authenticated requests

1. `src/api/axios.js` attaches `Authorization: Bearer <access_token>` to every request.
2. On `401 Unauthorized`, the response interceptor calls `POST /api/token/refresh/` once.
3. The original request is retried with the new access token.
4. If refresh fails, tokens are cleared and the user is redirected to `/login`.

### 3. CRUD flow

1. Dashboard calls `GET /api/jobs/` on mount.
2. The backend filters `JobApplication.objects.filter(user=request.user)`.
3. Creating a job sends `POST /api/jobs/`; the view sets `user=request.user`, so the client cannot assign ownership.
4. Editing sends `PATCH /api/jobs/<id>/`; deleting sends `DELETE /api/jobs/<id>/`.
5. Summary counts and filters are calculated on the frontend from the fetched list.

### 4. Data isolation

`JobApplicationListCreateView` and `JobApplicationDetailView` both use `IsAuthenticated` and scope their querysets to `request.user`. A user requesting another user's job receives `404`, which avoids leaking the existence of that record.

## Verification Commands

Backend:

```bash
cd Backend
python manage.py check
python manage.py migrate
python manage.py test
```

Frontend:

```bash
cd Frontend
npm run lint
npm run build
```

## Key Design Decisions

- **SimpleJWT** keeps authentication stateless and easy to demonstrate with request headers.
- **View-level queryset scoping** is the single source of truth for user data isolation.
- **Central Axios instance** avoids duplicating token logic across components.
- **Plain CSS** keeps the UI dependency-light and easy to explain.
- **Client-side filtering and stats** avoid unnecessary API complexity for a small dataset.
