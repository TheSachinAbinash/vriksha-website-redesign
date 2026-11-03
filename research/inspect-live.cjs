const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const out = path.join(__dirname, 'screenshots');
fs.mkdirSync(out, {recursive:true});
(async () => {
  const browser = await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHANNEL?{channel:process.env.PLAYWRIGHT_CHANNEL}:{})});
  const context = await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
  // Audit only: prevent analytics and other writes during inspection.
  await context.route('**/*',route => ['GET','HEAD'].includes(route.request().method()) ? route.continue() : route.abort());
  const page = await context.newPage();
  const report = [];
  page.on('pageerror',error=>report.push({error:error.message}));
  for (const [name,url,width] of [
    ['home-desktop','/',1440],['home-mobile','/',390],
    ['collection-mobile','/products/brass-idols-on-silk',390],
    ['products-mobile','/products',390],['contact-mobile','/contact',390]
  ]) {
    await page.setViewportSize({width,height:844});
    await page.goto('https://www.vriksha.co.in'+url,{waitUntil:'networkidle',timeout:45000});
    if (name.startsWith('home')) {
      for(let y=0;y<await page.evaluate(()=>document.body.scrollHeight);y+=700){
        await page.evaluate(y=>window.scrollTo(0,y),y);
        await page.waitForTimeout(120);
      }
      await page.waitForLoadState('networkidle');
      await page.evaluate(()=>window.scrollTo(0,0));
      await page.waitForTimeout(1500);
    }
    await page.screenshot({path:path.join(out,name+'.png'),fullPage:true});
    report.push({name,url,...await page.evaluate(()=>({
      title:document.title,bodyWidth:document.body.scrollWidth,viewport:innerWidth,
      headings:Array.from(document.querySelectorAll('h1,h2,h3')).map(e=>e.textContent),
      brokenImages:Array.from(document.images).filter(e=>e.complete&&!e.naturalWidth).map(e=>e.src),
      productCount:document.querySelectorAll('[class*=ProductGrid_productImg]').length,
      firstProductTop:document.querySelector('[class*=ProductGrid_productImg]')?.getBoundingClientRect().top
    }))});
    if(name==='home-mobile') {
      await page.getByRole('button',{name:'Open menu'}).click();
      await page.waitForTimeout(600);
      await page.screenshot({path:path.join(out,'menu-mobile.png')});
    }
    if(name==='collection-mobile') {
      await page.locator('[class*=ProductGrid_imgWrap]').first().click();
      await page.screenshot({path:path.join(out,'product-viewer-mobile.png')});
      report.push({name:'product-viewer',text:await page.getByRole('dialog').innerText(),buttons:await page.getByRole('dialog').getByRole('button').allTextContents()});
    }
    if(name==='contact-mobile') {
      await page.getByRole('button',{name:'Get in Touch'}).click();
      await page.screenshot({path:path.join(out,'contact-form-mobile.png')});
    }
  }
  const inventory = JSON.parse(fs.readFileSync(path.join(__dirname,'page-inventory.json'),'utf8'));
  const visited = new Set(report.map(r=>r.url));
  for (const item of inventory) {
    if(visited.has(item.route)) continue;
    const response = await page.goto('https://www.vriksha.co.in'+item.route,{waitUntil:'networkidle',timeout:45000});
    report.push({url:item.route,status:response.status(),...await page.evaluate(()=>({
      bodyWidth:document.body.scrollWidth,viewport:innerWidth,
      productCount:document.querySelectorAll('[class*=ProductGrid_productImg]').length,
      brokenImages:Array.from(document.images).filter(e=>e.complete&&!e.naturalWidth).map(e=>e.src)
    }))});
  }
  fs.writeFileSync(path.join(__dirname,'browser-audit.json'),JSON.stringify(report,null,2));
  await browser.close();
  console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
