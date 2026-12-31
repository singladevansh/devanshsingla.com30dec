const feedBase = 'https://ignitingsparkswithdevansh.blogspot.com/feeds/posts/summary';
const feeds = new Map([
  ['/api/writing', feedBase],
  ['/api/research', feedBase + '/-/Equity%20Research%20Reports']
]);

export default {
  async fetch(request, env) {
    const endpoint = feeds.get(new URL(request.url).pathname);
    if (!endpoint) return env.ASSETS.fetch(request);
    try {
      const response = await fetch(endpoint + '?alt=json&orderby=published&max-results=100', {
        cf: { cacheEverything: true, cacheTtlByStatus: { '200': 900, '400-599': 0 } }
      });
      if (!response.ok) throw new Error('Feed unavailable');
      const { feed } = await response.json();
      const items = (feed.entry || []).flatMap(entry => {
        const url = entry.link?.find(link => link.rel === 'alternate')?.href;
        if (!url || new URL(url).origin !== new URL(feedBase).origin) return [];
        return [{
          url, title: entry.title.$t, date: entry.published.$t.slice(0, 10),
          labels: (entry.category || []).map(label => label.term),
          summary: entry.summary?.$t || ''
        }];
      });
      return Response.json(items, { headers: { 'Cache-Control': 'public, max-age=300' } });
    } catch {
      return new Response('Feed unavailable', { status: 502 });
    }
  }
};
