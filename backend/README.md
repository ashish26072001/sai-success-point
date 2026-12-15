# Authentication API

Use Node.js 20.19 or newer. Install dependencies with `npm install`, copy `.env.example` to `.env` in the project root, and set `MONGODB_URI`, distinct `JWT_SECRET` and `JWT_RESET_SECRET` values (at least 32 characters each), SMTP settings, and the Supabase settings. `JWT_RESET_SECRET` is used to hash reset OTPs. Create a **private** Supabase Storage bucket matching `SUPABASE_PDF_BUCKET`; keep the service-role key only in the backend `.env`. From the project root, start the API in nodemon watch mode with `npm run dev` (or without watch using `npm start`); it listens on port 7000 unless `PORT` is set.

## Docker

Build the backend image from the repository root so Docker can access the root-level `package.json` and `package-lock.json`:

```sh
docker build -f backend/Dockerfile -t sai-success-point-backend .
```

Run it with the required configuration supplied as environment variables (or with your deployment platform's secret manager). Do not copy the project `.env` file into the image:

```sh
docker run --rm -p 7000:7000 --env-file .env sai-success-point-backend
```

The container listens on port 7000 by default; set `PORT` if you need a different port.

MongoDB connection settings are isolated in `src/config/db.config.js`. The user model and schema are in `src/schemas/UserSchema.js`, JWT helpers are in `src/utils/jwt.js`, and `src/models/User.js` exports functions for database/authentication operations; the controller validates request bodies and calls those functions. The database stores the latest raw access token and a hash of the password-reset OTP.

Authentication routes are prefixed with `/api/auth`.

## Endpoints

- `POST /signup` — body: `{ "name", "emailId", "className", "password" }`. Creates an account and returns an access JWT; returns `409` if the email is already registered.
- `POST /signin` — body: `{ "emailId", "password" }`. Returns an access JWT.
- `POST /forgot-password` — body: `{ "emailId" }`. Emails a 4-digit reset OTP when the account exists. The OTP expires after 10 minutes and the response does not reveal whether the account exists.
- `POST /reset-password` — body: `{ "emailId", "otp", "newPassword" }`. Checks the OTP and updates the password. An OTP can be tried at most 5 times.
- `GET /users?page=1&pageSize=10` — requires a bearer token for the PDF uploader. Returns the user count and one page of names, email addresses, classes, and latest activity (last login, or signup when they have not logged in), newest first. `pageSize` is limited to 100.

Access tokens expire after one day and contain `name`, `emailId`, and `className` claims. Passwords are stored as bcrypt hashes; choose a password between 8 and 72 UTF-8 bytes.

## PDF APIs

PDF routes are prefixed with `/api/pdfs` and require `Authorization: Bearer <access-token>`.

- `POST /api/pdfs` — only the configured admin email may upload. Send `multipart/form-data` fields `title`, `description`, `className`, and `file` (PDF, max 20 MB).
- `GET /api/pdfs` — list PDFs matching the signed-in user's signup class.
- `GET /api/pdfs/:id` — get metadata and a five-minute signed download URL; PDFs from another class return `404`.
- `PATCH /api/pdfs/:id` — uploader-only; update `title`, `description`, and/or `className`, optionally replacing `file`.
- `DELETE /api/pdfs/:id` — uploader-only; removes the PDF from Supabase Storage and its MongoDB record.

Class matching is case-insensitive. Set `PDF_UPLOAD_ADMIN_EMAIL` in the backend environment file to choose who can manage PDFs and view the user directory.
