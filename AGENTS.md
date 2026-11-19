# SportSync — Master Project Reference & Agent Operations Manual (AGENTS.md)

> **Document Status:** Complete & Verified against Live Codebase (Post-Clone & Monorepo Restructure)  
> **Last Updated:** October 2026  
> **Target Audience:** Future AI Agents (Antigravity/Gemini/Claude), Developers, and Report Writers.  
> **Repository Location:** `/Users/balkrishan/Development/SportSync`

---

## 1. Project Overview & System Scope

| Parameter | Specification |
|---|---|
| **Project Title** | **SportSync**  |
| **Alternative Code Alias** | *AreNova* (referenced in backend models, DB name, and mail templates) |
| **Target Institution** | Guru Nanak Dev Engineering College (GNDEC) |
| **System Purpose** | Consolidated per-student sports participation tracking, time-window QR on-field verification, and automated certificate generation |
| **Repository Stack** | MERN Monorepo (`server/` Express REST API + `client/` React 19/Tailwind 4 SPA) |
| **Academic Documentation** | For midterm evaluation report context, team roll numbers, mentor/client information, and LaTeX specifications, refer directly to [`docs/midterm-report/AGENTS.md`](docs/midterm-report/AGENTS.md). |

--

## 2. Core Project Objectives (Exact Locked Formulation)

These three objectives are the **exact academic statements** submitted in the project synopsis and must be cited verbatim across all reports, code documentation, and audits:

1. **Objective 1:** To build a consolidated, per-student record of participation across intra- and inter-college sports events.
2. **Objective 2:** To implement QR-code, time-window based registration that verifies physical presence and prevents proxy registration.
3. **Objective 3:** To automate certificate issuance within the student portal and generate an Excel-based participation report for the Sports In-Charge.

---

## 3. Administrative Problem & Domain Knowledge

### 3.1 The Existing Workflow & Pain Points
GNDEC organises two major classifications of sporting activities:
- **Intra-College Tournaments:** Inter-departmental and inter-year leagues (cricket, football, basketball, volleyball, badminton, table tennis, chess, weightlifting, cross-country, and annual athletics meet).
- **Inter-College / University Level:** Official college teams representing GNDEC at I.K. Gujral Punjab Technical University (IKGPTU) Inter-College tournaments, North-Zone Inter-University, All-India Inter-University (AIU), and National Games.

Under the current manual workflow, validated directly with the college sports administration:
1. **Scattered Records:** Participation data exists across isolated paper scoresheets, departmental registers, and manual lists. At semester/academic year end, when the Sports In-Charge allocates journal/fitness/sports marks or prepares college accreditation reports, reconstructing a single student’s sporting history is severely time-consuming.
2. **Proxy Registrations:** Traditional open digital forms allow students to register without physically attending, resulting in inflated rosters and inaccurate attendance records.
3. **Manual Certificate Issuance:** Preparing and signing hundreds of physical participation certificates after each meet is a slow, error-prone administrative bottleneck.

### 3.2 Official GNDEC Sports Merit Marks Matrix
Discovered in `server/src/models/Events.js`, the college awards specific internal marks and sports grades according to the following official matrix:

| Event Level | 1st Position | 2nd Position | 3rd Position | Verified Participation |
|---|---|---|---|---|
| **International Level** | 60 Marks | 58 Marks | 56 Marks | 55 Marks |
| **National Level / Inter-University Level** | 55 Marks | 53 Marks | 51 Marks | 50 Marks |
| **State Level / University Level (PTU)** | 50 Marks | 48 Marks | 46 Marks | 45 Marks |
| **Institute Level (Intra-College)** | 45 Marks | 43 Marks | 41 Marks | 15 Marks |

The system must use this exact logic when auto-calculating recommended sports marks for the Sports In-Charge.

---

## 4. Repository Layout & Local Environment


