# Aegis Cyber — Express + EJS + Prisma + PostgreSQL

A professional, responsive cybersecurity company website with a team directory and shared notes knowledge base. Built with Express, EJS, Prisma, and PostgreSQL 17 running in Docker. No frontend build step required.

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
- `/users` — team directory with note counts, roles, and remove action
- `/users/new` — add a team member with live preview
- `/notes` — notes dashboard, stats, priority badges, author info, delete action
- `/notes/new` — note composer with live preview, author picker, and priority selector
- `/contact` — validated enquiry form, direct contact details, FAQ
- Any other URL — custom 404 page

## Database

`docker-compose.yml` runs the official `postgres:17` image with a persistent volume and a health check.

Prisma models (in `prisma/schema.prisma`):

- **User** → table `users`: `id`, `name`, `email` (unique), `role`, `createdAt`, `notes`
- **Note** → table `notes`: `id`, `title`, `content`, `priority`, `createdAt`, `updatedAt`, `authorId`, `author`

Notes belong to a user via a foreign key with `onDelete: Cascade`. The note form validates title, content, author, and priority on the server before writing to PostgreSQL. The user form validates name, role, and a unique email address; removing a user also removes their notes through the cascade.

`npm run db:seed` is idempotent: it upserts seven demo users by email and inserts twelve demo notes only if they don't already exist, so it is safe to run on EC2 without erasing data created through the UI.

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
  users.ejs            Team directory
  user-new.ejs         Add user form + live preview
  notes.ejs            Notes dashboard
  note-new.ejs         New note form + live preview
  contact.ejs          Contact page
  404.ejs              Not found / server error page
  partials/            Shared head, header, footer, icons, CTA
public/
  css/style.css        All styling and responsive rules
  js/main.js           Mobile nav, scroll reveals, FAQ, note/user previews
  images/favicon.svg   Site icon
Dockerfile             Production image build
docker-entrypoint.sh   Runs Prisma migrations then starts the app
docker-compose.yml     App + PostgreSQL 17 services
.dockerignore          Keeps secrets/build junk out of the image
Jenkinsfile            Build, version, push, and EC2 deploy pipeline
.env.example           Environment template
```

## Docker & Jenkins deployment

The app is built into a versioned image and deployed to EC2 through `Jenkinsfile`.

### What Jenkins does

1. Checks out the repo and computes an image tag: `<BUILD_NUMBER>-<git-sha>`, e.g. `bluells/aegis-cyber:42-a1b2c3d`.
2. Builds the app with `docker compose build app`.
3. Logs in to Docker Hub with credential `docker-creds`, pushes the versioned tag, and also updates `bluells/aegis-cyber:latest`.
4. SSHs to `ec2-user@50.16.123.15` using credential `ec2-ssh-key`, copies `docker-compose.yml`, logs in to Docker on EC2, pulls the exact versioned image, removes the old `aegis-app` container, and starts the stack with `docker compose up -d app`.

The container entrypoint runs `prisma migrate deploy` before starting Node, so a fresh EC2 database gets the schema automatically.

### Required Jenkins credentials

| Credential ID | Type | Value |
| --- | --- | --- |
| `docker-creds` | Username/password | Docker Hub username `bluells` + password/access token for the private repo |
| `ec2-ssh-key` | SSH private key | Contents of `~/.ssh/docker-1.pem` |

Jenkins must be able to run `docker`, `docker compose`, `ssh`, and `scp`. Its Docker socket must be mounted (`/var/run/docker.sock`). The EC2 security group must allow SSH from Jenkins and port `3000` from wherever you want to browse the site.

### Deploy manually (same result as Jenkins)

```bash
export APP_IMAGE=bluells/aegis-cyber:<version>
docker compose build app
echo "$DOCKERHUB_TOKEN" | docker login -u bluells --password-stdin
docker push "$APP_IMAGE"
docker tag "$APP_IMAGE" bluells/aegis-cyber:latest
docker push bluells/aegis-cyber:latest

ssh -i ~/.ssh/docker-1.pem ec2-user@50.16.123.15 "mkdir -p /home/ec2-user/aegis"
scp -i ~/.ssh/docker-1.pem docker-compose.yml ec2-user@50.16.123.15:/home/ec2-user/aegis/
ssh -i ~/.ssh/docker-1.pem ec2-user@50.16.123.15 \
  "cd /home/ec2-user/aegis && export APP_IMAGE='$APP_IMAGE' && docker compose pull app && docker rm -f aegis-app || true && docker compose up -d app"
```

## Notes

- The contact form validates input server-side and displays inline errors. Submissions are logged to the console; wire it to an email provider or ticketing system for production.
- Basic security headers (CSP, nosniff, frame options, referrer policy, permissions policy) are set in `server.js`.
- Most site text lives in `data/site.js` or directly in the EJS views; database content lives in PostgreSQL and can be browsed with Prisma Studio.
- No SQLite configuration exists in this project — PostgreSQL is the only database.
