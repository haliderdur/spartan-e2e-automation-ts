# Spartan E2E Automation — Application Analysis & Handoff

## 1. Project Context & Current Status
- **Workspace:** `c:\Users\Lenovo\.vscode\spartan-e2e-automation-ts`
- **Target Application (AUT):** `https://spartan-app-new-nonsecure.onrender.com/`
- **Current Phase:** Playwright + TypeScript E2E automation framework **implemented and verified** (`npm run typecheck` passed, `15/15` tests passing, GitHub Actions CI configured at `.github/workflows/playwright.yml`).
- **Next Phase:** Expand test coverage (negative edge cases, CI runs, additional E2E scenarios) as needed.

---

## 2. Application Overview
- **Title:** Spartan Home / Spartan Rest API (`v1.0`, OpenAPI `3.0.1`)
- **Authentication:** None (`nonsecure` deployment; no login, no `securitySchemes`, no `security` headers).
- **Architecture:** Server-rendered Web UI (`/web/v2/...`) and REST API (`/api/v2/...`) sharing the same backend data store.
- **Hosting Note:** Hosted on Render (`onrender.com`). Idle instances may experience cold-start latency on the first request; future test suites should warm up or healthcheck `GET /api/v2/hello` before running tests.

---

## 3. Web Data UI Reference (`/web/v2/...`)

### 3.1 Home Page (`/` & `/web/v2/home`)
- **Page Title:** `Spartan Home`
- **Heading:** `<h1>Home</h1>`
- **Navbar:** `Spartan Home Page` (`a[href="/web/v2/home"]`)
- **Main Links:**
  - `Web Data` → `/web/v2/spartans`
  - `Add Spartan` → `/web/v2/spartans/add`
  - `API Doc` → `/swagger-ui/index.html`
- **Footer:** `"A Spartan will never give up!"` / `"© CYDEO – All Rights Reserved."`

### 3.2 Web Data / Spartan List (`/web/v2/spartans`)
- **Page Title:** `All Spartan`
- **Navbar:** `Spartan List` (`a.navbar-brand[href="/web/v2/home"]`)
- **Top Action Links:**
  - `Add Spartan`: `a.btn.btn-primary.btn-lg[href="/web/v2/spartans/add"]`
  - `Back to Home`: `a.btn.btn-default.btn-lg[href="/web/v2/home"]`
  - `Total: <count>`: `a.btn.btn-success.btn-lg.float-right.text-light[onclick="reset()"]` containing `#total_up_count`
- **Search / Filter Controls** *(client-side JS filtering via `filterTableButton()` and `reset()`, not wrapped in `<form>`)*:
  - **Name input:** `#name` (`type="text"`, `placeholder="Name Contains..."`) — case-insensitive substring match (`indexOf(name) > -1`) on table column `cells[1]` (Name).
  - **Gender select:** `#gender` — options:
    - `""` → `Select Gender`
    - `"Male"` → `Male`
    - `"Female"` → `Female`
    - Case-insensitive prefix match (`indexOf(gender) === 0`) on table column `cells[3]` (Gender).
  - **Buttons:**
    - `Search`: `button.btn.btn-primary[onclick="filterTableButton()"]`
    - `Clear`: `button.btn.btn-danger[onclick="reset()"]`
  - **Filter Count Indicators:** Updates `#caption` (`Total returned : <count>`) and `#total_up_count`.
- **Spartans Table (`#myTable`):**
  - **Columns:** `ID`, `Name`, `Phone`, `Gender`, `View`, `Edit`, `Delete`
  - **Pagination:** None — all rows (`1454` observed) are rendered in `<tbody>`.
  - **Row Action Links (ID-scoped):**
    - **View:** `a#view_spartan_{id}` (`href="/web/v2/spartans/{id}"`, class `btn btn-primary`)
    - **Edit:** `a#edit_spartan_{id}` (`href="/web/v2/spartans/edit/{id}"`, class `btn btn-warning`)
    - **Delete:** `a#delete_spartan_{id}` (`href="/web/v2/spartans/delete/{id}"`, class `btn btn-primary btn-danger`)

### 3.3 Add Spartan (`/web/v2/spartans/add`)
- **Page Title:** `Add New Spartan`
- **Heading:** `<h3>Add Spartan</h3>`
- **Navbar:** `Add Spartan Page` (`a[href="/web/v2/home"]`)
- **Form:** `action="/web/v2/spartans/add"`, `method="post"`
- **Fields** *(no HTML5 validation attributes such as `required`, `minlength`, `maxlength`, `pattern`, `min`, or `max`)*:
  - **Name:** `input#name[name="name"][type="text"]` (`placeholder="Mike"`)
  - **Gender:** `select#genderSelect[name="gender"]` — options: `""` (`Select`), `"MALE"`, `"FEMALE"`
  - **Phone:** `input#phone[name="phone"][type="text"]` (`placeholder="1234567890"`)
  - **Hidden ID:** `input#id[name="id"][type="hidden"]`
