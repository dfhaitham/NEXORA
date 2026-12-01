# NEXORA — Your Day. Your Control.

A premium, futuristic, fully client-side productivity console built as an academic
**Human–Computer Interaction (IHM / HCI)** project.

No login. No registration. No email. No password. No backend. Open it and you land
straight on the NEXORA dashboard.

---

## Features

| Area | What works |
| --- | --- |
| **Dashboard** | Dynamic greeting, live clock (12/24 h), mission strip with a daily-progress arc, four animated statistic cards (total / completed / pending / overdue), weekly activity chart, recent tasks, upcoming deadlines, quick actions |
| **My Tasks** | Add, edit, duplicate, delete, complete and reopen tasks · title, description, deadline, priority, status, category · search, filter (status / priority / category), sort (deadline, priority, recently added, title) · **List, Grid and Kanban views** with HTML5 drag & drop between *To Do → In Progress → Completed* |
| **Calendar** | Month grid (Monday-first), previous / next / today, current-day highlight, priority-coloured task dots, date selection with a day agenda, create a task directly on a date |
| **AI Assistant** | Chat interface with typing indicator, suggested questions, clear conversation — a **local deterministic rule engine** that reads your real task data. It never pretends to be a cloud model. |
| **Statistics** | Total / completed / pending / completion rate, 7-day productivity bars, 30-day completion area chart, priority donut, category bars — all Recharts, all computed live from your data |
| **Focus Mode** | Pomodoro timer (25 / 5 / 15 defaults), editable durations, start · pause · resume · reset · skip, SVG progress dial, session counter, WebAudio chime |
| **Settings** | Dark / light theme, purple / blue / cyan accent, English / Arabic with full RTL, 12/24-hour clock, sound toggle, export JSON, import JSON, reset everything with confirmation |
| **Notification centre** | Completion, due-today, overdue and system alerts — mark read, mark all read, delete, clear all |
| **System** | Toasts, modals with focus trap, tooltips, search palette (Ctrl/Cmd + K or `/`), keyboard navigation, empty states, loading skeletons, `prefers-reduced-motion` support |

Every number in the interface comes from actual application data persisted in `localStorage`.

---

## Tech stack

- **React 19** + **Vite 7** (JavaScript ES6+, JSX)
- **Tailwind CSS v4** for utility styling, plus four hand-written design-system stylesheets
- **lucide-react** icons · **Recharts** charts
- **localStorage** for all persistence — no server, no database, no paid APIs

## Project structure

```
NEXORA/
├── index.html
├── package.json
├── vite.config.ts
└── src/
    ├── main.jsx              # entry point
    ├── App.jsx               # shell: sidebar + topbar + router
    ├── index.css             # imports tailwind + the four stylesheets
    ├── styles/
    │   ├── global.css        # tokens, background, typography, motion
    │   ├── components.css    # buttons, fields, plates, modals, toasts
    │   ├── dashboard.css     # mission strip, kanban, calendar, charts
    │   └── responsive.css    # tablet / mobile behaviour
    ├── components/           # Sidebar, Topbar, Panel, StatCard, TaskCard,
    │                         # TaskModal, Modal, Toast, NotificationPanel,
    │                         # SearchPalette, EmptyState, Logo
    ├── pages/                # Dashboard, Tasks, Calendar, Assistant,
    │                         # Statistics, Focus, Settings
    ├── context/AppContext.jsx# single store: tasks, notifications, prefs, chat
    ├── hooks/useCountUp.js
    └── utils/                # i18n (EN/AR), dates, stats, assistant, seed
```

## Install & run

```bash
npm install
npm run dev
```

Vite prints a local URL (default `http://localhost:5173`). Open it — the dashboard
loads immediately, no authentication of any kind.

```bash
npm run build     # production build into dist/
npm run preview   # preview the production build
node scripts/render-test.mjs   # optional: mounts the build in jsdom and
                               # drives 29 interaction checks (jsdom is a devDependency)
```

The smoke test verifies that the app boots straight into the dashboard, that
navigation, task creation, Kanban columns, the notification centre, theme
switching, Arabic/RTL, the assistant and `localStorage` persistence all work.

## Design system

| Token | Value |
| --- | --- |
| Background | `#080B16` |
| Secondary background | `#0D1222` |
| Cards | `#121A2B` |
| Purple / Blue / Cyan | `#8B5CF6` / `#6366F1` / `#22D3EE` |
| Success / Warning / Danger | `#10B981` / `#F59E0B` / `#EF4444` |
| Text / secondary text | `#F8FAFC` / `#94A3B8` |

Type: **Space Grotesk** (display) · **IBM Plex Sans** (UI) · **IBM Plex Mono**
(tabular figures, clocks, legend strips). The accent is exposed as a CSS custom
property, so switching it in Settings restyles the whole application instantly.

## Accessibility

Semantic landmarks and headings, visible `:focus-visible` outlines, ARIA roles on
the checkbox, switch, tab, dialog and live regions, focus-trapped modals with ESC
to close, keyboard-first search palette, ≥4.5:1 contrast on body text, and full
`prefers-reduced-motion` fallbacks.

---

*Built for a Human–Computer Interaction course project. All data stays in your browser.*
