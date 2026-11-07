const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const {routes,renderPage,siteOrigin,sitemap,robots,catalogueScript}=require('./site-html.cjs');
const root=path.resolve(__dirname,'..');execFileSync(process.execPath,[path.join(__dirname,'verify-assets.cjs')],{stdio:'inherit'});
const out=path.join(root,'dist');
fs.rmSync(out,{recursive:true,force:true});
fs.mkdirSync(out,{recursive:true});
for(const name of ['styles.css','app.js','media.js','routes.js','assets'])fs.cpSync(path.join(root,'prototype',name),path.join(out,name),{recursive:true});
fs.writeFileSync(path.join(out,'data.js'),catalogueScript);

function writePage(routePath, fileName) {
 const route = routes.resolve(new URL(routePath,'https://build.invalid'));
 const dir = path.join(out,fileName ? '' : routePath);
 fs.mkdirSync(dir,{recursive:true});
 fs.writeFileSync(path.join(dir,fileName || 'index.html'),renderPage(route));
}
for (const routePath of routes.allPaths) writePage(routePath);
writePage('/404.html','404.html');
fs.writeFileSync(path.join(out,'robots.txt'),robots());
if (siteOrigin) fs.writeFileSync(path.join(out,'sitemap.xml'),sitemap());
console.log(`Static frontend built in dist/ with ${routes.allPaths.length} routes.`);
