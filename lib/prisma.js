const { PrismaClient } = require('@prisma/client');

// Reuse a single client in development so hot reloads don't exhaust connections.
const prisma = globalThis.prisma || new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalThis.prisma = prisma;

module.exports = prisma;
