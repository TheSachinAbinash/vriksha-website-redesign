function createVrikshaRoutes({products,collections,subs}) {
 const pages = {
  '/': {view:'home', title:'Vriksha — Indian Home Décor', description:'Explore Vriksha’s Indian home décor, brass art and personalised gifting. Discover a piece and speak with our Chennai studio.'},
  '/products/': {view:'browse', title:'All Collections', description:'Browse Vriksha’s Indian home décor, from brass and silk to serving trays and personalised mementos.'},
  '/studio-picks/': {view:'picks', title:'Studio Picks', description:'A small selection of brass art, serving trays and keepsakes from the Vriksha catalogue.'},
  '/story/': {view:'story', title:'Our Story', description:'Meet Vasumathi and Ramesh Kannan, the founders behind Vriksha’s Chennai creative studio.'},
  '/gifting/': {view:'gifting', title:'Custom Gifting', description:'Discuss personalised mementos and keepsakes for weddings, milestones and celebrations with Vriksha.'},
  '/contact/': {view:'contact', title:'Visit & Contact', description:'Find Vriksha’s Chennai studio, get directions or contact the team about a piece or a gift.'},
  '/saved/': {view:'saved', title:'Saved Pieces', description:'Revisit the Vriksha pieces you’ve saved on this device.', noindex:true},
  '/cart/': {view:'cart', title:'Your Cart', description:'Review the Vriksha pieces you’ve selected and prepare a WhatsApp enquiry.', noindex:true}
 };
 const notFound = {view:'missing', title:'Page unavailable', description:'Explore Vriksha’s collections or contact our Chennai studio for help.', noindex:true};
 const imageRoot = '/assets/images';
 const productURL = product => '/pieces/'+product.id.replaceAll('__','/').replace('/direct/','/')+'/';
 const routes = new Map(Object.entries(pages));
 const productById = new Map();
 const seriesParent = new Map();
 for (const product of products) {
  const path = productURL(product);
  if (routes.has(path)) throw new Error('Duplicate product path: '+path);
  routes.set(path,{view:'product', product});
  productById.set(product.id,product);
  if (product.subcategorySlug) seriesParent.set(product.subcategorySlug,product.categorySlug);
 }
 for (const {id} of collections) routes.set('/products/'+id+'/',{view:'browse',collection:id});
 for (const [sub,collection] of seriesParent) routes.set('/products/'+collection+'/'+sub+'/',{view:'browse',collection,sub});

 function browseURL({collection,sub,q,sort} = {}) {
  let path = '/products/';
  const query = new URLSearchParams();
  if (collection && routes.has(path+collection+'/')) {
   path += collection+'/';
   if (seriesParent.get(sub)===collection) path += sub+'/';
  } else if (seriesParent.has(sub)) query.set('sub',sub);
  if (q) query.set('q',q);
  if (sort==='az' || sort==='za') query.set('sort',sort);
  return path+(query.size ? '?'+query : '');
 }

 const legacyPages = {'/home':'/','/story':'/story/','/gifting':'/gifting/','/contact':'/contact/','/saved':'/saved/','/cart':'/cart/'};
 function resolve(url) {
  const path = url.pathname.replace(/\/index\.html$/,'/').replace(/\/?$/,'/');
  const query = Object.fromEntries(url.searchParams);
  let redirect;
  if (url.hash.startsWith('#/')) {
   const [legacy,search] = url.hash.slice(1).split(/\?(.*)/s);
   if (legacy.startsWith('/product/')) {
    let id;
    try { id = decodeURIComponent(legacy.slice('/product/'.length)); } catch {}
    const product = productById.get(id);
    if (product) redirect = productURL(product);
   } else if (legacy==='/browse') redirect = browseURL(Object.fromEntries(new URLSearchParams(search)));
   else redirect = Object.hasOwn(legacyPages,legacy) ? legacyPages[legacy] : undefined;
   if (!redirect) redirect = '/404.html';
  } else if (path==='/search/' || (path==='/products/' && query.collection)) {
   redirect = browseURL(query);
  } else if (routes.has(path) && url.pathname!==path) redirect = path+url.search+url.hash;
  if (redirect) return {...resolve(new URL(redirect,url)),redirect};

  const entry = routes.get(path) || notFound;
  const {view,collection,sub,product} = entry;
  const params = {};
  if (view==='browse') {
   if (collection) params.collection = collection;
   if (sub || (!collection && seriesParent.has(query.sub))) params.sub = sub || query.sub;
   if (query.q) params.q = query.q;
   if (query.sort==='az' || query.sort==='za') params.sort = query.sort;
  }
  return {...entry,path,params};
 }

 function metadata(route,origin) {
  let {title,description} = route;
  const collection = collections.find(item=>item.id===(route.product?.categorySlug || route.collection));
  const name = subs[route.sub] || collection?.name;
  const cover = route.product || products.find(product=>product.categorySlug===route.collection && (!route.sub || product.subcategorySlug===route.sub));
  if (route.product) {
   title = route.product.title+' | '+collection.name;
   description = 'Discover '+route.product.title+' from Vriksha’s '+collection.name+' collection. Contact our Chennai studio about pricing and customisation.';
  } else if (route.params.q) {
   title = 'Search results';
   description = 'Search Vriksha’s catalogue by piece, collection or series.';
  } else if (name) {
   title = name;
   description = 'Explore '+name+' from Vriksha’s Chennai studio. Browse the pieces and enquire on WhatsApp.';
  }
  const publicPage = origin && !route.noindex && !route.params.q && (!route.params.sub || route.sub);
  return {
   title:route.view==='home' ? title : title+' — Vriksha',
   description,
   canonical:publicPage ? origin+route.path : '',
   image:publicPage ? new URL(imageRoot+(cover?.img || '/vriksha-logo-final.webp'),origin).href : '',
   imageAlt:cover?.title || 'Vriksha'
  };
 }

 return {browseURL,imageRoot,metadata,productURL,resolve,
  publicPaths:[...routes].filter(([,entry])=>!entry.noindex).map(([path])=>path),
  allPaths:[...routes.keys(),'/search/']
 };
}

function vrikshaHeadTags(metadata) {
 const tags = [['meta',{name:'description',content:metadata.description}]];
 if (!metadata.canonical) tags.push(['meta',{name:'robots',content:'noindex, follow'}]);
 else tags.push(
  ['link',{rel:'canonical',href:metadata.canonical}],
  ['meta',{property:'og:type',content:'website'}],
  ['meta',{property:'og:site_name',content:'Vriksha'}],
  ['meta',{property:'og:title',content:metadata.title}],
  ['meta',{property:'og:description',content:metadata.description}],
  ['meta',{property:'og:url',content:metadata.canonical}],
  ['meta',{property:'og:image',content:metadata.image}],
  ['meta',{property:'og:image:alt',content:metadata.imageAlt}]
 );
 return tags;
}

if (typeof module==='object') module.exports = {createVrikshaRoutes,vrikshaHeadTags};