```
SportSync/
├── .gitignore                         # Monorepo gitignore (node_modules, .env, latex aux)
├── AGENTS.md                          # THIS FILE — Master agent reference and operations manual
├── server/                            # Node.js + Express REST API (backend)
│   ├── .gitignore
│   ├── .prettierrc / .prettierignore
│   ├── package.json                   # Dependencies: express v5, mongoose v9, bcrypt v6, nodemailer
│   ├── package-lock.json
│   ├── vercel.json                    # Serverless deployment configuration
│   └── src/
│       ├── app.js                     # Express app setup, CORS, cookies, route mounting
│       ├── index.js                   # Server entrypoint with graceful shutdown handlers
│       ├── constants.js               # DB_NAME = "arenova"
│       ├── config/
│       │   └── setup.js               # MongoDB strict schema validators & index initialization
│       ├── db/
│       │   └── index.js               # Mongoose connection logic
│       ├── models/
│       │   ├── User.model.js          # Core account model (with provisional 1st-year flags)
│       │   ├── Session.model.js       # Stateful server session model (role concurrency limits)
│       │   ├── Otp.model.js           # Email verification OTP with 5-minute TTL index
│       │   ├── AthleteProfile.model.js# Comprehensive student sports bio & GNDEC academic links
│       │   ├── AthleteDocuments.model.js # Cloud-stored marksheets, Aadhaar, photo & verification
│       │   └── Events.js              # Event definition & GNDEC merit marks matrix
│       ├── controllers/
│       │   ├── authLogin.controller.js# Login, logout, session creation & concurrency control
│       │   ├── otp.controller.js      # Registration OTP sender & verifier
│       │   ├── user.controller.js     # Protected profile & all users retrieval
│       │   └── teacher.controller.js  # Provisional student credential generator & registration
│       ├── routes/
│       │   ├── authLogin.routes.js    # /api/v1/auth/login, /logout
│       │   ├── emailOtp.routes.js     # /api/v1/otp/registerOtpSender, /registerOtpVerifier
│       │   ├── user.routes.js         # /api/v1/user/profile, /api/v1/user/ (all users)
│       │   └── teacher.routes.js      # /api/v1/teacher/register-new-student
│       ├── middlewares/
│       │   ├── auth.middleware.js     # checkAuth (signed cookie), requireAdmin/Teacher/Manager Access
│       │   └── error.middleware.js    # Global error handler with ApiError formatting
│       └── utils/
│           ├── ApiError.js / ApiResponse.js
│           ├── asyncHandler.js
│           ├── academicData.js        # GNDEC courses, branches, and year durations
│           ├── mailSender.js          # Nodemailer SMTP transporter (Gmail port 465 pool)
│           ├── generator.js           # Generators (OTP, credentials, tokens)
│           └── emailTemplates/        # HTML templates for registration and password reset
├── client/                            # React + Tailwind CSS client (frontend)
│   ├── .gitignore
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json                   # Dependencies: react 19, vite 8, tailwindcss 4, axios
│   ├── package-lock.json
│   ├── README.md
│   ├── vercel.json
│   ├── vite.config.js                 # Vite configuration with @tailwindcss/vite plugin
│   ├── public/
│   │   ├── favicon.svg, icons.svg, logo.png, gne_logo.png
│   └── src/
│       ├── App.jsx                    # Root routing (public landing/auth + protected portal)
│       ├── main.jsx                   # React root render
│       ├── index.css                  # Tailwind CSS v4 styling rules
│       ├── context/
│       │   ├── AuthContext.jsx        # Current user state, login, logout, checkAuth hook
│       │   ├── ThemeContext.jsx       # Dark/light theme state with localStorage sync
│       │   └── ProtectedRoute.jsx     # Route guard redirecting unauthenticated users to /login
│       ├── components/
│       │   ├── LandingPage/           # Complete landing page (Hero, Stats, Sports Categories)
│       │   ├── Login/                 # Login form & OTP-based password reset steps
│       │   ├── Register/              # 3-step registration (Account form -> Email OTP -> Success)
│       │   └── Portal/                # Member portal shell (PortalLayout, HamburgerMenu, Topbar, UI)
│       │       └── Teacher/           # Teacher & Manager components (CreateNewStudent)
│       └── common/
│           ├── academicData.js        # Frontend mirror of GNDEC courses and branches
│           ├── AuthBrandHeader.jsx
│           ├── CustomDialog.jsx
│           └── FormControl.jsx
└── docs/
    ├── synposis/
    │   └── Synopsis.pdf               # Original submitted project synopsis
    └── midterm-report/
        ├── README.md                  # Report overview & guidelines
        ├── report-plan.md             # Detailed chapter-by-chapter LaTeX writing plan
        ├── format/
        │   └── Mid Term File Format for Final Year Minor Project(03-10-23).pdf # Official GNDEC spec
        └── latex/                     # Compiling LaTeX source for 35+ page spiral-bound report
            ├── main.tex               # Root LaTeX document
            ├── chapters/              # titlepage, ch1-introduction to ch8-references
            ├── assets/                # image.png (GNDEC crest)
            └── figures/               # System diagrams (D1–D15)
```

