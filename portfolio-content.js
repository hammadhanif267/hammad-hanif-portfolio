/* Public portfolio content loader. Published content is read from portfolio-data.json. */
(() => {
  const defaults = window.PORTFOLIO_DEFAULTS || { projects: [] };
  const KEY = 'hammadPortfolioContentV1';
  const escapeHtml = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const escapeAttr = escapeHtml;

  function apply(data) {
    data = data && typeof data === 'object' ? data : { projects: defaults.projects || [], profile: {} };
    window.PORTFOLIO_PUBLIC_DATA = data;
    const profile = data.profile || {};
    const setText = (selector, value) => { const el = document.querySelector(selector); if (el && value) el.textContent = value; };
    setText('.hero-eyebrow', profile.eyebrow);
    setText('.hero-content h1', profile.headline);
    setText('.hero-description', profile.description);
    const availability = document.querySelector('.hero-availability span:last-child');
    if (availability && profile.availability) availability.textContent = profile.availability;
    if (profile.email) document.querySelectorAll('a[href^="mailto:"]').forEach(a => { a.href = 'mailto:' + profile.email; });
    const resumeUrl = profile.resumeDataUrl || profile.resumeUrl || 'Hammad_Hanif_Resume.pdf';
    document.querySelectorAll('a[href$="Hammad_Hanif_Resume.pdf"], a[data-resume-link]').forEach(a => {
      a.href = resumeUrl;
      if (profile.resumeDataUrl) a.download = profile.resumeFileName || 'Resume.pdf';
    });
    if (Array.isArray(data.projects)) {
      const grid = document.querySelector('.projects-grid');
      if (grid) grid.innerHTML = data.projects.map((p, i) => `
        <article class="project-card" data-aos="fade-up" data-aos-delay="${Math.min(i * 100, 500)}">
          <div class="project-image"><img src="${escapeAttr(p.image || 'images/favicon.svg')}" alt="${escapeAttr(p.imageAlt || p.title || 'Project image')}" loading="lazy"><div class="project-category">${escapeHtml(p.category || '')}</div></div>
          <div class="project-content"><h3>${escapeHtml(p.title || '')}</h3><p>${escapeHtml(p.description || '')}</p>
            <div class="tags">${(p.tags || []).map(t => `<span>${escapeHtml(t)}</span>`).join('')}</div>
            <div class="project-footer"><span>${escapeHtml(p.type || '')}</span>${p.url ? `<a href="${escapeAttr(p.url)}" target="_blank" rel="noopener noreferrer">View Project <i class="fa-solid fa-arrow-up-right-from-square"></i></a>` : ''}</div>
          </div>
        </article>`).join('');
    }
  }

  fetch('/portfolio-data.json', { cache: 'no-store' })
    .then(r => { if (!r.ok) throw new Error('Published content unavailable'); return r.json(); })
    .then(apply)
    .catch(() => apply({ projects: defaults.projects || [], profile: {} }));
})();
