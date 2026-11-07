const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {createVrikshaRoutes,vrikshaHeadTags} = require('../prototype/routes.js');

const source = path.join(__dirname,'../prototype');
const context = {window:{}};
vm.runInNewContext(fs.readFileSync(path.join(source,'data.js'),'utf8'),context);
const routes = createVrikshaRoutes(context.window.VRIKSHA_DATA);
const template = fs.readFileSync(path.join(source,'index.html'),'utf8');
const escape = value => value.replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const siteOrigin = getSiteOrigin();

function getSiteOrigin() {
 const value = process.env.SITE_ORIGIN?.trim();
 if (!value) return '';
 let url;
 try { url = new URL(value); } catch {}
 if (!url || url.protocol!=='https:' || url.href!==url.origin+'/' || /^(?:.*\.)?localhost$|^127\.|^\[::1\]$/i.test(url.hostname)) {
  throw new Error('SITE_ORIGIN must be a public HTTPS origin without a path, credentials, query or fragment.');
 }
 return url.origin;
}

function renderPage(route) {
 const metadata = routes.metadata(route,route.redirect ? '' : siteOrigin);
 const tags = vrikshaHeadTags(metadata).map(([tag,attrs])=>{
  const attributes = Object.entries(attrs).map(([name,value])=>`${name}="${escape(value)}"`).join(' ');
  return `<${tag} data-page-meta ${attributes}>`;
 });
 return template.replace('content="" data-site-origin',()=>`content="${escape(siteOrigin)}" data-site-origin`)
  .replace(/<title>.*?<\/title>/,()=>`<title>${escape(metadata.title)}</title>`)
  .replace(/<!-- page metadata -->[\s\S]*?<!-- end page metadata -->/,()=>tags.join('\n  '));
}

function sitemap() {
 const urls = routes.publicPaths.map(path=>`  <url><loc>${escape(siteOrigin+path)}</loc></url>`).join('\n');
 return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

function robots() {
 return 'User-agent: *\nDisallow:\n'+(siteOrigin ? `Sitemap: ${siteOrigin}/sitemap.xml\n` : '');
}

module.exports = {routes,renderPage,siteOrigin,sitemap,robots};
