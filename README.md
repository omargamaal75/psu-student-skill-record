# PSU Student Skill Record

**"Build Your University Journey — One Achievement at a Time."**

A full-stack web platform built with **Django REST Framework**, **React (TypeScript + Vite + Tailwind CSS)**, and **PostgreSQL** that enables Port Said University students to document, organize, and showcase their skills, courses, internships, projects, university activities, achievements, and professional links in a structured digital profile.

---

## 1. Project Overview

PSU Student Skill Record provides two core experiences:

1. **Student Workspace (Private Dashboard):** A protected workspace where students manage their personal profile, approved skills, courses & certifications, training & internships, projects, workshops & events, competitions & awards, and approved professional links.
2. **Professional Student Profile (Public Showcase):** A polished portfolio page accessible via a unique slug (`/students/<public_slug>`), subject to the student's explicit privacy controls.

---

## 2. Problem Statement

Traditional academic transcripts show grades, but they do not capture the broader skills, internships, personal and academic projects, workshops, hackathons, and university activities that students accomplish throughout their university years. Those records are often scattered across files, certificates, and social profiles. PSU Student Skill Record unifies them into one structured, privacy-controlled digital record.

---

## 3. Main Features

- **Public Landing Page:** Introduces the platform, features, and 3-step student workflow.
- **Email-Based JWT Authentication:** Registration, login, remember-me, password change, password reset, and logout backed by Simple JWT (`HttpOnly` cookies + CSRF protection + refresh token rotation & blacklisting).
- **Student Dashboard Overview:** Live backend-calculated statistics cards, weighted profile completion indicator with next steps, recent activity timeline, and quick actions.
- **Personal Profile Management:** Academic metadata, bio, career interests, custom public URL slug, Public/Private toggle, optional email visibility toggle, and profile picture upload/removal.
- **Approved Skills & Skill Requests:** Selection from administrator-approved technical/soft skills, duplicate prevention, proficiency levels, search/filtering, and a "Request a Skill" workflow.
- **Courses & Certifications:** Provider tracking, issue/expiration date validation, credential URLs, and optional certificate image.
- **Training & Internships:** Chronological timeline, ongoing vs. completed status, duration calculation, skills gained multi-select, and supporting image.
- **Projects Showcase:** Portfolio cards with cover images, technologies used, status tracking (`Completed`, `In Progress`, `Planned`), GitHub/live demo links, and detailed modal views.
- **Workshops, Events & Activities:** Searchable, filterable record of university events, seminars, and volunteering.
- **Competitions, Awards & Achievements:** Chronological accomplishments with issuing organization, category, and recognition/result.
- **Approved Professional Links:** Strictly validated HTTPS links checked against administrator-managed platform hostnames (`linkedin.com`, `github.com`, `behance.net`, approved portfolio domains).
- **Protected Administration Dashboard:** Platform statistics, student account activation/deactivation, approved skill & category management, skill request approval/rejection, and approved platform domain management, alongside Django Admin.

---

## 4. Technology Stack

### Backend
- Python 3.13
- Django 5.2
- Django REST Framework 3.16
- PostgreSQL (via `psycopg[binary]`)
- `djangorestframework-simplejwt` (JWT with token blacklist & rotation)
- Pillow (image verification, resizing, metadata stripping)
- `django-filter`, `django-cors-headers`, `drf-spectacular` (OpenAPI/Swagger)
- `pytest` & `pytest-django`

### Frontend
- React 18 + TypeScript + Vite
- React Router v6
- Axios (with `withCredentials`, CSRF header injection, and automatic silent token refresh)
- Tailwind CSS
- Lucide React
- React Hook Form + Zod
- ESLint, Prettier, Vitest & React Testing Library

---

## 5. System Architecture

- **Decoupled REST Architecture:** The React SPA communicates exclusively with Django REST Framework endpoints under `/api/v1/`.
- **Server-Side Enforcement:** All validation (character limits, date consistency, approved categories/skills, HTTPS hostname matching, image verification, and object-level ownership permissions) is enforced on the backend.
- **Protected Media Delivery:** Uploaded images are stored outside direct static exposure and served via `/api/v1/media/<path>`, which verifies ownership, staff status, or `is_public=True` profile visibility before streaming the file.

---

## 6. Database Structure and Relationships

Configured for **PostgreSQL** (`django.db.backends.postgresql`):

