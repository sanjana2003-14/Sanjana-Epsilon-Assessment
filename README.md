# Task Dashboard

A simple task management UI built with Angular and Angular Material. You can see a list of tasks, search them by title, filter by status, and add new ones through a form. Data is loaded from a REST API on startup.

## What it does

- Shows tasks in a responsive card grid (title, status, priority, assignee, due date)
- Search by title as you type (debounced so it doesn't fire on every keystroke)
- Filter by status: All / Pending / In Progress / Completed (works together with search)
- Add a new task with a validated form — it shows up in the list right away
- Summary cards at the top with live counts (total, pending, in progress, completed)
- Pulls initial data from JSONPlaceholder and maps it into the app's task model
- Works on desktop, tablet and mobile
- Accessible: proper landmarks, labelled inputs, keyboard support and an ARIA live region

## Tech stack

- Angular 21
- TypeScript
- Angular Material
- SCSS
- Reactive Forms
- RxJS

## Getting started

You'll need Node.js 18+ and npm.

```bash
npm install     # install dependencies
ng serve        # start the dev server
```

Then open http://localhost:4200.

Other commands you might need:

```bash
ng build        # production build, output goes to dist/
ng test         # run unit tests
```

## How it's put together

A few quick notes on the setup:

- **Standalone components**, no NgModules — each one imports what it needs.
- **State** lives in `TaskService`. It holds the tasks in a `BehaviorSubject` and exposes them as `tasks$`, so adding a task updates the list and counts on its own. No NgRx — didn't need it here.
- **Smart/dumb split.** The root component owns the data and filters; the smaller components just take `input()` and emit `output()`.
- **API data.** JSONPlaceholder only returns `id`, `title` and `completed`, so the service fills in the rest (status, priority, assignee, due date) from the `id` — that keeps it stable across reloads. Capped at 20 items.
- **Types.** `status` and `priority` are string-literal unions, so typos get caught at compile time.

### Project structure

```
src/app/
  models/        task.model.ts       
  services/      task.service.ts         # data fetching + state
  components/
    header/                              # gradient banner
    stat-cards/                          # summary count cards
    task-controls/                       # search box + status filter
    task-card/                           # single task card
    add-task-form/                       # add-task form
  app.ts / app.html / app.scss           # root: data + filtering
  app.config.ts                          # providers (HttpClient, animations, date adapter)
```

## Why Angular Material

It's the official Angular library, so it stays in sync with the framework and the components are accessible out of the box. It also saved me from building the fiddly stuff (inputs, date picker, dropdown) by hand, so I could focus on the layout and data.

Used from Material:

- `mat-form-field` + `matInput` for text fields
- `mat-select` / `mat-option` for the status filter and form dropdowns
- `mat-datepicker` for the due date
- `mat-button` for submit
- `mat-icon` for icons

Built by hand with plain HTML + SCSS:

- The gradient header
- The summary stat cards
- The task card (status badge, priority, avatar initials, due date)
- The overall dashboard layout

For theming I set up a Material 3 theme (magenta primary, violet tertiary), used the `outline` form-field style, and added custom gradients, rounded corners and colour-coding for the status badges and priority labels to match the mockup.

## Accessibility

- Semantic landmarks (`<header>`, `<main>`, `<section>`, `<article>`)
- Every input has a label; decorative icons are `aria-hidden`
- A "skip to main content" link for keyboard users
- An `aria-live="polite"` region that announces the result count when you filter
- Required fields show validation errors through `mat-error`
- Everything works with the keyboard

## Time spent
I spent about 3 hours to complete this assignment
1 hour for the layout
1 hour for business logic and mock data
1 hour for code cleanup, refactoring, covering edge case scenarios, testing overall implementation

## AI usage

I used Claude as a pair-programming aid while building this. It helped me plan the work in steps, scaffold some of the boilerplate (model, service, components, SCSS), talk through the approach and the API enrichment idea, and draft this README. I reviewed everything that went in — the architecture choices were deliberate, not just copy-paste.# Epsilon-Assessment
