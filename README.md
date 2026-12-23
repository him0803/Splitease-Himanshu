# SplitEasy – Smart Group Expense Splitter

SplitEasy is a full-stack MERN application that helps users manage groups, track shared expenses, and calculate balances between group members.

The application supports secure user authentication, private groups, and expense management with automatic equal-share calculations.

## Features

### Authentication and Security
- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Protected API routes.
- Persistent login after refreshing the page.
- Logout functionality.
- Users can access only their own groups and expenses.

### Group Management
- Create private expense groups.
- Add group members.
- View your groups.
- Delete groups.
- Group data is accessible only to its owner.

### Expense Management
- Add expenses to a group.
- Edit existing expenses.
- Delete expenses.
- Track who paid for each expense.
- View total group spending.
- Calculate equal shares.
- Calculate individual balances automatically.

## Tech Stack

**Frontend:** React, Vite, CSS

**Backend:** Node.js, Express.js

**Database:** MongoDB, Mongoose

**Authentication:** JWT, bcryptjs

**Development Tools:** Git, GitHub, npm

## Project Structure

```text
Splitease-Himanshu/
│
├── client/
│   ├── public/
│   └── src/
│
├── server/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── .env.example
│
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/him0803/Splitease-Himanshu.git
cd Splitease-Himanshu
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the `server/` directory:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_secret
```

Start the backend:

```bash
npm run dev
```

The backend runs on:

`http://localhost:5000`

### 3. Frontend Setup

Open a second terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client/` directory:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite, usually:

`http://localhost:5173`

## API Endpoints

All group and expense endpoints require a valid JWT bearer token.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get authenticated user |

### Groups

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/groups` | Get user's groups |
| POST | `/api/groups` | Create a group |
| DELETE | `/api/groups/:id` | Delete an owned group |

### Expenses

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/groups/:id/expenses` | Get group expenses |
| POST | `/api/groups/:id/expenses` | Add an expense |
| PUT | `/api/groups/:id/expenses/:expenseId` | Update an expense |
| DELETE | `/api/groups/:id/expenses/:expenseId` | Delete an expense |

## Authentication

SplitEasy uses JSON Web Tokens (JWT) to secure protected routes.

- Passwords are hashed using bcryptjs before storage.
- JWT tokens expire after 7 days.
- Protected endpoints require a bearer token.
- Users cannot access groups or expenses belonging to other users.
- Passwords are never returned in API responses.

## Environment Variables

Never commit real `.env` files, database credentials, or JWT secrets to GitHub.

Use `.env.example` as a template and provide your own local environment values.

## Future Improvements

- Add group invitation functionality.
- Add expense settlement tracking.
- Add dashboard analytics.
- Add payment integration.
- Improve mobile responsiveness.

## Author

**Himanshu**

GitHub: [him0803](https://github.com/him0803)

Project Repository: [SplitEasy](https://github.com/him0803/Splitease-Himanshu)