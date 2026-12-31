export const links={blog:'https://ignitingsparkswithdevansh.blogspot.com/',research:'https://ignitingsparkswithdevansh.blogspot.com/search/label/Equity%20Research%20Reports',newsletter:'https://cadevanshsingla.substack.com/',linkedin:'https://linkedin.com/in/devanshsingla/',github:'https://github.com/singladevansh',email:'mailto:cadevanshsingla@gmail.com',desk:'https://singladevansh.github.io/equityresearchdesk/',original:'https://singladevansh.github.io/portfolio/'};
export const nav=[['home','Home'],['about','About'],['investments','Investments'],['research','Research'],['writing','Writing'],['projects','Projects'],['newsletter','Newsletter']];
const post=(title,date,category,path,summary,type)=>({title,date,category,url:links.blog+path,summary,type});
export const posts=[
post('Tata Sons Listing — rethinking the provisions?','2026-09-30','Corporate finance','2026/09/tata-sons-listing-rethinking-provisions.html','The regulatory framework behind the listing debate and the interests of different shareholders.','article'),
post('From importer to exporter: India’s smartphone manufacturing story','2026-09-27','Industry & policy','2026/09/from-importer-to-exporter-indias.html','An examination of the evolution of domestic manufacturing and the electronics value chain.','article'),
post('Guesstimating Blinkit’s future','2026-09-02','Business analysis','2026/09/guesstimating-blinkits-future.html','A look at the growth assumptions and market sizing behind quick commerce.','article'),
post('Ather Energy Revisited','2026-08-01','Electric mobility','2026/08/ather-energy-revisited.html','Revisiting the company’s growth, service network and opportunities in electric two-wheelers.','note'),
post('Salzer Electronics Limited','2024-08-03','Electrical equipment','2024/08/salzer-electronics-limited-energetic.html','An archived company research report covering business fundamentals and valuation.','report'),
post('Cellecor Gadgets Limited','2024-01-02','Consumer electronics','2024/01/cellecor-gadgets-limited.html','A historical assessment of business growth and discounted cash flow valuation.','report'),
post('Omfurn India Limited','2023-12-13','Manufacturing','2023/12/nse-emerge-and-omfurn-india-limited.html','A concise research report on the listed furniture manufacturing business.','report')];
export const research=posts.filter(x=>x.type==='report');
