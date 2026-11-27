const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  await prisma.note.deleteMany();
  await prisma.user.deleteMany();

  const users = await Promise.all([
    prisma.user.create({ data: { name: 'Alex Chen', email: 'alex@aegiscyber.com', role: 'Founder & CEO' } }),
    prisma.user.create({ data: { name: 'Maya Reynolds', email: 'maya@aegiscyber.com', role: 'Head of SOC' } }),
    prisma.user.create({ data: { name: 'Daniel Kim', email: 'daniel@aegiscyber.com', role: 'Lead Penetration Tester' } }),
    prisma.user.create({ data: { name: 'Priya Shah', email: 'priya@aegiscyber.com', role: 'Incident Response Lead' } })
  ]);

  await prisma.note.createMany({
    data: [
      {
        title: 'Q4 threat landscape review',
        content: 'Credential phishing remains the top initial access vector. Recommend tightening MFA enforcement and expanding phishing simulations to finance and HR teams before the holiday period.',
        priority: 'high',
        authorId: users[1].id
      },
      {
        title: 'Cloud posture follow-up',
        content: 'Three storage buckets were found with overly permissive policies. All have been remediated. Add an automated check to the CI pipeline to prevent regressions.',
        priority: 'medium',
        authorId: users[2].id
      },
      {
        title: 'Incident drill — lessons learned',
        content: 'Tabletop exercise completed in 42 minutes. Communication was strong; escalation contact list needed updating. Schedule the next drill for early next quarter.',
        priority: 'low',
        authorId: users[3].id
      },
      {
        title: 'Client onboarding checklist',
        content: 'Standardize the first-week checklist: asset inventory, identity review, log source validation, and a 30-minute risk workshop with the client stakeholders.',
        priority: 'medium',
        authorId: users[0].id
      }
    ]
  });

  console.log(`Seeded ${users.length} users and 4 notes.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
