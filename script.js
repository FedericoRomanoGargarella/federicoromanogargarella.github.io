const root = document.documentElement;
const header = document.querySelector('[data-header]');
const progress = document.querySelector('[data-scroll-progress]');
const navToggle = document.querySelector('[data-nav-toggle]');
const navMenu = document.querySelector('[data-nav-menu]');
const themeToggle = document.querySelector('[data-theme-toggle]');
const themeIcon = document.querySelector('[data-theme-icon]');
const copyButton = document.querySelector('[data-copy-email]');
const copyStatus = document.querySelector('[data-copy-status]');
const year = document.querySelector('[data-year]');
const email = 'federicoromanogargarella@gmail.com';

if (year) year.textContent = new Date().getFullYear();

function getStoredTheme() {
  try {
    return localStorage.getItem('frg-theme');
  } catch (error) {
    return null;
  }
}

function setStoredTheme(theme) {
  try {
    localStorage.setItem('frg-theme', theme);
  } catch (error) {
    // Theme preference still works for the current session when storage is unavailable.
  }
}

const storedTheme = getStoredTheme();
if (storedTheme) {
  root.dataset.theme = storedTheme;
} else if (window.matchMedia?.('(prefers-color-scheme: light)').matches) {
  root.dataset.theme = 'light';
}

function updateThemeIcon() {
  if (themeIcon) themeIcon.textContent = root.dataset.theme === 'light' ? '☾' : '☼';
}
updateThemeIcon();

themeToggle?.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  setStoredTheme(root.dataset.theme);
  updateThemeIcon();
});

function updateScrollUI() {
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const pct = maxScroll > 0 ? (scrollTop / maxScroll) * 100 : 0;
  if (progress) progress.style.width = `${pct}%`;
  header?.classList.toggle('is-scrolled', scrollTop > 12);
}

updateScrollUI();
window.addEventListener('scroll', updateScrollUI, { passive: true });

navToggle?.addEventListener('click', () => {
  const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
  navToggle.setAttribute('aria-expanded', String(!isOpen));
  navMenu?.classList.toggle('is-open', !isOpen);
  document.body.classList.toggle('menu-open', !isOpen);
});

navMenu?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navMenu.classList.remove('is-open');
    navToggle?.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
  });
});

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = entry.target.getAttribute('id');
      document.querySelectorAll('.nav-menu a').forEach((link) => {
        link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
      });
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  document.querySelectorAll('main section[id]').forEach((section) => sectionObserver.observe(section));
} else {
  document.querySelectorAll('.reveal').forEach((el) => el.classList.add('in-view'));
}

const filterButtons = document.querySelectorAll('[data-filter]');
const filterCards = document.querySelectorAll('[data-category]');
filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filterButtons.forEach((btn) => btn.classList.toggle('active', btn === button));
    filterCards.forEach((card) => {
      const categories = card.dataset.category?.split(' ') || [];
      const visible = filter === 'all' || categories.includes(filter);
      card.classList.toggle('is-hidden-by-filter', !visible);
    });
  });
});

copyButton?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(email);
    if (copyStatus) copyStatus.textContent = 'Email copied to clipboard.';
  } catch (error) {
    if (copyStatus) copyStatus.textContent = email;
  }
  window.setTimeout(() => {
    if (copyStatus) copyStatus.textContent = '';
  }, 3000);
});

document.querySelectorAll('.magnetic').forEach((element) => {
  element.addEventListener('mousemove', (event) => {
    const rect = element.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    element.style.transform = `translate(${x * 0.08}px, ${y * 0.12}px)`;
  });
  element.addEventListener('mouseleave', () => {
    element.style.transform = '';
  });
});
