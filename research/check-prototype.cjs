const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const out=path.join(__dirname,'concepts','complete');fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHANNEL?{channel:process.env.PLAYWRIGHT_CHANNEL}:{})});
 const context=await browser.newContext({viewport:{width:390,height:1000},reducedMotion:'reduce'});
 const page=await context.newPage();const errors=[],checks=[];
 page.on('pageerror',e=>errors.push(e.message));
 async function go(route){await page.goto('http://localhost:4173/#/'+route,{waitUntil:'networkidle'});await page.reload({waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);await page.evaluate(()=>scrollTo(0,0))}
 async function pass(name,fn){await fn();checks.push({name,pass:true});console.log('PASS',name)}
 await go('browse');
 await pass('Complete catalogue; only initial batch rendered',async()=>{assert.equal(await page.evaluate(()=>VRIKSHA_DATA.products.length),330);assert.equal(await page.locator('.product-card').count(),24)});
 await pass('Load more preserves existing items',async()=>{await page.getByRole('button',{name:'Load more pieces'}).click();assert.equal(await page.locator('.product-card').count(),48)});
 await pass('Product → browser Back restores loaded list and scroll',async()=>{const first=page.locator('.product-card .image-link').nth(28);await first.scrollIntoViewIfNeeded();const before=await page.evaluate(()=>scrollY);await first.click();await page.waitForURL('**/#/product/**');await page.goBack();await page.waitForTimeout(400);assert.equal(await page.locator('.product-card').count(),48);assert.ok(Math.abs(await page.evaluate(()=>scrollY)-before)<60)});
 await go('browse');
 await pass('Filter dialog contains focus; Escape returns focus',async()=>{const button=page.getByRole('button',{name:'Filters',exact:true});await button.click();assert.equal(await page.locator('#filter-dialog').evaluate(d=>d.contains(document.activeElement)),true);await page.keyboard.press('Shift+Tab');assert.equal(await page.locator('#filter-dialog').evaluate(d=>d.contains(document.activeElement)),true);await page.keyboard.press('Escape');await page.waitForTimeout(100);assert.equal(await button.evaluate(b=>b===document.activeElement),true)});
 await pass('Collection and series filters apply accurately',async()=>{await page.getByRole('button',{name:'Filters',exact:true}).click();await page.locator('#filter-collection').selectOption('pooja-room-series');await page.locator('#filter-sub').selectOption('ashtalakshmi-series');await page.getByRole('button',{name:'Show pieces'}).click();await page.waitForURL('**/*sub=ashtalakshmi-series');assert.equal(await page.locator('.product-card').count(),8);assert.match(await page.locator('#result-count').textContent(),/8 pieces/)});
 await go('browse');
 await pass('Search and alphabetical sorting',async()=>{await page.locator('#mobile-query').fill('ganesha');await page.locator('.mobile-search button').click();await page.waitForURL('**/*q=ganesha');assert.ok(await page.locator('.product-card').count()>0);await page.locator('#sort-order').selectOption('az');await page.waitForURL('**/*sort=az');const titles=await page.locator('.product-title').allTextContents();assert.deepEqual(titles,[...titles].sort((a,b)=>a.localeCompare(b)))});
 await pass('Search empty state and clear action',async()=>{await page.locator('#mobile-query').fill('zzzz-no-piece');await page.locator('.mobile-search button').click();await page.waitForURL('**/*q=zzzz-no-piece');await page.getByRole('heading',{name:'No pieces found'}).waitFor();await page.getByRole('link',{name:'Clear search & filters'}).click();await page.waitForURL('**/#/browse');await page.waitForFunction(()=>document.querySelectorAll('.product-card').length===24);assert.equal(await page.locator('.product-card').count(),24)});
 await pass('Guest favourites persist',async()=>{await page.locator('.product-card .save').first().click();await go('saved');assert.equal(await page.locator('.product-card').count(),1);await page.reload({waitUntil:'networkidle'});assert.equal(await page.locator('.product-card').count(),1)});
 await pass('Add to cart persists across reload',async()=>{await page.locator('.product-price button').first().click();await go('cart');assert.equal(await page.locator('.cart-item').count(),1);await page.reload({waitUntil:'networkidle'});assert.equal(await page.locator('.cart-item').count(),1)});
 await pass('Quantities, notes and review message agree',async()=>{await page.locator('.cart-item [data-step="1"]').click();await page.locator('#cart-notes').fill('For a housewarming');await page.getByRole('button',{name:'Contact Sales ↗',exact:true}).click();const text=await page.locator('#enquiry-text').inputValue();assert.match(text,/Qty 2/);assert.match(text,/For a housewarming/);assert.match(await page.locator('#whatsapp-link').getAttribute('href'),/^https:\/\/wa\.me\/919940419286\?text=/);await page.keyboard.press('Escape')});
 await pass('Remove, empty cart and undo',async()=>{await page.locator('[data-action="remove"]').click();assert.equal(await page.getByRole('heading',{name:'Your cart is waiting'}).count(),1);await page.getByRole('button',{name:'Undo',exact:true}).click();assert.equal(await page.locator('.cart-item').count(),1)});
 await pass('Product zoom and direct enquiry',async()=>{await page.locator('.cart-item>a').click();await page.waitForURL('**/#/product/**');await page.locator('[data-action="zoom"]').click();assert.equal(await page.locator('#image-dialog').evaluate(d=>d.open),true);await page.keyboard.press('Escape');await page.locator('[data-action="enquire-product"]').click();assert.match(await page.locator('#enquiry-text').inputValue(),/Qty 1/);await page.keyboard.press('Escape')});
 await go('gifting');
 await pass('Gifting brief produces a reviewable WhatsApp draft',async()=>{await page.locator('#gift-quantity').fill('25');await page.locator('#gift-brief').fill('Personalised keepsakes for our wedding');await page.getByRole('button',{name:'Discuss with our studio'}).click();const text=await page.locator('#enquiry-text').inputValue();assert.match(text,/quantity: 25/);assert.match(text,/wedding/);await page.keyboard.press('Escape')});
 await pass('Skip link moves focus without changing route',async()=>{const hash=await page.evaluate(()=>location.hash);await page.locator('.skip-link').focus();await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>document.activeElement.id),'main');assert.equal(await page.evaluate(()=>location.hash),hash)});
 for(const width of [320,390,768,1440]){
  await page.setViewportSize({width,height:1000});
  for(const route of ['home','story','gifting','contact','saved','cart']){
   await go(route);const metrics=await page.evaluate(()=>({width:innerWidth,content:document.documentElement.scrollWidth,broken:[...document.images].filter(i=>i.getAttribute('src')&&i.complete&&!i.naturalWidth).map(i=>i.src)}));
   assert.ok(metrics.content<=width,`${route} overflow at ${width}: ${metrics.content}`);assert.deepEqual(metrics.broken,[],`${route} broken images`);
   checks.push({name:`${route} layout at ${width}px`,pass:true,...metrics});
   if([390,1440].includes(width)&&['home','story','gifting','contact'].includes(route))await page.screenshot({path:path.join(out,route+'-'+(width===390?'mobile':'desktop')+'.png'),fullPage:false});
  }
 }
 await page.setViewportSize({width:390,height:1000});await go('browse');await page.getByRole('button',{name:'Filters',exact:true}).click();await page.screenshot({path:path.join(out,'filters-mobile.png')});await page.keyboard.press('Escape');
 await go('browse?q=nothingmatches');await page.screenshot({path:path.join(out,'empty-search-mobile.png')});
 // Large carts must preserve the entire message via copy-and-paste fallback.
 await page.evaluate(()=>{localStorage.setItem('vriksha-design-v1',JSON.stringify({cart:Object.fromEntries(VRIKSHA_DATA.products.slice(0,40).map(p=>[p.id,1])),saved:[],notes:''}))});await go('cart');await page.reload({waitUntil:'networkidle'});await page.locator('[data-action="enquire-cart"]').click();assert.equal(await page.locator('#whatsapp-link').getAttribute('href'),'https://wa.me/919940419286');assert.match(await page.locator('#enquiry-text').inputValue(),/40\./);checks.push({name:'Large cart fallback retains full selection',pass:true});
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'checks.json'),JSON.stringify({checks,pageErrors:errors},null,2));
 console.log(`${checks.length} checks passed; no page errors.`);await browser.close();
})().catch(e=>{console.error(e);process.exitCode=1});
