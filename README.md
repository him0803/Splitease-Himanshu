# SplitEasy – Expense Splitter

SplitEasy is a MERN stack application that helps users manage group members and split shared expenses.

## Features

- Add and delete group members.
- Add and delete expenses.
- Track who paid for each expense.
- Calculate total group spending.
- Calculate each person's equal share and balance.
- Store people and expenses in MongoDB.
- Data persists after refreshing the page.
- Automatically delete a person's expenses when that person is deleted.

## Tech Stack

**Frontend:** React, Vite, CSS

**Backend:** Node.js, Express.js

**Database:** MongoDB, Mongoose

## Project Structure

- `client/` – React frontend
- `server/` – Express backend and MongoDB models/routes

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/him0803/Splitease-Himanshu.git
cd Splitease-Himanshu
```

### 2. Start the backend

```bash
cd server
npm install
```

Create a `.env` file inside `server/`:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=your_mongodb_connection_string
```

Start the server:

```bash
npm run dev
```

### 3. Start the frontend

Open a second terminal:

```bash
cd client
npm install
```

Create a `.env` file inside `client/`:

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

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/people` | Get all people |
| POST | `/api/people` | Add a person |
| DELETE | `/api/people/:id` | Delete a person and their expenses |
| GET | `/api/expenses` | Get all expenses |
| POST | `/api/expenses` | Add an expense |
| DELETE | `/api/expenses/:id` | Delete an expense |

## Environment Variables

Never commit real `.env` files or database credentials. Use the provided `.env.example` as a template.

## Author

Himanshu