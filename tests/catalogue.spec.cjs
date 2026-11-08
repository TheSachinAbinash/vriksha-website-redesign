const {test,expect}=require('@playwright/test');
test.beforeEach(async({page,baseURL})=>{
 const origin=new URL(baseURL).origin;
 page.__external=[];page.__errors=[];
 page.on('pageerror',error=>page.__errors.push(error.message));
 await page.route('**/*',route=>{const url=new URL(route.request().url());if(['http:','https:'].includes(url.protocol)&&url.origin!==origin){page.__external.push(url.href);return route.abort()}return route.continue()});
});
test.afterEach(async({page})=>{expect(page.__external,'Frontend must load without external asset requests').toEqual([]);expect(page.__errors).toEqual([])});
const paths={home:'/',browse:'/products/',product:'/pieces/pooja-room-series/ashtalakshmi-series/1/'};
const go=async(page,route)=>{await page.goto(paths[route]||'/'+route+'/');await page.locator('#main h1').waitFor();await page.evaluate(()=>document.fonts.ready)};

test('direct product links work on reload, with page metadata and a matching WhatsApp link',async({page})=>{
 const path='/pieces/brass-idols-on-gold-metal-art/1/';
 const response=await page.goto(path);
 expect(response.status()).toBe(200);
 expect(await response.text()).toContain('<title>Aiyappa on Gold (16x16) | Brass Idols on Gold Metal Art — Vriksha</title>');
 await page.reload();
 await expect(page.getByRole('heading',{level:1})).toHaveText('Aiyappa on Gold (16x16)');
 await expect(page.locator('.detail img')).toHaveJSProperty('complete',true);
 expect(await page.locator('.detail img').evaluate(image=>image.naturalWidth)).toBeGreaterThan(0);
 await page.getByRole('button',{name:'Contact Sales ↗',exact:true}).click();
 const itemURL=await page.evaluate(()=>new URL(location.pathname,document.querySelector('[data-site-origin]').content||location.origin).href);
 expect(await page.locator('#enquiry-text').inputValue()).toContain(itemURL);
 const whatsapp=new URL(await page.locator('#whatsapp-link').getAttribute('href'));
 expect(whatsapp.searchParams.get('text')).toContain(itemURL);
});

test('all audited catalogue URLs resolve and legacy bookmarks retain their filters',async({page,request})=>{
 const inventory=require('../research/page-inventory.json');
 const paths=inventory.map(entry=>entry.route).filter(path=>path==='/products'||path.startsWith('/products/'));
 expect(paths).toHaveLength(19);
 const results=await Promise.all(paths.map(path=>request.get(path)));
 results.forEach((response,index)=>{
  expect(response.status(),paths[index]).toBe(200);
  expect(new URL(response.url()).pathname).toBe(paths[index]+'/');
 });
 await page.goto('/#/browse?collection=pooja-room-series&sub=ashtalakshmi-series&q=lakshmi&sort=az');
 await expect(page).toHaveURL(/\/products\/pooja-room-series\/ashtalakshmi-series\/\?q=lakshmi&sort=az$/);
 await expect(page.locator('#sort-order')).toHaveValue('az');
 await expect(page.locator('#desktop-query')).toHaveValue('lakshmi');
 await page.goto('/#/product/pooja-room-series__ashtalakshmi-series__1');
 await expect(page).toHaveURL(/\/pieces\/pooja-room-series\/ashtalakshmi-series\/1\/$/);
 await expect(page.locator('.detail')).toBeVisible();
 await page.goto('/search?q=ganesha');
 await expect(page).toHaveURL(/\/products\/\?q=ganesha$/);
 await expect(page.locator('#desktop-query')).toHaveValue('ganesha');
 const missing=await page.goto('/pieces/unknown/1/');
 expect(missing.status()).toBe(404);
 await expect(page.getByRole('link',{name:'Explore collections',exact:true})).toBeVisible();
 await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content','noindex, follow');
});

