// Local design preview. No API, submissions, or database.
const http=require('http'),fs=require('fs'),path=require('path');
const {routes,renderPage,siteOrigin,sitemap,robots,catalogueScript}=require('../scripts/site-html.cjs');
const root=__dirname;
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.json':'application/json; charset=utf-8','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8'};
http.createServer((req,res)=>{
 if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);res.end();return}
 let url,pathname;
 try{url=new URL(req.url,'http://localhost');pathname=decodeURIComponent(url.pathname)}catch{res.writeHead(400);res.end();return}
 function send(status,type,body){
  res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
  res.end(req.method==='HEAD'?undefined:body);
 }
 if(pathname==='/robots.txt'){send(200,types['.txt'],robots());return}
 if(pathname==='/sitemap.xml'&&siteOrigin){send(200,'application/xml; charset=utf-8',sitemap());return}
 if(pathname==='/data.js'){send(200,types['.js'],catalogueScript);return}
 const route=routes.resolve(url);
 if(route.redirect){res.writeHead(308,{Location:route.redirect});res.end();return}
 if(route.view!=='missing'){send(200,types['.html'],renderPage(route));return}
 const isAsset=pathname.startsWith('/assets/')||['/styles.css','/app.js','/media.js','/routes.js'].includes(pathname);
 if(!isAsset){send(404,types['.html'],renderPage(route));return}
 const file=path.resolve(root,'.'+pathname);
 if(pathname.startsWith('/assets/')&&!file.startsWith(path.join(root,'assets')+path.sep)){res.writeHead(403);res.end();return}
 fs.readFile(file,(err,data)=>{if(err){send(404,types['.txt'],'Not found');return}send(200,types[path.extname(file)]||'application/octet-stream',data)});
}).listen(Number(process.env.PORT||4173),process.env.HOST||'127.0.0.1',()=>console.log(`Vriksha design preview: http://${process.env.HOST||'127.0.0.1'}:${process.env.PORT||4173}`));
