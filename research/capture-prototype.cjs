const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{pathToFileURL}=require('url');
const out=path.join(__dirname,'concepts','complete');
(async()=>{
 const browser=await chromium.launch({...(process.env.PLAYWRIGHT_CHANNEL?{channel:process.env.PLAYWRIGHT_CHANNEL}:{}),headless:true});
 const page=await browser.newPage({reducedMotion:'reduce'});const checks=[];
 for(const width of [320,390,768,1440]){
  await page.setViewportSize({width,height:1000});
  for(const route of ['story','gifting','contact']){
   await page.goto(`http://localhost:4173/#/${route}`,{waitUntil:'networkidle'});
   await page.waitForFunction(r=>document.title.startsWith(({story:'Our story',gifting:'Custom gifting',contact:'Visit & contact'})[r]),route);await page.waitForLoadState('networkidle');await page.evaluate(()=>document.fonts.ready);await page.locator('img[loading=\"eager\"]').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode().catch(()=>{}))));await page.evaluate(()=>scrollTo(0,0));
   const sizes=await page.evaluate(()=>({viewport:innerWidth,content:document.documentElement.scrollWidth,heroImageHeight:document.querySelector('.editorial-hero img')?.getBoundingClientRect().height}));
   assert.equal(sizes.content,width);if(width<760&&route==='story')assert.ok(sizes.heroImageHeight<300);
   checks.push({route,width,...sizes});
   if([390,1440].includes(width))await page.screenshot({path:path.join(out,`${route}-${width===390?'mobile':'desktop'}.png`)});
  }
 }
 const board=`<!doctype html><html><head><style>*{box-sizing:border-box}body{margin:0;padding:35px;background:#e9e8e3;color:#203e34;font-family:Arial,sans-serif}h1{font-weight:400;font-size:29px;margin:0 0 10px}p{font-size:13px;color:#56645a;margin:0 0 30px}.screens{display:grid;grid-template-columns:repeat(3,390px);gap:30px}h2{font-weight:400;font-size:16px;margin:0 0 15px}img{display:block;width:390px;border:4px solid #3d493f;border-radius:18px}.note{margin-top:25px;font-size:12px;color:#56645a}</style></head><body><h1>Vriksha · The rest of the studio</h1><p>Our Story · Custom Gifting · Visit & Contact</p><div class="screens">${[['story','Our Story'],['gifting','Custom Gifting'],['contact','Visit & Contact']].map(([r,t])=>`<section><h2>${t}</h2><img src="${r}-mobile.png"></section>`).join('')}</div><div class="note">Responsive interactive design prototype · Original studio and product imagery</div></body></html>`;
 fs.writeFileSync(path.join(out,'remaining-pages.html'),board);
 await page.setViewportSize({width:1300,height:1250});
 await page.goto(pathToFileURL(path.join(out,'remaining-pages.html')).href,{waitUntil:'load'});
 await page.screenshot({path:path.join(out,'remaining-pages.png'),fullPage:true});
 fs.writeFileSync(path.join(out,'responsive-image-checks.json'),JSON.stringify(checks,null,2));
 console.log('12 responsive image/layout checks passed. Remaining page board captured.');
 await browser.close();
})().catch(e=>{console.error(e);process.exitCode=1});
