# SpendWise – Smart Expense Tracker

> A clean, feature-rich web application for tracking personal finances with multi-user support, analytics, and data management.

---

## Description

SpendWise is a browser-based expense tracker built with vanilla HTML, CSS, and JavaScript. It lets you log income and expenses, set monthly budgets, view smart insights, and manage your financial data — all without a backend. Data is stored locally per user using `localStorage`.

---

## Features

- **User Authentication** — Login and Signup with per-user data isolation
- **Add, Edit, Delete Transactions** — Full CRUD for income and expense entries
- **Budget Tracking** — Set a monthly budget with a visual progress bar
- **Smart Insights** — Automatically generated tips based on your spending patterns
- **Import & Export** — Supports CSV export and JSON backup/restore
- **Dark Mode** — Toggle between light and dark themes
- **Responsive UI** — Works on desktop, tablet, and mobile
- **Keyboard Shortcuts** — `N` new transaction · `/` search · `D` toggle theme · `Esc` close modal

---

## Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Structure and markup |
| CSS3 | Styling, theming, animations |
| JavaScript (ES6+) | App logic and interactivity |
| LocalStorage API | Client-side data persistence |
| Google Fonts | Typography (Inter, JetBrains Mono) |

---

## How to Run

1. Download or clone this repository
2. Open `index.html` directly in any modern browser
3. Sign up for a new account or log in with an existing one

No build tools, no dependencies, no server required.

---

## Project Structure

```
SpendWise/
├── index.html        # Main dashboard (authenticated view)
├── login.html        # Login page
├── signup.html       # Signup page
├── style.css         # All styles and theming
├── script.js         # App logic (transactions, auth, UI)
└── assets/
    └── logo.png      # App logo / favicon
```

---

## Author

**Your Name**  
[GitHub](https://github.com/yourusername) · [Portfolio](https://yourportfolio.com)

---

## Notes

- Authentication is simulated client-side using `localStorage`. No data is sent to any server.
- Each user account has isolated transaction data stored under their own key.
- This project is intended for portfolio demonstration purposes.
