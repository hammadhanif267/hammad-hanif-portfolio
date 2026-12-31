(() => {
  const $ = s => document.querySelector(s);
  const KEY = 'hammadPortfolioAdminDraftV2';
  const defaults = window.PORTFOLIO_DEFAULTS || { projects: [], profile: {} };
  let data = { projects: defaults.projects || [], profile: {} };
  let publishedData = null;
  const login = $('#loginView'), dash = $('#dashboardView'), modal = $('#projectModal');
  const escape = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clone = value => JSON.parse(JSON.stringify(value));
  const setStatus = (message, error = false) => { const el = $('#publishStatus'); if (el) { el.textContent = message; el.classList.toggle('error', error); } };
  async function api(payload) {
    const response = await fetch('/api/admin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || `Request failed (${response.status})`);
    return result;
  }
  async function loadPublished() {
    const response = await fetch('/portfolio-data.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('Could not load published portfolio data.');
    const current = await response.json();
    if (!Array.isArray(current.projects) || !current.profile || typeof current.profile !== 'object') throw new Error('Published portfolio data is invalid.');
    publishedData = clone(current);
    const draft = localStorage.getItem(KEY);
    data = draft ? JSON.parse(draft) : clone(current);
    if (!Array.isArray(data.projects) || !data.profile) data = clone(current);
  }
  function persistDraft() { localStorage.setItem(KEY, JSON.stringify(data)); render(); setStatus('Draft saved in this browser. Publish to update the live website.'); }
  function showDashboard() { login.classList.add('hidden'); dash.classList.remove('hidden'); render(); }
  function render() {
    const d = data;
    $('#projectCount').textContent = d.projects?.length || 0;
    $('#projectList').innerHTML = (d.projects || []).map(p => `<article class="project-row"><div class="project-thumb">${p.image ? `<img src="${escape(p.image)}" alt="">` : '<i class="fa-regular fa-image"></i>'}</div><div class="project-info"><b>${escape(p.title)}</b><span>${escape(p.category || p.type || 'Portfolio project')}</span></div><button class="row-action edit" data-edit="${escape(p.id)}" aria-label="Edit project"><i class="fa-solid fa-pen"></i></button><button class="row-action delete" data-delete="${escape(p.id)}" aria-label="Delete project"><i class="fa-solid fa-trash"></i></button></article>`).join('') || '<div class="empty">No projects yet. Add your first project.</div>';
    const f = $('#profileForm');
    ['eyebrow','headline','description','availability','email'].forEach(k => f.elements[k].value = d.profile?.[k] || '');
    $('#resumeStatus').textContent = d.profile?.resumeFileName ? `Current resume: ${d.profile.resumeFileName}` : 'Current resume: Hammad_Hanif_Resume.pdf';
  }
  function openTab(tab) { document.querySelectorAll('.tab-panel').forEach(x => x.classList.add('hidden')); $('#'+tab+'Tab').classList.remove('hidden'); document.querySelectorAll('.side-link').forEach(b => b.classList.toggle('active', b.dataset.tab === tab)); $('#pageTitle').textContent = tab === 'overview' ? 'Overview' : tab === 'projects' ? 'Projects' : 'Profile & CV'; }

  $('#loginForm').addEventListener('submit', async e => {
    e.preventDefault(); const button = e.currentTarget.querySelector('button'); button.disabled = true; $('#loginError').textContent = '';
    try { await api({ action: 'login', email: $('#loginEmail').value.trim(), password: $('#loginPassword').value }); await loadPublished(); showDashboard(); }
    catch (error) { $('#loginError').textContent = error.message; }
    finally { button.disabled = false; $('#loginPassword').value = ''; }
  });
  (async () => {
    try { const status = await api({ action: 'status' }); if (status.authenticated) { await loadPublished(); showDashboard(); } }
    catch (_) { /* show login screen */ }
  })();
  $('#logoutBtn').onclick = async () => { try { await api({ action: 'logout' }); } finally { localStorage.removeItem(KEY); location.reload(); } };
  document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => openTab(b.dataset.tab));
  document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => openTab(b.dataset.go));
  function openProject(p) { const f = $('#projectForm'); f.reset(); f.elements.id.value = p?.id || ''; ['title','description','category','type','url','image','imageAlt'].forEach(k => f.elements[k].value = p?.[k] || ''); f.elements.tags.value = (p?.tags || []).join(', '); $('#modalTitle').textContent = p ? 'Edit project' : 'Add project'; modal.classList.remove('hidden'); }
  $('#addProjectBtn').onclick = () => openProject();
  $('#closeModal').onclick = $('#cancelModal').onclick = () => modal.classList.add('hidden');
  modal.addEventListener('click', e => { if (e.target === modal) modal.classList.add('hidden'); });
  $('#projectList').addEventListener('click', e => {
    const edit = e.target.closest('[data-edit]'), del = e.target.closest('[data-delete]');
    if (edit) openProject(data.projects.find(p => p.id === edit.dataset.edit));
    if (del && confirm('Delete this project from your draft?')) { data.projects = data.projects.filter(p => p.id !== del.dataset.delete); persistDraft(); }
  });
  $('#projectForm').onsubmit = e => { e.preventDefault(); const f = e.currentTarget, id = f.elements.id.value || `project-${Date.now()}`;
    const p = { id, title: f.elements.title.value.trim(), description: f.elements.description.value.trim(), category: f.elements.category.value.trim(), type: f.elements.type.value.trim(), tags: f.elements.tags.value.split(',').map(x => x.trim()).filter(Boolean), url: f.elements.url.value.trim(), image: f.elements.image.value.trim(), imageAlt: f.elements.imageAlt.value.trim() };
    const idx = data.projects.findIndex(x => x.id === id); if (idx >= 0) data.projects[idx] = p; else data.projects.unshift(p); persistDraft(); modal.classList.add('hidden');
  };
  $('#profileForm').onsubmit = e => { e.preventDefault(); const f = e.currentTarget; data.profile = { ...(data.profile || {}), eyebrow: f.elements.eyebrow.value.trim(), headline: f.elements.headline.value.trim(), description: f.elements.description.value.trim(), availability: f.elements.availability.value.trim(), email: f.elements.email.value.trim() }; persistDraft(); alert('Profile changes saved as a draft. Click Publish Changes to update the live website.'); };
  $('#resumeFile').onchange = e => { const file = e.target.files[0]; if (!file) return; if (file.type !== 'application/pdf') { alert('Please choose a PDF file.'); e.target.value = ''; return; } if (file.size > 3 * 1024 * 1024) { alert('Please choose a PDF smaller than 3 MB.'); e.target.value = ''; return; }
    const reader = new FileReader(); reader.onload = () => { data.profile = { ...(data.profile || {}), resumeDataUrl: reader.result, resumeFileName: file.name }; persistDraft(); $('#resumeStatus').textContent = `Selected resume: ${file.name} (draft)`; }; reader.readAsDataURL(file);
  };
  $('#publishBtn').onclick = async () => {
    if (!confirm('Publish these changes to GitHub? Vercel will automatically deploy the update.')) return;
    const button = $('#publishBtn'); button.disabled = true; button.textContent = 'Publishing…'; setStatus('Sending your changes to GitHub…');
    try { const result = await api({ action: 'publish', data }); publishedData = clone(data); localStorage.removeItem(KEY); setStatus(result.message || 'Published successfully.'); alert('Published! Vercel will now deploy your updated portfolio.'); }
    catch (error) { setStatus(error.message, true); alert(error.message); }
    finally { button.disabled = false; button.innerHTML = '<i class="fa-solid fa-cloud-arrow-up"></i> Publish Changes'; }
  };
  $('#exportBtn').onclick = () => { const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'hammad-portfolio-backup.json'; a.click(); URL.revokeObjectURL(a.href); };
  $('#importFile').onchange = e => { const file = e.target.files[0]; if (!file) return; const r = new FileReader(); r.onload = () => { try { const d = JSON.parse(r.result); if (!Array.isArray(d.projects) || typeof d.profile !== 'object') throw Error(); data = d; persistDraft(); alert('Backup imported as a draft. Publish to make it live.'); } catch (_) { alert('This backup file is invalid.'); } }; r.readAsText(file); e.target.value = ''; };
  $('#resetBtn').onclick = () => { if (confirm('Discard all unpublished changes and reload the latest published portfolio content?')) { localStorage.removeItem(KEY); data = clone(publishedData || { projects: defaults.projects || [], profile: {} }); render(); setStatus('Draft discarded.'); } };
})();