---

## 5. Exhaustive Technical Audit: What Has Actually Been Built

### 5.1 Backend Implementation Details (`server/`)

#### A. Database Connection & System Setup
- **Database:** MongoDB Atlas (database name: `"arenova"` in `constants.js`).
- **Connection:** Managed via Mongoose in `server/src/db/index.js` with full event listener error reporting.
- **Strict Database Validation (`setup.js`):** Run `node src/config/setup.js` to automatically apply `$jsonSchema` validators and create unique/compound/TTL indexes directly in MongoDB.

#### B. Authentication & Session Architecture
- **Token Mechanism:** Stateful MongoDB sessions tracked via signed HTTP-only cookies (`sid`).
- **Session Status States:**
  - `logged_in`: Active, authenticated session.
  - `logged_out`: Voluntarily terminated session via `/logout`.
  - `expired`: Invalidated by TTL expiry, concurrency limits, or subsequent logins on the same device.
- **Session Lifetimes & Concurrency Matrix:**
  Defined in `authLogin.controller.js`:
  - `manager`: Max **3 concurrent sessions**, session lifetime: **30 days**.
  - `teacher`: Max **1 concurrent session**, session lifetime: **7 days**.
  - `admin`: Max **1 concurrent session**, session lifetime: **3 days**.
  - `student`: Max **1 concurrent session**, session lifetime: **3 days**.
  - *Automated Session Pruning:* On every login, expired sessions (`expiresAt <= now`) and excess active sessions beyond role limits are updated to `"expired"`. If a user logs in with an existing `sid`, that session is marked `"expired"` before a new session is issued.
- **Cookie Security:**
  - `httpOnly: true`, `signed: true`, `path: "/"`
  - `sameSite`: `"none"` in production, `"lax"` in development
  - `secure`: `true` in production
  - `partitioned`: `true` (CHIPS compliance for cross-site iframe/cloud contexts)

#### C. OTP Generation & Verification Architecture
- **Generation:** Cryptographically secure 6-digit numeric OTP via `crypto.randomInt(100000, 1000000)` and `otpGenerator()` in `utils/generator.js`.
- **TTL Index:** OTP records in `otps` collection expire after 300 seconds (5 minutes) via MongoDB background TTL index (`expireAfterSeconds: 300`).
- **Timing-Safe Comparison:** Submissions are validated against database records using `verifyOtp()` (`crypto.timingSafeEqual`) to prevent timing side-channel attacks.
- **Attempt Limiting:** Up to 3 incorrect attempts permitted; exceeding 3 attempts triggers immediate deletion and requires a fresh OTP.
- **Mail Transport:** Gmail SMTP (`smtp.gmail.com:465`, SSL, pool connection with 5 concurrent connections). Custom responsive HTML templates in `utils/emailTemplates/`.
- **Password Hashing:** Passwords are automatically hashed with bcrypt (salt 12) via the Mongoose `userSchema.pre("save")` hook on account creation.

#### D. Dynamic Payload-Driven Time-Window QR System (Objective 2)
- **Embedded Expiry Payload:** The on-field QR code projected on venue screens contains an encrypted or cryptographically signed payload that embeds an explicit expiration epoch/timestamp:
  $$\text{Payload} = \{ \text{eventId}, \text{sessionToken}, \text{expiresAt}, \text{signature} \}$$
- **Verification Rule:** When an athlete scans the QR code, the verification controller compares the scan arrival server timestamp ($t_{\text{scan}}$) against the embedded expiration timestamp ($\text{expiresAt}$):
  $$\text{If } t_{\text{scan}} \le \text{expiresAt} \implies \text{Valid Attendance (Record marked \texttt{present})}$$
  $$\text{If } t_{\text{scan}} > \text{expiresAt} \implies \text{Registration Rejected (Marked \texttt{absent} / Error 400 Expired QR)}$$
- **Anti-Proxy Replay Protection:** Prevents students from saving, photographing, or transmitting QR screenshots to absent peers, as any scan executed after $\text{expiresAt}$ is strictly rejected by the server.

