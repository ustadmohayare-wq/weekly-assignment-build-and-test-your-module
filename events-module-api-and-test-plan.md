# Events Module — API Table & Test Plan

## API Table

| Method | Path | Auth | Purpose | Success | Risky Error Cases |
| --- | --- | --- | --- | --- | --- |
| `GET` | `/api/events` | Optional | List events (optional `?communityId=`) | `200` | — |
| `GET` | `/api/events/:id` | Optional | Fetch single event | `200` | `404` |
| `POST` | `/api/events` | Required | Create event | `201` | `401`, `400` |
| `POST` | `/api/events/:id/rsvp` | Required | Atomic RSVP seat reservation | `200` | `401`, `409` |
| `DELETE` | `/api/events/:id/rsvp` | Required | Cancel RSVP | `200` | `401`, `404` |

## Testing Patterns Covered
- **Unit tests (`events.unit.test.ts`):** Time-window validation, capacity validation, atomic `findOneAndUpdate` query guard.
- **Contract tests (`events.contract.test.ts`):** Manifest completeness and forbidden cross-module imports.
- **E2E tests (`events.e2e.test.ts`):** Auth enforcement (`401`), capacity/duplicate conflict (`409`), and RSVP success (`200`).
