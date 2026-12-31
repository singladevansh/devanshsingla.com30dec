export default function renderPage({page, a, ext, title, head, row, project, newsletter, emptyPortfolio, links, nav, posts, research, date, icon, portfolioMetrics, portfolioChart, holdingsTable, portfolioMethodology}) {
return title('Correspondence','Newsletter','Follow my research, commentary and writing through Substack.')+newsletter()+`<section class="section-gap"><h2>Newsletter archive</h2><p class="muted">Subscriptions and published editions are managed on Substack.</p>${ext(links.newsletter,'Visit publication')}</section>`;
}
