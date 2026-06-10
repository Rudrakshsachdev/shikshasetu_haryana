<p align="center">
  <img src="frontend/shikshasetu-haryana/public/hshec_logo.png" alt="HSHEC Logo" height="108" />
  &nbsp;&nbsp;&nbsp;
  <span style="font-size:42px; font-weight:700; color:#0f172a; vertical-align:middle;">X</span>
  &nbsp;&nbsp;&nbsp;
  <img src="frontend/shikshasetu-haryana/src/assets/iilm-logo.png" alt="IILM University Logo" height="108" />
</p>

<h1 align="center">Model Sanskrit Colleges Monitoring and Evaluation Platform</h1>

<p align="center">
  <strong style="font-size:18px;">A Strategic Collaboration Between IILM University and Government of Haryana</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Platform-Model_Sanskrit_Colleges_Monitoring_and_Evaluation_Platform-0f172a?style=for-the-badge" alt="Platform Badge" />
  <img src="https://img.shields.io/badge/Backend-Django-0C4B33?style=for-the-badge&logo=django&logoColor=white" alt="Django Badge" />
  <img src="https://img.shields.io/badge/Frontend-React-0A66C2?style=for-the-badge&logo=react&logoColor=white" alt="React Badge" />
  <img src="https://img.shields.io/badge/Database-SQLite-1F6FEB?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite Badge" />
  <img src="https://img.shields.io/badge/API-REST-7C3AED?style=for-the-badge&logo=fastapi&logoColor=white" alt="REST Badge" />
</p>

---

## Project Overview

Model Sanskrit Colleges Monitoring and Evaluation Platform is an education-governance platform built to streamline institutional data management, applications, assessments, and document workflows for higher education stakeholders in Haryana.

### Key Objectives

- Digitize institutional and administrative workflows.
- Improve transparency and traceability in application and assessment processes.
- Offer role-based, secure, and scalable access for institutions and authorities.
- Enable structured data handling and reporting for decision support.

---

## Team

| No. | Role                                    | Name              | Contribution                                                                                                                                                  |
| --- | --------------------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Team Lead and Core Full Stack Developer | Rudraksh Sachdeva | Led architecture, backend-frontend integration, and overall delivery coordination for the platform.                                                           |
| 2   | Frontend Developer                      | Jasnoor Kaur      | Prepared the frontend in a separate repository due to project constraints and technical issues; the frontend was later integrated into this unified platform. |

---

## System Architecture

```mermaid
flowchart LR
    A[React Frontend] -->|REST API Calls| B[Django Backend]
    B --> C[(SQLite Database)]
    B --> D[Business Logic and Services]
    B --> E[Authentication and Authorization]
```

---

## Technology Stack

| Layer              | Technology                                                      |
| ------------------ | --------------------------------------------------------------- |
| Frontend           | React, Vite, JavaScript, CSS                                    |
| Backend            | Django, Django REST style APIs                                  |
| Database           | SQLite                                                          |
| Deployment Support | Vercel (frontend), Procfile-based backend process configuration |

---

## Repository Structure

```text
ShikshaSetu_Haryana/
├── backend/
│   └── backend/
│       ├── manage.py
│       ├── requirements.txt
│       ├── backend/
│       │   └── settings/
│       └── core/
│           ├── models.py
│           ├── serializers.py
│           ├── services.py
│           └── views/
└── frontend/
    └── shikshasetu-haryana/
        ├── package.json
        ├── vite.config.js
        ├── public/
        └── src/
```

---

## Local Development Setup

### Prerequisites

- Python 3.10+
- Node.js 18+
- npm 9+

### 1. Backend Setup

```bash
cd backend/backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Backend runs at:

```text
http://127.0.0.1:8000/
```

### 2. Frontend Setup

```bash
cd frontend/shikshasetu-haryana
npm install
npm run dev
```

Frontend runs at:

```text
http://localhost:5173/
```

---

## Core Modules

- Authentication and role-based access control
- College profile and institutional data management
- Application and document submission workflows
- Assessment and action plan modules
- Dashboard and reporting-oriented views

---

## Quality and Maintenance

- Modular backend structure with separated models, serializers, services, and views.
- Migration-driven schema evolution.
- Test scaffolding present in backend core tests.
- Environment-specific settings split for development and production.

---

## Collaboration Note

This project represents a focused implementation effort under a broader collaboration vision between IILM University and the Government of Haryana to strengthen digital governance in higher education.

---

## License

All rights and usage terms are governed by the owning organization and project maintainers.
