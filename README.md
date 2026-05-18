# MySQL Singleton Demo

This project uses **no MVC**. Everything is kept simple in `server.ts`.

## 1. Install

```bash
npm install
```

## 2. Configure environment

Copy `.env.example` to `.env` and set your MySQL values.

Set:

- `DB_MODE=singleton` for Singleton connection
- `DB_MODE=non-singleton` for normal per-request connection

## 3. Create database and table

Run `init.sql` in MySQL.

## 4. Start API

```bash
npm start
```

## API routes

### API

- `GET /api/users`
- `POST /api/users`

Example body:

```json
{
  "name": "John",
  "email": "john@example.com"
}
```

When `DB_MODE=singleton`:

- 10 API requests use 1 MySQL connection
- Uses static instance property
- Uses private constructor style protection
- Uses static method `getInstance()`

When `DB_MODE=non-singleton`:

- 10 API requests use 10 MySQL connections

## Notes

- `db.singleton.ts` keeps one shared connection for all requests.
- `db.non-singleton.ts` creates a new connection on every request.
- The response includes `openedConnections` so you can see the difference.
- Quick start:

```bash
npm run start:singleton
npm run start:non-singleton
```
