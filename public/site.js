window.bindSite=()=>{const theme=document.querySelector('[data-theme-button]'); if(theme) theme.onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.setItem('ds-theme',t)}catch{}}; const menu=document.querySelector('[data-menu]');if(menu)menu.onclick=()=>{const open=document.getElementById('nav').classList.toggle('open');menu.setAttribute('aria-expanded',String(open))};const input=document.querySelector('[data-search-input]');if(input){let category='all';const buttons=[...document.querySelectorAll('[data-filter]')];function update(){let n=0;document.querySelectorAll('[data-entry]').forEach(el=>{const visible=(category==='all'||el.dataset.kind===category)&&el.dataset.search.includes(input.value.toLowerCase().trim());el.hidden=!visible;if(visible)n++});document.querySelector('[data-count]').textContent=n+' publication'+(n===1?'':'s');document.querySelector('[data-empty]').hidden=n!==0}buttons.forEach(b=>b.onclick=()=>{category=b.dataset.filter;buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));update()});input.oninput=update;update()}document.querySelectorAll("[data-feed]").forEach(refreshPublications)};try{document.documentElement.dataset.theme=localStorage.getItem('ds-theme')||'light'}catch{document.documentElement.dataset.theme='light'}
async function refreshPublications(container) {
  const example = container.firstElementChild;
  if (!example || location.protocol === 'file:') return;
  try {
    const response = await fetch('/api/' + container.dataset.feed);
    if (!response.ok) return;
    const items = await response.json();
    const limit = Number(container.dataset.limit) || items.length;
    const rows = items.slice(0, limit).map(item => {
      const row = example.cloneNode(true);
      const report = item.labels.includes('Equity Research Reports');
      const type = report ? 'report' : item.labels.some(label => /\\bnotes?\\b/i.test(label)) ? 'note' : 'article';
      const category = item.labels.find(label => label !== 'Equity Research Reports') || (report ? 'Equity research' : 'Igniting Sparks');
      const summary = item.summary.replace(/\\s+/g, ' ').trim();
      const displayDate = new Date(item.date + 'T12:00:00Z').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
      row.hidden = false;
      row.dataset.kind = type;
      row.dataset.search = [item.title, ...item.labels, summary].join(' ').toLowerCase();
      row.querySelector('.tag').textContent = row.matches('.pub-row') ? category + ' · ' + type : category;
      row.querySelector('h3 a').textContent = item.title;
      row.querySelector('p').textContent = summary.length > 160 ? summary.slice(0, 157).trimEnd() + '…' : summary;
      const date = row.querySelector('time, .pub-date');
      date.textContent = displayDate;
      if (date.matches('time')) date.dateTime = item.date;
      row.querySelectorAll('a').forEach(link => {
        link.href = item.url;
        if (link.hasAttribute('aria-label')) link.setAttribute('aria-label', 'Read ' + item.title);
      });
      return row;
    });
    if (!container.isConnected) return;
    container.replaceChildren(...rows);
    document.querySelector('[data-search-input]')?.dispatchEvent(new Event('input'));
  } catch {
    // Keep the static publications accessible while the feed is unavailable.
  }
}
window.bindSite();
