/* ===== PAGE SWITCHING ===== */
let currentPage = null;

function switchPage(pageId) {
  if (pageId === currentPage) return;

  const oldPage = document.querySelector(`.page.active`);
  const newPage = document.querySelector(`.page[data-page="${pageId}"]`);
  const newBtn = document.querySelector(`.nav-btn[data-page="${pageId}"]`);

  if (!newPage) return;

  if (oldPage) oldPage.classList.remove('active');

  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  if (newBtn) newBtn.classList.add('active');

  newPage.classList.add('active');
  currentPage = pageId;

  if (pageId === 'skills') animateAllSkillBars();
  if (pageId === 'education') animateTimeline();
}

/* ===== PROFILE ===== */
function renderProfile(config) {
  const el = document.getElementById('profile-content');
  const initials = config.name.split(' ').map(w => w[0]).join('').toUpperCase();
  el.innerHTML = `
    <div class="profile-header">
      <div class="avatar-wrapper">
        <div class="avatar-ring"></div>
        <div class="avatar-ring-pulse"></div>
        <div class="avatar">
          ${config.avatar ? `<img src="${config.avatar}" alt="${config.name}">` : initials}
        </div>
      </div>
      <h1>${config.name}</h1>
      <div class="title-wrapper">
        <span class="typed-text"></span><span class="typed-cursor"></span>
      </div>
      ${config.bio ? `<p class="bio-text">${config.bio}</p>` : ''}
      <div class="profile-divider"></div>
    </div>
    <div class="contact-grid">
      ${config.email ? `
        <a href="mailto:${config.email}" class="contact-item">
          ${mailIcon()} <span>${config.email}</span>
        </a>
      ` : ''}
      ${config.location ? `
        <span class="contact-item">${pinIcon()} <span>${config.location}</span></span>
      ` : ''}
      ${config.socialLinks?.linkedin ? `
        <a href="${config.socialLinks.linkedin}" target="_blank" class="contact-item">
          ${linkIcon()} <span>LinkedIn</span>
        </a>
      ` : ''}
      ${config.socialLinks?.website ? `
        <a href="${config.socialLinks.website}" target="_blank" class="contact-item">
          ${linkIcon()} <span>Weboldal</span>
        </a>
      ` : ''}
    </div>
  `;

  startTypewriter(config.title);
}

/* ===== TYPEWRITER ===== */
function startTypewriter(text) {
  const el = document.querySelector('.typed-text');
  if (!el) return;
  el.textContent = '';
  let i = 0;
  const speed = 40;

  function type() {
    if (i < text.length) {
      el.textContent += text.charAt(i);
      i++;
      setTimeout(type, speed + Math.random() * 30);
    }
  }

  setTimeout(type, 500);
}

/* ===== SKILLS ===== */
function renderSkills(config) {
  const el = document.getElementById('skills-content');
  if (!config.skills || config.skills.length === 0) {
    el.innerHTML = '<p class="loading">Nincsenek skill-ek megadva.</p>';
    return;
  }
  el.innerHTML = config.skills.map(cat => `
    <div class="skill-category">
      <h3>${cat.category}</h3>
      ${cat.items.map(s => `
        <div class="skill-item">
          <span class="skill-name">${s.name}</span>
          <div class="skill-bar-track">
            <div class="skill-fill" data-target="${s.level}"></div>
          </div>
          <span class="skill-level">0</span>
        </div>
      `).join('')}
    </div>
  `).join('');
}

function animateAllSkillBars() {
  const items = document.querySelectorAll('#skills-content .skill-item');

  items.forEach((item, i) => {
    item.classList.remove('animate-in');
    item.style.animationDelay = `${i * 0.07}s`;
  });

  void document.body.offsetHeight;

  items.forEach((item, i) => {
    setTimeout(() => item.classList.add('animate-in'), i * 20);
  });

  document.querySelectorAll('#skills-content .skill-fill').forEach((bar, i) => {
    const target = parseInt(bar.dataset.target);
    const label = bar.closest('.skill-item').querySelector('.skill-level');

    setTimeout(() => {
      bar.style.setProperty('--target', target + '%');
      bar.classList.add('animate');

      if (label) {
        let current = 0;
        const step = Math.max(1, Math.floor(target / 35));
        const interval = setInterval(() => {
          current += step;
          if (current >= target) { current = target; clearInterval(interval); }
          label.textContent = current;
        }, 16);
      }
    }, i * 80 + 200);
  });
}

