require('dotenv').config();

const path = require('node:path');
const express = require('express');
const site = require('./data/site');
const prisma = require('./lib/prisma');

const app = express();
const PORT = process.env.PORT || 3000;

/* ---------------------------------- Config --------------------------------- */
app.disable('x-powered-by');
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.locals = {
  ...site,
  year: new Date().getFullYear()
};

/* ------------------------------ Security headers ---------------------------- */
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Content-Security-Policy', [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' https://fonts.googleapis.com 'unsafe-inline'",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data:",
    "connect-src 'self'",
    "frame-ancestors 'self'",
    "base-uri 'self'",
    "form-action 'self'"
  ].join('; '));
  next();
});

/* -------------------------------- Middleware -------------------------------- */
app.use(express.static(path.join(__dirname, 'public'), { maxAge: '1h', etag: true }));
app.use(express.urlencoded({ extended: false }));

const page = (res, view, title, description, active, extra = {}) =>
  res.render(view, { title, description, active, ...extra });

/* ---------------------------------- Routes ---------------------------------- */
app.get('/', (req, res) => {
  page(res, 'index', 'Cybersecurity Built for What Comes Next',
    'Aegis provides managed SOC, penetration testing, incident response, and cloud security for organizations that cannot afford to be caught off guard.',
    'home');
});

app.get('/services', (req, res) => {
  page(res, 'services', 'Our Security Services',
    'Explore Aegis cybersecurity services: managed SOC, penetration testing, incident response, cloud security, compliance, and awareness training.',
    'services');
});

app.get('/about', (req, res) => {
  page(res, 'about', 'About Aegis Cyber',
    'Meet the analysts, responders, and engineers behind Aegis. Learn why organizations trust us to protect what matters most.',
    'about');
});

app.get('/contact', (req, res) => {
  const requested = typeof req.query.service === 'string' ? req.query.service : '';
  const service = site.services.some((item) => item.title === requested) ? requested : '';
  page(res, 'contact', 'Contact Our Security Team',
    'Talk to a cybersecurity expert at Aegis. Request a free security assessment or get urgent incident response support.',
    'contact', { errors: {}, values: { service }, success: false });
});

const clean = (value) => (typeof value === 'string' ? value.trim() : '');
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const submissions = new Map();

app.post('/contact', (req, res) => {
  const values = {
    name: clean(req.body.name),
    email: clean(req.body.email),
    company: clean(req.body.company),
    service: clean(req.body.service),
    message: clean(req.body.message)
  };
  const errors = {};

  if (values.name.length < 2) errors.name = 'Please enter your full name.';
  if (!emailPattern.test(values.email)) errors.email = 'Please enter a valid email address.';
  if (values.message.length < 10) errors.message = 'Please tell us a little more (at least 10 characters).';
  if (values.service && !site.services.some((s) => s.title === values.service)) {
    errors.service = 'Please choose one of our services.';
  }

  // Lightweight abuse protection for the public form.
  const key = req.ip || 'unknown';
  const now = Date.now();
  const recent = (submissions.get(key) || []).filter((time) => now - time < 10 * 60 * 1000);
  if (recent.length >= 8) errors.form = 'Too many requests. Please wait a few minutes and try again.';
  recent.push(now);
  submissions.set(key, recent);

  if (Object.keys(errors).length) {
    return res.status(400).render('contact', {
      title: 'Contact Our Security Team',
      description: 'Talk to a cybersecurity expert at Aegis.',
      active: 'contact',
      errors,
      values,
      success: false
    });
  }

  // In a production app, deliver the message via an email provider or ticketing system.
  console.info(`[contact] New enquiry from ${values.name} <${values.email}> (${values.service || 'general'})`);

  return res.render('contact', {
    title: 'Message Sent',
    description: 'Thank you for contacting Aegis Cyber. Our team will be in touch shortly.',
    active: 'contact',
    errors: {},
    values: { service: '' },
    success: true
  });
});

/* ---------------------------------- Notes ------------------------------------ */
const PRIORITIES = ['low', 'medium', 'high'];
const initialsOf = (name) => name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase();
const dateLabel = (date) => new Date(date).toLocaleDateString('en-US', {
  month: 'short', day: 'numeric', year: 'numeric'
});

app.get('/notes', async (req, res) => {
  const [notes, total, highPriority, authorCount] = await Promise.all([
    prisma.note.findMany({ include: { author: true }, orderBy: { createdAt: 'desc' } }),
    prisma.note.count(),
    prisma.note.count({ where: { priority: 'high' } }),
    prisma.user.count()
  ]);

  const decorated = notes.map((note) => ({
    ...note,
    authorInitials: initialsOf(note.author.name),
    dateLabel: dateLabel(note.createdAt)
  }));

  page(res, 'notes', 'Team Notes',
    'Browse and manage security notes captured by the Aegis team.',
    'notes', {
      notes: decorated,
      stats: { total, highPriority, authors: authorCount },
      created: req.query.created === '1'
    });
});