- **Buttons / Links:**
  - `Save`: `button.btn.btn-success[type="submit"]`
  - `Cancel`: `a.btn.btn-danger[href="/web/v2/spartans"]`
  - `Back to the List`: `a[href="/web/v2/spartans"]`
  - `Back to Home`: `a[href="/web/v2/home"]`

### 3.4 View Spartan (`/web/v2/spartans/{id}`)
- **Page Title:** Dynamic (`<Spartan Name>`)
- **Heading:** `<h3>Spartan Details</h3>`
- **Navbar:** `Spartan Details Page` (`a[href="/web/v2/home"]`)
- **Fields (read-only):**
  - `Name:` → `input#name[type="text"][readonly]`
  - `Gender:` → `input#gender[type="text"][readonly]`
  - `Phone Number:` → `input#phone[type="text"][readonly]`
- **Links:** `Back to the List` (`/web/v2/spartans`), `Back to Home` (`/web/v2/home`)

### 3.5 Edit Spartan (`/web/v2/spartans/edit/{id}`)
- **Page Title:** Dynamic (`Edit - <Spartan Name>`)
- **Heading:** `<h3>Edit Spartan</h3>`
- **Navbar:** `Edit Spartan Page` (`a[href="/web/v2/home"]`)
- **Form:** `action="/web/v2/spartans/update/{id}"`, `method="post"`
- **Fields** *(no HTML5 validation attributes)*:
  - `Name:` → `input#name[name="name"][type="text"]` (`placeholder="Mike"`)
  - `Gender:` → `select#genderSelect[name="gender"]` — options: `""` (`Select`), `"MALE"`, `"FEMALE"`
  - `Phone Number:` → `input#phone[name="phone"][type="text"]` (`placeholder="1234567890"`)
- **Buttons / Links:**
  - `Update`: `button.btn.btn-primary[type="submit"]`
  - `Cancel`: `a.btn.btn-danger[href="/web/v2/spartans"]`
  - `Back to the List`: `a[href="/web/v2/spartans"]`
  - `Back to Home`: `a[href="/web/v2/home"]`

### 3.6 Delete Mechanism
- Clicking `a#delete_spartan_{id}` triggers a direct `GET /web/v2/spartans/delete/{id}` navigation.
- There is **no** confirmation modal, **no** `onclick` handler, and **no** JavaScript `confirm()` dialog.

---

## 4. REST API Reference (`/swagger-ui/index.html` & `/v3/api-docs`)

- **OpenAPI Spec:** `https://spartan-app-new-nonsecure.onrender.com/v3/api-docs` (OpenAPI `3.0.1`)
- **Tags:** `Spartan API` (`CRUD Operations for Spartans`), `Hello API` (`Hello Controller`)