- **`accounts.User`** (Custom `AbstractBaseUser`, email as `USERNAME_FIELD`, `is_active`, `is_staff`, `date_joined`)
- **`students.StudentProfile`** (`OneToOneField` -> `User`, `on_delete=CASCADE`; unique `public_slug`, `is_public`, `show_email_publicly`)
- **`skills.SkillCategory`** -> **`skills.Skill`** (`ForeignKey`, `on_delete=PROTECT`)
- **`skills.StudentSkill`** (`ForeignKey` -> `StudentProfile` `CASCADE`, `ForeignKey` -> `Skill` `PROTECT`; unique constraint on `(student, skill)`)
- **`skills.SkillRequest`** (`ForeignKey` -> `StudentProfile` `CASCADE`, `ForeignKey` -> `SkillCategory` `PROTECT`)
- **`academics.CourseCategory`** -> **`academics.CourseCertification`** (`ForeignKey` -> `StudentProfile` `CASCADE`)
- **`experiences.ExperienceType`** -> **`experiences.TrainingExperience`** (`ForeignKey` -> `StudentProfile` `CASCADE`, `ManyToManyField` -> `Skill`)
- **`projects.ProjectCategory`** -> **`projects.Project`** (`ForeignKey` -> `StudentProfile` `CASCADE`, `ManyToManyField` -> `Skill`)
- **`activities.ActivityType`** -> **`activities.Activity`** (`ForeignKey` -> `StudentProfile` `CASCADE`)
- **`achievements.AchievementCategory`** -> **`achievements.Achievement`** (`ForeignKey` -> `StudentProfile` `CASCADE`)
- **`professional_links.ApprovedPlatform`** -> **`professional_links.ProfessionalLink`** (`ForeignKey` -> `StudentProfile` `CASCADE`; unique constraint on `(student, platform, url)`)

---

## 7. Project Directory Structure

```text
Project/
├── backend/
│   ├── config/
│   │   ├── settings/         # base.py, development.py, production.py
│   │   ├── urls.py
│   │   ├── asgi.py
│   │   └── wsgi.py
│   ├── apps/
│   │   ├── accounts/         # Custom User, Cookie JWT auth, register/login/logout/reset
│   │   ├── students/         # StudentProfile, dashboard overview, public profile, admin views
│   │   ├── skills/           # SkillCategory, Skill, StudentSkill, SkillRequest
│   │   ├── academics/        # CourseCategory, CourseCertification
│   │   ├── experiences/      # ExperienceType, TrainingExperience
│   │   ├── projects/         # ProjectCategory, Project
│   │   ├── activities/       # ActivityType, Activity
│   │   ├── achievements/     # AchievementCategory, Achievement
│   │   ├── professional_links/ # ApprovedPlatform, ProfessionalLink
│   │   └── common/           # Validators, Pillow image processor, permissions, seed commands
│   ├── tests/                # Pytest suite (auth, permissions, CRUD, validation, images, public)
│   ├── manage.py
│   ├── pytest.ini
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/       # common/, layout/, forms/, profile/
│   │   ├── context/          # AuthContext, ToastContext
│   │   ├── hooks/            # useMetadata
│   │   ├── pages/            # public/, auth/, dashboard/, skills/, courses/, experiences/, projects/, activities/, achievements/, links/, settings/, admin/
│   │   ├── routes/           # AppRoutes
│   │   ├── services/         # api.ts, authService.ts, resourceService.ts
│   │   ├── test/             # Vitest UI tests
│   │   ├── types/            # TypeScript interfaces
│   │   └── utils/            # Formatters and error extractors
│   ├── package.json
│   ├── vite.config.ts
│   └── .env.example
├── docker-compose.yml
├── .gitignore
└── README.md
```

---

## 8. Prerequisites

- **Python 3.11+** (tested with Python 3.13.3)
- **Node.js 20+** and **npm**
- **PostgreSQL 15+** (or Docker / Docker Compose)

---

## 9. Installation & PostgreSQL Setup

### Option A: Local PostgreSQL + Manual Run

1. **Create the PostgreSQL database:**
   ```sql
   CREATE DATABASE psu_skill_record;
   ```
   Ensure your PostgreSQL user (e.g., `postgres`) has privileges on `psu_skill_record`.

2. **Configure backend environment variables:**
   Copy `backend/.env.example` to `backend/.env` and set your PostgreSQL credentials (`DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`) and a strong `SECRET_KEY`.

   > **Temporary Development Fallback:** If PostgreSQL is temporarily unavailable in your local environment, you may set `USE_SQLITE_FALLBACK=True` in `backend/.env` during local development/testing only. PostgreSQL (`USE_SQLITE_FALLBACK=False`) is the required database for standard operation and production.

