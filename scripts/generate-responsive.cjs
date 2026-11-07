const fs = require('node:fs/promises');
const path = require('node:path');
const sharp = require('sharp');
const {products} = require('./read-catalogue.cjs');
const {productImageWidths,productVariant} = require('../prototype/media.js');

const site = path.resolve(__dirname,'../prototype');
const output = path.join(site,'assets/responsive');

async function generate(product,work) {
 const original = await fs.readFile(path.join(site,'assets/images',product.img));
 const image = sharp(original);
 const {width,height} = await image.metadata();
 if (width<Math.max(...productImageWidths) || height<1) throw new Error('Unexpected image dimensions for '+product.id);
 for (const size of productImageWidths) {
  const file = path.join(work,String(size),path.basename(productVariant(product,size)));
  await image.clone().resize({width:size}).webp({quality:size<=360?74:78}).toFile(file);
 }
}

async function main() {
 const cache = path.resolve(site,'../.cache');
 await fs.mkdir(cache,{recursive:true});
 const work = await fs.mkdtemp(path.join(cache,'responsive-'));
 try {
  await Promise.all(productImageWidths.map(width=>fs.mkdir(path.join(work,String(width)))));
  let next = 0;
  const workers = await Promise.allSettled(Array.from({length:4},async()=>{
   while (next<products.length) await generate(products[next++],work);
  }));
  const failure = workers.find(worker=>worker.status==='rejected');
  if (failure) throw failure.reason;
  await fs.rm(output,{recursive:true,force:true});
  await fs.rename(work,output);
  console.log(`Generated ${products.length*productImageWidths.length} responsive catalogue images.`);
 } finally {
  await fs.rm(work,{recursive:true,force:true});
 }
}

main().catch(error=>{console.error(error);process.exitCode=1});
