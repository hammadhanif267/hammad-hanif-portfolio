/* Public portfolio content loader. All public content is read from portfolio-data.json. */
(() => {
  const defaults = window.PORTFOLIO_DEFAULTS || { projects: [] };
  const escapeHtml = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const tags = items => (items || []).map(t => `<span>${escapeHtml(t)}</span>`).join('');
  const iconFor = category => ({Frontend:'fa-brands fa-react',Backend:'fa-solid fa-server',Databases:'fa-solid fa-database','AI & Machine Learning':'fa-solid fa-brain',WordPress:'fa-brands fa-wordpress','Development Tools':'fa-brands fa-github'})[category] || 'fa-solid fa-code';
  function apply(data) {
    data = data && typeof data === 'object' ? data : { projects: defaults.projects || [], profile: {} };
    window.PORTFOLIO_PUBLIC_DATA = data;
    const profile = data.profile || {};
    const setText = (selector, value) => { const el = document.querySelector(selector); if (el && value) el.textContent = value; };
    setText('.hero-eyebrow', profile.eyebrow); setText('.hero-content h1', profile.headline); setText('.hero-description', profile.description);
    const availability = document.querySelector('.hero-availability span:last-child'); if (availability && profile.availability) availability.textContent = profile.availability;
    if (profile.email) document.querySelectorAll('a[href^="mailto:"]').forEach(a => { a.href = 'mailto:' + profile.email; });
    const socialTargets = [
      ['[aria-label="Facebook"]', profile.facebook],
      ['[aria-label="Instagram"]', profile.instagram],
      ['[aria-label="WhatsApp"]', profile.whatsapp ? `https://wa.me/${String(profile.whatsapp).replace(/\D/g,'').replace(/^0/, '92')}` : '']
    ];
    socialTargets.forEach(([selector, href]) => { const link = document.querySelector(`.social-links ${selector}`); if (link && href) link.href = href; });
    document.querySelectorAll('a[href$="Hammad_Hanif_Resume.pdf"], a[data-resume-link]').forEach(a => { a.href = 'resume.html'; a.removeAttribute('download'); });
    if (Array.isArray(data.projects)) {
      const grid = document.querySelector('.projects-grid');
      if (grid) grid.innerHTML = data.projects.map((p, i) => `<article class="project-card" data-aos="fade-up" data-aos-delay="${Math.min(i * 100, 500)}"><div class="project-image"><img src="${escapeHtml(p.image || 'images/favicon.svg')}" alt="${escapeHtml(p.imageAlt || p.title || 'Project image')}" loading="lazy"><div class="project-category">${escapeHtml(p.category || '')}</div></div><div class="project-content"><h3>${escapeHtml(p.title || '')}</h3><p>${escapeHtml(p.description || '')}</p><div class="tags">${tags(p.tags)}</div><div class="project-footer"><span>${escapeHtml(p.type || '')}</span>${p.url ? `<a href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer">View Project <i class="fa-solid fa-arrow-up-right-from-square"></i></a>` : ''}</div></div></article>`).join('');
    }
    if (Array.isArray(data.skills)) {
      const grid = document.querySelector('.skills-grid');
      if (grid) grid.innerHTML = data.skills.map((s, i) => `<article class="skill-card" data-aos="fade-up" data-aos-delay="${Math.min(i * 100, 500)}"><div class="skill-icon"><i class="${iconFor(s.category)}"></i></div><h3>${escapeHtml(s.category)}</h3><p>${escapeHtml(s.description)}</p><div class="tags">${tags(s.tags)}</div></article>`).join('');
    }
    const expGrid = document.querySelector('.experience-grid');
    if (expGrid && (data.experience || data.education || data.certifications)) {
      const cards = [];
      (data.experience || []).forEach((x, i) => cards.push(`<article class="experience-card ${i === 0 ? 'featured-experience' : ''}" data-aos="fade-up"><div class="experience-top"><div class="experience-icon"><i class="fa-solid fa-briefcase"></i></div><span class="experience-badge">Experience</span></div><div class="experience-period">${escapeHtml([x.period,x.location].filter(Boolean).join(' · '))}</div><h3>${escapeHtml(x.role)}${x.company ? ' — '+escapeHtml(x.company) : ''}</h3><p>${escapeHtml(x.description)}</p><div class="tags">${tags(x.tags)}</div><a class="experience-link" href="resume.html" target="_blank">View CV <i class="fa-solid fa-arrow-up-right-from-square"></i></a></article>`));
      (data.education || []).forEach(x => cards.push(`<article class="experience-card" data-aos="fade-up"><div class="experience-top"><div class="experience-icon"><i class="fa-solid fa-graduation-cap"></i></div><span class="experience-badge soft">Education</span></div><div class="experience-period">${escapeHtml(x.period)}</div><h3>${escapeHtml(x.degree)}</h3><p>${escapeHtml(x.description)}</p><div class="mentor-points"><span><i class="fa-solid fa-check"></i> ${escapeHtml(x.institution)}</span></div></article>`));
      (data.certifications || []).forEach(x => cards.push(`<article class="experience-card" data-aos="fade-up"><div class="experience-top"><div class="experience-icon"><i class="fa-solid fa-certificate"></i></div><span class="experience-badge soft">Certification</span></div><div class="experience-period">${escapeHtml(x.issuer)}</div><h3>${escapeHtml(x.name)}</h3><p>${escapeHtml(x.description)}</p></article>`));
      expGrid.innerHTML = cards.join('');
    }
    document.querySelectorAll('.site-loading').forEach(el => el.remove());
  }
  fetch('/portfolio-data.json', { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error('Published content unavailable'); return r.json(); }).then(apply).catch(() => apply({ ...defaults, profile: {} }));
})();
