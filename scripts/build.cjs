const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');execFileSync(process.execPath,[path.join(__dirname,'verify-assets.cjs')],{stdio:'inherit'});
const out=path.join(root,'dist');fs.mkdirSync(out,{recursive:true});
for(const name of ['index.html','styles.css','app.js','data.js','assets'])fs.cpSync(path.join(root,'prototype',name),path.join(out,name),{recursive:true});
console.log('Static frontend built in dist/.');
