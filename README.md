# Timetable Generator

Backend for a timetable generation system. An admin creates teachers with their courses, assigns each course a number of consecutive periods, and the system places them automatically to build each teacher's weekly timetable. The admin controls the teaching day and period length.

- **Stack:** Node.js, Express, Prisma ORM, PostgreSQL, JWT authentication (MVC architecture)
- **Default day:** 16:00 to 20:30 with 90-minute periods, Monday to Friday

| Period | Time |
| ------ | ---- |
| 1 | 16:00 - 17:30 |
| 2 | 17:30 - 19:00 |
| 3 | 19:00 - 20:30 |

## How scheduling works

1. Create a teacher, optionally with their courses in the same request.
2. Create an assignment: a course plus a number of periods (1, 2, 3 or more, up to the periods in a day). A 2-period assignment is one 3-hour block.
3. The system finds a free block of consecutive periods for that teacher. It prefers days where the course is not already taught, then the least busy day, then the earliest time, so a teacher's week is spread out and never clashes.
4. A course can have several assignments, for example a 2-period block and a 1-period block in the same week.
5. When the admin changes the day start, end, period length or teaching days, every assignment is placed again. Anything that no longer fits is listed as `unplaced` in the response and in the teacher's timetable.

## Project structure

```
backend/
  prisma/              schema and migrations
  src/
    config/            environment and database client
    models/            data access (Model)
    controllers/       request handling and validation (Controller)
    services/          scheduler and timetable builder
    routes/            API endpoints
    middleware/        auth, admin role check, error handling
    utils/             time and validation helpers
    app.js             express app
    server.js          entry point
```

## Roles

The first account registered becomes `ADMIN`; later accounts are `USER`. Everyone logged in can read data; only admins can create, change or delete.

## API

All routes except register and login need an `Authorization: Bearer <token>` header.

| Method | Endpoint | Admin | Description |
| ------ | -------- | ----- | ----------- |
| POST | /api/auth/register | | Create an account |
| POST | /api/auth/login | | Log in |
| GET | /api/auth/me | | Current user |
| GET | /api/settings | | Day settings and the generated periods |
| PUT | /api/settings | Yes | Change `dayStart`, `dayEnd`, `periodMinutes`, `days`; regenerates all timetables |
| GET | /api/teachers | | List teachers (`?search=`) |
| POST | /api/teachers | Yes | Create a teacher, optionally with `courses: [{ code, title }]` |
| GET | /api/teachers/:id | | Get a teacher with their courses |
| PUT | /api/teachers/:id | Yes | Update a teacher |
| DELETE | /api/teachers/:id | Yes | Delete a teacher, their courses and assignments |
| GET | /api/teachers/:teacherId/courses | | List a teacher's courses |
| POST | /api/teachers/:teacherId/courses | Yes | Add a course to a teacher |
| GET | /api/courses/:id | | Get a course |
| PUT | /api/courses/:id | Yes | Update a course |
| DELETE | /api/courses/:id | Yes | Delete a course and its assignments |
| GET | /api/assignments | | List assignments (`?teacherId=`) |
| POST | /api/assignments | Yes | Assign `{ courseId, periods }`; placed automatically |
| GET | /api/assignments/:id | | Get an assignment |
| PUT | /api/assignments/:id | Yes | Change `periods`; placed again |
| DELETE | /api/assignments/:id | Yes | Remove an assignment |
| GET | /api/timetables | | Every teacher's timetable |
| GET | /api/timetables/teachers/:teacherId | | One teacher's timetable |
| POST | /api/timetables/regenerate | Yes | Place every assignment again from scratch |

### Example: create a teacher with courses

```json
POST /api/teachers
{
  "name": "Dr. Ngu Peter",
  "email": "ngu@school.cm",
  "courses": [
    { "code": "SEN301", "title": "Software Engineering" },
    { "code": "DBS201", "title": "Databases" }
  ]
}
```

### Example: assign a course for two periods

```json
POST /api/assignments
{ "courseId": 1, "periods": 2 }
```

The timetable response contains `periods` (the time slots), `sessions` (each placed block with its day and times), `grid` (day by period, ready to render as a table) and `unplaced`.

### Postman

`docs/timetable gen postman/` holds a Postman collection covering every endpoint, with descriptions, test scripts and saved example responses (including error cases), plus a local environment.

1. In Postman, **Import** both files from `docs/timetable gen postman/` and select the *Timetable Generator - Local* environment (set `baseUrl` if your server isn't on port 5000).
2. Run **Auth → Register (admin)** and **Auth → Login (admin)**. The token and any new IDs are saved automatically, so the rest of the collection runs top to bottom or in the Collection Runner.

From the command line: `npx newman run "docs/timetable gen postman/Timetable-Generator.postman_collection.json" -e "docs/timetable gen postman/Timetable-Generator.local.postman_environment.json"`

## Running locally

Requirements: Node.js 20+ and PostgreSQL.

```bash
cd backend
cp .env.example .env        # set DATABASE_URL and JWT_SECRET
npm install
npx prisma migrate deploy
npm run dev                 # http://localhost:5000
```
