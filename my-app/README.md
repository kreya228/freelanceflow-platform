# FreelanceFlow

FreelanceFlow is a JavaScript Next.js App Router workspace for freelancers.
It includes a responsive dashboard, client management, and project management
with sample data persisted in browser localStorage. Backend APIs, authentication, and database connections are intentionally not
included. Tasks, milestones, and deliverables are stored with their projects
in localStorage; uploaded deliverable files are stored in IndexedDB.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Use `npm run lint` to check the code and `npm run build` to create a production
build.

## Project structure

- `src/app/` — App Router layout, dashboard, and workspace routes.
- `src/components/layout/` — Reusable sidebar and profile header.
- `src/components/dashboard/` — Dashboard summaries and Recharts visualizations.
- `src/components/clients/` — Client list, forms, and client profiles.
- `src/components/projects/` — Project list, forms, project visuals, and details.
- `src/components/common/` — Shared presentation components.
- `src/components/tasks/` — Task views, task/milestone forms, and management UI.
- `src/components/deliverables/` — Deliverable list, details, forms, and file previews.
- `src/components/payments/` — Home for future payment-specific UI.
- `src/lib/` — Shared formatting, task progress, and IndexedDB file helpers.
- `src/hooks/` — Client, project, and deliverable state/persistence helpers.
- `src/constants/` — Mock client and project seed data.
- `src/models/` — Future Mongoose models.
- `src/services/` — Future business and data-access logic.
- `src/utils/` — Future shared utilities.
- `public/` — Static assets served by Next.js.

## Dependencies

- Next.js, React, and React DOM — application framework and UI.
- Tailwind CSS — utility-first styling.
- Lucide React — interface icons.
- Recharts — dashboard charts.

Client and project changes, including tasks, milestones, and deliverable
metadata, are saved in the current browser's localStorage. The dashboard,
projects, tasks, and deliverables use the same project data store. Actual
deliverable file data is saved in browser IndexedDB, not localStorage.
