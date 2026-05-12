# 💰 Savings Goal Tracker

A full-stack web application for setting, managing, and tracking personal savings goals. Built with a Node.js/Express backend using a JSON file-based database, and a vanilla JS single-page frontend.

---

## 📁 Project Structure

```
├── backend/
│   ├── controllers/
│   │   ├── activityController.js   # Activity log logic (deposits, events)
│   │   ├── authController.js       # Register, login, get current user
│   │   └── goalController.js       # Goal CRUD and deposit handling
│   ├── db/
│   │   ├── db.json                 # JSON flat-file database (data store)
│   │   └── index.js                # DB read/write helper
│   ├── middleware/
│   │   ├── auth.js                 # JWT verification middleware
│   │   ├── errorHandler.js         # Global error handling middleware
│   │   └── validate.js             # Request validation middleware
│   ├── models/
│   │   ├── Activity.js             # Activity model
│   │   ├── Goal.js                 # Goal model
│   │   └── User.js                 # User model
│   ├── routes/
│   │   ├── activity.js             # Activity routes
│   │   ├── auth.js                 # Auth routes (/register, /login, /me)
│   │   └── goals.js                # Goal routes (CRUD + deposit)
│   ├── .env                        # Environment variables (not committed)
│   └── server.js                   # Express app entry point
│
├── client/
│   ├── app.js                      # Frontend JS (SPA router + logic)
│   ├── index.html                  # Single-page app shell
│   └── style.css                   # Global styles
│
├── scripts/                        # Utility/seed scripts
├── package.json
└── package-lock.json
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- npm v9 or higher

> No external database required — data is stored in `backend/db/db.json`.

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd <project-folder>
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   Create a `.env` file inside `backend/`:

   ```env
   PORT=5000
   JWT_SECRET=your_jwt_secret_here
   ```

4. **Start the server**

   ```bash
   npm start
   ```

   The app will be available at `http://localhost:5000`.

---

## 🔌 API Endpoints

### Auth — `/api/auth`

| Method | Endpoint    | Description                   | Auth Required |
| ------ | ----------- | ----------------------------- | ------------- |
| POST   | `/register` | Create a new user account     | No            |
| POST   | `/login`    | Login and receive a JWT token | No            |
| GET    | `/me`       | Get current user profile      | Yes           |

### Goals — `/api/goals`

| Method | Endpoint       | Description                      | Auth Required |
| ------ | -------------- | -------------------------------- | ------------- |
| GET    | `/`            | Fetch all goals for current user | Yes           |
| POST   | `/`            | Create a new savings goal        | Yes           |
| DELETE | `/:id`         | Delete a goal by ID              | Yes           |
| POST   | `/:id/deposit` | Log a deposit toward a goal      | Yes           |

### Activity — `/api/activity`

| Method | Endpoint | Description                         | Auth Required |
| ------ | -------- | ----------------------------------- | ------------- |
| GET    | `/`      | Fetch activity log for current user | Yes           |

> All protected routes require an `Authorization: Bearer <token>` header.

---

## ✨ Features

- **User authentication** — Register and login with JWT-based sessions
- **Savings goals** — Create goals with a name, description, target amount, and deadline
- **Deposit tracking** — Log deposits and track progress toward each goal
- **Goal completion** — Goals are automatically marked complete when the target is reached
- **Activity log** — Full history of deposits and goal events per user
- **Dashboard** — Overview of total saved, active goals, and overall completion percentage
- **User profile** — View account details including name, email, birthdate, and join date
- **Single-page app** — No page reloads; all navigation is client-side

---

## 🛠 Tech Stack

| Layer      | Technology                        |
| ---------- | --------------------------------- |
| Frontend   | HTML, CSS, Vanilla JS (SPA)       |
| Backend    | Node.js, Express                  |
| Database   | JSON flat file (`db.json`)        |
| Auth       | JSON Web Tokens (JWT)             |
| Validation | Custom middleware (`validate.js`) |

---

## 🗄 Database

This project uses a lightweight JSON file as its data store (`backend/db/db.json`). All reads and writes are handled through `backend/db/index.js`.

> For production use, consider migrating to a persistent database such as PostgreSQL, MySQL, or MongoDB.

---

## 🔒 Security Notes

- Never commit your `.env` file — it should be listed in `.gitignore`.
- Use a long, random string for `JWT_SECRET` in production.
- Passwords are hashed before being stored.
- The `db.json` file contains all user and goal data — keep it out of version control in production.

---

## 📄 License

This project is for personal/educational use. See `LICENSE` if present, or contact the author for usage terms.
