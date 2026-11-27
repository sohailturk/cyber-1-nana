const company = {
  name: 'Aegis',
  suffix: 'Cyber',
  email: 'hello@aegiscyber.com',
  phone: '+1 (800) 555-0199',
  address: '1200 Market Street, Suite 400, San Francisco, CA 94102',
  founded: 2012
};

const nav = [
  { label: 'Home', href: '/' },
  { label: 'Services', href: '/services' },
  { label: 'About', href: '/about' },
  { label: 'Users', href: '/users' },
  { label: 'Notes', href: '/notes' },
  { label: 'Contact', href: '/contact' }
];

const services = [
  {
    id: 'managed-soc',
    icon: 'i-radar',
    title: 'Managed SOC',
    short: 'Round-the-clock monitoring, detection, and response from our elite security operations center.',
    detail: 'Our analysts and AI-driven detection platform watch your environment 24/7/365. We correlate signals across endpoints, networks, identities, and cloud workloads so real threats are caught in minutes, not months.',
    points: ['24/7 monitoring & alert triage', 'Threat intelligence enrichment', 'Containment playbooks', 'Monthly risk reporting']
  },
  {
    id: 'penetration-testing',
    icon: 'i-target',
    title: 'Penetration Testing',
    short: 'Adversary-style testing that finds the weaknesses before attackers do.',
    detail: 'Certified ethical hackers simulate real-world attacks against your applications, networks, cloud infrastructure, and even your people. You get a prioritized remediation roadmap, not just a stack of findings.',
    points: ['Web & mobile app testing', 'Network & cloud assessments', 'Social engineering simulations', 'Executive-ready reporting']
  },
  {
    id: 'incident-response',
    icon: 'i-alert',
    title: 'Incident Response',
    short: 'Immediate expert help when every minute counts.',
    detail: 'Our incident responders are on call around the clock. We contain the threat, eradicate attacker access, restore operations, and guide you through notification requirements with clear, calm communication.',
    points: ['1-hour emergency response SLA', 'Forensics & root cause analysis', 'Ransomware negotiation support', 'Post-incident hardening plan']
  },
  {
    id: 'cloud-security',
    icon: 'i-cloud',
    title: 'Cloud Security',
    short: 'Secure your cloud footprint from build to runtime.',
    detail: 'We assess and harden AWS, Azure, and Google Cloud environments, implement identity controls, and automate guardrails in your CI/CD pipeline so security scales with your development velocity.',
    points: ['Cloud posture assessments', 'IAM & access reviews', 'Infrastructure-as-code scanning', 'Kubernetes & container security']
  },
  {
    id: 'compliance',
    icon: 'i-check-badge',
    title: 'Compliance & Audit',
    short: 'Turn complex frameworks into a clear, achievable path.',
    detail: 'From SOC 2 and ISO 27001 to HIPAA, PCI DSS, and GDPR, we map your current posture, build the controls you need, and prepare your team for a successful audit without slowing the business down.',
    points: ['Readiness & gap assessments', 'Policy & control development', 'Evidence collection support', 'Auditor liaison']
  },
  {
    id: 'training',
    icon: 'i-users',
    title: 'Security Awareness',
    short: 'Build a human firewall through engaging, practical training.',
    detail: 'Your people are your first line of defense. Our programs combine short, role-based training with realistic phishing simulations and measurable reporting so security becomes a habit, not a chore.',
    points: ['Phishing simulations', 'Role-based microlearning', 'Executive & developer tracks', 'Metrics that show progress']
  }
];

const stats = [
  { value: '500+', label: 'Organizations protected' },
  { value: '99.9%', label: 'Threat detection rate' },
  { value: '< 15 min', label: 'Average response time' },
  { value: '40+', label: 'Certified analysts' }
];

const testimonials = [
  {
    quote: 'Aegis found a critical exposure in our cloud environment that two previous vendors missed. Their report was clear, actionable, and genuinely helped us mature our program.',
    name: 'Sarah Mitchell',
    role: 'CISO, Northwind Financial',
    initials: 'SM'
  },
  {
    quote: 'When we were hit with ransomware, their team was on a call within the hour. Their calm, methodical response got us back online in days, not weeks.',
    name: 'James Okafor',
    role: 'VP Engineering, Meridian Health',
    initials: 'JO'
  },
  {
    quote: 'The SOC service gives our small team the capabilities of a enterprise security program. The reporting is excellent and the analysts are genuinely invested in our safety.',
    name: 'Elena Rodriguez',
    role: 'Head of IT, Brightline Labs',
    initials: 'ER'
  }
];

const values = [
  {
    icon: 'i-shield-check',
    title: 'Defense first',
    text: 'We assume breach and design every control with resilience in mind. Prevention is ideal, but preparation is what protects you.'
  },
  {
    icon: 'i-eye',
    title: 'Radical clarity',
    text: 'No fear-mongering, no jargon. We translate complex risk into plain language and clear decisions you can act on.'
  },
  {
    icon: 'i-heart',
    title: 'Human impact',
    text: 'Behind every alert is a person and a business. We treat your team with empathy and your uptime as our own.'
  },
  {
    icon: 'i-trending',
    title: 'Always improving',
    text: 'The threat landscape never stands still. Neither do we. Our playbooks evolve with every incident and every new tactic.'
  }
];

const certifications = ['CISSP', 'OSCP', 'CEH', 'GCIH', 'CISM', 'AWS Security', 'Azure Security', 'SOC 2 Certified'];

const process = [
  { step: '01', title: 'Discover', text: 'We map your environment, risks, and business goals to understand what truly needs protecting.' },
  { step: '02', title: 'Assess', text: 'Our specialists test, analyze, and prioritize the gaps that matter most to your organization.' },
  { step: '03', title: 'Implement', text: 'We deploy controls and work alongside your team to close gaps without disrupting operations.' },
  { step: '04', title: 'Defend', text: 'Continuous monitoring, testing, and improvement keep your defenses ahead of emerging threats.' }
];

module.exports = { company, nav, services, stats, testimonials, values, certifications, process };
