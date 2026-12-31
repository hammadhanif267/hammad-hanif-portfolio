(() => {
 const root=document.getElementById('resume');
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const list=a=>(a||[]).map(x=>`<li>${esc(x)}</li>`).join('');
 fetch('/portfolio-data.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Unable to load the latest CV.');return r.json();}).then(d=>{
  const p=d.profile||{}; const projects=d.projects||[];
  root.innerHTML=`<header class="resume-head"><h1>${esc(p.name||'Hammad Hanif')}</h1><div class="resume-title">${esc(p.title||'Full Stack Developer')}</div><div class="contact">${[p.email,p.phone,p.location,p.github,p.linkedin,p.website].filter(Boolean).map(esc).join('　|　')}</div></header>
  ${p.summary?`<section><h2>Summary</h2><p>${esc(p.summary)}</p></section>`:''}
  ${(d.education||[]).length||(d.certifications||[]).length?`<section><h2>Education & Certifications</h2>${(d.education||[]).map(x=>`<p><b>${esc(x.degree)}</b> — ${esc(x.institution)} — ${esc(x.period)}${x.description?`<br>${esc(x.description)}`:''}</p>`).join('')}${(d.certifications||[]).map(x=>`<p><b>${esc(x.name)}</b> — ${esc(x.issuer)}${x.description?`<br>${esc(x.description)}`:''}</p>`).join('')}</section>`:''}
  ${(d.skills||[]).length?`<section><h2>Technical Skills</h2>${(d.skills||[]).map(x=>`<p><b>${esc(x.category)}:</b> ${(x.tags||[]).map(esc).join(', ')}</p>`).join('')}</section>`:''}
  ${(d.experience||[]).length?`<section><h2>Experience</h2>${(d.experience||[]).map(x=>`<p><b>${esc(x.role)} — ${esc(x.company)}</b> — ${esc(x.location)} — ${esc(x.period)}<br>${esc(x.description)}${(x.tags||[]).length?`<br><span class="muted">${(x.tags||[]).map(esc).join(' · ')}</span>`:''}</p>`).join('')}</section>`:''}
  ${projects.length?`<section><h2>Projects</h2>${projects.map(x=>`<p><b>${esc(x.title)}:</b> ${esc(x.description)} <span class="muted">${esc(x.category||'')}</span></p>`).join('')}</section>`:''}
  ${(d.languages||[]).length?`<section><h2>Languages</h2><p>${(d.languages||[]).map(x=>`${esc(x.name)}: ${esc(x.level)}`).join('　|　')}</p></section>`:''}
  ${p.resumePdfPath?`<p class="pdf-copy"><a href="/${esc(p.resumePdfPath).replace(/^\/+/, '')}" target="_blank" rel="noopener">Open uploaded PDF copy</a></p>`:''}<footer>Updated from Hammad Hanif’s portfolio content · ${new Date().getFullYear()}</footer>`;
 }).catch(e=>{root.innerHTML=`<div class="resume-error"><h1>CV unavailable</h1><p>${esc(e.message)}</p><button onclick="location.reload()">Try again</button></div>`;});
})();
