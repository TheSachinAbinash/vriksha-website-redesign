const {defineConfig,devices}=require('@playwright/test');
const port=Number(process.env.PORT||4173),baseURL=process.env.BASE_URL||`http://127.0.0.1:${port}`;
module.exports=defineConfig({
 testDir:'./tests',fullyParallel:true,forbidOnly:!!process.env.CI,retries:process.env.CI?1:0,workers:2,
 timeout:30000,expect:{timeout:7000},reporter:process.env.CI?'github':'list',outputDir:'test-results',
 use:{baseURL,trace:'retain-on-failure',screenshot:'only-on-failure',reducedMotion:'reduce'},
 webServer:process.env.BASE_URL?undefined:{command:'node prototype/serve.cjs',url:baseURL,reuseExistingServer:!process.env.CI,timeout:15000},
 projects:[
  {name:'chromium',use:{...devices['Desktop Chrome'],...(process.env.PLAYWRIGHT_CHANNEL?{channel:process.env.PLAYWRIGHT_CHANNEL}:{})}},
  {name:'firefox',use:{...devices['Desktop Firefox']}},
  {name:'webkit',use:{...devices['Desktop Safari']}}
 ]
});
