const fs = require('node:fs');
const path = require('node:path');
const {createVrikshaRoutes,vrikshaHeadTags} = require('../prototype/routes.js');
const {homeFeatureId,productImage} = require('../prototype/media.js');
const catalogue = require('./read-catalogue.cjs');

const source = path.join(__dirname,'../prototype');
const routes = createVrikshaRoutes(catalogue);
const homeFeature = catalogue.products.find(product=>product.id===homeFeatureId);
const browserProducts = catalogue.products.map(({id,title,img,zoomImg,categorySlug,subcategorySlug})=>({
 id,title,img,categorySlug,
 ...(zoomImg ? {zoomImg} : {}),
 ...(subcategorySlug ? {subcategorySlug} : {})
}));
const catalogueScript = 'window.VRIKSHA_DATA = '+JSON.stringify({...catalogue,products:browserProducts})+';\n';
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

function renderPage(route,assetVersions) {
 const metadata = routes.metadata(route,route.redirect ? '' : siteOrigin);
 const tags = vrikshaHeadTags(metadata).map(([tag,attrs])=>{
  const attributes = Object.entries(attrs).map(([name,value])=>`${name}="${escape(value)}"`).join(' ');
  return `<${tag} data-page-meta ${attributes}>`;
 });
 const featured = route.product || (route.view==='home' ? homeFeature : null);
 const image = featured ? productImage(featured,route.product?'detail':'hero') : null;
 const preload = image ? `<link rel="preload" as="image" imagesrcset="${escape(image.srcset)}" imagesizes="${escape(image.sizes)}" fetchpriority="high">` : '';
 const html = template.replace('content="" data-site-origin',()=>`content="${escape(siteOrigin)}" data-site-origin`)
  .replace(/<title>.*?<\/title>/,()=>`<title>${escape(metadata.title)}</title>`)
  .replace('<!-- featured image preload -->',()=>preload)
  .replace(/<!-- page metadata -->[\s\S]*?<!-- end page metadata -->/,()=>tags.join('\n  '));
 if (!assetVersions) return html;
 return html.replace(/(src|href)="([^"]+)"/g,(attribute,name,url)=>{
  const version = assetVersions.get(url);
  return version ? `${name}="${url}?v=${version}"` : attribute;
 });
}

function sitemap() {
 const urls = routes.publicPaths.map(path=>`  <url><loc>${escape(siteOrigin+path)}</loc></url>`).join('\n');
 return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

function robots() {
 return 'User-agent: *\nDisallow:\n'+(siteOrigin ? `Sitemap: ${siteOrigin}/sitemap.xml\n` : '');
}

module.exports = {routes,renderPage,siteOrigin,sitemap,robots,catalogueScript};
