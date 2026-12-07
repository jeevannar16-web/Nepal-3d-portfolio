# FindU — Campus Lost & Found Management System

**FindU** is a professional campus lost-and-found management system that connects students, staff, and desk administrators through a single secure platform. Report lost items, post found items, submit claims with proof verification, record handovers, and manage desk operations — all through a unified web application with no framework dependencies on the frontend.

[![FindU](https://img.shields.io/badge/version-1.0.0-blue.svg)](https://findu-kulraj.vercel.app/)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-brightgreen.svg)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/express-5.x-green.svg)](https://expressjs.com/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Vercel](https://img.shields.io/badge/deployed%20on-vercel-black.svg)](https://vercel.com)

---

## Table of Contents

- [About FindU](#about-findu)
- [Features](#features)
- [System Requirements](#system-requirements)
- [Quick Start](#quick-start)
- [Project Structure](#project-structure)
- [API Reference](#api-reference)
- [User Roles & Permissions](#user-roles--permissions)
- [Workflow Guide](#workflow-guide)
- [Configuration](#configuration)
- [Security & Privacy](#security--privacy)
- [Testing](#testing)
- [Deployment](#deployment)
- [Requirements Specification](#requirements-specification)
- [Known Limitations](#known-limitations)
- [Contributing](#contributing)
- [License](#license)

---

## About FindU

FindU is a campus lost-and-found management system designed to replace fragmented notice boards, chat groups, and paper logs with a single searchable record. It enables students, staff, and desk administrators to report lost items, post found items, submit ownership claims with verification questions, record handovers, and manage desk operations — all through a unified web application.

**Key characteristics:**
- **Guest-first design:** Browsing and reporting are open to everyone; no account required for public search or guest reporting
- **Private verification:** Claimant answers are compared privately by staff; claimant details are never exposed publicly
- **Verified handover:** An item is marked Returned only after a recorded handover — claim approval alone does not close a case
- **Role-based access:** Clear separation between student, staff, and admin capabilities
- **Audit trail:** All moderation actions, claim decisions, handovers, role changes, and settings updates are recorded with actor and timestamp

---

## Features

### Core Features (Version 1)

| Feature | Description | Status |
|---------|-------------|--------|
| **Report Lost Item** | Students report missing items with category, location, date, and optional photo | ✅ Implemented |
| **Post Found Item** | Finders submit found items with optional verification question and answer | ✅ Implemented |
| **Search & Browse** | Public browse by category, location, date range, and keyword | ✅ Implemented |
| **Claim Item** | Claimants submit proof answers; staff review and approve/reject | ✅ Implemented |
| **Record Handover** | Staff record physical handovers; admin approves pending handovers | ✅ Implemented |
| **Item Archive** | Admin archives expired items per retention policy | ✅ Implemented |
| **Settings Management** | Admin/Staff configure desk location, hours, contact, handover policy, etc. | ✅ Implemented |
| **Audit Trail** | All moderation actions, claims, handovers, and settings changes are audited | ✅ Implemented |

### Portal Pages

| View | Audience | Purpose |
|------|----------|---------|
| **Home** | All | Search, browse, report item, view verified returns |
| **Item Detail** | All | View item details, submit claims (if found), edit/delete own reports |
| **Staff Desk** | Staff, Admin | Review claims, record handovers, manage items |
| **Admin Panel** | Admin | Manage users, settings, audit logs, handover approvals |

---

## System Requirements

- **Node.js:** Version 20 or newer
- **Database:** Managed PostgreSQL (production); in-process PGlite for local development
- **Storage:** Vercel Blob for production; memory storage for local development
- **Email:** Optional — Resend or Brevo for guest claim verification and updates

---

## Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/kulraj025/findu.git
cd findu
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Edit `.env` with your settings:

```env
PORT=3100
PUBLIC_URL=http://localhost:3100

DB_PATH=:memory:              # Use in-memory PGlite for local development
# For production, set DATABASE_URL instead:
# DATABASE_URL=postgresql://user:password@host:5432/findu

JWT_SECRET=change-me-to-a-long-random-string-32-chars-min
MOCK_SSO=false                # Must be false in production

STORAGE_DRIVER=blob
BLOB_READ_WRITE_TOKEN=your-vercel-blob-token
BLOB_BUCKET_NAME=findu-uploads

CRON_SECRET=your-cron-secret

GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_REDIRECT_URI=http://localhost:3100/api/auth/google/callback
GOOGLE_ALLOWED_DOMAINS=deu.ac.kr
GOOGLE_ALLOW_ANY_DOMAIN=false

EMAIL_PROVIDER=brevo          # or resend
BREVO_API_KEY=your-brevo-api-key
EMAIL_FROM=findu@your-domain.edu
EMAIL_FROM_NAME=FindU
```

> **Important:** `MOCK_SSO=true` is **refused** on deployed instances. Always set `MOCK_SSO=false` in production.

### 4. Run the Application

```bash
# Development (in-memory database)
npm start

# Production build
npm run build
npm start
```

The application will be available at `http://localhost:3100`.

### 5. Run Tests

```bash
npm test
```

---

## Project Structure

```
findu/
├── public/                 # Frontend (HTML, CSS, JavaScript — self-contained SPA)
│   ├── index.html          # Main application shell
│   ├── app.js              # Frontend application logic
│   ├── style.css           # All styling
│   └── logo.svg            # Application logo
├── server/                 # Backend (Express.js)
│   ├── index.js            # Application entry point, middleware, CSP
│   ├── config.js           # Environment configuration
│   ├── db.js               # Database layer (PostgreSQL/PGlite)
│   ├── auth.js             | Authentication (Google OAuth, sessions)
│   ├── itemCreate.js       # Report validation and creation
│   ├── services.js         # Shared business logic (visibility, matching, notifications)
│   ├── upload.js           # Photo upload and moderation
│   ├── email.js            # Email delivery (Resend/Brevo)
│   ├── audit.js            # Audit logging
│   ├── rateLimit.js        # Rate limiting
│   ├── util.js             # Utility functions
│   ├── migrate.js          # Migration runner
│   └── routes/
│       ├── admin.js        # Admin routes (items, settings, users, audit)
│       ├── admin/          # Admin sub-routes
│       ├── claims.js       # Claim and handover routes
│       ├── guest.js        # Guest report/claim routes
│       ├── items.js        # Item CRUD routes
│       ├── notifications.js # Notification routes
│       └── public.js       # Public browse routes
├── migrations/             # Database migrations
│   ├── 001_initial.sql
│   ├── 002_rate_limits.sql
│   └── 003_admin_desk.sql
├── scripts/                # Utility scripts
├── tests/                  # Test suites
├── tests/                  # Test suites
├── .env.example            # Environment variable template
├── vercel.json             # Vercel deployment configuration
└── README.md               # This file
```

---

## API Reference

All cookie-authenticated writes require `X-Requested-With: FindU` header. Authenticated routes accept `Authorization: Bearer <token>`.

### Authentication

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/api/auth/login` | Public | Sign in with university email |
| `GET` | `/api/auth/providers` | Public | Available authentication providers |
| `GET` | `/api/auth/google` | Public | Google OAuth redirect |
| `GET` | `/api/auth/google/callback` | Public | Google OAuth callback |
| `GET` | `/api/auth/me` | Signed in | Get current user |
| `POST` | `/api/auth/logout` | Signed in | Sign out and revoke session |

### Public Browsing

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/public/items` | Public | Browse active Lost/Found items |
| `GET` | `/api/public/items/:id` | Public | View public item details |
| `GET` | `/api/public/returns` | Public | View verified returned items |
| `GET` | `/api/public/settings` | Public | Public settings (desk location, hours, contact, notice) |

### Reports & Claims (Authenticated)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/api/items` | Signed in | Report lost/found item |
| `PUT` | `/api/items/:id` | Signed in (owner) | Edit own report |
| `DELETE` | `/api/items/:id` | Signed in (owner) | Delete own report (if no claims) |
| `POST` | `/api/items/:id/claims` | Signed in | Submit claim with verification answer |
| `GET` | `/api/claims` | Signed in | View own claims (student) or all claims (staff/admin) |
| `POST` | `/api/claims/:id/decision` | Staff, Admin | Approve or reject claim |
| `POST` | `/api/claims/:id/handover` | Staff, Admin | Record handover |

### Admin Operations

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/admin/items` | Staff, Admin | List items for moderation |
| `POST` | `/api/items/:id/verify` | Staff, Admin | Verify and publish pending report |
| `POST` | `/api/items/:id/hide` | Admin | Hide item from public |
| `POST` | `/api/items/:id/archive` | Admin | Archive item |
| `GET` | `/api/admin/users` | Admin | List users |
| `POST` | `/api/admin/users/:id/role` | Admin | Change user role |
| `GET` | `/api/admin/settings` | Staff, Admin | Get settings |
| `PUT` | `/api/admin/settings` | Admin | Update settings |
| `GET` | `/api/admin/audit` | Staff, Admin | View audit log |
| `GET` | `/api/admin/handovers` | Admin | List handovers |
| `POST` | `/api/admin/handovers/:id/approve` | Admin | Approve pending handover |

---

## User Roles & Permissions

| Role | Can Report | Can Claim | Can Approve Claims | Can Record Handover | Can Archive | Can Manage Users | Can Change Settings |
|------|-----------|-----------|-------------------|-------------------|-------------|------------------|-------------------|
| **Student** | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Staff** | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| **Admin** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

---

## Workflow Guide

### For Students (Owners & Finders)

1. **Report a Lost Item:** Sign in → Click "Report Lost" → Fill in category, title, location, date → Submit
2. **Post a Found Item:** Sign in → Click "Report Found" → Fill in category, title, location, date, verification question, and answer → Submit
3. **Claim a Found Item:** Browse found items → Click on an item → Enter your ownership answer → Submit claim
4. **Check Claim Status:** Go to "My Reports" → View claim status (Pending, Approved, Rejected)

### For Staff (Desk)

1. **Review Claims:** Sign in → Go to Staff Desk → Claims tab → Review pending claims
2. **Approve/Reject:** Compare claimant answer with expected answer → Click Approve (with override reason if mismatch) or Reject (with reason)
3. **Record Handover:** Go to Handovers tab → Click "Record Handover" for approved claims

### For Admin

1. **Approve Handovers:** Go to Admin Panel → Handovers → Review pending handovers → Click Approve
2. **Manage Users:** Go to Admin Panel → Users → Change roles if needed
3. **Configure Settings:** Go to Admin Panel → Settings → Update desk location, hours, contact, handover policy
4. **View Audit Log:** Go to Admin Panel → Audit → View all moderation actions

---

## Configuration

### Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DATABASE_URL` | Production only | — | PostgreSQL connection string |
| `JWT_SECRET` | Production | Random | Session signing secret (32+ chars) |
| `BLOB_READ_WRITE_TOKEN` | Production | — | Vercel Blob storage token |
| `CRON_SECRET` | Production | — | Cron job authentication |
| `PUBLIC_URL` | Production | — | Canonical HTTPS origin |
| `GOOGLE_CLIENT_ID` | Production | — | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Production | — | Google OAuth client secret |
| `GOOGLE_REDIRECT_URI` | Production | `http://localhost:3100/api/auth/google/callback` | OAuth callback URL |
| `GOOGLE_ALLOWED_DOMAINS` | Production | — | Comma-separated approved domains |
| `EMAIL_PROVIDER` | — | `brevo` | `brevo` or `resend` |
| `BREVO_API_KEY` / `RESEND_API_KEY` | — | — | Email provider API key |
| `EMAIL_FROM` | — | — | Sender email address |
| `STORAGE_DRIVER` | Production | `blob` | Must be `blob` in production |
| `MOCK_SSO` | — | `false` (production) | Must be `false` in production |
| `RETENTION_ENABLED` | — | `false` | Enable archive cron job |
| `HOLDING_DAYS` | — | `30` | Days before items archive |

---

## Security & Privacy

### Data Protection

- **Session cookies:** HttpOnly, SameSite=Lax (Secure in production), 8-hour expiry
- **Session rotation:** Logout increments session version, invalidating all existing cookies
- **CSRF protection:** Cookie-authenticated writes require `X-Requested-With: FindU` header
- **Google OAuth:** Authorization Code flow with `state` parameter for CSRF protection
- **Mock sign-in:** Refused in production (`MOCK_SSO=true` is rejected)

### Data Privacy

- **Reporter identity:** Masked to unrelated users (shows `User #X` or masked email)
- **Claimant answers:** Never published publicly; visible only to staff during review
- **Staff notes:** Never exposed publicly
- **Guest links:** 43-character random tokens stored as SHA-256 hashes; revocable at any time
- **Verification codes:** 6-digit codes, expire after 30 minutes, cleared after 5 failed attempts
- **Audit logging:** All moderation actions recorded with actor, timestamp, and reason

---

## Testing

```bash
# Run all tests
npm test

# Run specific test file
node --test tests/api.test.js
node --test tests/preview-workflow.test.js
```

**Test Coverage:**
- Authentication and session management
- Public browsing and item visibility
- Claim submission, approval, and rejection
- Handover recording and approval
- Settings management
- User role management
- Audit logging
- File upload validation
- Rate limiting
- CSP and security headers

---

## Deployment

### Vercel (Recommended)

1. Connect your GitHub repository to Vercel
2. Add environment variables in Vercel Project Settings
3. Deploy on push to `main`

**Required Environment Variables in Vercel:**
- `DATABASE_URL`
- `JWT_SECRET` (32+ characters)
- `BLOB_READ_WRITE_TOKEN`
- `CRON_SECRET`
- `PUBLIC_URL` (HTTPS origin)
- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`
- `GOOGLE_REDIRECT_URI` (must match `PUBLIC_URL/api/auth/google/callback`)
- `GOOGLE_ALLOWED_DOMAINS`
- `STORAGE_DRIVER=blob`
- `GOOGLE_ALLOW_ANY_DOMAIN=false`
- `MOCK_SSO=false`
- `EMAIL_DEV_MODE=false`
- `EMAIL_PROVIDER` (brevo or resend)
- `BREVO_API_KEY` or `RESEND_API_KEY`
- `EMAIL_FROM`

---

## Requirements Specification

This project follows a Requirements Engineering course structure:

| Document Section | Content | Status |
|------------------|---------|--------|
| **Section 1** | Introduction & Problem Statement | ✅ Defined |
| **Section 2** | Strategic Foundation (Vision, Scope, Business Objectives) | ✅ Defined |
| **Section 3** | Stakeholders & Decisions | ✅ Defined |
| **Section 4** | Usage & Events (Use Cases UC1–UC7) | ✅ Defined |
| **Section 5** | Data & Quality (Data Dictionary, CRUD, Quality Attributes) | ✅ Defined |
| **Section 6** | Analysis, Prototype & Priority | ✅ Defined |
| **Section 7** | Specification: Rules & Glossary | ✅ Defined |
| **Section 8** | Requirements Verification & Validation | ✅ Planned tests defined |
| **Section 9** | Configuration Management & Baselines | ✅ Defined |

**Key Business Rules:**
- **BR-1:** Eligible unclaimed found-item records are archived after 30 days
- **BR-2:** An item shall be handed over only after staff approve ownership
- **BR-3:** Private contact and claim evidence restricted to authorized staff
- **BR-4:** Only staff may record a handover

---

## Known Limitations

- **Email delivery:** Optional for reports; required for guest claims. Without a provider, guest claims are refused.
- **Matching:** Simple category, location, and date comparison (no ML-based matching)
- **Search:** LIKE-based queries; suitable for thousands of items, not millions
- **Database:** SQLite-compatible (PGlite) for local development; PostgreSQL required for production
- **Rate limiting:** Process-local counter; multi-instance deployments should use shared store
- **Backup:** No automated backup system configured; database and blob storage should be backed up separately

---

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -m 'Add some feature'`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a Pull Request

Please ensure:
- All tests pass (`npm test`)
- Code follows existing style conventions
- New features include corresponding tests
- Documentation is updated for user-facing changes

---

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

3D models, textures, sounds and other third-party assets in `public/` may carry their own licenses and attributions; they are not covered by the MIT License unless stated otherwise.

---

## Support

For issues, feature requests, or questions, please open an issue on GitHub or contact the project maintainer.

---

*FindU — Campus Lost & Found. Lost on Campus, Found with FindU.*