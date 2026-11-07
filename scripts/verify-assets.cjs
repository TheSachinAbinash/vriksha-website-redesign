const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {createVrikshaRoutes}=require('../prototype/routes.js');
const {productImageWidths,productVariant}=require('../prototype/media.js');
const data=require('./read-catalogue.cjs');
const root=path.resolve(__dirname,'..'),site=path.join(root,'prototype');
const read=relative=>fs.readFileSync(path.join(site,relative),'utf8');
const digest=buffer=>crypto.createHash('sha256').update(buffer).digest('hex');
const images=JSON.parse(read('assets/image-manifest.json')),fonts=JSON.parse(read('assets/fonts/font-manifest.json'));
for(const asset of [...images,...fonts]){const buffer=fs.readFileSync(path.join(site,asset.path));if(buffer.length!==asset.bytes||digest(buffer)!==asset.sha256)throw new Error(`Asset integrity failure: ${asset.path}`)}
if(data.products.length!==330||new Set(data.products.map(p=>p.id)).size!==330)throw new Error('Catalogue record count or IDs changed');
for(const product of data.products){
 fs.accessSync(path.join(site,'assets/images',product.img));
 if(product.zoomImg)fs.accessSync(path.join(site,'assets/images',product.zoomImg));
 for(const width of productImageWidths){
  const variant=path.join(site,productVariant(product,width));
  if(!fs.statSync(variant,{throwIfNoEntry:false})?.size)throw new Error('Missing responsive image '+variant+'. Run npm run assets:responsive.');
 }
}
for(const required of ['assets/images/vriksha-logo-final.webp','assets/images/homepage/office1.webp','assets/images/homepage/contact-image.webp','assets/fonts/fonts.css','assets/fonts/lora-LICENSE.txt','assets/fonts/nunito-sans-LICENSE.txt'])fs.accessSync(path.join(site,required));
const html=read('index.html'),css=read('styles.css');
if(/<(?:script|img)[^>]+src=["']https?:|<link[^>]+href=["']https?:/i.test(html))throw new Error('HTML still loads a remote asset');
if(/(?:url\(\s*["']?|@import\s*["'])https?:/i.test(css))throw new Error('CSS still loads a remote asset');
if(createVrikshaRoutes(data).imageRoot!=='/assets/images')throw new Error('Application image root is not local');
console.log(`Verified ${images.length} originals, ${fonts.length} font subsets and responsive images for all 330 catalogue records.`);
