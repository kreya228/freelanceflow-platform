# FreelanceFlow API

The API uses Next.js App Router Route Handlers, Mongoose, and MongoDB. Configure
`MONGODB_URI` in `.env.local` before starting the application. The checked-in
`.env.example` contains only a placeholder; `.env.local` is ignored by Git.
Database records persist in MongoDB. The existing frontend continues to use its
browser localStorage and IndexedDB stores until its API migration can be tested
against a configured database.

## Authentication

- `POST /api/auth/register` creates an account with a bcrypt-hashed password.
- `POST /api/auth/login` verifies credentials and creates a database-backed
  session.
- `POST /api/auth/logout` revokes the current session.
- `GET /api/auth/me` returns the authenticated user without sensitive fields.

Sessions are stored in MongoDB using only a hash of the random session token.
The token is sent in an HttpOnly, SameSite=Lax cookie, expires after 12 hours
by default, or 30 days when Remember Me is selected, and is marked Secure in
production. The CRUD API routes require a valid session. The dashboard and
client, project, task, deliverable, payment, and report pages redirect
unauthenticated visitors to `/login`.

Password reset email delivery is not configured in this release; the Forgot
Password page explains this to the user.

## Notifications and reminders

- `GET /api/notifications` lists the signed-in user's notifications. Optional
  query parameters are `type`, `read=true|false`, `search`, and `limit` (the
  bell uses a small limit; the notification center requests the full list).
- `GET /api/notifications/{id}` fetches one owned notification.
- `PATCH /api/notifications/{id}` accepts `{ "isRead": true|false }`.
- `DELETE /api/notifications/{id}` deletes an owned notification.
- `PATCH /api/notifications/mark-all-read` marks that user's unread items as
  read.
- `GET` or `POST /api/notifications/process-reminders` runs scheduled
  reminders and requires `Authorization: Bearer <CRON_SECRET>`.

Notifications are scoped by the session user ID. Project ownership is attached
when a project is created through the authenticated API; reminders use that
ownership to target the right account. Existing MongoDB projects without an
owner are left unchanged and are not included in scheduled reminders.

The scheduled processor checks project deadlines (3 days and 1 day ahead and
overdue), task deadlines (1 day ahead and overdue, excluding completed tasks),
outstanding agreed payments, and due pending deliverables. Payment creation
and deliverable approval/revision changes also create in-app notifications.
Each event has a unique key in MongoDB, so rerunning the scheduler does not
duplicate the same reminder; payment/deliverable reminders may recur on a new
day while the item remains outstanding.

To run reminders automatically in production:

1. Set `CRON_SECRET` to a random secret of at least 32 characters in the
   deployment environment. Keep it private.
2. Configure the deployment's cron service to call
   `/api/notifications/process-reminders` daily. For Vercel, add a cron entry
   in `vercel.json`, for example:

   ```json
   {
     "crons": [
       {
         "path": "/api/notifications/process-reminders",
         "schedule": "0 7 * * *"
       }
     ]
   }
   ```

   This schedule runs daily at 07:00 UTC. Configure the cron service to send
   `Authorization: Bearer $CRON_SECRET` (Vercel uses the `CRON_SECRET`
   deployment environment variable for this header).
3. Check deployment logs for the JSON result and any reminder-processing
   errors.

Optional email delivery uses Resend's HTTP API without an additional package.
Set both `RESEND_API_KEY` and `RESEND_FROM_EMAIL`; if either is absent,
in-app notifications continue normally. Email sends use the notification event
key for idempotency. Configure a verified sender address with the email
provider before enabling this option.

## Endpoints

Each resource supports `GET /api/{resource}`, `POST /api/{resource}`,
`GET /api/{resource}/{id}`, `PUT /api/{resource}/{id}`, and
`DELETE /api/{resource}/{id}`:

- `clients`
- `projects`
- `tasks`
- `milestones`
- `deliverables`
- `payments`

Collection GET requests for nested resources support `?projectId=...` and
`?clientId=...`. IDs must be MongoDB ObjectIds. Responses use
`{ "success": true, "message": "...", "data": ... }` or
`{ "success": false, "message": "..." }`.

## Validation and relationships

- Clients require a name, valid email, valid phone number, and company. Email
  addresses are unique.
- Projects require a title, existing client ID, description, positive budget,
  non-negative agreed payment, valid start/deadline dates, and supported status
  and priority.
- Tasks require a title, description, existing project ID, valid due date,
  supported priority, and status of `To Do`, `In Progress`, or `Completed`.
  Project progress is recalculated from task completion on task create, update,
  and delete.
- Milestones and deliverables require an existing project and valid fields and
  statuses.
- Payments require an existing project, positive amount, valid date, supported
  type and method, and cannot exceed the remaining agreed payment. The client
  association is derived from the project. Updating and deleting payments
  reconcile the project's received-payment total.
- Deleting a client that still has projects is rejected. Deleting a project
  also deletes its related tasks, milestones, deliverables, and payments.

## Local setup and smoke testing

1. Copy the MongoDB connection string into `.env.local` as `MONGODB_URI=...`.
   Do not commit this file or share the connection string.
2. Start the app with `npm run dev`.
3. Use Postman, Thunder Client, or `curl` to create a client, then use its
   returned MongoDB ID to create a project and related records.
4. Test collection and item GET/POST/PUT/DELETE for each resource, including
   invalid ObjectIds, invalid fields, duplicate emails, payment balance
   limits, and task progress updates.
5. Restart the server and verify records remain present in MongoDB.

API calls return a 503 response when `MONGODB_URI` is missing or the database
cannot be reached. The frontend is not yet migrated from localStorage: perform
and verify API testing with a configured database before switching frontend
data operations.