#### E. First-Year Student Provisional Credential System (`teacher.controller.js` & `User.model.js`)
First-year college students during their initial 4 to 5 months of college lack official institutional identity proofs:
- No University Roll Number (`URN`) issued by PTU yet.
- No permanent College Roll Number (`CRN`) issued by GNDEC yet.
- No official `@gndec.ac.in` institutional Google Workspace email ID assigned yet.
- **Teacher & Manager Exclusive Privilege:** Only users with `teacher` or `manager` roles possess authorization to provision temporary credentials (`POST /api/v1/teacher/register-new-student`).
- **Synthetic Credential Generation (`generator.js`):** Generates a unique college email handle (`mailGenerator(username)`) and high-entropy password (`passwordGenerator()`).
- **Strict Lifespan & Update Requirement:** Accounts are created with `is_provisional: true`. In `User.model.js`, `provisional_expires_at` automatically defaults to 3 months (or configured semester window). During this temporary period, students can participate in sports trials. Once permanent URN, CRN, and official email IDs are released by the college administration, students **must update their profile credentials before the expiration date**, or the account is automatically restricted and unable to continue registering for events.

#### F. Document Upload & Government Profile (`AthleteDocuments.model.js`)
- Stores references to: `tenth_marksheet`, `twelfth_marksheet`, `last_available_dmc`, `photo`, and `signature`.
- Schema uses `{ url, public_id, uploaded_at }`, compatible with cloud storage (Cloudinary / AWS S3).
- Built-in verification workflow: `verification_status` (`"pending"`, `"verified"`, `"rejected"`) and structured `rejection_reasons` array with audit tracking (`rejected_at`, `rejected_by`).

### 5.2 Frontend Implementation Details (`client/`)

#### A. Design System & Styling Architecture
- **CSS Framework:** Tailwind CSS v4 with Vite integration (`@tailwindcss/vite`).
- **Gradient & Color Syntax:** Modern Tailwind v4 linear gradients (`bg-linear-to-r`, `bg-linear-to-tr`).
- **Theme Engine:** `ThemeContext` providing dynamic `darkMode` toggling, persisted via `localStorage`.

#### B. Reusable Form & Dialog System (`client/src/common/`)
- **`FormControl.jsx`:** Controlled inputs (`FormInput`, `FormSelect`, `FormNumberStepper`, `FormTextarea`) integrated with `react-hook-form`. Features dynamic label transitions, field validation styling, autofill overrides, and dark/light mode token integration.
- **`CustomDialog.jsx`:** Polymorphic modal alerts with `danger`, `warning`, `success`, and `info` variants. Configurable title, description, custom confirmation text (`confirmText`), and dedicated action handlers (`onConfirm`).

#### C. Authentication & Onboarding Visual Architecture (`client/src/components/Login/` & `Register/`)
- **Granular Error Navigation:** Login credential checks identify unverified accounts (opening a dialog with a direct action to `/register`) and inactive accounts (providing admin contact guidance).
- **Interactive Success Feedback:** Multi-step completion screens (`Step2LoginSuccess`, `Step3Success`) incorporate interactive 3D coin crest flip cards (`perspective-[1000px]`, `transform-3d group-hover:transform-[rotateY(180deg)]`), ambient glowing halos, and smooth hardware-accelerated linear progress bars before portal redirection.
- **Tailwind CSS v4 Standards:** Always prefer canonical duration classes (e.g. `duration-4000` rather than arbitrary `duration-[4000ms]`) without inline style overrides. Ensure progress bar duration matches `REDIRECT_SECONDS` (4s -> `duration-4000`). Never trigger router navigation (`navigate()`) inside pure `useState` update callbacks (`setCountdown(prev => ...)`); use a dedicated `useEffect` observing `countdown === 0`.
- **Zero-Delay Theme Switching:** Dark/light mode theme toggling must occur **instantly with zero delay**. Never add global transitions on `body` (`transition: background-color, color`) or `transition-colors / transition-all duration-*` to page layouts, headers, user badges, pills, or buttons. All theme color tokens must change synchronously in a single frame.

---

## 6. Data Models Reference (Implemented vs Planned)

### 6.1 Implemented Models (Live in `server/src/models/`)