test.describe('mobile browsing',()=>{
 test.use({viewport:{width:390,height:844},deviceScaleFactor:2});

 test('featured pieces scroll and wrap, and See More opens the curated selection',async({page})=>{
  await go(page,'home');
  const carousel=page.getByRole('group',{name:'Featured Pieces',exact:true});
  const position=carousel.locator('.hero-position');
  const dots=carousel.getByRole('group',{name:'Choose a featured piece'});
  await expect(dots.getByRole('button')).toHaveCount(8);
  await expect(carousel.getByRole('button',{name:'Play featured pieces'})).toBeVisible();
  await expect(dots.locator('[aria-current="true"] .hero-dot-fill')).toHaveCSS('transform','matrix(0, 0, 0, 1, 0, 0)');
  await expect(position).toHaveText('1 of 8');
  await carousel.getByRole('button',{name:'Previous featured piece'}).click();
  await expect(position).toHaveText('8 of 8');
  await carousel.getByRole('button',{name:'Next featured piece'}).click();
  await expect(position).toHaveText('1 of 8');
  await dots.getByRole('button',{name:'Show Aiyappa on Gold (16x16)'}).click();
  await expect(position).toHaveText('5 of 8');
  await dots.getByRole('button',{name:'Show Ganesha Face'}).click();
  await expect(position).toHaveText('1 of 8');
  await carousel.locator('.hero-track').evaluate(track=>track.scrollLeft=track.clientWidth);
  await expect(position).toHaveText('2 of 8');
  await carousel.getByRole('link',{name:/Buddha with Tree of Life/}).click();
  await expect(page).toHaveURL(/\/pieces\/gold-metal-art\/4\/$/);
  await page.goBack();
  await expect(position).toHaveText('2 of 8');

  await page.getByRole('link',{name:'See More',exact:true}).click();
  await expect(page).toHaveURL(/\/studio-picks\/$/);
  await expect(page.getByRole('heading',{name:'Studio Picks',exact:true})).toBeVisible();
  await expect(page.locator('.product-card')).toHaveCount(8);
  expect((await page.reload()).status()).toBe(200);
  await expect(page.locator('.product-card')).toHaveCount(8);
 });

 test('collections are one tap away and sort and filters stay within reach',async({page})=>{
  await go(page,'browse');
  const shortcuts=page.getByRole('navigation',{name:'Browse collections',exact:true});
  await expect(shortcuts.getByRole('link')).toHaveCount(9);
  const firstPhoto=page.locator('.image-link img').first();
  await expect(firstPhoto).toBeInViewport();
  await expect.poll(()=>firstPhoto.evaluate(image=>image.currentSrc)).toMatch(/\/assets\/responsive\/(240|360|560)\//);

  const sort=page.getByLabel('Sort',{exact:true});
  await sort.selectOption('az');
  await shortcuts.getByRole('link',{name:'Pooja Room Series',exact:true}).click();
  await expect(sort).toHaveValue('az');
  await page.evaluate(()=>scrollTo(0,900));
  const toolbar=page.locator('.browse-layout .toolbar');
  await expect.poll(async()=>{
   const header=await page.locator('.site-header').boundingBox();
   return Math.abs((await toolbar.boundingBox()).y-header.y-header.height);
  }).toBeLessThan(3);

  await page.getByRole('button',{name:'Filters · 1',exact:true}).click();
  await page.locator('#filter-sub').selectOption('ashtalakshmi-series');
  await page.getByRole('button',{name:'Show pieces',exact:true}).click();
  await expect(page.getByRole('button',{name:'Filters · 2',exact:true})).toBeVisible();
  const applied=page.getByRole('navigation',{name:'Applied filters'});
  await applied.getByRole('link',{name:'Remove Ashtalakshmi Series filter'}).click();
  await expect(page.locator('#result-count')).toHaveText('107 pieces');
  await expect(sort).toHaveValue('az');
 });

 test('social entry shows the piece name first and only zoom requests the original',async({page})=>{
  const originalPath='**/assets/images/products/brass-idols-on-gold-metal-art/product-images/aiyappa-on-gold-16x16-01.webp';
  let originalRequested=false,allowOriginal;
  const originalGate=new Promise(resolve=>{allowOriginal=resolve});
  await page.route(originalPath,async route=>{originalRequested=true;await originalGate;await route.continue()});
  try {
   const response=await page.goto('/pieces/brass-idols-on-gold-metal-art/1/?utm_source=instagram');
   expect(await response.text()).toMatch(/<link rel="preload" as="image" imagesrcset="\/assets\/responsive/);
   const photo=page.locator('.detail-photo img');
   const title=page.locator('.detail-heading h1');
   await expect(title).toHaveText('Aiyappa on Gold (16x16)');
   expect((await title.boundingBox()).y).toBeLessThan((await photo.boundingBox()).y);
   await photo.evaluate(image=>image.decode());
   expect(originalRequested).toBe(false);
   const preview=await photo.evaluate(image=>image.currentSrc);
   expect(preview).toContain('/assets/responsive/');

   await page.getByRole('button',{name:'Enlarge image of Aiyappa on Gold (16x16)'}).click();
   const viewer=page.locator('#zoom-image');
   await expect(viewer).toHaveAttribute('src',preview);
   await expect.poll(()=>originalRequested).toBe(true);
   await page.getByRole('button',{name:'Zoom in',exact:true}).click();
   allowOriginal();
   await expect(viewer).toHaveAttribute('src',/\/assets\/images\/products\//);
   await expect(page.locator('#zoom-level')).toHaveText('125%');
   await page.keyboard.press('Escape');
   await page.getByRole('navigation',{name:'Quick navigation'}).getByRole('button',{name:'Contact Sales'}).click();
   await expect(page.locator('#enquiry-text')).toHaveValue(/Aiyappa on Gold[\s\S]*\/pieces\/brass-idols-on-gold-metal-art\/1\//);
  } finally {
   allowOriginal();
  }
 });
});

test('desktop navigation and all eight collection headings use the same labels',async({page})=>{
 await go(page,'home');
 const mainNav=page.getByRole('navigation',{name:'Main navigation'});
 await expect(mainNav.getByRole('link')).toHaveText(['All Collections','Brass Idols on Silk','Gold Metal Art','Pooja Room Series','Custom Gifting','Our Story','Visit & Contact']);
 const links=await page.getByRole('navigation',{name:'Explore collections',exact:true}).getByRole('link')
  .evaluateAll(anchors=>anchors.map(anchor=>({path:anchor.getAttribute('href'),name:anchor.textContent.trim()})));
 expect(links).toHaveLength(8);
 expect(links[0].name).toBe('Brass Idols on Silk');
 for(const {path,name} of links){
  await page.goto(path);
  await expect(page.getByRole('heading',{level:1})).toHaveText(name);
 }
 await page.goto('/products/indian-art-on-prabhavali/');
 await expect(page.locator('#desktop-sub option')).toContainText(['Indian Gods with Gold on Prabhavali']);
 await page.goto('/products/brass-idols-on-silk/?q=ganesha%20with%20bell');
 await expect(page.locator('.product-title')).toHaveText('Ganesha with Bell');
});

test('desktop hero advances with its animated dots and pauses for hover and keyboard focus',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});
 await go(page,'home');
 const carousel=page.getByRole('group',{name:'Featured Pieces',exact:true});
 const position=carousel.locator('.hero-position');
 const fill=carousel.locator('.hero-dot-fill');
 const elapsed=()=>fill.evaluate(element=>element.getAnimations()[0].currentTime);
 const animationState=()=>fill.evaluate(element=>element.getAnimations()[0].playState);
 await expect(position).toHaveText('1 of 8');
 await expect.poll(elapsed).toBeGreaterThan(250);
 await carousel.hover();
 await expect.poll(animationState).toBe('paused');
 const pausedAt=await fill.evaluate(async element=>{
  const animation=element.getAnimations()[0];
  await animation.ready;
  return animation.currentTime;
 });
 await expect(position).toHaveText('1 of 8');
 expect(await elapsed()).toBe(pausedAt);
 await page.mouse.move(20,20);
 await expect.poll(elapsed).toBeGreaterThan(pausedAt);
 await expect(position).toHaveText('2 of 8',{timeout:9000});
 await expect(carousel.locator('.hero-dot[aria-current]')).toHaveAccessibleName('Pause featured pieces, Buddha with Tree of Life');
 expect(await elapsed()).toBeLessThan(1000);
 await carousel.getByRole('button',{name:'Next featured piece'}).focus();
 await expect(carousel.getByRole('button',{name:'Play featured pieces'})).toBeVisible();
 await expect.poll(animationState).toBe('paused');
 await expect(position).toHaveText('2 of 8');
 await carousel.getByRole('button',{name:'Play featured pieces'}).press('Enter');
 await expect.poll(animationState).toBe('running');
 await carousel.getByRole('button',{name:'Pause featured pieces'}).press('Enter');
 await expect.poll(animationState).toBe('paused');
});

test('all product images and local fonts are available without the old site',async({page,request})=>{
 await go(page,'home');
 const products=await page.evaluate(()=>VRIKSHA_DATA.products);
 expect(products).toHaveLength(330);
 const files=[...new Set(products.map(p=>'assets/images'+p.img))];let next=0;
 await Promise.all(Array.from({length:8},async()=>{while(next<files.length){const url=files[next++],response=await request.get('/'+url);expect(response.ok(),url).toBeTruthy();expect(response.headers()['content-type']).toMatch(/^image\//);expect((await response.body()).length).toBeGreaterThan(0)}}));
 expect(await page.evaluate(()=>document.fonts.check('400 16px "Lora"')&&document.fonts.check('400 16px "Nunito Sans"'))).toBeTruthy();
 const featured=page.locator('.hero-slide').first().locator('img');
 await expect(featured).toHaveJSProperty('complete',true);
 expect(await featured.evaluate(i=>i.naturalWidth)).toBeGreaterThan(0);
});

test('live search keeps focus, limits suggestions and preserves collection filters',async({page})=>{
 await page.setViewportSize({width:390,height:1000});await go(page,'home');
 const input=page.locator('#mobile-query');await input.focus();await page.evaluate(()=>window.searchNode=document.querySelector('#mobile-query'));
 for(const letter of 'ganesha'){await input.pressSequentially(letter);await expect(page.locator('.results-heading h1')).toContainText(await input.inputValue());expect(await input.evaluate(i=>i===window.searchNode&&i===document.activeElement)).toBeTruthy();expect(await page.locator('#mobile-query-suggestions [role="option"]').count()).toBeLessThanOrEqual(5)}
 await input.fill('gan');await expect(page.locator('#mobile-query-suggestions [role="option"]')).toHaveCount(5);
 const first=await page.locator('#mobile-query-suggestions [role="option"] span').first().textContent();await input.press('ArrowDown');await input.press('Enter');await expect(input).toHaveValue(first);await expect(input).toHaveAttribute('aria-expanded','false');
 await input.fill('no-piece-qzx');await expect(page.getByRole('heading',{name:'No pieces found'})).toBeVisible();await input.fill('');await expect(page.locator('#result-count')).toHaveText('330 pieces');
 await page.goto('/products/brass-idols-on-silk/?sort=az');await input.fill('ganesha');await expect(page).toHaveURL(/\/products\/brass-idols-on-silk\/\?q=ganesha&sort=az$/);await expect(page.locator('#sort-order')).toHaveValue('az');await input.fill('');await expect(page.locator('#result-count')).toHaveText('16 pieces');
});

test('guest favourites toggle visibly, survive reload and have no pop-up',async({page})=>{
 await go(page,'browse');const button=page.locator('.product-card .save').first();await button.click();await expect(button).toHaveAttribute('aria-pressed','true');await expect(button.locator('svg')).toHaveCSS('fill','rgb(163, 63, 78)');await expect(page.locator('#toast')).toBeHidden();await page.reload();await expect(button).toHaveAttribute('aria-pressed','true');await go(page,'saved');await expect(page.locator('.product-card')).toHaveCount(1);await page.locator('.save').click();await expect(page.getByRole('heading',{name:'Keep your favourites close'})).toBeVisible();
});

test('cart quantities, notes, persistence and WhatsApp draft stay consistent',async({page})=>{
 await go(page,'browse');await page.locator('.product-price button').first().click();await go(page,'cart');await expect(page.locator('.cart-item')).toHaveCount(1);await page.locator('[data-step="1"]').click();await page.locator('#cart-notes').fill('For a housewarming');await page.reload();await expect(page.locator('.cart-item input')).toHaveValue('2');await expect(page.locator('#cart-notes')).toHaveValue('For a housewarming');await page.locator('[data-action="enquire-cart"]').click();await expect(page.locator('#enquiry-text')).toHaveValue(/Qty 2/);await expect(page.locator('#enquiry-text')).toHaveValue(/For a housewarming/);const itemURL=await page.locator('.cart-item a').first().evaluate(a=>new URL(a.getAttribute('href'),document.querySelector('[data-site-origin]').content||location.origin).href);expect(await page.locator('#enquiry-text').inputValue()).toContain(itemURL);await expect(page.locator('#whatsapp-link')).toHaveAttribute('href',/^https:\/\/wa\.me\/919940419286\?text=/);await page.keyboard.press('Escape');await page.locator('[data-action="remove"]').click();await expect(page.getByRole('heading',{name:'Your cart is waiting'})).toBeVisible();await page.getByRole('button',{name:'Undo',exact:true}).click();await expect(page.locator('.cart-item')).toHaveCount(1);
});

test('filters, keyboard focus and browser Back preserve browsing context',async({page})=>{
 await page.setViewportSize({width:390,height:1000});await go(page,'browse');await page.getByRole('button',{name:'Filters',exact:true}).click();await page.locator('#filter-collection').selectOption('pooja-room-series');await page.locator('#filter-sub').selectOption('ashtalakshmi-series');await page.getByRole('button',{name:'Show pieces'}).click();await expect(page.locator('.product-card')).toHaveCount(8);await expect(page).toHaveURL(/\/products\/pooja-room-series\/ashtalakshmi-series\/$/);await page.reload();await expect(page.locator('.product-card')).toHaveCount(8);await go(page,'browse');await page.getByRole('button',{name:'Load more pieces'}).click();await expect(page.locator('.product-card')).toHaveCount(48);const item=page.locator('.image-link').nth(28);await item.scrollIntoViewIfNeeded();const scroll=await page.evaluate(()=>scrollY);await item.click();await expect(page.locator('.detail')).toBeVisible();await page.goBack();await expect(page.locator('.product-card')).toHaveCount(48);await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(scroll-80);
});

test('image viewer supports fit, zoom, wheel, pan and focus containment',async({page})=>{
 await go(page,'browse');await page.locator('.image-link').first().click();await page.locator('[data-action="zoom"]').click();await page.locator('#zoom-image').evaluate(i=>i.decode());await expect(page.locator('#zoom-level')).toHaveText('100%');await page.getByRole('button',{name:'Zoom in',exact:true}).click();await expect(page.locator('#zoom-level')).toHaveText('125%');await page.getByRole('button',{name:'Fit image'}).click();await page.locator('#zoom-viewport').hover();await page.mouse.wheel(0,-350);await expect.poll(async()=>parseInt(await page.locator('#zoom-level').textContent())).toBeGreaterThan(100);const box=await page.locator('#zoom-viewport').boundingBox();const before=await page.locator('#zoom-image').evaluate(i=>i.style.transform);await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.mouse.move(box.x+box.width/2+50,box.y+box.height/2+50,{steps:5});await page.mouse.up();expect(await page.locator('#zoom-image').evaluate(i=>i.style.transform)).not.toBe(before);await page.locator('#zoom-viewport').focus();await page.keyboard.press('Tab');await expect(page.getByRole('button',{name:'Close image'})).toBeFocused();await page.keyboard.press('Escape');await expect(page.locator('#image-dialog')).not.toBeVisible();
});

test('gifting generates a complete enquiry without contacting an external service',async({page})=>{
 await go(page,'gifting');await page.locator('#gift-quantity').fill('25');await page.locator('#gift-brief').fill('Personalised wedding keepsakes');await page.getByRole('button',{name:'Discuss with our studio'}).click();await expect(page.locator('#enquiry-text')).toHaveValue(/Approximate quantity: 25/);await expect(page.locator('#enquiry-text')).toHaveValue(/Personalised wedding keepsakes/);
});

for(const width of [320,390,768,1440])test(`all pages reflow at ${width}px with local assets`,async({page})=>{
 await page.setViewportSize({width,height:1000});for(const route of ['home','browse','product','studio-picks','story','gifting','contact','saved','cart']){await go(page,route);expect(await page.evaluate(()=>document.documentElement.scrollWidth),route).toBeLessThanOrEqual(width);const visibleImages=page.locator('img:visible');await expect.poll(async()=>visibleImages.evaluateAll(images=>images.filter(i=>i.complete&&!i.naturalWidth).length)).toBe(0)}
});
