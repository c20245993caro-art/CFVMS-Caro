# CFVMS Admin Dashboard

## Overview

The Admin Dashboard provides a real-time operational view of the Commercial Fleet Vehicle Maintenance System. It sits on top of the Phase 1 backend (3NF schema + `openMaintenance` / `completeMaintenance` service methods) and talks to seven dedicated API endpoints.

---

## Running the Dashboard

### With the backend running

```bash
# 1. Run migrations and seed data
php artisan migrate:fresh --seed

# 2. Start the Laravel dev server
php artisan serve

# 3. In a second terminal, start Vite
npm run dev
```

Navigate to `http://localhost:8000/dashboard` (you must be logged in).

### Without the backend (MOCK MODE)

Create or edit `.env` and add:

```
VITE_MOCK_MODE=true
```

Then run:

```bash
npm run dev
```

The dashboard loads immediately with realistic static data — no backend required.

---

## Architecture

```
resources/js/
├── lib/
│   └── dashboard-api.ts        # API client + mock data + timeAgo helper
├── components/
│   └── dashboard/
│       ├── widget-skeleton.tsx # Skeleton loaders for all 7 widgets
│       ├── kpi-cards.tsx       # Widget 1
│       ├── fleet-status-donut.tsx  # Widget 2
│       ├── weekly-logs-bar.tsx     # Widget 3
│       ├── in-service-table.tsx    # Widget 4 (with confirm modal)
│       ├── top-service-types.tsx   # Widget 5
│       ├── recent-activity.tsx     # Widget 6
│       └── cost-summary.tsx        # Widget 7
└── pages/
    └── dashboard.tsx           # Orchestrator page
```

Backend:
```
app/Http/Controllers/DashboardController.php
routes/api.php  (GET /api/dashboard/*)
```

---

## API Endpoints

| Method | URL | Widget |
|--------|-----|--------|
| GET | `/api/dashboard/kpis` | KPI Cards |
| GET | `/api/dashboard/fleet-status` | Fleet Status Donut |
| GET | `/api/dashboard/weekly-logs` | Weekly Logs Bar |
| GET | `/api/dashboard/in-service` | In-Service Table |
| GET | `/api/dashboard/top-services` | Top Service Types |
| GET | `/api/dashboard/activity` | Recent Activity |
| GET | `/api/dashboard/costs` | Cost Summary |
| POST | `/api/maintenance/{id}/complete` | Mark Complete action |

---

## Widgets

### 1. KPI Cards
Four summary cards across the top row: Total Vehicles (blue), Available (green), In Service (amber), Open Maintenance Logs (blue). Each shows the current count and a "vs last week" delta badge.

### 2. Fleet Status Donut
Recharts `PieChart` with an inner radius (donut shape). Two slices: Available (#10B981 green) and In Service (#F59E0B amber). Legend below. Total vehicle count shown as subtitle.

### 3. Maintenance Jobs This Week
Recharts `BarChart` with one bar per day for the last 7 days. Today's bar is highlighted in solid blue; previous days are lighter blue. Y-axis shows job count. Empty state shown if no jobs this week.

### 4. Vehicles Currently In Service
Full-width table showing VIN (monospace), Model, Plate, Mechanic, Time Since (humanized — "2h ago"), and a "Mark Complete" button. Clicking the button opens a confirmation modal. On confirm, calls `POST /api/maintenance/:id/complete`, shows a success toast, removes the row, and refreshes the KPI cards. Empty state shows a green checkmark and "No vehicles currently in service 🎉". KPIs and this table auto-refresh every 30 seconds.

### 5. Top Service Types
Five horizontal bar rows. Each row shows the service name, a proportional progress bar, and the job count. The widest bar always fills 100%; others scale relative to it.

### 6. Recent Activity Timeline
Last 10 maintenance events (opened or completed), newest first. Each event has a colored icon (amber wrench for opened, green check for completed), a description message, and a relative timestamp.

### 7. Cost Summary
Parts Cost and Labor Cost for the current month, each with a proportional bar showing its share of the total. Total cost displayed in a highlighted row at the bottom.

---

## UI States

- **Skeleton loaders** — Each widget has a matching skeleton that displays while its data fetch is in progress.
- **Empty states** — Friendly messages with icons when no data exists (e.g., "No vehicles currently in service 🎉").
- **Error banner** — Red banner at the top of the page if any fetch fails, with a Retry button that re-fires all requests.
- **Toast notifications** — Top-right toasts for Mark Complete success and failure.
- **Auto-refresh** — KPI cards and the in-service table reload automatically every 30 seconds.
- **Mock mode badge** — Amber "MOCK MODE" pill in the page header when `VITE_MOCK_MODE=true`.

---

## Screenshots

> **Note:** Replace the placeholders below with actual screenshots before submission.

| Widget | Screenshot |
|--------|-----------|
| KPI Cards | `docs/screenshots/kpi-cards.png` |
| Fleet Status Donut | `docs/screenshots/fleet-donut.png` |
| Weekly Logs Bar | `docs/screenshots/weekly-bar.png` |
| In-Service Table | `docs/screenshots/in-service-table.png` |
| Top Service Types | `docs/screenshots/top-services.png` |
| Recent Activity | `docs/screenshots/activity.png` |
| Cost Summary | `docs/screenshots/cost-summary.png` |

To capture screenshots: run the app with `VITE_MOCK_MODE=true`, open the dashboard in a browser, and use your OS screenshot tool or browser DevTools.