### 4.1 Endpoints
| Method | Path | Operation ID | Params / Body | Responses |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v2/spartans` | `getAllSpartans` | None | `200` (`ResponseWrapper`), `500` |
| `POST` | `/api/v2/spartans` | `createSpartan` | Body: `SpartanDTO` (`application/json`) | `201` (`ResponseWrapper`), `400`, `409`, `500` |
| `GET` | `/api/v2/spartans/{id}` | `getSpartanById` | Path: `id` (`int64`, required) | `200` (`ResponseWrapper`), `404`, `500` |
| `PUT` | `/api/v2/spartans/{id}` | `updateSpartan` | Path: `id` (`int64`, required), Body: `SpartanDTO` | `200` (`ResponseWrapper`), `400`, `404`, `500` |
| `PATCH` | `/api/v2/spartans/{id}` | `updateSpartanPartially` | Path: `id` (`int64`, required), Body: `SpartanPartialUpdateDTO` | `200` (`ResponseWrapper`), `400`, `404`, `500` |
| `DELETE` | `/api/v2/spartans/{id}` | `deleteSpartanById` | Path: `id` (`int64`, required) | `200` (`ResponseWrapper`), `404`, `409`, `500` |
| `GET` | `/api/v2/spartans/search` | `getAllSpartansBasedOnSearchCriteria` | Query (optional): `nameContains` (`string`), `gender` (`string`: `Male`/`Female`) | `200` (`ResponseWrapper`), `400`, `500` |
| `GET` | `/api/v2/hello` | `home` | None | `200` (`text/plain`: `"Hello World!"`), `500` |

### 4.2 Component Schemas
- **`SpartanDTO`** *(required: `name`, `gender`, `phone`)*:
  - `id`: `integer` (`int64`, `readOnly: true`)
  - `name`: `string` (example: `"Leonidas"`)
  - `gender`: `string`, enum `["Male", "Female"]`
  - `phone`: `string`, pattern `^\d{10,13}$` (10–13 digits)
- **`SpartanPartialUpdateDTO`** *(all fields optional/nullable)*:
  - `name`: `string` (nullable, cannot be empty/blank if provided)
  - `gender`: `string` (nullable, enum `["Male", "Female"]`)
  - `phone`: `string` (nullable, 10–13 digits)
- **`SpartanDTOList`**:
  - `spartanList`: `SpartanDTO[]`
- **`ResponseWrapper`**:
  - `message`: `string`
  - `totalElement`: `integer` (`int32`, nullable)
  - `data`: `SpartanDTO | SpartanDTOList | null`
- **`ExceptionWrapper`**:
  - `message`: `string`
  - `httpStatus`: `string` (e.g., `400 BAD_REQUEST`, `404 NOT_FOUND`, `409 CONFLICT`, `500 INTERNAL_SERVER_ERROR`)
  - `localDateTime`: `string` (`date-time`)
  - `errorCount`: `integer` (`int32`, nullable)
  - `validationExceptions`: `ValidationExceptionWrapper[] | null`
- **`ValidationExceptionWrapper`**:
  - `errorField`: `string | null`
  - `rejectedValue`: `any | null`
  - `reason`: `string | null`

---

## 5. Critical Quirks & Automation Design Guidelines
1. **Gender Casing Mismatch (Confirmed Live):**
   - Add/Edit UI `<select id="genderSelect">`, `View Spartan` (`#gender`), and the Web Data table (`#myTable` Gender column) all use/display uppercase: `"MALE"` / `"FEMALE"`.
   - Web Data filter `<select id="gender">` uses title case (`"Male"` / `"Female"`), and its client-side JS filter compares case-insensitively.
   - REST API `SpartanDTO` enum requires title case: `"Male"` / `"Female"`.
2. **Home Page Heading Strict Mode Quirk (Confirmed Live):**
   - The navbar renders `<h2>Spartan Home Page</h2>` alongside the main `<h1>Home</h1>`. Always use `getByRole('heading', { name: 'Home', exact: true })` to avoid Playwright strict-mode violations.
3. **API `ExceptionWrapper.httpStatus` Format (Confirmed Live):**
   - On `400` validation errors, `ExceptionWrapper.httpStatus` returns the Spring `HttpStatus` enum name (e.g., `"BAD_REQUEST"`), not `"400 BAD_REQUEST"`.
2. **Client-Side vs Server-Side Search:**
   - Web Data Search (`#name`, `#gender`, `Search` button) runs purely client-side JS over the pre-rendered DOM table `#myTable`.
   - API Search (`GET /api/v2/spartans/search`) queries the backend and validates inputs (returns `400` on blank `nameContains` or invalid `gender`).
3. **No Pagination & Large DOM:**
   - `/web/v2/spartans` renders all 1,450+ rows at once. Always target ID-scoped selectors (`#view_spartan_{id}`, `#edit_spartan_{id}`, `#delete_spartan_{id}`) instead of iterating rows in the browser.
4. **No Client-Side Validation:**
   - Add/Edit form inputs lack HTML5 validation attributes; negative UI validation tests depend on server-side handling.
5. **Direct GET Delete:**
   - Deleting from the UI (`#delete_spartan_{id}`) navigates immediately without a confirmation dialog—ensure tests only delete test-created Spartans.
6. **Hybrid API + UI Test Strategy:**
   - Create/seed test Spartans via `POST /api/v2/spartans` and clean up via `DELETE /api/v2/spartans/{id}` in fixtures/hooks to keep tests fast, deterministic, and isolated from existing data.
   - Include cross-layer E2E tests (e.g., create in UI → verify via API; create/update via API → verify in UI).

---

## 6. Implemented Framework & Next Steps
- **Framework:** Playwright + TypeScript POM (`pages/`, `tests/api/`, `tests/ui/`, `tests/e2e/`, `utilities/`, `fixtures/`, `types/`, `global-setup.ts`, `.env`, `.github/workflows/playwright.yml`).
- **Next Steps:**
  1. Expand negative validation & boundary test coverage (UI & API).
  2. Configure optional `vars.BASE_URL` or secrets in GitHub repository settings if targeting another environment.
