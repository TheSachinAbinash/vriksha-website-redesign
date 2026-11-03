const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const root=path.join(__dirname,'concepts','round-two');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHANNEL?{channel:process.env.PLAYWRIGHT_CHANNEL}:{})});
 const page=await browser.newPage({deviceScaleFactor:1});
 const checks=[];
 for(const name of ['browse','product','cart']){
  for(const [device,width,height]of [['mobile',390,1200],['desktop',1440,1250],['narrow',320,900]]){
   await page.setViewportSize({width,height});
   await page.goto(pathToFileURL(path.join(root,name+'.html')).href,{waitUntil:'networkidle'});
   await page.evaluate(()=>document.fonts.ready);
   if(device!=='narrow')await page.screenshot({path:path.join(root,name+'-'+device+'.png')});
   checks.push({name,device,...await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,brokenImages:[...document.images].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src)}))});
  }
 }
 await page.setViewportSize({width:390,height:1200});
 await page.goto(pathToFileURL(path.join(root,'product.html')).href,{waitUntil:'load'});
 await page.locator('#add-cart').click();
 if(await page.locator('.cart-count').textContent()!=='1')throw new Error('Add preview failed');
 const board=`<!doctype html><html><head><style>*{box-sizing:border-box}body{margin:0;background:#e9e8e3;color:#203e34;padding:35px;font:14px Arial,sans-serif}h1{font-size:28px;font-weight:400;margin:0 0 10px}p{color:#56645a;font-size:13px;margin:0 0 28px}.screens{display:grid;grid-template-columns:repeat(3,390px);gap:30px}.screens h2{font-size:15px;font-weight:400;margin:0 0 14px}.screens img{display:block;width:390px;border:4px solid #3d493f;border-radius:20px}.caption{margin-top:25px;font-size:12px}</style></head><body><h1>Vriksha · Refined direction</h1><p>Collection First layout · Heritage colours · DM Sans typography</p><div class="screens"><section><h2>Browse & discover</h2><img src="browse-mobile.png"></section><section><h2>Explore a piece</h2><img src="product-mobile.png"></section><section><h2>Cart → Contact Sales</h2><img src="cart-mobile.png"></section></div><div class="caption">Design review samples · Existing product imagery · Pricing and specifications to be confirmed</div></body></html>`;
 fs.writeFileSync(path.join(root,'mobile-flow.html'),board);
 await page.setViewportSize({width:1300,height:1450});
 await page.goto(pathToFileURL(path.join(root,'mobile-flow.html')).href,{waitUntil:'load'});
 await page.screenshot({path:path.join(root,'mobile-flow.png'),fullPage:true});
 fs.writeFileSync(path.join(root,'render-checks.json'),JSON.stringify(checks,null,2));
 await browser.close();console.log(JSON.stringify(checks,null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
