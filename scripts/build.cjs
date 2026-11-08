const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const {routes,renderPage,siteOrigin,sitemap,robots,catalogueScript}=require('./site-html.cjs');
const root=path.resolve(__dirname,'..');execFileSync(process.execPath,[path.join(__dirname,'verify-assets.cjs')],{stdio:'inherit'});
const out=path.join(root,'dist');
fs.rmSync(out,{recursive:true,force:true});
fs.mkdirSync(out,{recursive:true});
const assetVersions=new Map();
for(const name of ['styles.css','app.js','media.js','routes.js','data.js']){
 const content=name==='data.js'?catalogueScript:fs.readFileSync(path.join(root,'prototype',name));
 assetVersions.set('/'+name,createHash('sha256').update(content).digest('hex').slice(0,12));
 fs.writeFileSync(path.join(out,name),content);
}
fs.cpSync(path.join(root,'prototype','assets'),path.join(out,'assets'),{recursive:true});

function writePage(routePath, fileName) {
 const route = routes.resolve(new URL(routePath,'https://build.invalid'));
 const dir = path.join(out,fileName ? '' : routePath);
 fs.mkdirSync(dir,{recursive:true});
 fs.writeFileSync(path.join(dir,fileName || 'index.html'),renderPage(route,assetVersions));
}
for (const routePath of routes.allPaths) writePage(routePath);
writePage('/404.html','404.html');
fs.writeFileSync(path.join(out,'robots.txt'),robots());
if (siteOrigin) fs.writeFileSync(path.join(out,'sitemap.xml'),sitemap());
console.log(`Static frontend built in dist/ with ${routes.allPaths.length} routes.`);
