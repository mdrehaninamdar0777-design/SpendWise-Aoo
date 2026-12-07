# SpendWise – Smart Expense Tracker

> A clean, responsive web application for tracking personal finances with Firebase Authentication, per-user UID-scoped data isolation, analytics, and data management.

---

## Description

SpendWise is a client-side expense tracker built with HTML5, CSS3, and Vanilla JavaScript. It lets you log income and expenses, set monthly budgets, view smart spending insights, and export or restore your financial data. Authentication is powered by Firebase Authentication, while financial records are stored locally per authenticated user UID using browser `localStorage`.

---

## Features

- **Firebase Authentication** — Email/Password signup & login, Google Sign-In, password recovery, and persistent sessions
- **Per-User Data Isolation** — Transactions and monthly budgets stored under Firebase UID-scoped `localStorage` keys
- **Add, Edit, Delete Transactions** — Full CRUD with search, filtering, sorting, and input validation
- **Budget Tracking** — Monthly budget target with visual progress bar and threshold alerts
- **Smart Insights** — Category breakdown and highest-spend summary
- **Import & Export** — CSV export (with spreadsheet formula-injection protection) and JSON backup/restore
- **Dark Mode** — Light and dark themes with `localStorage` persistence
- **Lucide-Style Inline SVG Icons** — Theme-adaptive, crisp vector icons across the UI
- **Responsive Design** — Works across desktop, tablet, and mobile viewports
- **Keyboard Shortcuts** — `N` new transaction · `/` search · `D` toggle theme · `Esc` close modal

---

## Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Structure and semantic markup |
| CSS3 | Styling, light/dark theming, responsive layout |
| Vanilla JavaScript (ES6+ Modules) | Application logic and DOM interactivity |
| Firebase Authentication (JS SDK 10.12.2) | Email/Password, Google Sign-In, password recovery, session management |
| Browser `localStorage` | Client-side per-UID financial data and theme persistence |
| Inline SVG Icons | Lucide-style vector UI icons |
| VS Code Live Server | Local development server (`127.0.0.1:5500`) |
| Vercel | Static production hosting |

---

## Project Structure

```
SpendWise/
├── index.html              # Protected main dashboard
├── login.html              # Firebase login & password recovery page
├── signup.html             # Firebase signup page
├── professional-login.html # Safe redirect to login.html (retired legacy page)
├── firebase-config.js      # Public Firebase Web SDK configuration
├── firebase-auth.js        # Centralized Firebase Authentication module
├── auth-state.js           # Shared initial auth state resolution
├── script.js               # Dashboard, transactions, budget, insights, import/export
├── style.css               # Application and theme styles
├── auth.css                # Authentication page styles
└── assets/
    └── logo.png            # App logo / favicon
```

---

## How to Run Locally

1. Open the project folder in VS Code.
2. Start **VS Code Live Server** on `http://127.0.0.1:5500` (ensure `127.0.0.1` is authorized in Firebase Console → Authentication → Settings → Authorized domains).
3. Open `http://127.0.0.1:5500/login.html` or `http://127.0.0.1:5500/index.html` in your browser.

---

## Architecture & Data Notes

- **Firebase handles authentication only.** Financial transactions and monthly budgets are stored locally in the browser's `localStorage` keyed by Firebase UID (`transactions_<uid>` and `sw_budget_<uid>`).
- **No automatic cross-device sync:** Financial records remain in the local browser and do not automatically synchronize across devices or browsers. Use **Save Backup JSON** / **Import Data** to transfer records manually.
- **No server-side financial storage:** `localStorage` is unencrypted browser storage and does not provide server-enforced financial data authorization.
- **Legacy storage note:** Any pre-existing `sw_users` or `sw_session` keys from earlier versions are ignored by the current Firebase Authentication flow and are not automatically deleted.
