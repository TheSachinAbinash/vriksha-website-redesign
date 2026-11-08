const productImageWidths = [240,360,560,760];
const homeFeatureId = 'brass-idols-on-silk__direct__1';
const productImageSizes = {
 card: '(max-width: 760px) calc(50vw - 23px), (max-width: 1100px) calc(33.33vw - 106px), (max-width: 1312px) calc(25vw - 94px), 234px',
 feature: '(max-width: 760px) calc(50vw - 23px), (max-width: 1100px) calc(33.33vw - 42px), 300px',
 detail: '(max-width: 760px) calc(100vw - 32px), (max-width: 1184px) calc(50vw - 62px), 530px',
 hero: '(max-width: 438px) calc(46vw - 29px), (max-width: 760px) 172px, (max-width: 1312px) calc(37vw - 90px), 390px',
 collection: '(max-width: 760px) 90px, 130px',
 story: '(max-width: 760px) 240px, 300px',
 cart: '110px'
};

function productVariant(product,width) {
 return '/assets/responsive/'+width+'/'+product.id+'.webp';
}

function productImage(product,slot) {
 return {
  src:productVariant(product,slot==='detail'?560:360),
  srcset:productImageWidths.map(width=>productVariant(product,width)+' '+width+'w').join(', '),
  sizes:productImageSizes[slot]
 };
}

if (typeof module==='object') module.exports = {homeFeatureId,productImage,productImageWidths,productVariant};
