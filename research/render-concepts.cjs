const {chromium}=require('playwright');
const fs=require('fs');
const path=require('path');
const {pathToFileURL}=require('url');
const root=path.join(__dirname,'concepts');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHANNEL?{channel:process.env.PLAYWRIGHT_CHANNEL}:{})});
 const context=await browser.newContext({deviceScaleFactor:1,reducedMotion:'reduce'});
 const page=await context.newPage();
 const report=[];
 for(const [name,title,summary] of [
 ['heritage','Heritage Editorial','Warm ivory · Forest green · Expressive serif'],
 ['gallery','Contemporary Gallery','Pale stone · Charcoal · Photography and space'],
 ['catalog','Collection First','Prominent search · Compact feature · Immediate browsing']]){
  for(const [device,width,height] of [['desktop',1440,1440],['mobile',390,1120]]){
   await page.setViewportSize({width,height});
   await page.goto(pathToFileURL(path.join(root,name+'.html')).href,{waitUntil:'networkidle',timeout:60000});
   await page.evaluate(()=>document.fonts.ready);
   await page.screenshot({path:path.join(root,name+'-'+device+'.png')});
   report.push({name,device,...await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,brokenImages:[...document.images].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src)}))});
  }
  const board=`<!doctype html><html><head><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0;padding:36px 40px;background:#e9e8e3;color:#2d3530;font-family:Arial,sans-serif}.heading{display:flex;justify-content:space-between;align-items:end;margin-bottom:25px}.heading h1{font:400 34px Georgia;margin:0 0 8px}.heading p{font-size:13px;margin:0;color:#6b716c}.tag{font-size:11px;letter-spacing:1.5px}.frames{display:grid;grid-template-columns:1296px 351px;gap:28px;align-items:start}.label{font-size:10px;letter-spacing:1.5px;color:#626a63;margin:0 0 12px}.frames img{display:block;width:100%;box-shadow:0 4px 20px #00000009}.mobile img{border-radius:18px;border:5px solid #3c433c}.note{margin-top:20px;font-size:11px;color:#69716a}</style></head><body><div class="heading"><div><h1>${title}</h1><p>${summary}</p></div><div class="tag">VRIKSHA / DESIGN EXPLORATION</div></div><div class="frames"><div><div class="label">DESKTOP · 1440 PX</div><img src="${name}-desktop.png"></div><div class="mobile"><div class="label">MOBILE · 390 PX</div><img src="${name}-mobile.png"></div></div><div class="note">Existing Vriksha photography · Concept copy · All orders through WhatsApp</div></body></html>`;
  fs.writeFileSync(path.join(root,name+'-board.html'),board);
  await page.setViewportSize({width:1755,height:1240});
  await page.goto(pathToFileURL(path.join(root,name+'-board.html')).href,{waitUntil:'load'});
  await page.screenshot({path:path.join(root,name+'-board.png'),fullPage:true});
 }
 // Check narrow screens and sample local interactions.
 for(const name of ['heritage','gallery','catalog']){
  await page.setViewportSize({width:320,height:800});
  await page.goto(pathToFileURL(path.join(root,name+'.html')).href,{waitUntil:'load'});
  report.push({name,device:'narrow',...await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth}))});
  await page.locator('.add').first().click();
  if(await page.locator('.cart-count').textContent()!=='1')throw new Error('Cart preview failed');
 }
 fs.writeFileSync(path.join(root,'render-checks.json'),JSON.stringify(report,null,2));
 await browser.close();console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