/* ===== EDUCATION (Timeline) ===== */
function renderEducation(config) {
  const el = document.getElementById('edu-content');
  if (!config.education || config.education.length === 0) {
    el.innerHTML = '<p class="loading">Nincsenek végzettségek megadva.</p>';
    return;
  }
  el.innerHTML = `
    <div class="timeline">
      <div class="timeline-line">
        <div class="timeline-line-progress" id="timeline-progress"></div>
      </div>
      ${config.education.map(edu => `
        <div class="timeline-item">
          <div class="timeline-dot">${hatIcon()}</div>
          <div class="timeline-card">
            <div class="timeline-year">${edu.year}</div>
            <h4>${edu.degree}</h4>
            <div class="timeline-meta">${edu.institution}</div>
            ${edu.description ? `<div class="timeline-desc">${edu.description}</div>` : ''}
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function animateTimeline() {
  const progress = document.getElementById('timeline-progress');
  if (!progress) return;
  progress.style.height = '100%';
}

/* ===== PROJECTS ===== */
function renderRepos(config) {
  const el = document.getElementById('repo-grid');
  const repos = config.repos || [];

  if (repos.length === 0) {
    el.innerHTML = '<p class="loading">Nincsenek projektek megadva.</p>';
    return;
  }

  el.innerHTML = repos.map(repo => `
    <a href="${repo.url}" target="_blank" class="repo-card" data-tilt>
      <h4>${repo.name}</h4>
      ${repo.description ? `<p>${repo.description}</p>` : '<p style="color:var(--text-dim)">Nincs leírás</p>'}
      <div class="repo-meta">
        ${repo.language ? `<span><span class="lang-dot" style="background:${getLangColor(repo.language)}"></span>${repo.language}</span>` : ''}
      </div>
    </a>
  `).join('');

  initTilt();
}

function getLangColor(lang) {
  const colors = {
    JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572A5',
    HTML: '#e34c26', CSS: '#563d7c', Java: '#b07219', Go: '#00ADD8',
    Rust: '#dea584', C: '#555555', 'C++': '#f34b7d', 'C#': '#178600',
    PHP: '#4F5D95', Ruby: '#701516', Swift: '#F05138', Kotlin: '#A97BFF',
    Dart: '#00B4AB', Shell: '#89e051', Dockerfile: '#384d54',
  };
  return colors[lang] || '#6b7280';
}

/* ===== 3D TILT ===== */
function initTilt() {
  document.querySelectorAll('[data-tilt]').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -6;
      const rotateY = ((x - centerX) / centerX) * 6;
      card.style.transform =
        `perspective(600px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

/* ===== NAVIGATION ===== */
function renderNav() {
  const nav = document.getElementById('nav');
  const items = [
    { page: 'profile', icon: userIcon(), label: 'Profil' },
    { page: 'skills', icon: codeIcon(), label: 'Skillek' },
    { page: 'education', icon: bookIcon(), label: 'Iskola' },
    { page: 'projects', icon: githubIcon(), label: 'GitHub' },
  ];
  nav.innerHTML = items.map(i =>
    `<button class="nav-btn" data-page="${i.page}">${i.icon} ${i.label}</button>`
  ).join('');
  nav.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => switchPage(btn.dataset.page));
  });
}

/* ===== INIT ===== */
function init() {
  renderNav();
  renderProfile(CONFIG);
  renderSkills(CONFIG);
  renderEducation(CONFIG);
  renderRepos(CONFIG);

  switchPage('profile');
}

document.addEventListener('DOMContentLoaded', init);

/* ===== SVG ICONS ===== */
function mailIcon() {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>';
}
function pinIcon() {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>';
}
function linkIcon() {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>';
}
function hatIcon() {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>';
}
function starIcon() {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
}
function forkIcon() {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><path d="M18 9v1a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V9"/><path d="M12 12v3"/></svg>';
}
function userIcon() {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
}
function codeIcon() {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>';
}
function bookIcon() {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/></svg>';
}
function githubIcon() {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>';
}