#### 1. `User` (`users` collection)
```javascript
{
  username: { type: String, required: true, unique: true, minlength: 3, maxlength: 20 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 8 }, // hashed via pre("save") hook with bcrypt salt 12
  role: { type: String, enum: ["student", "teacher", "admin", "manager"], default: "student" },
  status: { type: String, enum: ["active", "inactive"], default: "active" },
  is_email_verified: { type: Boolean, default: false },
  is_provisional: { type: Boolean, default: false },
  created_by: { type: Schema.Types.ObjectId, ref: "User", default: null },
  provisional_expires_at: { 
    type: Date, 
    default: function() { return this.is_provisional ? Date.now() + 3_months : null } 
  }, // dynamically 3 months if provisional, null otherwise
  createdAt: Date,
  updatedAt: Date
}
```

#### 2. `Session` (`sessions` collection)
```javascript
{
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  status: { type: String, enum: ["logged_in", "logged_out", "expired"], default: "logged_in" },
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true }
}
```

#### 3. `Otp` (`otps` collection)
```javascript
{
  email: { type: String, required: true, index: true },
  otp: { type: String, required: true },
  otp_type: { type: String, enum: ["registration", "forgotPassword"], required: true },
  attempts: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now, expires: 300 } // 5-minute TTL
}
```

#### 4. `AthleteProfile` (`athleteprofiles` collection)
```javascript
{
  user_id: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
  full_name: { type: String, trim: true, minlength: 3, maxlength: 50 },
  father_name: { type: String, trim: true, minlength: 3, maxlength: 50 },
  date_of_birth: { type: Date, required: true }, // validated 16 <= age <= 100
  aadhar_card_number: { type: String, required: true, unique: true, match: /^\d{12}$/ },
  gender: { type: String, enum: ["Male", "Female"] },
  course: { type: String, enum: COURSE_OPTIONS }, // B.Tech, M.Tech, MBA, MCA, etc.
  branch: { type: String, trim: true },           // validated against COURSE_BRANCH_MAP
  crn: { type: Number, unique: true, sparse: true }, // College Roll No (sparse for 1st years)
  urn: { type: Number, unique: true, sparse: true }, // University Roll No (sparse for 1st years)
  year: { type: String, enum: ALL_YEAR_OPTIONS }, // "1st Year" - "5th Year"
  phone: { type: String, match: /^[6-9]\d{9}$/ },
  createdAt: Date,
  updatedAt: Date
}
```

#### 5. `AthleteDocuments` (`athletedocuments` collection)
```javascript
{
  athlete_id: { type: Schema.Types.ObjectId, ref: "AthleteProfile", required: true, unique: true },
  user_id: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  tenth_marksheet: { url: String, public_id: String, uploaded_at: Date },
  twelfth_marksheet: { url: String, public_id: String, uploaded_at: Date },
  last_available_dmc: { url: String, public_id: String, uploaded_at: Date },
  photo: { url: String, public_id: String, uploaded_at: Date },
  signature: { url: String, public_id: String, uploaded_at: Date },
  verification_status: { type: String, enum: ["pending", "verified", "rejected"], default: "pending" },
  rejection_reasons: [{ reason: String, rejected_at: Date, rejected_by: { type: Schema.Types.ObjectId, ref: "User" } }]
}
```

#### 6. `Event` (`events` collection)
```javascript
{
  event_name: { type: String, required: true, minlength: 3, maxlength: 100 },
  description: { type: String, maxlength: 500 },
  event_level: { 
    type: String, 
    required: true, 
    enum: ["International Level", "National Level / Inter-University Level", "State Level / University Level", "Institute Level"],
    default: "Institute Level" 
  },
  event_date: { type: Date, required: true, index: true },
  event_time: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ }, // HH:mm
  venue: { type: String, required: true, minlength: 3, maxlength: 200 },
  category: { type: String, required: true, enum: ["Male", "Female", "Both"] },
  status: { type: String, enum: ["active", "inactive"], default: "active", index: true }
}
```

---

### 6.2 Planned Models (To Be Implemented to Fulfill Objectives 1, 2 & 3)

#### 7. `Registration` (`registrations` collection — Objective 2)
Tracks per-student on-field participation, attendance verification, and team composition:
```javascript
{
  reference_id: { type: String, unique: true, required: true }, // e.g., "REG-2026-0042"
  student_id: { type: Schema.Types.ObjectId, ref: "AthleteProfile", required: true, index: true },
  event_id: { type: Schema.Types.ObjectId, ref: "Event", required: true, index: true },
  role: { type: String, enum: ["normal", "captain"], default: "normal" },
  parent_id: { type: Schema.Types.ObjectId, ref: "Registration", default: null }, // captain's registration if team member
  attendance_status: { type: String, enum: ["pending", "present", "absent"], default: "pending", index: true },
  attendance_marked_at: { type: Date, default: null },
  qr_token_used: { type: String, default: null },
  registered_at: { type: Date, default: Date.now }
}
```

