import data from './portfolio.generated.mjs';
export const escapeHtml = v => String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>n==null?'—':`${n.toFixed(2)}%`;
export function portfolioMetrics(cls='portfolio-kpis'){
  return `<div class="${cls}">${[['Portfolio XIRR',data.xirr,'Annualised · supplied'],['Benchmark return',data.benchmarkReturn,'Cumulative over chart period'],['Maximum drawdown',data.drawdown,'Based on supplied observations']].map(([label,value,note])=>`<div><span>${label}</span><strong>${fmt(value)}</strong><small>${value==null?'Awaiting verified data':note}</small></div>`).join('')}</div>`;
}
export function portfolioChart(){
  const rows=data.performance;
  if(rows.length<2) return `<div class="home-chart-panel"><div class="chart-heading"><div><h3>Portfolio performance</h3><p class="small">Indexed portfolio and benchmark returns</p></div></div><div class="empty-chart"><div class="gridlines"></div><div class="empty-message"><span>Performance history</span><small>${rows.length?'Add another observation to display a chart.':'Portfolio data has not yet been published.'}</small></div></div></div>`;
  const series=rows.flatMap(r=>[r.portfolio,r.benchmark]);
  let min=Math.floor(Math.min(...series)/10)*10,max=Math.ceil(Math.max(...series)/10)*10;if(min===max){min-=10;max+=10;}
  const start=Date.parse(rows[0].date),end=Date.parse(rows.at(-1).date);
  const x=r=>49+(Date.parse(r.date)-start)/(end-start)*673;
  const y=v=>20+(max-v)/(max-min)*180;
  const path=k=>rows.map((r,i)=>`${i?'L':'M'}${x(r).toFixed(1)} ${y(r[k]).toFixed(1)}`).join(' ');
  const ticks=Array.from({length:5},(_,i)=>max-i*(max-min)/4);
  const labels=[...new Set([0,Math.floor((rows.length-1)/2),rows.length-1])].map(i=>{const r=rows[i];return `<text x="${x(r)}" y="222" text-anchor="${i===0?'start':i===rows.length-1?'end':'middle'}">${r.date}</text>`}).join('');
  return `<div class="home-chart-panel"><div class="chart-heading"><div><h3>Portfolio performance</h3><p class="small">Both series rebased to 100 · ${rows[0].date} to ${rows.at(-1).date}</p></div></div><div class="chart-legend"><span><i class="legend-line"></i> Portfolio</span><span><i class="legend-line benchmark"></i> ${escapeHtml(data.benchmarkName)}</span></div><svg class="performance-chart" viewBox="0 0 740 235" role="img" aria-label="Portfolio and benchmark indexed performance"><g class="chart-grid" stroke-width="1">${ticks.map(t=>`<path d="M49 ${y(t)}H722"/>`).join('')}<path d="M49 20V200"/></g><g class="chart-labels">${ticks.map(t=>`<text x="39" y="${y(t)+4}" text-anchor="end">${t.toFixed(1).replace(/\.0$/,'')}</text>`).join('')}${labels}</g><path class="chart-fill" d="${path('portfolio')} L722 200 L49 200 Z"/><path class="benchmark-path" d="${path('benchmark')}"/><path class="portfolio-path" d="${path('portfolio')}"/></svg><div class="chart-foot">Source: public portfolio workbook. Cash-flow-adjusted levels supplied by the portfolio owner.</div></div>`;
}
export function holdingsTable(){return `<div class="holdings-scroll"><table><thead><tr><th>Company</th><th>Sector</th><th class="number">Weight</th></tr></thead><tbody>${data.holdings.length?data.holdings.map(h=>`<tr><td>${escapeHtml(h.company)}${h.ticker?`<br><small>${escapeHtml(h.ticker)}</small>`:''}${h.rationale?`<br><small>${escapeHtml(h.rationale)}</small>`:''}</td><td>${escapeHtml(h.sector)}</td><td class="number">${fmt(h.weight)}</td></tr>`).join(''):'<tr><td colspan="3" class="muted">Holdings have not yet been published.</td></tr>'}</tbody></table></div>${data.holdingsAsOf?`<p class="small">Holdings as of ${data.holdingsAsOf}</p>`:''}`;}
export function portfolioMethodology(){return data.methodology?escapeHtml(data.methodology):'Benchmark selection, cash-flow treatment and performance calculation will be documented before publishing data.';}
