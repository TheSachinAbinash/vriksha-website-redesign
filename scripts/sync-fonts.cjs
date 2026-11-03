const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),out=path.join(root,'prototype/assets/fonts');fs.mkdirSync(out,{recursive:true});
const fonts=[{package:'lora',family:'Lora',weights:'400 500'},{package:'nunito-sans',family:'Nunito Sans',weights:'400 700'}];
const faces=[],manifest=[];
for(const font of fonts){const source=path.join(root,'node_modules/@fontsource-variable',font.package);const meta=JSON.parse(fs.readFileSync(path.join(source,'package.json'),'utf8'));const css=fs.readFileSync(path.join(source,'wght.css'),'utf8');
 for(const block of css.matchAll(/@font-face\s*\{([^}]+)\}/g)){const body=block[1];const file=body.match(/url\(['"]?\.\/files\/([^)'"\s]+\.woff2)['"]?\)/)?.[1];if(!file||!/-latin(?:-ext)?-wght-normal\.woff2$/.test(file))continue;
  const buffer=fs.readFileSync(path.join(source,'files',file));fs.writeFileSync(path.join(out,file),buffer);const unicode=body.match(/unicode-range:\s*([^;]+);/i)?.[1];faces.push(`@font-face{font-family:'${font.family}';font-style:normal;font-weight:${font.weights};font-display:swap;src:url('./${file}') format('woff2');${unicode?'unicode-range:'+unicode+';':''}}`);manifest.push({family:font.family,package:'@fontsource-variable/'+font.package,version:meta.version,path:'assets/fonts/'+file,bytes:buffer.length,sha256:crypto.createHash('sha256').update(buffer).digest('hex')});
 }
 const license=path.join(source,'LICENSE');fs.copyFileSync(license,path.join(out,font.package+'-LICENSE.txt'));
}
if(faces.length!==4)throw new Error(`Expected Latin and Latin Extended subsets for both fonts; found ${faces.length}`);
fs.writeFileSync(path.join(out,'fonts.css'),faces.join('\n')+'\n');fs.writeFileSync(path.join(out,'font-manifest.json'),JSON.stringify(manifest,null,2)+'\n');console.log(`Self-hosted ${faces.length} font subsets with licenses.`);