3. **Set up and run the Django backend:**
   ```bash
   cd backend
   python -m venv venv
   # On Windows PowerShell:
   .\venv\Scripts\Activate.ps1
   # On macOS/Linux:
   # source venv/bin/activate

   pip install -r requirements.txt
   python manage.py migrate
   python manage.py seed_initial_data
   python manage.py createsuperuser
   python manage.py runserver
   ```

4. **Optional development demo student (DEBUG=True only):**
   ```bash
   python manage.py seed_demo_data
   ```
   *(Never run demo data in production; no fake profiles are seeded automatically.)*

5. **Set up and run the React frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   The frontend runs at `http://localhost:5173` and proxies `/api` requests to `http://127.0.0.1:8000`.

### Option B: Docker Compose

```bash
docker compose up --build
```

---

## 10. Running Automated Tests

### Backend Tests (`pytest`)
```bash
cd backend
# Ensure PostgreSQL is running (or set USE_SQLITE_FALLBACK=True for isolated test run)
.\venv\Scripts\python.exe -m pytest -v
```

### Frontend Build, Lint & Tests
```bash
cd frontend
npm run build
npm run lint
npm run test
```

---

## 11. API Endpoint Documentation

Interactive OpenAPI / Swagger documentation is served when the backend is running:
- Swagger UI: `http://127.0.0.1:8000/api/v1/docs/`
- OpenAPI Schema: `http://127.0.0.1:8000/api/v1/schema/`

### Key Endpoints (`/api/v1/`)

- **Auth:** `GET /auth/csrf/`, `POST /auth/register/`, `POST /auth/login/`, `POST /auth/token/refresh/`, `POST /auth/logout/`, `GET /auth/me/`, `POST /auth/change-password/`, `POST /auth/password-reset/`, `POST /auth/password-reset/confirm/`
- **Metadata:** `GET /metadata/choices/`, `GET /health/`
- **Dashboard & Profile:** `GET /dashboard/overview/`, `GET|PATCH /students/me/`, `GET /students/me/preview/`, `GET /public/students/{slug}/`
- **Skills:** `GET /skills/`, `GET|POST /students/me/skills/`, `PATCH|DELETE /students/me/skills/{id}/`, `GET|POST /students/me/skill-requests/`
- **Courses:** `GET|POST /students/me/courses/`, `PATCH|DELETE /students/me/courses/{id}/`
- **Experiences:** `GET|POST /students/me/experiences/`, `PATCH|DELETE /students/me/experiences/{id}/`
- **Projects:** `GET|POST /students/me/projects/`, `PATCH|DELETE /students/me/projects/{id}/`
- **Activities:** `GET|POST /students/me/activities/`, `PATCH|DELETE /students/me/activities/{id}/`
- **Achievements:** `GET|POST /students/me/achievements/`, `PATCH|DELETE /students/me/achievements/{id}/`
- **Professional Links:** `GET /platforms/`, `GET|POST /students/me/links/`, `PATCH|DELETE /students/me/links/{id}/`
- **Protected Media:** `GET /media/uploads/students/{user_id}/{subdir}/{filename}`
- **Admin (`/api/v1/admin/`):** `overview/`, `students/`, `students/{id}/`, `skill-categories/`, `skills/`, `skill-requests/`, `skill-requests/{id}/approve/`, `skill-requests/{id}/reject/`, `course-categories/`, `experience-types/`, `project-categories/`, `activity-types/`, `achievement-categories/`, `platforms/`

---

## 12. Image Upload Restrictions & Security Rules

- **Allowed formats:** JPG/JPEG, PNG, WebP only (verified by Pillow image content inspection, not file extension alone).
- **Maximum size:** 500 KB (`512000` bytes, configurable via `MAX_IMAGE_UPLOAD_SIZE_BYTES`).
- **One image per record:** Profile picture, course image, experience image, project cover, activity image, achievement image.
- **Sanitization:** Images are re-encoded cleanly to strip EXIF metadata, resized if oversized, and saved under UUID filenames to prevent path traversal and collisions.
- **Rejected formats:** PDF, SVG, ZIP, executables, videos, and disguised/corrupted files are rejected server-side.
- **Security:** `HttpOnly` JWT cookies, CSRF validation, CORS origin allowlisting, rate throttling on auth endpoints, strict owner-only permissions, and private upload isolation.

---

## 13. Known Limitations & Future Improvements

### Known Limitations
- Password reset emails use Django's console email backend in development until SMTP credentials are configured in `.env`.
- University email addresses are validated for format and uniqueness; there is no live Port Said University SSO/registrar verification integration.

### Future Improvements
- Official university SSO / institutional email domain verification workflow.
- Exportable structured PDF CV generated from the student's profile.
- Endorsement / verification badges from faculty supervisors for graduation projects and university activities.
