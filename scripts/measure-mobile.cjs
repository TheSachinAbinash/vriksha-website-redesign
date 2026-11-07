const {chromium} = require('playwright');
const {spawn} = require('node:child_process');
const {once} = require('node:events');

const origin = 'http://127.0.0.1:4176';
const routes = {
 home: '/?utm_source=instagram',
 catalogue: '/products/?utm_source=instagram',
 piece: '/pieces/brass-idols-on-gold-metal-art/1/?utm_source=instagram'
};

async function measure(browser,path) {
 const context = await browser.newContext({
  viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true
 });
 try {
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await cdp.send('Network.emulateNetworkConditions',{
   offline:false,latency:150,downloadThroughput:200000,uploadThroughput:93750
  });
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
  await page.addInitScript(()=>{
   window.metrics={lcp:0,cls:0};
   new PerformanceObserver(list=>{
    window.metrics.lcp=list.getEntries().at(-1).startTime;
   }).observe({type:'largest-contentful-paint',buffered:true});
   new PerformanceObserver(list=>{
    window.metrics.cls+=list.getEntries().filter(entry=>!entry.hadRecentInput).reduce((sum,entry)=>sum+entry.value,0);
   }).observe({type:'layout-shift',buffered:true});
  });
  await page.goto(origin+path,{waitUntil:'networkidle',timeout:60000});
  await page.locator('main h1').waitFor();
  return await page.evaluate(()=>{
   const images=performance.getEntriesByType('resource').filter(entry=>entry.initiatorType==='img'||(entry.initiatorType==='link'&&/\.webp$/.test(entry.name)));
   return {
    imageKiB:Math.round(images.reduce((sum,entry)=>sum+entry.transferSize,0)/1024),
    imageRequests:images.length,
    lcpMs:Math.round(window.metrics.lcp),
    layoutShift:Number(window.metrics.cls.toFixed(3))
   };
  });
 } finally {
  await context.close();
 }
}

async function main() {
 const server = spawn(process.execPath,['prototype/serve.cjs'],{env:{...process.env,PORT:'4176',HOST:'127.0.0.1'},stdio:['ignore','pipe','inherit']});
 let browser;
 try {
  await Promise.race([
   once(server.stdout,'data'),
   once(server,'exit').then(([code])=>{throw new Error('Preview exited with code '+code)})
  ]);
  browser=await chromium.launch();
  const runs=Number(process.argv[2]||3);
  if (!Number.isInteger(runs)||runs<1||runs%2===0) throw new Error('Provide a positive odd sample count.');
  for (const [name,path] of Object.entries(routes)) {
   const samples=[];
   for (let i=0;i<runs;i++) samples.push(await measure(browser,path));
   const median=Object.fromEntries(Object.keys(samples[0]).map(key=>[
    key,samples.map(sample=>sample[key]).sort((a,b)=>a-b)[Math.floor(runs/2)]
   ]));
   console.log(JSON.stringify({page:name,median,samples}));
  }
 } finally {
  await browser?.close();
  server.kill();
 }
}

main().catch(error=>{console.error(error);process.exitCode=1});