app.get('/notes/new', async (req, res) => {
  const users = await prisma.user.findMany({ orderBy: { name: 'asc' } });
  page(res, 'note-new', 'New Note',
    'Create a new security note and assign it to a team member.',
    'notes', {
      users,
      values: { priority: 'medium', authorId: users[0]?.id || '' },
      errors: {}
    });
});

app.post('/notes/new', async (req, res) => {
  const values = {
    title: clean(req.body.title),
    authorId: clean(req.body.authorId),
    priority: clean(req.body.priority).toLowerCase(),
    content: clean(req.body.content)
  };
  const errors = {};
  const authorId = Number.parseInt(values.authorId, 10);

  if (values.title.length < 3 || values.title.length > 160) {
    errors.title = 'Title must be between 3 and 160 characters.';
  }
  if (values.content.length < 10 || values.content.length > 5000) {
    errors.content = 'Note content must be between 10 and 5,000 characters.';
  }
  if (!PRIORITIES.includes(values.priority)) {
    errors.priority = 'Please choose a valid priority.';
  }
  if (!Number.isInteger(authorId) || authorId <= 0) {
    errors.author = 'Please choose an author.';
  } else {
    const author = await prisma.user.findUnique({ where: { id: authorId } });
    if (!author) errors.author = 'That author no longer exists. Please choose another.';
  }

  if (Object.keys(errors).length) {
    const users = await prisma.user.findMany({ orderBy: { name: 'asc' } });
    return res.status(400).render('note-new', {
      title: 'New Note',
      description: 'Create a new security note.',
      active: 'notes',
      users, values, errors
    });
  }

  await prisma.note.create({
    data: { title: values.title, content: values.content, priority: values.priority, authorId }
  });

  return res.redirect('/notes?created=1');
});

app.post('/notes/:id/delete', async (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  if (Number.isInteger(id) && id > 0) await prisma.note.deleteMany({ where: { id } });
  return res.redirect('/notes');
});

/* ---------------------------------- Users ------------------------------------ */
app.get('/users', async (req, res) => {
  const [users, noteCount, roles] = await Promise.all([
    prisma.user.findMany({
      include: { _count: { select: { notes: true } } },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.note.count(),
    prisma.user.groupBy({ by: ['role'] })
  ]);

  const decorated = users.map((user) => ({
    ...user,
    initials: initialsOf(user.name),
    dateLabel: dateLabel(user.createdAt),
    noteCount: user._count.notes
  }));

  page(res, 'users', 'Team Directory',
    'Manage the Aegis Cyber team and see who is contributing to the knowledge base.',
    'users', {
      users: decorated,
      stats: { people: users.length, notes: noteCount, roles: roles.length },
      created: req.query.created === '1',
      deleted: req.query.deleted === '1'
    });
});

app.get('/users/new', (req, res) => {
  page(res, 'user-new', 'Add Team Member',
    'Add a new user to the Aegis Cyber team directory.',
    'users', {
      values: { name: '', email: '', role: 'Analyst' },
      errors: {}
    });
});

app.post('/users/new', async (req, res) => {
  const values = {
    name: clean(req.body.name),
    email: clean(req.body.email).toLowerCase(),
    role: clean(req.body.role)
  };
  const errors = {};

  if (values.name.length < 2 || values.name.length > 120) {
    errors.name = 'Name must be between 2 and 120 characters.';
  }
  if (values.email.length > 255 || !emailPattern.test(values.email)) {
    errors.email = 'Please enter a valid email address.';
  } else {
    const existing = await prisma.user.findUnique({ where: { email: values.email } });
    if (existing) errors.email = 'A team member with this email already exists.';
  }
  if (values.role.length < 2 || values.role.length > 120) {
    errors.role = 'Role must be between 2 and 120 characters.';
  }

  if (Object.keys(errors).length) {
    return res.status(400).render('user-new', {
      title: 'Add Team Member',
      description: 'Add a new user to the Aegis Cyber team directory.',
      active: 'users',
      values,
      errors
    });
  }

  await prisma.user.create({ data: values });

  return res.redirect('/users?created=1');
});

app.post('/users/:id/delete', async (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  if (Number.isInteger(id) && id > 0) await prisma.user.deleteMany({ where: { id } });
  return res.redirect('/users?deleted=1');
});

/* --------------------------------- 404 & errors ------------------------------ */
app.use((req, res) => {
  res.status(404).render('404', {
    title: 'Page Not Found',
    description: 'The page you are looking for could not be found.',
    active: '',
    serverError: false
  });
});

app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  res.status(500).render('404', {
    title: 'Something Went Wrong',
    description: 'An unexpected error occurred.',
    active: '',
    serverError: true
  });
});

const server = app.listen(PORT, () => {
  console.log(`Aegis Cyber is running at http://localhost:${PORT}`);
});

const shutdown = async () => {
  await prisma.$disconnect();
  server.close(() => process.exit(0));
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
