# Helpdesk Ticket Tracker

A small web app for logging and working through helpdesk tickets. It runs entirely in the browser and keeps tickets in localStorage, so there is no server or login.

Built with React, Vite and Tailwind CSS.

## What it does

- Create a ticket with a title, requester, priority (Low, Medium, High, Urgent) and details
- Assign a ticket to someone by typing a name
- Change status between Open, In progress and Closed; closing records the date
- Filter by status and priority, and search by title, person or ticket number (for example `#3`)
- Open tickets sort by priority; closed tickets sink to the bottom
- Delete a ticket (asks for confirmation)

Tickets are stored in your browser only. Clearing site data removes them, and they are not shared between browsers or devices.

## Run it

You need Node.js 18 or newer.

```
npm install
npm run dev
```

Then open the address Vite prints (usually http://localhost:5173).

Other commands:

```
npm run build    # production build into dist/
npm test         # unit tests for the ticket logic
```

## Layout

- `src/tickets.js` holds the ticket logic (create, update, filter, sort) as plain functions
- `src/tickets.test.js` tests that logic using Node's built-in test runner
- `src/App.jsx` is the interface
