# Aegis Cyber — Express + EJS + Prisma + PostgreSQL

A professional, responsive cybersecurity company website with a shared notes knowledge base. Built with Express, EJS, Prisma, and PostgreSQL 17 running in Docker. No frontend build step required.

## Quick start

```bash
# 1. Install packages
npm install

# 2. Copy the environment template if you don't have .env yet
cp .env.example .env      # Windows: copy .env.example .env

# 3. Start PostgreSQL 17 in Docker
npm run db:up

# 4. Create the tables and generate Prisma Client
npx prisma migrate dev --name init

# 5. Add demo users and notes (optional but recommended)
npm run db:seed

# 6. Start the app
npm run dev
```

Open **http://localhost:3000**. The database is reachable at `localhost:5432` with the credentials in `.env`.

Other useful commands:

```bash
npm start            # normal start (no watch)
npm run db:studio    # browse/edit data with Prisma Studio
npm run db:down      # stop the Postgres container
npm run prisma:generate
```

> Prisma is pinned to the stable 6.x line so the CommonJS Express setup works without extra config. The `package.json#prisma` seed setting prints a deprecation warning in 6.19, which is harmless.

## Pages

- `/` — home: hero, stats, services preview, approach, testimonials
- `/services` — service details, engagement models, process
- `/about` — mission, values, team, timeline, certifications
- `/notes` — notes dashboard, stats, priority badges, author info, delete action
- `/notes/new` — note composer with live preview, author picker, and priority selector
- `/contact` — validated enquiry form, direct contact details, FAQ
- Any other URL — custom 404 page

## Database

`docker-compose.yml` runs the official `postgres:17` image with a persistent volume and a health check.

Prisma models (in `prisma/schema.prisma`):

- **User** → table `users`: `id`, `name`, `email` (unique), `role`, `createdAt`, `notes`
- **Note** → table `notes`: `id`, `title`, `content`, `priority`, `createdAt`, `updatedAt`, `authorId`, `author`

Notes belong to a user via a foreign key with `onDelete: Cascade`. The note form validates title, content, author, and priority on the server before writing to PostgreSQL.

## Project structure

```
server.js              Express app, routes, validation, security headers
data/site.js           Centralized copy (services, stats, testimonials, nav)
lib/prisma.js          Shared PrismaClient instance
prisma/
  schema.prisma        User and Note models
  seed.js              Demo users and notes
  migrations/          Generated SQL migrations
views/
  index.ejs            Homepage
  services.ejs         Services page
  about.ejs            About page
  notes.ejs            Notes dashboard
  note-new.ejs         New note form + live preview
  contact.ejs          Contact page
  404.ejs              Not found / server error page
  partials/            Shared head, header, footer, icons, CTA
public/
  css/style.css        All styling and responsive rules
  js/main.js           Mobile nav, scroll reveals, FAQ, note preview
  images/favicon.svg   Site icon
docker-compose.yml     PostgreSQL 17 service
.env.example           Environment template
```

## Notes

- The contact form validates input server-side and displays inline errors. Submissions are logged to the console; wire it to an email provider or ticketing system for production.
- Basic security headers (CSP, nosniff, frame options, referrer policy, permissions policy) are set in `server.js`.
- Most site text lives in `data/site.js` or directly in the EJS views; database content lives in PostgreSQL and can be browsed with Prisma Studio.
- No SQLite configuration exists in this project — PostgreSQL is the only database.
