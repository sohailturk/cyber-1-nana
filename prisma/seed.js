const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const userSeeds = [
  { name: 'Alex Chen', email: 'alex@aegiscyber.com', role: 'Founder & CEO' },
  { name: 'Maya Reynolds', email: 'maya@aegiscyber.com', role: 'Head of SOC' },
  { name: 'Daniel Kim', email: 'daniel@aegiscyber.com', role: 'Lead Penetration Tester' },
  { name: 'Priya Shah', email: 'priya@aegiscyber.com', role: 'Incident Response Lead' },
  { name: 'Jordan Blake', email: 'jordan@aegiscyber.com', role: 'Cloud Security Engineer' },
  { name: 'Sofia Alvarez', email: 'sofia@aegiscyber.com', role: 'SOC Analyst' },
  { name: 'Noah Williams', email: 'noah@aegiscyber.com', role: 'Compliance Specialist' }
];

const noteSeeds = [
  {
    title: 'Q4 threat landscape review',
    content: 'Credential phishing remains the top initial access vector. Recommend tightening MFA enforcement and expanding phishing simulations to finance and HR teams before the holiday period.',
    priority: 'high',
    authorEmail: 'maya@aegiscyber.com'
  },
  {
    title: 'Cloud posture follow-up',
    content: 'Three storage buckets were found with overly permissive policies. All have been remediated. Add an automated check to the CI pipeline to prevent regressions.',
    priority: 'medium',
    authorEmail: 'daniel@aegiscyber.com'
  },
  {
    title: 'Incident drill — lessons learned',
    content: 'Tabletop exercise completed in 42 minutes. Communication was strong; escalation contact list needed updating. Schedule the next drill for early next quarter.',
    priority: 'low',
    authorEmail: 'priya@aegiscyber.com'
  },
  {
    title: 'Client onboarding checklist',
    content: 'Standardize the first-week checklist: asset inventory, identity review, log source validation, and a 30-minute risk workshop with the client stakeholders.',
    priority: 'medium',
    authorEmail: 'alex@aegiscyber.com'
  },
  {
    title: 'MFA rollout status',
    content: 'Engineering and finance are fully enrolled. Sales is at 78%. Enforce conditional access policies next week and provide a short self-service guide for the remaining users.',
    priority: 'high',
    authorEmail: 'sofia@aegiscyber.com'
  },
  {
    title: 'Container image scanning gaps',
    content: 'Base images are scanned, but build-time dependencies are not. Add a sister step to the pipeline and fail builds on critical CVEs with a fix available.',
    priority: 'medium',
    authorEmail: 'jordan@aegiscyber.com'
  },
  {
    title: 'Phishing simulation results',
    content: 'Click rate dropped from 19% to 7% after the second campaign. Repeat the same template for laggards and follow up with targeted micro-training.',
    priority: 'high',
    authorEmail: 'maya@aegiscyber.com'
  },
  {
    title: 'SOC 2 evidence collection',
    content: 'Quarterly access reviews are documented for all production systems. Change management tickets still need manager approval recorded consistently.',
    priority: 'low',
    authorEmail: 'noah@aegiscyber.com'
  },
  {
    title: 'Ransomware playbook v3',
    content: 'Added isolation steps for identity providers and a decision tree for ransom negotiation. Validate backups against the 3-2-1 rule before the next tabletop.',
    priority: 'high',
    authorEmail: 'priya@aegiscyber.com'
  },
  {
    title: 'External pentest retest findings',
    content: 'All critical issues from the previous engagement are closed. Two medium findings remain: verbose error messages and a missing session timeout on the admin portal.',
    priority: 'medium',
    authorEmail: 'daniel@aegiscyber.com'
  },
  {
    title: 'Log pipeline latency investigation',
    content: 'Ingestion lag averaged 14 minutes during the peak window. Root cause was a saturated parser queue; capacity has been increased and an alert added at five minutes.',
    priority: 'low',
    authorEmail: 'sofia@aegiscyber.com'
  },
  {
    title: 'Vendor risk review — Q4',
    content: 'Completed reviews for 11 vendors. Two require updated SOC 2 reports and one needs a breach notification clause added to the contract.',
    priority: 'medium',
    authorEmail: 'noah@aegiscyber.com'
  }
];

async function main() {
  // Upsert by email so the seed is safe to re-run without wiping team-created data.
  const users = [];
  for (const data of userSeeds) {
    users.push(await prisma.user.upsert({
      where: { email: data.email },
      update: { name: data.name, role: data.role },
      create: data
    }));
  }

  let notesCreated = 0;
  for (const seed of noteSeeds) {
    const author = users.find((user) => user.email === seed.authorEmail);
    if (!author) continue;

    const { authorEmail, ...data } = seed;
    const exists = await prisma.note.findFirst({
      where: { title: data.title, authorId: author.id }
    });
    if (!exists) {
      await prisma.note.create({ data: { ...data, authorId: author.id } });
      notesCreated += 1;
    }
  }

  console.log(`Seed complete: ${users.length} users, ${notesCreated} new notes created.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