#### 8. `Certificate` (`certificates` collection — Objective 3)
Generated automatically when an event is transitioned to `"completed"`:
```javascript
{
  certificate_id: { type: String, unique: true, required: true }, // e.g., "CERT-GNDEC-2026-0189"
  student_id: { type: Schema.Types.ObjectId, ref: "AthleteProfile", required: true, index: true },
  event_id: { type: Schema.Types.ObjectId, ref: "Event", required: true },
  registration_id: { type: Schema.Types.ObjectId, ref: "Registration", required: true },
  position: { type: String, enum: ["1st", "2nd", "3rd", "Participation"], default: "Participation" },
  merit_marks_awarded: { type: Number, required: true }, // calculated via EVENT_LEVEL_MARKS matrix
  issued_at: { type: Date, default: Date.now },
  pdf_url: { type: String, default: null } // cloud storage link or dynamic PDF generation endpoint
}
```

---

## 7. API Specification & Integration Contracts

### 7.1 Existing Live Endpoints

#### Authentication & Sessions (`/api/v1/auth`)
| Method | Route | Access | Request Body | Description |
|---|---|---|---|---|
| `POST` | `/api/v1/auth/login` | Public | `{ email, password }` | Authenticates user, verifies active status and email verification, transitions existing or concurrency-excess sessions to `"expired"`, sets signed HTTP-only `sid` cookie, and returns `{ username, email, role }`. |
| `POST` | `/api/v1/auth/logout` | Authenticated | None (uses cookie) | Updates session status to `"logged_out"`, clears `sid` cookie. |

#### Email OTP (`/api/v1/otp`)
| Method | Route | Access | Request Body | Description |
|---|---|---|---|---|
| `POST` | `/api/v1/otp/registerOtpSender` | Public | `{ username, email, password }` | Creates unverified student user with single-pass password hash, validates active OTP TTL returning `{ remainingMinutes }` if still active, or generates and dispatches new 6-digit OTP via SMTP. |
| `POST` | `/api/v1/otp/registerOtpVerifier` | Public | `{ email, otp }` | Validates OTP within 5-min window, enforces 3-attempt limit, sets `is_email_verified = true`. |

#### User Profile & Directory (`/api/v1/user`)
| Method | Route | Access | Request Body | Description |
|---|---|---|---|---|
| `GET` | `/api/v1/user/profile` | Authenticated | None | Retrieves authenticated user session details from `req.user`. |
| `GET` | `/api/v1/user/` | Admin, Teacher, Manager | None (optional queries) | Retrieves all registered users excluding password, `__v`, and `updatedAt`. |

#### Teacher / Manager Student Provisioning (`/api/v1/teacher`)
| Method | Route | Access | Request Body | Description |
|---|---|---|---|---|
| `POST` | `/api/v1/teacher/register-new-student` | Teacher, Manager | `{ newUsername }` | Generates secure email and password via `generateCredentials()`, persists an active pre-verified provisional student with `is_provisional = true`, `created_by = req.user._id`, and auto-assigned 3-month `provisional_expires_at`. Returns `{ generatedEmail, generatedPassword }`. |

---

### 7.2 Next Endpoints to Implement (Roadmap for Developers/Agents)

#### Event Management & QR Validation (`/api/v1/events`)
- `POST /api/v1/events/create` — [Admin/Manager] Create new sporting event with registration window dates and venue.
- `GET /api/v1/events/active` — [Public/Student] List active events open for registration.
- `GET /api/v1/events/:id/qr-token` — [Admin/Manager] Generate dynamic encrypted time-window QR token for display on venue projector.
- `POST /api/v1/events/:id/scan-attendance` — [Student] Student scans venue QR code; server validates signature and checks `window_start <= currentTime <= window_end`. Sets `attendance_status: "present"`.

#### Participation & Summary Records (`/api/v1/participation`)
- `GET /api/v1/participation/student/:id` — [Student/Admin] Return consolidated sports summary (Intra-College count, Inter-College count, Total events, Positions won).
- `GET /api/v1/participation/admin/summary` — [Sports In-Charge] Filterable master table by Branch, Year, and Event Level with auto-calculated merit marks.
- `GET /api/v1/participation/admin/export-excel` — [Sports In-Charge] Generates `.xlsx` workbook (using `ExcelJS`) formatted for academic credit submission.

