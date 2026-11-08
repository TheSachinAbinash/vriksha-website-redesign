(() => {
 'use strict';
 const {products,collections,subs,story}=window.VRIKSHA_DATA;
 const byId=new Map(products.map(p=>[p.id,p]));
 const {browseURL,imageRoot:base,metadata,productURL,resolve}=createVrikshaRoutes(window.VRIKSHA_DATA);
 const $=(s,r=document)=>r.querySelector(s);
 const $$=(s,r=document)=>[...r.querySelectorAll(s)];
 const siteOrigin=$('meta[data-site-origin]').content;
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const paths={search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',bag:'<path d="M5 7h14l1 14H4L5 7Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',filter:'<path d="M4 6h16M4 12h16M4 18h16M8 3v6m8 0v6M8 15v6"/>',grid:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',chat:'<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l-2 2V11.5A8.5 8.5 0 0 1 10.5 3H13a8 8 0 0 1 8 8.5Z"/><path d="M7 10h9M7 14h6"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',plus:'<path d="M12 5v14M5 12h14"/>'};
 const icon=name=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||paths.arrow}</svg>`;
 const nameOf=id=>collections.find(c=>c.id===id)?.name||'All Pieces';
 const studioPicks=[
  'brass-idols-on-silk__direct__5','brass-idols-on-silk__direct__10',
  'gold-metal-art__direct__4','brass-on-solid-wood__direct__5',
  'pooja-room-series__ashtalakshmi-series__1','serving-trays__direct__1',
  'indian-art-on-prabhavali__gods-on-prabhavali__3','mementos__direct__1'
 ].map(id=>byId.get(id));
 const featuredPieces=[
  homeFeatureId,'gold-metal-art__direct__4','pooja-room-series__ashtalakshmi-series__1','serving-trays__direct__1',
  'brass-idols-on-gold-metal-art__direct__1','brass-on-solid-wood__direct__5',
  'indian-art-on-prabhavali__gods-on-prabhavali__3','mementos__direct__1'
 ].map(id=>byId.get(id));
 const searchText=new Map(products.map(p=>[p.id,`${p.title} ${nameOf(p.categorySlug)} ${subs[p.subcategorySlug]||''}`.toLocaleLowerCase()]));
 const countPieces=()=>Object.values(state.cart).reduce((n,q)=>n+q,0);
 let storageOK=true;
 let raw={};try{raw=JSON.parse(localStorage.getItem('vriksha-design-v1')||'{}')||{}}catch{storageOK=false}
 const state={cart:{},saved:new Set(Array.isArray(raw.saved)?raw.saved.filter(id=>byId.has(id)):[]),notes:typeof raw.notes==='string'?raw.notes.slice(0,2000):''};
 if(raw.cart&&typeof raw.cart==='object')Object.entries(raw.cart).forEach(([id,q])=>{if(byId.has(id)&&Number.isInteger(q)&&q>0&&q<=99)state.cart[id]=q});
 const persist=()=>{try{localStorage.setItem('vriksha-design-v1',JSON.stringify({...state,saved:[...state.saved]}))}catch{storageOK=false}};
 let pageSize=24,lastAddress='',toastTimer,removed=null;
 let stopFeaturedCarousel,featuredRotation;
 const snapshots=new Map();
 let filterDraft={};
 let route={};
 let activeSearch=null,suggestionIndex=-1,suggestionItems=[],searchAnnouncementTimer;
 const address=()=>location.pathname+location.search;
 function parseRoute(){
  const current=resolve(new URL(location.href));
  if(current.redirect)history.replaceState(null,'',current.redirect);
  return current;
 }
 function notice(message,extra=''){clearTimeout(toastTimer);$('#toast').innerHTML=`<span>${esc(message)}</span>${extra}`;$('#toast').hidden=false;toastTimer=setTimeout(()=>{$('#toast').hidden=true},7000)}
 function updateCounts(){const count=countPieces();$$('[data-cart-count]').forEach(e=>{e.textContent=count;e.hidden=!count});$$('.cart-link').forEach(e=>e.setAttribute('aria-label',`Cart, ${count} ${count===1?'piece':'pieces'}`));$$('[data-bottom-count]').forEach(e=>e.textContent=count||'')}
 function remember(){if(lastAddress)snapshots.set(lastAddress,{scroll:scrollY,pageSize,focus:document.activeElement?.dataset.focusKey,featured:Number($('.hero-track')?.dataset.active||0)})}
 function navigate(href){
  closeSuggestions();
  remember();
  if(address()!==href)history.pushState(null,'',href);
  renderAddress();
 }
 function renderAddress(){
  const saved=snapshots.get(address());
  pageSize=saved?.pageSize||24;
  render({restore:!!saved});
 }
 function picture(p,{slot='feature',eager=false,priority=false,alt=p.title}={}){
  const {src,srcset,sizes}=productImage(p,slot);
  return `<div class="art-image"><img src="${src}" srcset="${srcset}" sizes="${sizes}" width="1200" height="1380" alt="${esc(alt)}" loading="${eager?'eager':'lazy'}" ${priority?'fetchpriority="high"':''} decoding="async"></div>`;
 }
 function cards(items,{slot='feature',firstRow=false}={}){return items.map((p,i)=>`<article class="product-card"><a class="image-link" href="${productURL(p)}" aria-label="View ${esc(p.title)}" data-focus-key="product-${esc(p.id)}">${picture(p,{slot,eager:firstRow&&i<2,priority:firstRow&&i===0})}</a><button class="icon-button save" data-action="save" data-id="${esc(p.id)}" aria-pressed="${state.saved.has(p.id)}" aria-label="${state.saved.has(p.id)?'Unsave':'Save'} ${esc(p.title)}">${icon('heart')}</button><div class="product-meta"><span class="category-label">${esc(nameOf(p.categorySlug))}</span><h3 class="product-title"><a href="${productURL(p)}">${esc(p.title)}</a></h3><div class="product-price"><span>Price on request</span><button class="icon-button" data-action="add" data-id="${esc(p.id)}" aria-label="Add ${esc(p.title)} to cart">${icon('plus')}</button></div></div></article>`).join('')}
 function empty(title,text,{symbol='grid',action='Explore collections',href='/products/',extra='',level=1}={}){return `<div class="empty">${icon(symbol)}<h${level} tabindex="-1">${esc(title)}</h${level}><p>${esc(text)}</p><a class="button" href="${href}">${esc(action)}</a>${extra}</div>`}
 function matching(params){const tokens=(params.q||'').trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);let found=products.filter(p=>(!params.collection||p.categorySlug===params.collection)&&(!params.sub||p.subcategorySlug===params.sub)&&tokens.every(t=>searchText.get(p.id).includes(t)));if(params.sort==='az')found.sort((a,b)=>a.title.localeCompare(b.title));if(params.sort==='za')found.sort((a,b)=>b.title.localeCompare(a.title));return found}
 function sidebar(params){return `<aside class="sidebar"><h2>Collections</h2><nav aria-label="Filter by collection"><a href="${browseURL({q:params.q,sort:params.sort})}" ${!params.collection?'aria-current="true"':''}>All Pieces <small>330</small></a>${collections.map(c=>`<a href="${browseURL({collection:c.id,q:params.q,sort:params.sort})}" ${params.collection===c.id?'aria-current="true"':''}>${esc(c.name)}<small>${c.count}</small></a>`).join('')}</nav>${params.collection?`<div class="filter-desktop"><label for="desktop-sub">Series</label><select id="desktop-sub">${subOptions(params.collection,params.sub)}</select></div>`:''}<div class="aside-note"><strong>Something more personal?</strong><p>Tell us about your occasion.</p><a href="/gifting/">Explore custom gifting ↗</a></div></aside>`}
 function browseChips(params){
  const {collection,sub,q,sort}=params;
  if(collection||sub||q){
   return `<nav class="chips applied-filters" aria-label="Applied filters">
    <a class="chip clear-filters" href="/products/">Clear all</a>
    ${collection?`<a class="chip active" href="${browseURL({q,sort})}" aria-label="Remove ${esc(nameOf(collection))} filter">${esc(nameOf(collection))} ×</a>`:''}
    ${sub?`<a class="chip active" href="${browseURL({collection,q,sort})}" aria-label="Remove ${esc(subs[sub])} filter">${esc(subs[sub])} ×</a>`:''}
    ${q?`<a class="chip" href="${browseURL({collection,sub,sort})}" aria-label="Remove search filter">${esc(q)} ×</a>`:''}
   </nav>`;
  }
  return `<nav class="chips collection-rail" aria-label="Browse collections">
   <a class="chip active" href="${browseURL({sort})}" aria-current="page">All Pieces</a>
   ${collections.map(c=>`<a class="chip" href="${browseURL({collection:c.id,sort})}">${esc(c.name)}</a>`).join('')}
  </nav>`;
 }
 function browse(found=matching(route.params)){
  const params=route.params;
  const {q,collection,sub,sort}=params;
  const heading=q?`Results for “${q}”`:collection?nameOf(collection):'All Collections';
  const filterCount=Number(Boolean(collection))+Number(Boolean(sub));
  return `<div class="container"><div class="browse-layout">${sidebar(params)}
   <section aria-label="Products">
    <div class="results-heading"><h1 tabindex="-1">${esc(heading)}</h1>${sub?`<p class="muted">${esc(subs[sub])}</p>`:''}</div>
    ${browseChips(params)}
    <div class="toolbar">
     <p id="result-count" role="status">${found.length} ${found.length===1?'piece':'pieces'}</p>
     <button class="filter-button" data-action="filters">${icon('filter')} Filters${filterCount?` · ${filterCount}`:''}</button>
     <div class="sort-control"><label for="sort-order">Sort</label><select id="sort-order"><option value="curated">Curated</option><option value="az" ${sort==='az'?'selected':''}>Name: A–Z</option><option value="za" ${sort==='za'?'selected':''}>Name: Z–A</option></select></div>
    </div>
    ${found.length?`<div class="grid" id="product-grid">${cards(found.slice(0,pageSize),{slot:'card',firstRow:true})}</div>
     <div class="load-more"><p id="shown-count">Showing ${Math.min(pageSize,found.length)} of ${found.length} pieces</p>${pageSize<found.length?'<button class="button outline" data-action="more">Load more pieces</button>':''}</div>`
    :empty('No pieces found','Try a different name or clear a filter to explore more pieces.',{action:'Clear search & filters',level:2})}
   </section></div></div>`;
 }
 // Search inputs stay mounted while only the catalogue view is refreshed.
 function applySearch(input,value=input.value){
  const params=route.view==='browse'?{...route.params}:{};
  params.q=value;
  const href=browseURL(params);
  const found=matching(params);
  if(input.value!==value)input.value=value;
  if(address()===href)return found;
  remember();
  if(route.view==='browse')history.replaceState(null,'',href);else history.pushState(null,'',href);
  pageSize=24;
  render({keepFocus:true,found});
  return found;
 }
 function closeSuggestions(){
  $$('.search-suggestions').forEach(list=>{list.hidden=true;list.innerHTML=''});
  $$('.search-form input[name="q"]').forEach(input=>{input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant')});
  activeSearch=null;suggestionIndex=-1;suggestionItems=[];
  clearTimeout(searchAnnouncementTimer);
 }
 function searchSuggestions(query,found){
  const params=route.params;
  const pool=new Map();
  found.forEach(p=>{const key=p.title.toLocaleLowerCase();if(!pool.has(key))pool.set(key,{label:p.title,kind:'Search'})});
  collections.filter(c=>found.some(p=>p.categorySlug===c.id)).forEach(c=>{pool.set(c.name.toLocaleLowerCase(),{label:c.name,kind:'Collection'})});
  const term=query.trim().toLocaleLowerCase();
  const rank=label=>{const text=label.toLocaleLowerCase();return text===term?-1:text.startsWith(term)?0:text.split(/\s+/).some(word=>word.startsWith(term))?1:text.includes(term)?2:3};
  return [...pool.values()].sort((a,b)=>rank(a.label)-rank(b.label)||a.label.localeCompare(b.label)).slice(0,5).map(item=>({...item,count:matching({...params,q:item.label,sort:undefined}).length}));
 }
 function showSuggestions(input,found){
  closeSuggestions();
  if(!input.value.trim()){$('#search-announcement').textContent='';return}
  found??=matching({...route.params,q:input.value});
  const items=searchSuggestions(input.value,found);
  if(!items.length){$('#search-announcement').textContent='No autocomplete suggestions. '+found.length+' pieces found.';return}
  activeSearch=input;suggestionItems=items;
  const list=$('#'+input.getAttribute('aria-controls'));
  list.innerHTML=items.map((item,i)=>`<li id="${list.id}-${i}" role="option" aria-selected="false" data-suggestion="${i}"><span>${esc(item.label)}</span><small>${item.kind} · ${item.count} ${item.count===1?'piece':'pieces'}</small></li>`).join('');
  list.hidden=false;input.setAttribute('aria-expanded','true');
  searchAnnouncementTimer=setTimeout(()=>{$('#search-announcement').textContent=`${items.length} suggestions. ${found.length} pieces found. Use the arrow keys to explore suggestions.`},180);
 }
 function selectSuggestion(index){
  if(!activeSearch||!suggestionItems[index])return;
  const input=activeSearch,value=suggestionItems[index].label;
  input.value=value;applySearch(input,value);closeSuggestions();input.focus({preventScroll:true});
 }
 function setupSearch(){
  $$('.search-form input[name="q"]').forEach(input=>{
   const list=document.createElement('ul');list.id=input.id+'-suggestions';list.className='search-suggestions';list.setAttribute('role','listbox');list.setAttribute('aria-label','Search suggestions');list.hidden=true;input.closest('form').append(list);
   input.setAttribute('role','combobox');input.setAttribute('aria-autocomplete','list');input.setAttribute('aria-haspopup','listbox');input.setAttribute('aria-controls',list.id);input.setAttribute('aria-expanded','false');input.setAttribute('autocomplete','off');
   input.addEventListener('input',event=>{if(event.isComposing)return;showSuggestions(input,applySearch(input))});
   input.addEventListener('compositionend',()=>{showSuggestions(input,applySearch(input))});
   input.addEventListener('focus',()=>showSuggestions(input));
   input.addEventListener('blur',()=>{if(activeSearch===input)closeSuggestions()});
   input.addEventListener('keydown',event=>{
    if(event.isComposing)return;
    if(event.key==='Escape'){event.preventDefault();closeSuggestions();return}
    if(event.key==='Tab'){closeSuggestions();return}
    if(event.key==='Enter'&&activeSearch===input&&suggestionIndex>=0){event.preventDefault();selectSuggestion(suggestionIndex);return}
    if(event.key!=='ArrowDown'&&event.key!=='ArrowUp')return;
    if(activeSearch!==input)showSuggestions(input);
    if(!suggestionItems.length)return;
    event.preventDefault();
    suggestionIndex=event.key==='ArrowDown'?(suggestionIndex+1)%suggestionItems.length:(suggestionIndex<0?suggestionItems.length-1:(suggestionIndex-1+suggestionItems.length)%suggestionItems.length);
    const options=$$('[role="option"]',list);options.forEach((option,i)=>option.setAttribute('aria-selected',i===suggestionIndex));
    input.setAttribute('aria-activedescendant',options[suggestionIndex].id);options[suggestionIndex].scrollIntoView({block:'nearest'});
   });
  });
  document.addEventListener('pointerdown',event=>{if(event.target.closest('[data-suggestion]'))event.preventDefault()});
  document.addEventListener('click',event=>{const option=event.target.closest('[data-suggestion]');if(option){selectSuggestion(Number(option.dataset.suggestion));return}if(!event.target.closest('.search-form'))closeSuggestions()});
 }
 function featuredCarousel(){
  return `<div class="hero-carousel" role="group" aria-roledescription="carousel" aria-label="Featured Pieces">
   <div class="hero-controls">
    <button class="icon-button hero-prev" type="button" aria-label="Previous featured piece" aria-controls="hero-track">${icon('arrow')}</button>
    <div class="hero-dots" role="group" aria-label="Choose a featured piece">
     ${featuredPieces.map((piece,index)=>`<button class="hero-dot" type="button" aria-controls="hero-track" aria-label="Show ${esc(piece.title)}" title="Show ${esc(piece.title)}" ${index?'':'aria-current="true"'}>
      <span class="hero-dot-mark" aria-hidden="true">${index?'':'<span class="hero-dot-fill"></span>'}</span>
     </button>`).join('')}
    </div>
    <button class="icon-button hero-next" type="button" aria-label="Next featured piece" aria-controls="hero-track">${icon('arrow')}</button>
    <span class="hero-position sr-only" aria-live="off" aria-atomic="true">1 of ${featuredPieces.length}</span>
   </div>
   <div id="hero-track" class="hero-track" data-active="0">
    ${featuredPieces.map((piece,index)=>`<div class="hero-slide" role="group" aria-roledescription="slide" aria-label="${index+1} of ${featuredPieces.length}" ${index?'inert':''}>
     <a class="hero-artwork" href="${productURL(piece)}" data-focus-key="featured-${esc(piece.id)}">
      ${picture(piece,{slot:'hero',eager:index===0,priority:index===0,alt:''})}
      <span class="hero-piece-caption">
       <span class="eyebrow">FEATURED PIECE</span>
       <strong>${esc(piece.title)}</strong>
       <span>${esc(nameOf(piece.categorySlug))}</span>
       <span class="hero-piece-action">View Piece ${icon('arrow')}</span>
      </span>
     </a>
    </div>`).join('')}
   </div>
  </div>`;
 }
 function setupFeaturedCarousel(initial){
  const carousel=$('.hero-carousel');
  const track=$('.hero-track',carousel);
  const slides=$$('.hero-slide',track);
  const dots=$$('.hero-dot',carousel);
  const fill=$('.hero-dot-fill',carousel);
  const position=$('.hero-position',carousel);
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const progress=fill.animate(
   [{transform:'scaleX(0)'},{transform:'scaleX(1)'}],
   {duration:6500,fill:'both'}
  );
  progress.pause();
  progress.currentTime=0;
  let active=0,target=null;
  let inView=false,hovering=false,rotating=!motion.matches&&(featuredRotation??true);

  function labelDot(index,current){
   const action=current?(rotating?'Pause featured pieces':'Play featured pieces'):'Show '+featuredPieces[index].title;
   dots[index].title=action;
   dots[index].setAttribute('aria-label',current?`${action}, ${featuredPieces[index].title}`:action);
   if(current)dots[index].setAttribute('aria-current','true');
   else dots[index].removeAttribute('aria-current');
  }
  function setActive(index){
   if(index===active)return;
   slides[active].inert=true;
   slides[index].inert=false;
   labelDot(active,false);
   active=index;
   labelDot(active,true);
   dots[active].firstElementChild.append(fill);
   track.dataset.active=index;
   position.textContent=`${index+1} of ${slides.length}`;
   progress.currentTime=0;
   syncRotation();
  }
  function show(index,smooth){
   target=smooth?index:null;
   track.scrollTo({left:slides[index].offsetLeft,behavior:smooth?'smooth':'auto'});
   if(!smooth)setActive(index);
  }
  function step(delta){
   const next=(target??active)+delta;
   const wraps=next<0||next>=slides.length;
   show((next+slides.length)%slides.length,!wraps&&!motion.matches);
  }
  function canRotate(){
   return rotating&&!hovering&&inView&&!document.hidden&&target===null&&!$('dialog[open]');
  }
  function syncRotation(){
   if(canRotate()){
    if(progress.playState!=='running')progress.play();
   }else if(progress.playState==='running')progress.pause();
  }
  progress.onfinish=()=>{if(canRotate()&&progress.playState==='finished')step(1)};
  function updateRotation(){
   labelDot(active,true);
   position.setAttribute('aria-live',rotating?'off':'polite');
   syncRotation();
  }
  function toggleRotation(value){
   featuredRotation=rotating=value;
   updateRotation();
  }
  function stopForScroll(){target=null;toggleRotation(false)}
  track.addEventListener('scroll',()=>{
   if(target!==null&&Math.abs(track.scrollLeft-slides[target].offsetLeft)>1)return;
   target=null;
   setActive(Math.max(0,Math.min(slides.length-1,Math.round(track.scrollLeft/track.clientWidth))));
  },{passive:true});
  track.addEventListener('pointerdown',stopForScroll,{passive:true});
  track.addEventListener('wheel',event=>{if(event.deltaX)stopForScroll()},{passive:true});
  carousel.addEventListener('focusin',event=>{if(event.target.matches(':focus-visible'))toggleRotation(false)});
  carousel.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse'){hovering=true;syncRotation()}});
  carousel.addEventListener('pointerleave',event=>{if(event.pointerType==='mouse'){hovering=false;syncRotation()}});
  dots.forEach((dot,index)=>dot.addEventListener('click',()=>{
   if(index===active&&target===null)toggleRotation(!rotating);
   else{toggleRotation(false);show(index,false)}
  }));
  $('.hero-prev',carousel).addEventListener('click',()=>{toggleRotation(false);step(-1)});
  $('.hero-next',carousel).addEventListener('click',()=>{toggleRotation(false);step(1)});
  function motionChanged(){if(motion.matches)toggleRotation(false)}
  const visibility=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;syncRotation()});
  const dialogs=new MutationObserver(syncRotation);
  visibility.observe(track);
  $$('dialog').forEach(dialog=>dialogs.observe(dialog,{attributes:true,attributeFilter:['open']}));
  document.addEventListener('visibilitychange',syncRotation);
  motion.addEventListener('change',motionChanged);
  show(initial,false);
  updateRotation();
  return ()=>{
   progress.cancel();
   visibility.disconnect();
   dialogs.disconnect();
   document.removeEventListener('visibilitychange',syncRotation);
   motion.removeEventListener('change',motionChanged);
  };
 }
 function homeView(){
  const collectionsMarkup=collections.map(c=>{
   const cover=products.find(p=>p.categorySlug===c.id&&p.id!==homeFeatureId);
   return `<a class="collection-discovery" href="${browseURL({collection:c.id})}"><span class="collection-portrait">${picture(cover,{slot:'collection',alt:''})}</span><span>${esc(c.name)}</span></a>`;
  }).join('');
  return `<div class="home-page">
   <section class="landing-hero" aria-labelledby="landing-title">
    <div class="landing-copy">
     <span class="eyebrow">FROM THE VRIKSHA STUDIO</span>
     <h1 id="landing-title" tabindex="-1">Art that feels like home.</h1>
     <p>Discover brass art, silk-framed pieces and thoughtful gifts from our Chennai studio.</p>
     <a class="button landing-action" href="/products/">Browse collections ${icon('arrow')}</a>
    </div>
    ${featuredCarousel()}
   </section>
   <section class="container collection-discovery-section" aria-labelledby="discovery-title">
    <div class="section-heading"><h2 id="discovery-title">Browse by collection</h2><a href="/products/">See All ${icon('arrow')}</a></div>
    <nav class="collection-discovery-grid" aria-label="Explore collections">${collectionsMarkup}</nav>
   </section>
   <section class="container home-selection"><div class="section-heading"><div><span class="eyebrow">A FEW PIECES TO FALL FOR</span><h2>Small details. Lasting impressions.</h2></div><a href="/studio-picks/">See More ${icon('arrow')}</a></div><div class="grid">${cards(studioPicks.slice(0,4))}</div></section><section class="home-interlude"><span class="eyebrow">THOUGHTFUL OBJECTS, PERSONAL STORIES</span><p>For a corner of your home.<br>For someone close to your heart.</p><a class="quiet-link" href="/gifting/">Discover personalised gifting ${icon('arrow')}</a></section><section class="container home-stories"><a class="story-feature" href="${browseURL({collection:'pooja-room-series'})}"><div class="story-feature-image">${picture(products.find(p=>p.categorySlug==='pooja-room-series'&&p.subcategorySlug==='ashtalakshmi-series'),{slot:'story'})}</div><span class="eyebrow">FOR YOUR SACRED SPACES</span><h2>A place for a little peace.</h2><p>Explore the Pooja Room Series ${icon('arrow')}</p></a><a class="story-feature" href="${browseURL({collection:'serving-trays'})}"><div class="story-feature-image">${picture(products.find(p=>p.categorySlug==='serving-trays'),{slot:'story'})}</div><span class="eyebrow">FOR EVERYDAY MOMENTS</span><h2>Make the everyday special.</h2><p>Explore Serving Trays ${icon('arrow')}</p></a></section><section class="container home-studio"><img src="${base}/homepage/office1.webp" alt="Inside the Vriksha creative studio in Chennai" width="640" height="450" loading="lazy"><div><span class="eyebrow">MEET THE PEOPLE BEHIND THE PIECES</span><h2>A shared passion.<br>A very personal studio.</h2><p>Vasumathi’s artistry and Ramesh’s stories come together at Vriksha. Get to know the husband-and-wife duo behind the studio.</p><a class="quiet-link" href="/story/">Read our story ${icon('arrow')}</a></div></section></div>`
 }
 function studioPicksView(){
  return `<div class="container">
   <nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">›</span><span aria-current="page">Studio Picks</span></nav>
   <header class="section-heading studio-picks-heading"><div><h1 tabindex="-1">Studio Picks</h1><p class="muted">A small selection of brass art, serving trays and keepsakes from across the catalogue.</p></div></header>
   <div class="grid">${cards(studioPicks,{firstRow:true})}</div>
  </div>`;
 }
 function productView(){
  const p=route.product;
  const peers=products.filter(x=>x.categorySlug===p.categorySlug&&x.id!==p.id);
  const related=p.subcategorySlug
   ? peers.filter(x=>x.subcategorySlug===p.subcategorySlug).concat(peers.filter(x=>x.subcategorySlug!==p.subcategorySlug)).slice(0,4)
   : peers.slice(0,4);
  return `<div class="container">
   <nav class="breadcrumb" aria-label="Breadcrumb"><a href="/products/">Collections</a><span aria-hidden="true">›</span><a href="${browseURL({collection:p.categorySlug})}">${esc(nameOf(p.categorySlug))}</a>${p.subcategorySlug?`<span aria-hidden="true">›</span><a href="${browseURL({collection:p.categorySlug,sub:p.subcategorySlug})}">${esc(subs[p.subcategorySlug])}</a>`:''}</nav>
   <div class="detail">
    <header class="detail-heading"><h1 tabindex="-1">${esc(p.title)}</h1><p class="price-line">Price on request</p></header>
    <div class="detail-photo"><button class="zoom-button" data-action="zoom" data-id="${esc(p.id)}" aria-label="Enlarge image of ${esc(p.title)}">${picture(p,{slot:'detail',eager:true,priority:true})}</button><p class="zoom-caption">Tap or click to see the full image</p></div>
    <section class="detail-info"><p class="description">From Vriksha’s ${esc(nameOf(p.categorySlug))} collection. Speak with our studio about sizing, pricing and customisation.</p>
     <div class="quantity-row"><label for="product-quantity">Quantity</label>${quantity('product',1)}</div>
     <div class="detail-actions"><button class="button" data-action="add-detail" data-id="${esc(p.id)}">Add to cart ${icon('plus')}</button><button class="button outline" data-action="enquire-product" data-id="${esc(p.id)}">Contact Sales ↗</button></div>
     <p class="muted">Enquire on WhatsApp. Our studio will confirm the details with you.</p>
     <button class="text-button" data-action="save" data-id="${esc(p.id)}" aria-pressed="${state.saved.has(p.id)}">${icon('heart')} ${state.saved.has(p.id)?'Saved to favourites':'Save for later'}</button>
     <details open><summary>About this piece</summary><dl class="spec-grid"><dt>Collection</dt><dd>${esc(nameOf(p.categorySlug))}</dd>${p.subcategorySlug?`<dt>Series</dt><dd>${esc(subs[p.subcategorySlug])}</dd>`:''}<dt>Dimensions</dt><dd>Confirm with studio</dd><dt>Customisation</dt><dd>Discuss with studio</dd></dl></details>
     <details><summary>Care & delivery</summary><p>Ask the studio for care guidance and delivery options for your chosen piece.</p></details>
    </section>
   </div>
   <section class="related"><div class="section-heading"><h2>More from this collection</h2><a href="${browseURL({collection:p.categorySlug})}">View all ${icon('arrow')}</a></div><div class="grid">${cards(related)}</div></section>
  </div>`;
 }
 function quantity(id,value){return `<div class="quantity" data-quantity="${esc(id)}"><button data-action="quantity" data-step="-1" aria-label="Decrease quantity" ${value===1?'disabled':''}>−</button><input type="number" min="1" max="99" step="1" value="${value}" id="${id==='product'?'product-quantity':'qty-'+esc(id)}" aria-label="Quantity${id==='product'?'':' for '+esc(byId.get(id)?.title)}" data-qty-id="${esc(id)}"><button data-action="quantity" data-step="1" aria-label="Increase quantity" ${value===99?'disabled':''}>+</button></div>`}
 function cartView(){const entries=Object.entries(state.cart);if(!entries.length)return `<div class="container">${empty('Your cart is waiting','Add a few pieces you like, then contact our studio to discuss your selection.',{symbol:'bag'})}</div>`;return `<div class="container"><nav class="breadcrumb"><a href="/products/">← Continue browsing</a></nav><div class="cart-heading"><h1 tabindex="-1">Your cart</h1><p class="muted">${countPieces()} pieces</p></div><div class="cart-layout"><section aria-label="Selected pieces">${entries.map(([id,q])=>{const p=byId.get(id);return `<article class="cart-item"><a href="${productURL(p)}" aria-label="View ${esc(p.title)}">${picture(p,{slot:'cart'})}</a><div><span class="category-label">${esc(nameOf(p.categorySlug))}</span><div class="item-top"><h2><a href="${productURL(p)}">${esc(p.title)}</a></h2><button class="text-button" data-action="remove" data-id="${esc(id)}" aria-label="Remove ${esc(p.title)} from cart">Remove</button></div><p>Price on request</p>${quantity(id,q)}</div></article>`}).join('')}<div class="notes"><label for="cart-notes">Make it personal <span>(optional)</span></label><textarea id="cart-notes" rows="3" maxlength="2000" placeholder="Gift occasion, customisation or a question…">${esc(state.notes)}</textarea></div>${!storageOK?'<p class="muted">Your browser cannot save this selection between visits. Keep this tab open while browsing.</p>':''}</section><aside class="enquiry-summary"><h2>Let’s talk about your pieces</h2><div class="summary-row"><span>Your selection</span><span>${countPieces()} pieces</span></div><p>Send your selection to our studio on WhatsApp. We’ll confirm pricing, availability and delivery with you.</p><button class="button" data-action="enquire-cart">Contact Sales ↗</button><p class="muted">Review your message, then continue to WhatsApp. Your pieces and notes will be included.</p></aside></div></div>`}
 function savedView(){const found=products.filter(p=>state.saved.has(p.id));return `<div class="container">${found.length?`<div class="section-heading"><h1 tabindex="-1">Saved pieces</h1><span class="muted">${found.length} saved</span></div><p class="muted" style="margin-bottom:25px">A little inspiration, kept together on this device.</p><div class="grid">${cards(found)}</div>`:empty('Keep your favourites close','Tap the heart on a piece to save it here. No account needed.',{symbol:'heart'})}</div>`}
 function storyView(){return `<div class="container editorial"><section class="editorial-hero"><div><span class="eyebrow">OUR STORY</span><h1 tabindex="-1">Art, stories and<br>a personal touch.</h1><p>A boutique creative studio, born from the shared passion of Vasumathi and Ramesh Kannan.</p></div><img src="${base}/homepage/office1.webp" alt="Inside Vriksha’s Chennai studio" width="640" height="550"></section><div class="story-text">${story.map(p=>`<p>${esc(p)}</p>`).join('')}<a class="button" href="/products/">Explore our collections ${icon('arrow')}</a></div></div>`}
 function giftingView(){const mementos=products.filter(p=>p.categorySlug==='mementos').slice(0,4);return `<div class="container editorial"><section class="gifting-intro"><span class="eyebrow">CUSTOM GIFTING</span><h1 tabindex="-1">A meaningful moment.<br>A personal keepsake.</h1><p>Customised mementos, personalised cards and keepsakes for weddings, special occasions and celebrations. Tell us what you have in mind, and we’ll take it from there.</p></section><div class="occasion-grid"><section class="occasion"><h2>Weddings & celebrations</h2><p>Pieces to mark your day and thank the people who share it.</p></section><section class="occasion"><h2>Mementos & milestones</h2><p>A personal way to recognise a moment, a person or an achievement.</p></section><section class="occasion"><h2>Made for your occasion</h2><p>Discuss quantities, personalisation and your ideas directly with the studio.</p></section></div><div class="section-heading"><h2>Explore our mementos</h2><a href="${browseURL({collection:'mementos'})}">View all ${icon('arrow')}</a></div><div class="grid">${cards(mementos)}</div><form class="gift-form" id="gift-form"><h2>Tell us about your idea</h2><div class="form-grid"><div class="field"><label for="gift-occasion">Occasion</label><select id="gift-occasion" name="occasion"><option>Wedding or celebration</option><option>Milestone or recognition</option><option>Personal gift</option><option>Another occasion</option></select></div><div class="field"><label for="gift-quantity">Approximate quantity <span class="muted">(optional)</span></label><input id="gift-quantity" name="quantity" type="number" min="1" max="100000" step="1" inputmode="numeric" placeholder="e.g. 25"></div><div class="field full"><label for="gift-brief">Your idea</label><textarea id="gift-brief" name="brief" rows="4" maxlength="2000" required placeholder="Tell us about the pieces, personalisation or occasion you have in mind."></textarea></div></div><button class="button" type="submit">Discuss with our studio ↗</button><p class="muted">Review your message before continuing to WhatsApp.</p></form></div>`}
 function contactView(){return `<div class="container"><div class="contact-grid"><section><span class="eyebrow">VISIT & CONTACT</span><h1 tabindex="-1">Let’s find your piece.</h1><p class="lead">A question about a piece, a gift or something you’d like made personal? Speak directly with our studio.</p><button class="button" data-action="enquire-general">Contact Sales on WhatsApp ↗</button><div class="contact-block"><h2>Visit our Chennai studio</h2><address>1B, Prince Arcade<br>22A, Cathedral Road<br>Chennai 600086</address><a href="https://share.google/kbWV3gm5zbcfwQT9h" target="_blank" rel="noopener noreferrer">Get directions ↗</a><p class="muted">Please call ahead to plan your visit.</p></div><div class="contact-block"><h2>Call or write to us</h2><p>Vasumathi Ramesh<br><a href="tel:+919940419286">+91 99404 19286</a></p><p>Ramesh Kannan<br><a href="tel:+919444403249">+91 94444 03249</a></p><a href="mailto:vrikshaa@gmail.com">vrikshaa@gmail.com</a></div></section><section aria-label="The studio"><img class="contact-photo" src="${base}/homepage/contact-image.webp" alt="Vriksha’s studio interior" width="640" height="640" loading="lazy"><div class="contact-block"><h2>Stay in touch</h2><nav class="social-links" aria-label="Social media"><a href="https://www.instagram.com/vrikshapresentationport/" target="_blank" rel="noopener noreferrer">Instagram ↗</a><a href="https://www.facebook.com/VrikshaAPresentationPort/" target="_blank" rel="noopener noreferrer">Facebook ↗</a></nav></div><a class="button outline" href="/story/">Get to know Vriksha ${icon('arrow')}</a></section></div></div>`}
 function updatePageMeta(){
  const page=metadata(route,siteOrigin);
  document.title=page.title;
  $$('[data-page-meta]',document.head).forEach(tag=>tag.remove());
  for(const [name,attrs] of vrikshaHeadTags(page)){
   const tag=document.createElement(name);
   tag.setAttribute('data-page-meta','');
   for(const [key,value] of Object.entries(attrs))tag.setAttribute(key,value);
   document.head.append(tag);
  }
 }
 function render({restore=false,keepFocus=false,found}={}){
  stopFeaturedCarousel?.();
  stopFeaturedCarousel=undefined;
  route=parseRoute();
  const views={home:homeView,picks:studioPicksView,browse:()=>browse(found),product:productView,cart:cartView,saved:savedView,story:storyView,gifting:giftingView,contact:contactView,
   missing:()=>`<div class="container">${empty('Let’s get you back to the collection','The page you’re looking for is unavailable.')}</div>`};
  $('#main').innerHTML=views[route.view]();
  $('#main').removeAttribute('data-initial-route');
  updatePageMeta();
  $$('[data-icon]').forEach(e=>{if(!e.querySelector('svg'))e.insertAdjacentHTML('afterbegin',icon(e.dataset.icon))});
  $$('.desktop-nav a,.bottom-nav a').forEach(a=>{
   a.removeAttribute('aria-current');
   const target=resolve(new URL(a.href));
   if(target.view===route.view&&(!a.closest('.desktop-nav')||target.collection===route.collection))a.setAttribute('aria-current','page');
  });
  const mobileEnquiry=$('.bottom-nav button.bottom-sales');
  mobileEnquiry.hidden=!route.product;
  mobileEnquiry.dataset.id=route.product?.id||'';
  $('.bottom-nav a.bottom-sales').hidden=!!route.product;
  $('#mobile-search-area').hidden=!['home','browse'].includes(route.view);
  $$('.search-form input[name="q"]').forEach(input=>{const value=route.params.q||'';if(input.value!==value)input.value=value});
  updateCounts();
  lastAddress=address();
  const saved=restore?snapshots.get(lastAddress):null;
  if(route.view==='home')stopFeaturedCarousel=setupFeaturedCarousel(saved?.featured||0);
  if(saved){
   requestAnimationFrame(()=>{
    window.scrollTo(0,saved.scroll);
    if(saved.focus)$(`[data-focus-key="${CSS.escape(saved.focus)}"]`)?.focus({preventScroll:true});
   });
  }else if(!keepFocus){
   window.scrollTo(0,0);
   requestAnimationFrame(()=>$('h1',$('#main'))?.focus({preventScroll:true}));
  }
 }
 function add(id,q=1){state.cart[id]=Math.min(99,(state.cart[id]||0)+q);persist();updateCounts();notice('Added to your cart.','<a href="/cart/">View cart →</a>')}
 function subOptions(collection,selected=''){const available=[...new Set(products.filter(p=>!collection||p.categorySlug===collection).map(p=>p.subcategorySlug).filter(Boolean))];return '<option value="">All Series</option>'+available.map(s=>`<option value="${s}" ${s===selected?'selected':''}>${esc(subs[s]||s)}</option>`).join('')}
 function showDialog(id){const d=$('#'+id);if(!d.open)d.showModal()}
 function draftPreview(message){$('#enquiry-text').value=message;$('#copy-status').textContent='';const url='https://wa.me/919940419286?text='+encodeURIComponent(message);const long=url.length>6000;$('#whatsapp-link').href=long?'https://wa.me/919940419286':url;$('#enquiry-help').textContent=long?'This selection is long. Copy the message, then paste it into WhatsApp.':'WhatsApp opens a draft for you to send.';$('#whatsapp-link').textContent=long?'Open WhatsApp ↗':'Continue to WhatsApp ↗';showDialog('enquiry-dialog')}
 function itemMessage(entries,notes=''){return 'Hello Vriksha, I would like to enquire about:\n\n'+entries.map(([id,q],i)=>{const p=byId.get(id);return `${i+1}. ${p.title} — Qty ${q}\nCollection: ${nameOf(p.categorySlug)}\nReference: ${p.id}\n${new URL(productURL(p),siteOrigin||location.origin)}`}).join('\n\n')+(notes?'\n\nNotes: '+notes:'')+'\n\nPlease confirm price, availability and delivery options.'}
 function changeQuantity(input,value){const id=input.dataset.qtyId;const q=Math.max(1,Math.min(99,Math.round(Number(value)||1)));input.value=q;const group=input.closest('.quantity');group.querySelector('[data-step="-1"]').disabled=q===1;group.querySelector('[data-step="1"]').disabled=q===99;if(id!=='product'){state.cart[id]=q;persist();updateCounts();$$('.cart-heading .muted,.summary-row span:last-child').forEach(e=>e.textContent=`${countPieces()} pieces`)}}
 document.addEventListener('click',event=>{
  const link=event.target.closest('a[href^="/"]');
  if(link&&link.origin===location.origin&&!link.target&&!link.hasAttribute('download')&&!event.defaultPrevented&&event.button===0&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey){
   event.preventDefault();
   $$('dialog[open]').forEach(dialog=>dialog.close());
   navigate(link.pathname+link.search);
   return;
  }
  const b=event.target.closest('[data-action]');if(!b)return;const id=b.dataset.id;switch(b.dataset.action){case'menu':showDialog('menu-dialog');break;case'close-dialog':b.closest('dialog').close();break;case'add':add(id);break;case'add-detail':add(id,Number($('#product-quantity').value)||1);break;case'save':{const saving=!state.saved.has(id);saving?state.saved.add(id):state.saved.delete(id);persist();if(route.view==='saved'){render({keepFocus:true});$('h1')?.focus({preventScroll:true})}else $$(`[data-action="save"][data-id="${CSS.escape(id)}"]`).forEach(btn=>{btn.setAttribute('aria-pressed',saving);if(btn.classList.contains('save'))btn.setAttribute('aria-label',`${saving?'Unsave':'Save'} ${byId.get(id).title}`);else btn.innerHTML=icon('heart')+(saving?' Saved to favourites':' Save for later')});break}case'more':{const found=matching(route.params),start=pageSize;pageSize+=24;$('#product-grid').insertAdjacentHTML('beforeend',cards(found.slice(start,pageSize),{slot:'card'}));$('#shown-count').textContent=`Showing ${Math.min(pageSize,found.length)} of ${found.length} pieces`;const first=$$('#product-grid .product-card')[start]?.querySelector('a');if(pageSize>=found.length)b.remove();first?.focus({preventScroll:true});remember();break}case'filters':{filterDraft={...route.params};$('#filter-collection').innerHTML='<option value="">All Collections</option>'+collections.map(c=>`<option value="${c.id}" ${c.id===filterDraft.collection?'selected':''}>${esc(c.name)} (${c.count})</option>`).join('');$('#filter-sub').innerHTML=subOptions(filterDraft.collection,filterDraft.sub);updateFilterCount();showDialog('filter-dialog');break}case'reset-filters':$('#filter-collection').value='';$('#filter-sub').innerHTML=subOptions('');filterDraft={q:route.params.q,sort:route.params.sort};updateFilterCount();break;case'zoom':openImageViewer(byId.get(id),$('img',b));break;case'quantity':{const input=$('input',b.closest('.quantity'));changeQuantity(input,Number(input.value)+Number(b.dataset.step));break}case'remove':{removed={id,q:state.cart[id]};delete state.cart[id];persist();render({keepFocus:true});$('h1')?.focus({preventScroll:true});notice('Piece removed from your cart.','<button data-action="undo">Undo</button>');break}case'undo':if(removed){state.cart[removed.id]=removed.q;removed=null;persist();render({keepFocus:true});notice('Piece restored to your cart.')}break;case'enquire-product':draftPreview(itemMessage([[id,Number($('#product-quantity').value)||1]]));break;case'enquire-cart':draftPreview(itemMessage(Object.entries(state.cart),state.notes));break;case'enquire-general':draftPreview('Hello Vriksha, I would like to speak with your studio about your pieces.');break;case'copy-enquiry':{const value=$('#enquiry-text').value;navigator.clipboard?.writeText(value).then(()=>{$('#copy-status').textContent='Message copied.'}).catch(()=>{selectMessage()});if(!navigator.clipboard)selectMessage();break}}});
 // Image zoom is relative to the initial fit-to-window size.
 const zoom={scale:1,x:0,y:0,pointers:new Map(),pinch:null};
 const viewport=$('#zoom-viewport'),imageDialog=$('#image-dialog');
 let zoomImage=$('#zoom-image'),imageRequest=0;
 function paintZoom(){
  const limitX=Math.max(0,(zoomImage.clientWidth*zoom.scale-(viewport.clientWidth-24))/2);
  const limitY=Math.max(0,(zoomImage.clientHeight*zoom.scale-(viewport.clientHeight-24))/2);
  zoom.x=Math.max(-limitX,Math.min(limitX,zoom.x));zoom.y=Math.max(-limitY,Math.min(limitY,zoom.y));
  zoomImage.style.transform=`translate(${zoom.x}px,${zoom.y}px) scale(${zoom.scale})`;
  $('#zoom-level').value=Math.round(zoom.scale*100)+'%';
  $('#zoom-out').disabled=zoom.scale<=1;$('#zoom-in').disabled=zoom.scale>=4;
  viewport.classList.toggle('is-zoomed',zoom.scale>1);
  viewport.classList.toggle('is-dragging',zoom.pointers.size===1&&zoom.scale>1);
 }
 function setZoom(value,point){
  const next=Math.max(1,Math.min(4,value));
  if(point){const r=viewport.getBoundingClientRect(),ax=point.x-r.left-r.width/2,ay=point.y-r.top-r.height/2;zoom.x=ax-(ax-zoom.x)*(next/zoom.scale);zoom.y=ay-(ay-zoom.y)*(next/zoom.scale)}
  zoom.scale=next;if(next===1){zoom.x=0;zoom.y=0}paintZoom();
 }
 function resetZoom(){zoom.scale=1;zoom.x=0;zoom.y=0;zoom.pointers.clear();zoom.pinch=null;paintZoom()}
 function openImageViewer(product,preview){
  const request=++imageRequest;
  zoomImage.src=preview?.currentSrc||productImage(product,'detail').src;
  zoomImage.alt=product.title;
  $('#image-title').textContent=product.title;
  showDialog('image-dialog');resetZoom();
  const original=new Image();
  original.src=base+(product.zoomImg||product.img);
  original.decode().then(()=>{
   if(request!==imageRequest||!imageDialog.open)return;
   original.id=zoomImage.id;
   original.alt=zoomImage.alt;
   original.draggable=false;
   zoomImage.replaceWith(original);
   zoomImage=original;
   paintZoom();
  }).catch(()=>{});
 }
 $('#zoom-in').addEventListener('click',()=>setZoom(zoom.scale+.25));
 $('#zoom-out').addEventListener('click',()=>setZoom(zoom.scale-.25));
 $('#zoom-reset').addEventListener('click',resetZoom);
 viewport.addEventListener('wheel',event=>{event.preventDefault();setZoom(zoom.scale*Math.exp(-event.deltaY*.0025),{x:event.clientX,y:event.clientY})},{passive:false});
 viewport.addEventListener('dblclick',event=>{event.preventDefault();setZoom(zoom.scale>1?1:2,{x:event.clientX,y:event.clientY})});
 function pinchPosition(){const [a,b]=[...zoom.pointers.values()];return {distance:Math.hypot(a.x-b.x,a.y-b.y),mid:{x:(a.x+b.x)/2,y:(a.y+b.y)/2}}}
 viewport.addEventListener('pointerdown',event=>{
  if(event.pointerType==='mouse'&&event.button!==0)return;
  zoom.pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});viewport.setPointerCapture(event.pointerId);
  if(zoom.pointers.size===2)zoom.pinch=pinchPosition();paintZoom();
 });
 viewport.addEventListener('pointermove',event=>{
  if(!zoom.pointers.has(event.pointerId))return;
  const previous=zoom.pointers.get(event.pointerId);zoom.pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  if(zoom.pointers.size===2){const current=pinchPosition();if(zoom.pinch&&zoom.pinch.distance>0){setZoom(zoom.scale*current.distance/zoom.pinch.distance,current.mid);zoom.x+=current.mid.x-zoom.pinch.mid.x;zoom.y+=current.mid.y-zoom.pinch.mid.y;paintZoom()}zoom.pinch=current}
  else if(zoom.pointers.size===1&&zoom.scale>1){zoom.x+=event.clientX-previous.x;zoom.y+=event.clientY-previous.y;paintZoom()}
 });
 function releaseZoomPointer(event){zoom.pointers.delete(event.pointerId);if(zoom.pointers.size<2)zoom.pinch=null;paintZoom()}
 viewport.addEventListener('pointerup',releaseZoomPointer);viewport.addEventListener('pointercancel',releaseZoomPointer);viewport.addEventListener('lostpointercapture',releaseZoomPointer);
 imageDialog.addEventListener('close',()=>{if(!imageDialog.open){imageRequest++;resetZoom()}});
 $('#image-dialog').addEventListener('keydown',event=>{if(event.ctrlKey||event.metaKey||event.altKey)return;if(['+','=','-','0'].includes(event.key)){event.preventDefault();if(event.key==='0')resetZoom();else setZoom(zoom.scale+(event.key==='-'?-.25:.25))}});
 window.addEventListener('resize',()=>{if($('#image-dialog').open)paintZoom()});
 function selectMessage(){$('#enquiry-text').focus();$('#enquiry-text').select();$('#copy-status').textContent='Message selected. Copy it using your device’s copy command.'}
 function updateFilterCount(){filterDraft.collection=$('#filter-collection').value;filterDraft.sub=$('#filter-sub').value;$('#filter-count').textContent=`${matching(filterDraft).length} pieces match your filters.`}
 $('#filter-collection').addEventListener('change',()=>{$('#filter-sub').innerHTML=subOptions($('#filter-collection').value);updateFilterCount()});$('#filter-sub').addEventListener('change',updateFilterCount);
 $('#filter-dialog').addEventListener('close',()=>{if($('#filter-dialog').returnValue==='apply')navigate(browseURL(filterDraft))});
 document.addEventListener('submit',event=>{if(event.target.matches('.search-form')){event.preventDefault();const input=$('input[name="q"]',event.target);applySearch(input,input.value.trim());closeSuggestions()}if(event.target.id==='gift-form'){event.preventDefault();const data=new FormData(event.target);draftPreview(`Hello Vriksha, I would like to discuss custom gifting.\n\nOccasion: ${data.get('occasion')}\n${data.get('quantity')?'Approximate quantity: '+data.get('quantity')+'\n':''}My idea: ${data.get('brief')}\n\nPlease advise on options, pricing and timing.`)}});
 document.addEventListener('change',event=>{if(event.target.id==='sort-order')navigate(browseURL({...route.params,sort:event.target.value}));if(event.target.id==='desktop-sub')navigate(browseURL({...route.params,sub:event.target.value}));if(event.target.matches('[data-qty-id]'))changeQuantity(event.target,event.target.value)});
 document.addEventListener('input',event=>{if(event.target.id==='cart-notes'){state.notes=event.target.value;persist()}});
 document.addEventListener('error',event=>{if(event.target.tagName==='IMG'&&event.target.closest('.art-image')){const fallback=document.createElement('span');fallback.className='error-image';fallback.textContent='Image unavailable. Contact the studio for a photograph.';event.target.replaceWith(fallback)}},true);
 $$('dialog').forEach(dialog=>{dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});dialog.addEventListener('close',()=>{dialog.returnValue='';})});
 // Keep Tab at either edge inside the dialog, including browsers that otherwise
 // move focus to browser chrome. Native dialogs handle Escape and restoration.
 $$('dialog').forEach(dialog=>dialog.addEventListener('keydown',event=>{if(event.key!=='Tab')return;const items=$$('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]',dialog).filter(e=>e.getClientRects().length);const first=items[0],last=items.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus()}}));
 history.scrollRestoration='manual';
 function restoreHistory(){
  if(address()===lastAddress&&!location.hash.startsWith('#/'))return;
  closeSuggestions();
  $$('dialog[open]').forEach(dialog=>dialog.close());
  remember();
  renderAddress();
 }
 window.addEventListener('popstate',restoreHistory);
 window.addEventListener('hashchange',restoreHistory);
 $('#year').textContent=new Date().getFullYear();$$('.search-form button[type="submit"]').forEach(button=>button.innerHTML=icon('search'));$('[data-action="menu"]').innerHTML=icon('menu');
 $('.skip-link').addEventListener('click',event=>{event.preventDefault();$('#main').focus();$('#main').scrollIntoView({block:'start'})});
 setupSearch();
 render({keepFocus:true});
})();
