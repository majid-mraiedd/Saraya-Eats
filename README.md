# Saraya Eats

An ordering app for the Saraya Hamra University cafeteria. Students order from their phone and see when the food is ready. Staff manage orders and the menu from an admin page.

![Home page, menu and cart](docs/images/screens.png)

## What it does

**Students**
- Browse and search the menu, and pick options such as the type of coffee
- Order from the cart and get a live update when the order's status changes
- See past orders
- Install it on a phone like an app

**Staff**
- See new orders the moment they come in, and update their status
- Add, remove or hide menu items
- Manage accounts, and see sales figures

## Built with

Node.js, Express, SQLite and Socket.IO, with plain HTML, CSS and JavaScript in the browser. Passwords are hashed with bcrypt, and logins use signed tokens (JWT).

## Run it

```bash
npm install
cp .env.example .env    # then fill in the values
npm run setup           # creates the tables, the menu and your admin account
npm start               # http://localhost:3001
```

## Where things are

| Folder | What is inside |
|---|---|
| `public/` | The pages students and staff see |
| `src/routes/` | The API addresses, and who may use them |
| `src/controllers/`, `src/services/`, `src/models/` | Requests, rules and database queries |
| `docs/microservices-plan/` | A plan for splitting the app into smaller services |