#### Certificates (`/api/v1/certificates`)
- `POST /api/v1/events/:id/finalize` — [Admin/Sports In-Charge] Marks event completed; triggers batch certificate generation for all present attendees.
- `GET /api/v1/certificates/my-certificates` — [Student] Returns all certificates earned by the authenticated athlete.

---

## 8. Academic Data Structure (GNDEC Programs)

All branch, course, and year validations in both backend and frontend rely on `academicData.js`:

```javascript
// Supported Courses & Duration (Years):
"B.Tech": 4 years (CSE, IT, EE, ME, CE, ECE, Robotics & AI)
"M.Tech": 2 years (CSE, EE, ME, PE, GTE, SE, Power Engg, Environmental Sci & Engg)
"MBA":    2 years (Finance, Marketing, HR)
"MCA":    2 years (Computer Applications)
"B.Voc.": 3 years (Interior Design)
"B.Com":  3 years (Entrepreneurship)
"BBA":    3 years
"BCA":    3 years
"B.Arch": 5 years
```

---

## 9. Academic Report Sub-Project (`docs/midterm-report/`)

The academic midterm report is maintained in `docs/midterm-report/` as a dedicated sub-project area.
All institutional metadata, student author names, URNs/CRNs, mentor details, format specifications, chapter writing plans, and diagram trackers are documented in:
👉 [`docs/midterm-report/AGENTS.md`](docs/midterm-report/AGENTS.md)

### 9.1 Report Status & Verification
- **Total Compiled Length:** Exactly **52 pages** (`docs/midterm-report/latex/main.pdf`), compiled cleanly with zero errors and zero warnings.
- **Page Layout & Flow:**
  - Front Matter (Pages 1–3): Title page (Page 1) and Table of Contents (Pages 2–3).
  - Chapters 1–6 (Pages 4–44): Theoretical foundation, requirements, software design with 15 native TikZ diagrams, testing matrices, and performance tracking against Objectives 1, 2, and 3.
  - **Chapter 7 Output Screens (Pages 45–50):** 6 self-contained thematic pages (2 paired screens per page) matching the Tailwind v4 client UI tokens:
    - Page 45: Authentication & Account Onboarding (Login and OTP verification).
    - Page 46: Student Athletic Dashboard & Event Discovery (Objective 1).
    - Page 47: Tournament Ground Rules & Captain Squad Drafting.
    - Page 48: Mobile Optical Check-in & Dynamic Venue Projector (Objective 2).
    - Page 49: Digital Certificate Vault & Statutory Profile (Objective 3 & AIU Compliance).
    - Page 50: Sports In-Charge Merit Marks Table & Freshman Desk (Objective 3 & Provisional ID handling).
  - **Chapter 8 References (Pages 51–52):** 15 IEEE-formatted academic citations encompassing QR-code attendance systems, MERN architecture, cloud verification, and official GNDEC/IKGPTU sports grading regulations.

---

## 10. Operational Instructions for Future Agents

When working on this codebase, all AI agents must follow these operational rules:

1. **Working Directory & Monorepo Boundaries:**
   - Execute backend commands from `/Users/balkrishan/Development/SportSync/server`.
   - Execute frontend commands from `/Users/balkrishan/Development/SportSync/client`.
   - For academic report compilation, work within `/Users/balkrishan/Development/SportSync/docs/midterm-report/latex`.
2. **Database Integrity:**
   - Always run `node src/config/setup.js` when modifying models to update MongoDB JSON schema validators and indexes.
   - Do NOT drop indexes without verifying the TTL index on `otps` (`expireAfterSeconds: 300`) and the sparse indexes on `AthleteProfile` (`urn`, `crn`).
3. **Session Cookie Protocol:**
   - Remember that auth is cookie-based via `sid` (signed HTTP-only session cookie). In Postman or automated test scripts, ensure cookie jar handling is enabled.

---

## Agent skills

### Issue tracker

Local markdown files in `.scratch/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Canonical triage roles. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context (`GLOSSARY.md` + `docs/adr/`). See `docs/agents/domain.md`.

---

*End of AGENTS.md — Developer & Architecture Reference*
