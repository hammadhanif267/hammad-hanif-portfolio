(() => {
  const $ = s => document.querySelector(s);
  const KEY = 'hammadPortfolioAdminDraftV3';
  const defaults = window.PORTFOLIO_DEFAULTS || { projects: [] };
  const seed = {
    projects: defaults.projects || [], profile: {
      name: 'Hammad Hanif', title: 'Full Stack Developer | React | Next.js | Node.js | Python | AI | WordPress',
      email: 'hamadhanif267@gmail.com', phone: '03017379199', location: 'A1 Block Johar Town, Lahore',
      github: 'https://github.com/hammadhanif267', linkedin: 'https://www.linkedin.com/in/hammadhanif-dev/', website: 'https://hammad-hanif-portfolio.vercel.app/',
      facebook: 'https://www.facebook.com/thehammaddev', instagram: 'https://www.instagram.com/thehammaddev/', whatsapp: '03191637629',
      summary: 'Full Stack Developer skilled in Next.js, React.js, Node.js, MongoDB, and Python, with experience building web apps, REST APIs, WordPress sites, and AI/ML projects.',
      eyebrow: 'FULL STACK DEVELOPER · NEXT.JS · PYTHON · AI', headline: 'I build scalable web applications.',
      description: "I'm Hammad Hanif, a Software Engineering graduate and Full Stack Developer. I build responsive business websites, web applications, REST APIs and practical AI products with modern technologies.",
      availability: 'Available for full-stack and WordPress projects.'
    },
    skills: [
      { category: 'Frontend', description: 'Responsive, accessible interfaces and production web applications built with modern JavaScript.', tags: ['Next.js','React.js','JavaScript','HTML5','CSS3','Tailwind','Bootstrap'] },
      { category: 'Backend', description: 'Server-side applications, REST APIs and secure integrations for full-stack products.', tags: ['Node.js','Express.js','REST APIs','Flask'] },
      { category: 'Databases', description: 'Reliable data layers and models for web, business and analytical applications.', tags: ['MongoDB','SQL','Data Models','CRUD'] },
      { category: 'AI & Machine Learning', description: 'Practical prediction, computer vision and language-model projects built with Python.', tags: ['TensorFlow','Keras','Scikit-learn','OpenCV','Hugging Face','LangChain'] },
      { category: 'WordPress', description: 'Responsive business websites using WordPress, Elementor and practical content systems.', tags: ['WordPress','Elementor','Business Sites'] },
      { category: 'Development Tools', description: 'Version control, API testing and dependable workflows for shipping projects.', tags: ['Git','GitHub','VS Code','Postman','Flask','Streamlit'] }
    ],
    experience: [{ role: 'Full Stack Developer Intern', company: 'Rehman Software House', location: 'Chichawatni', period: 'Feb 2021 – Apr 2023', description: 'Built responsive web apps (React/Next.js) and WordPress business websites; contributed to full-stack development and bug fixing.', tags: ['React.js','Next.js','Bug Fixing','WordPress','REST APIs'] }],
    education: [{ degree: 'BS Software Engineering', institution: 'University of Sahiwal', period: '2020 – 2024 · CGPA 3.18 / 4', description: 'Graduated from the University of Sahiwal with a broad foundation in software engineering, web development, databases and applied computing.' }],
    certifications: [{ name: 'AI & Data Science Specialization', issuer: 'Codanics', description: 'Focused training in artificial intelligence and data science.' }, { name: 'Azure AI-900', issuer: 'Microsoft', description: 'Microsoft Azure AI fundamentals.' }],
    languages: [{ name: 'English', level: 'Professional' }, { name: 'Urdu', level: 'Native' }]
  };
  let data = clone(seed), publishedData = null;
  const login = $('#loginView'), dash = $('#dashboardView'), modal = $('#projectModal');
  const escape = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function clone(value) { return JSON.parse(JSON.stringify(value)); }
  function toast(message, error = false) { const el = $('#toast'); el.textContent = message; el.classList.toggle('error', error); el.classList.add('show'); clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 4200); }
  const setStatus = (message, error = false) => { const el = $('#publishStatus'); el.textContent = message; el.classList.toggle('error', error); };
  function setBusy(on, message = 'Working…') { const el = $('#busyOverlay'); if (on) { el.querySelector('b').textContent = message; el.classList.add('show'); } else el.classList.remove('show'); }
  async function api(payload) {
    const response = await fetch('/api/admin', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || `Request failed (${response.status})`);
    return result;
  }
  function normalize(current) {
    const out = { ...clone(seed), ...current };
    out.profile = { ...clone(seed.profile), ...(current.profile || {}) };
    ['projects','skills','experience','education','certifications','languages'].forEach(k => { if (!Array.isArray(out[k])) out[k] = clone(seed[k]); });
    return out;
  }
  async function loadPublished() {
    const response = await fetch('/portfolio-data.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('Could not load published portfolio data. Please reload the page.');
    const current = await response.json();
    if (!Array.isArray(current.projects) || !current.profile || typeof current.profile !== 'object') throw new Error('Published portfolio data is invalid.');
    publishedData = normalize(current);
    const draft = localStorage.getItem(KEY);
    data = draft ? normalize(JSON.parse(draft)) : clone(publishedData);
  }
  function persistDraft(message = 'Draft saved in this browser. Publish to update the live website.') { localStorage.setItem(KEY, JSON.stringify(data)); render(); setStatus(message); }
  function showDashboard() { login.classList.add('hidden'); dash.classList.remove('hidden'); render(); }
  function render() {
    $('#projectCount').textContent = data.projects.length;
    $('#projectList').innerHTML = data.projects.map(p => `<article class="project-row"><div class="project-thumb">${p.image ? `<img src="${escape(p.image)}" alt="">` : '<i class="fa-regular fa-image"></i>'}</div><div class="project-info"><b>${escape(p.title)}</b><span>${escape(p.category || p.type || 'Portfolio project')}</span></div><button class="row-action edit" data-edit="${escape(p.id)}" aria-label="Edit project"><i class="fa-solid fa-pen"></i></button><button class="row-action delete" data-delete="${escape(p.id)}" aria-label="Delete project"><i class="fa-solid fa-trash"></i></button></article>`).join('') || '<div class="empty">No projects yet. Add your first project.</div>';
    const f = $('#cvForm'), p = data.profile;
    ['name','title','email','phone','location','github','linkedin','website','facebook','instagram','whatsapp','summary','eyebrow','headline','description','availability'].forEach(k => { f.elements[k].value = p[k] || ''; });
    f.elements.skillsText.value = data.skills.map(x => `${x.category} | ${x.description || ''} | ${(x.tags || []).join(', ')}`).join('\n');
    f.elements.experienceText.value = data.experience.map(x => `${x.role} | ${x.company} | ${x.location || ''} | ${x.period || ''} | ${x.description || ''} | ${(x.tags || []).join(', ')}`).join('\n');
    f.elements.educationText.value = data.education.map(x => `${x.degree} | ${x.institution} | ${x.period || ''} | ${x.description || ''}`).join('\n');
    f.elements.certificationsText.value = data.certifications.map(x => `${x.name} | ${x.issuer || ''} | ${x.description || ''}`).join('\n');
    f.elements.languagesText.value = data.languages.map(x => `${x.name} | ${x.level || ''}`).join('\n');
    if ($('#resumeStatus')) $('#resumeStatus').textContent = data.profile.resumeUploadedAt ? `Last uploaded: ${data.profile.resumeUploadedAt}` : 'Existing PDF: Hammad_Hanif_Resume.pdf';
    $('#cvProjectSummary').innerHTML = data.projects.map(p => `<div><b>${escape(p.title)}</b><small>${escape(p.category || p.type || '')}</small></div>`).join('') || '<small>No projects added yet.</small>';
  }
  function openTab(tab) {
    document.querySelectorAll('.tab-panel').forEach(x => x.classList.add('hidden'));
    $('#'+tab+'Tab').classList.remove('hidden');
    document.querySelectorAll('.side-link').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    $('#pageTitle').textContent = tab === 'overview' ? 'Overview' : tab === 'projects' ? 'Projects' : 'CV & Skills';
  }
  $('#togglePassword').onclick = () => { const input = $('#loginPassword'), visible = input.type === 'password'; input.type = visible ? 'text' : 'password'; $('#togglePassword').innerHTML = `<i class="fa-solid fa-eye${visible ? '-slash' : ''}"></i>`; $('#togglePassword').setAttribute('aria-label', visible ? 'Hide password' : 'Show password'); };
  $('#loginForm').addEventListener('submit', async e => {
    e.preventDefault(); const button = e.currentTarget.querySelector('button[type="submit"]'); button.disabled = true; $('#loginError').textContent = '';
    try { setBusy(true, 'Signing you in…'); await api({ action: 'login', email: $('#loginEmail').value.trim(), password: $('#loginPassword').value }); await loadPublished(); showDashboard(); }
    catch (error) { $('#loginError').textContent = error.message; }
    finally { setBusy(false); button.disabled = false; $('#loginPassword').value = ''; }
  });
  (async () => { try { setBusy(true, 'Checking secure session…'); const status = await api({ action: 'status' }); if (status.authenticated) { await loadPublished(); showDashboard(); } } catch (error) { $('#loginError').textContent = error.message; } finally { setBusy(false); } })();
  $('#logoutBtn').onclick = async () => { try { await api({ action: 'logout' }); } finally { localStorage.removeItem(KEY); location.reload(); } };
  document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => openTab(b.dataset.tab));
  document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => openTab(b.dataset.go));
  document.querySelectorAll('[data-add-line]').forEach(button => button.addEventListener('click', () => { const field = $('#cvForm').elements[button.dataset.addLine]; const line = button.dataset.template || ''; field.value = field.value.trim() ? `${field.value.trim()}\n${line}` : line; field.focus(); field.setSelectionRange(field.value.length, field.value.length); }));
  function openProject(p) {
    const f = $('#projectForm'); f.reset(); f.elements.id.value = p?.id || '';
    ['title','description','category','type','url','image','imageAlt'].forEach(k => f.elements[k].value = p?.[k] || '');
    f.elements.tags.value = (p?.tags || []).join(', '); $('#modalTitle').textContent = p ? 'Edit project' : 'Add project';
    $('#imagePreview').innerHTML = p?.image ? `<img src="${escape(p.image)}" alt="Project image preview">` : '';
    modal.classList.remove('hidden');
  }
  $('#addProjectBtn').onclick = () => openProject();
  $('#closeModal').onclick = $('#cancelModal').onclick = () => modal.classList.add('hidden');
  modal.addEventListener('click', e => { if (e.target === modal) modal.classList.add('hidden'); });
  $('#projectList').addEventListener('click', e => {
    const edit = e.target.closest('[data-edit]'), del = e.target.closest('[data-delete]');
    if (edit) openProject(data.projects.find(p => p.id === edit.dataset.edit));
    if (del && confirm('Delete this project from your draft?')) { data.projects = data.projects.filter(p => p.id !== del.dataset.delete); persistDraft(); }
  });
  $('#projectImageFile').onchange = async e => {
    const file = e.target.files[0]; if (!file) return;
    if (file.size > 2.8 * 1024 * 1024) { toast('Please choose an image smaller than 2.8 MB.', true); e.target.value = ''; return; }
    try {
      setBusy(true, 'Uploading image to GitHub…'); const base64 = await fileToBase64(file);
      const result = await api({ action: 'uploadAsset', assetType: 'image', fileName: file.name.replace(/\.[^.]+$/, ''), mimeType: file.type, base64 });
      $('#projectForm').elements.image.value = result.path; $('#imagePreview').innerHTML = `<img src="${escape(result.path)}" alt="Project image preview">`;
      toast('Image uploaded to GitHub. Save the project, then Publish Changes.');
    } catch (error) { toast(error.message, true); }
    finally { setBusy(false); e.target.value = ''; }
  };
  $('#projectForm').onsubmit = e => {
    e.preventDefault(); const f = e.currentTarget, id = f.elements.id.value || `project-${Date.now()}`;
    const p = { id, title: f.elements.title.value.trim(), description: f.elements.description.value.trim(), category: f.elements.category.value.trim(), type: f.elements.type.value.trim(), tags: f.elements.tags.value.split(',').map(x => x.trim()).filter(Boolean), url: f.elements.url.value.trim(), image: f.elements.image.value.trim(), imageAlt: f.elements.imageAlt.value.trim() };
    const idx = data.projects.findIndex(x => x.id === id); if (idx >= 0) data.projects[idx] = p; else data.projects.unshift(p);
    persistDraft(); modal.classList.add('hidden'); toast('Project saved as a draft.');
  };
  const lines = (value, count) => value.split('\n').map(x => x.trim()).filter(Boolean).map(line => { const parts = line.split('|').map(x => x.trim()); if (parts.length < count) throw new Error(`Please use ${count} fields separated by | for every line.`); return parts; });
  $('#cvForm').onsubmit = e => {
    e.preventDefault(); const f = e.currentTarget;
    try {
      data.profile = { ...data.profile };
      ['name','title','email','phone','location','github','linkedin','website','facebook','instagram','whatsapp','summary','eyebrow','headline','description','availability'].forEach(k => data.profile[k] = f.elements[k].value.trim());
      data.skills = lines(f.elements.skillsText.value, 3).map(a => ({ category: a[0], description: a[1], tags: a[2].split(',').map(x => x.trim()).filter(Boolean) }));
      data.experience = lines(f.elements.experienceText.value, 6).map(a => ({ role:a[0], company:a[1], location:a[2], period:a[3], description:a[4], tags:a[5].split(',').map(x=>x.trim()).filter(Boolean) }));
      data.education = lines(f.elements.educationText.value, 4).map(a => ({ degree:a[0], institution:a[1], period:a[2], description:a[3] }));
      data.certifications = lines(f.elements.certificationsText.value, 3).map(a => ({ name:a[0], issuer:a[1], description:a[2] }));
      data.languages = lines(f.elements.languagesText.value, 2).map(a => ({ name:a[0], level:a[1] }));
      persistDraft('CV changes saved as a draft. Publish to update your website and printable CV.'); toast('CV changes saved as a draft.');
    } catch (error) { toast(error.message, true); }
  };
  function fileToBase64(file) { return new Promise((resolve, reject) => { const reader = new FileReader(); reader.onerror = () => reject(new Error('Could not read the selected file.')); reader.onload = () => resolve(String(reader.result).split(',')[1]); reader.readAsDataURL(file); }); }
  if ($('#resumeFile')) $('#resumeFile').onchange = async e => {
    const file = e.target.files[0]; if (!file) return;
    if (file.type !== 'application/pdf') { toast('Please select a PDF file.', true); e.target.value = ''; return; }
    if (file.size > 2.8 * 1024 * 1024) { toast('Please choose a PDF smaller than 2.8 MB.', true); e.target.value = ''; return; }
    try { setBusy(true, 'Uploading CV PDF to GitHub…'); const base64 = await fileToBase64(file); const result = await api({ action:'uploadAsset', assetType:'resume', fileName:file.name, mimeType:file.type, base64 }); data.profile.resumePdfPath = result.path; data.profile.resumeUploadedAt = new Date().toLocaleString(); persistDraft('CV PDF uploaded to GitHub. Publish your content changes when ready.'); $('#resumeStatus').textContent = `Uploaded: ${file.name} (GitHub file saved)`; toast('CV PDF uploaded. Your dynamic CV also uses the editable CV information.'); }
    catch (error) { toast(error.message, true); }
    finally { setBusy(false); e.target.value = ''; }
  };
  $('#publishBtn').onclick = async () => {
    if (!confirm('Publish all draft changes to GitHub? Vercel will automatically deploy the update.')) return;
    const button = $('#publishBtn'); button.disabled = true; button.innerHTML = '<span class="spinner tiny"></span> Publishing…'; setStatus('Sending your changes to GitHub…');
    try { const result = await api({ action: 'publish', data }); publishedData = clone(data); localStorage.removeItem(KEY); setStatus(result.message || 'Published successfully.'); toast('Published! Vercel is deploying your updated portfolio.'); }
    catch (error) { setStatus(error.message, true); toast(error.message, true); }
    finally { button.disabled = false; button.innerHTML = '<i class="fa-solid fa-cloud-arrow-up"></i> Publish Changes'; }
  };
  $('#exportBtn').onclick = () => { const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'hammad-portfolio-backup.json'; a.click(); URL.revokeObjectURL(a.href); };
  $('#importFile').onchange = e => { const file = e.target.files[0]; if (!file) return; const r = new FileReader(); r.onload = () => { try { const d = JSON.parse(r.result); if (!Array.isArray(d.projects) || typeof d.profile !== 'object') throw Error(); data = normalize(d); persistDraft(); toast('Backup imported as a draft.'); } catch (_) { toast('This backup file is invalid.', true); } }; r.readAsText(file); e.target.value = ''; };
  $('#resetBtn').onclick = () => { if (confirm('Discard all unpublished changes and reload the latest published portfolio content?')) { localStorage.removeItem(KEY); data = clone(publishedData || seed); render(); setStatus('Draft discarded.'); toast('Draft discarded.'); } };
})();
