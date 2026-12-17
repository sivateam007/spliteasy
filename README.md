# SplitEasy

SplitEasy is a shared expense splitter for a group of friends. Add the people, add what was spent, and SplitEasy shows the total, the equal share, each person's balance, and who should pay whom.

This is Week 2 of the CodGen internship: the React (Vite) frontend is connected to an Express API, and all people and expenses are saved in MongoDB Atlas, so the data stays after a page refresh.

## Project structure

```
spliteasy/
├── client/              React (Vite) frontend
│   ├── .env.example     VITE_API_URL for the API base URL
│   ├── index.html
│   ├── package.json
│   ├── public/
│   ├── src/
│   └── vite.config.js
├── server/              Express API with Mongoose
│   ├── .env.example     MONGO_URI and PORT
│   ├── .gitignore
│   ├── models/
│   │   ├── Expense.js
│   │   └── Person.js
│   ├── package.json
│   ├── routes/
│   │   ├── expenses.js
│   │   └── people.js
│   └── server.js
├── .gitignore
└── README.md
```

## Requirements

- Node.js 20 or newer
- A free MongoDB Atlas account

## 1. Set up MongoDB Atlas

1. Sign in at https://www.mongodb.com/cloud/atlas and create a free cluster.
2. In **Database Access**, create a database user with a username and password.
3. In **Network Access**, add your current IP address. For local testing you can allow `0.0.0.0/0`.
4. Click **Connect**, choose **Drivers**, and copy the connection string. It looks like `mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`.
5. Put the database name `spliteasy` before the `?`: `mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/spliteasy?retryWrites=true&w=majority`. URL-encode any special characters in your password.

## 2. Run the server

```bash
cd server
npm install
cp .env.example .env
# Open server/.env and paste your own connection string into MONGO_URI
npm run dev
```

When MongoDB connects, the server prints:

```
MongoDB connected
SplitEasy API running on http://localhost:5000
```

`PORT` defaults to 5000. The real `server/.env` is in `.gitignore`, so it is never committed. Commit only `server/.env.example`.

## 3. Run the client

Open a second terminal:

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173 in a browser. `client/.env` sets `VITE_API_URL=http://localhost:5000`, the base URL of the API.

## API

Base URL: `http://localhost:5000`

| Method | Route | Success | What it does |
| --- | --- | --- | --- |
| GET | `/api/people` | 200 | List all people |
| POST | `/api/people` | 201 | Add a person with `{ "name": "Aman" }` |
| DELETE | `/api/people/:id` | 200 | Remove a person and delete all expenses paid by that person |
| GET | `/api/expenses` | 200 | List all expenses, newest first |
| POST | `/api/expenses` | 201 | Add an expense with `{ "description": "Dinner", "amount": 900, "paidBy": "Aman" }` |
| PUT | `/api/expenses/:id` | 200 | Edit an expense; send any of `description`, `amount`, `paidBy` |
| DELETE | `/api/expenses/:id` | 200 | Delete an expense |

Errors return `{ "error": "message" }`.

- **400** for bad input: missing description, amount not above 0, empty or duplicate person name, unknown `paidBy` person, malformed id, invalid JSON.
- **404** when a valid id does not exist.

For example, in Postman or Thunder Client:

1. `POST http://localhost:5000/api/people` with body `{ "name": "Aman" }`.
2. `POST http://localhost:5000/api/expenses` with body `{ "description": "Dinner", "amount": 900, "paidBy": "Aman" }`.
3. `GET http://localhost:5000/api/expenses` shows the saved expense with its date.

## How the app works

- On page load, the client fetches people and expenses from the API. A loading card shows while the request runs. If the server is down or unreachable, an error card with a Try Again button shows instead.
- **Group Setup:** add 2 to 6 people. Empty names and duplicate names are blocked. Remove a person with the × button; the server also deletes every expense paid by that person.
- **Add Expense:** description, amount above 0, and who paid. Every expense is split equally between all people.
- **Expense History:** newest first, with date, amount and a Delete button. Delete asks the API and updates the list.
- **Summary, Balances, Settlement:** total, equal share, paid and owed amounts, and the suggested settlement are all calculated in React from the fetched arrays. No totals are stored twice.
- In the UI, `paidBy` is sent as the person's name, and the server stores the exact name from the people list so that removing a person removes all of their expenses.

## Test the demo case

1. Add **Aman**, **Riya**, **Karan** in Group Setup.
2. Add **Dinner**, amount **900**, paid by **Aman**.
3. Add **Snacks**, amount **300**, paid by **Riya**.

Expected result:

- Total Spent: ₹1,200
- Equal Share per Person: ₹400
- Aman: Owed ₹500
- Riya: Owes ₹100
- Karan: Owes ₹400
- Suggested Settlement: Karan pays Aman ₹400, Riya pays Aman ₹100

Refresh the page. The people, expenses, balances and settlement come back from MongoDB.

## Changes from Week 1

- Data is saved in MongoDB Atlas through the Express API instead of the browser's `localStorage`.
- The Week 1 theme selector, the **Split between** checkboxes, and the Load Demo and Reset buttons are removed to match the Week 2 data model: an expense is `{ description, amount, paidBy, date }` and is shared by everyone.
- Expense rows show their date.
- The `PUT /api/expenses/:id` route works in the API. The UI does not have an Edit button yet.

## Build and deploy

On Render, the project runs as two services:

- **Web Service** (`server`): the Express API and the MongoDB Atlas connection.
- **Static Site** (`client`): the React app built with Vite.

The client reads the API address from `VITE_API_URL` at build time, so the Static Site calls the Web Service URL directly. The server has CORS enabled, so the two services can run on different addresses.

Local check:

```bash
cd client
npm run build
cd ../server
npm start
```

Open http://localhost:5000. The server also serves `client/dist` when it exists, so you can test both parts from one address.

### Deploy on Render (API in a Web Service, client in a Static Site)

Do this once for the server:

1. On Render, click **New** → **Web Service** and pick this repo.
2. **Root Directory:** `server`
3. **Build Command:** `npm install`
4. **Start Command:** `npm start`
5. Add the environment variable `MONGO_URI` with your Atlas connection string.
6. After the deploy is live, copy the service URL (for example `https://spliteasy-uptu.onrender.com`). Check that `https://<your-service>.onrender.com/api/people` returns JSON.

Then do this once for the client:

1. On Render, click **New** → **Static Site** and pick the same repo.
2. **Root Directory:** `client`
3. **Build Command:** `npm install && npm run build`
4. **Publish Directory:** `dist`
5. Add the environment variable `VITE_API_URL` with the Web Service URL from above, with no slash at the end (for example `https://spliteasy-uptu.onrender.com`).
6. Click **Manual Deploy** → **Clear build cache & deploy** after you change `VITE_API_URL`, so the new value goes into the build.

In MongoDB Atlas, allow Render in **Network Access** (`0.0.0.0/0` covers it).

Open the Static Site URL. The page shows the people and expenses from MongoDB, and every add or delete goes to the Web Service URL.

On the Render free plan, the Web Service sleeps after about 15 minutes without traffic, so the first request can take up to about 30 seconds.
