/* Aegis Cyber — small, dependency-free interactions */
document.documentElement.classList.add('js-ready');

/* Sticky header shadow */
const header = document.getElementById('siteHeader');
const updateHeader = () => header && header.classList.toggle('is-scrolled', window.scrollY > 12);
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

/* Mobile navigation */
const toggle = document.getElementById('navToggle');
const nav = document.getElementById('mainNav');

const closeNav = () => {
  document.body.classList.remove('nav-open');
  toggle?.setAttribute('aria-expanded', 'false');
  toggle?.setAttribute('aria-label', 'Open menu');
};

toggle?.addEventListener('click', () => {
  const open = document.body.classList.toggle('nav-open');
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});

nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeNav));
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeNav(); });
window.addEventListener('resize', () => { if (window.innerWidth > 820) closeNav(); });

/* Scroll reveals */
document.querySelectorAll('.card-grid, .stats-grid, .process-list, .footer-grid').forEach((group) => {
  group.querySelectorAll(':scope > .reveal').forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index, 5) * 70}ms`;
  });
});

const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}

/* Accordion: keep only one FAQ open at a time */
document.querySelectorAll('.faq-item').forEach((item) => {
  item.addEventListener('toggle', () => {
    if (!item.open) return;
    document.querySelectorAll('.faq-item').forEach((other) => {
      if (other !== item) other.open = false;
    });
  });
});

/* Note composer: live preview and character count */
const noteTitle = document.getElementById('title');
const noteContent = document.getElementById('content');
const authorSelect = document.getElementById('authorId');

if (noteTitle && noteContent && authorSelect) {
  const previewTitle = document.getElementById('previewTitle');
  const previewContent = document.getElementById('previewContent');
  const previewPriority = document.getElementById('previewPriority');
  const previewAuthor = document.getElementById('previewAuthor');
  const previewRole = document.getElementById('previewRole');
  const previewAvatar = document.getElementById('previewAvatar');
  const charCount = document.getElementById('charCount');

  const getInitials = (name) => name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase() || 'TM';

  const updatePreview = () => {
    previewTitle.textContent = noteTitle.value.trim() || 'Your note title';
    previewContent.textContent = noteContent.value.trim() || 'Start writing and your note will appear here...';

    const priority = document.querySelector('input[name="priority"]:checked')?.value || 'medium';
    previewPriority.className = `priority-badge priority-${priority}`;
    previewPriority.innerHTML = `<span class="priority-dot"></span>${priority}`;

    const option = authorSelect.selectedOptions[0];
    const name = option?.dataset.name || 'Team member';
    previewAuthor.textContent = name;
    previewRole.textContent = option?.dataset.role || 'Author';
    previewAvatar.textContent = getInitials(name);

    charCount.textContent = `${noteContent.value.length.toLocaleString()} / 5,000 characters`;
  };

  [noteTitle, noteContent, authorSelect].forEach((element) => element.addEventListener('input', updatePreview));
  document.querySelectorAll('input[name="priority"]').forEach((radio) => radio.addEventListener('change', updatePreview));
  updatePreview();
}

/* User form: live directory preview */
const userName = document.getElementById('name');
const userEmail = document.getElementById('email');
const userRole = document.getElementById('role');

if (userName && userEmail && userRole) {
  const previewUserAvatar = document.getElementById('previewUserAvatar');
  const previewUserName = document.getElementById('previewUserName');
  const previewUserRole = document.getElementById('previewUserRole');
  const previewUserEmail = document.getElementById('previewUserEmail');

  const updateUserPreview = () => {
    const name = userName.value.trim() || 'New team member';
    const role = userRole.value.trim() || 'Analyst';
    const email = userEmail.value.trim();

    previewUserAvatar.textContent = name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase() || 'TM';
    previewUserName.textContent = name;
    previewUserRole.textContent = role;
    previewUserEmail.textContent = email || 'name@aegiscyber.com';
    previewUserEmail.href = email ? `mailto:${email}` : 'mailto:';
  };

  [userName, userEmail, userRole].forEach((element) => element.addEventListener('input', updateUserPreview));
  updateUserPreview();
}
