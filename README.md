# Todos API

A REST API for managing todos, built with Express.js and TypeScript.

## Getting Started

```bash
npm install
npm run dev
```

The server starts on `http://localhost:3000` (override with `PORT` env var).

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server with hot reload |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled output |
| `npm test` | Run tests |
| `npm run test:coverage` | Run tests with coverage report |

## API Endpoints

### List all todos

```
GET /api/todos
```

**Response:** `200 OK`
```json
[
  {
    "id": "uuid",
    "title": "Buy groceries",
    "completed": false,
    "createdAt": "2026-02-19T00:00:00.000Z",
    "updatedAt": "2026-02-19T00:00:00.000Z"
  }
]
```

### Get a todo

```
GET /api/todos/:id
```

**Response:** `200 OK` — the todo object, or `404 Not Found`

### Create a todo

```
POST /api/todos
Content-Type: application/json
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `title` | string | Yes | 1–255 characters |
| `completed` | boolean | No | Defaults to `false` |

**Response:** `201 Created` — the new todo object, or `400 Bad Request`

### Update a todo

```
PUT /api/todos/:id
Content-Type: application/json
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `title` | string | No | 1–255 characters |
| `completed` | boolean | No | |

At least one field must be provided.

**Response:** `200 OK` — the updated todo object, or `404 Not Found` / `400 Bad Request`

### Delete a todo

```
DELETE /api/todos/:id
```

**Response:** `204 No Content`, or `404 Not Found`

## Data Model

```typescript
interface Todo {
  id: string;        // UUID
  title: string;     // 1-255 chars
  completed: boolean;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}
```
