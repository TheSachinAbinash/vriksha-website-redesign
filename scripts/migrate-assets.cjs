// Recover the public image inventory once; normal builds and tests stay offline.
const fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),site=path.join(root,'prototype');
const digest=b=>crypto.createHash('sha256').update(b).digest('hex');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const validImage=b=>(b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP')||b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))||(b[0]===255&&b[1]===216&&b[2]===255);
(async()=>{
 const sources=JSON.parse(await fs.readFile(path.join(root,'research/asset-manifest.json'),'utf8'));
 let previous=[];try{previous=JSON.parse(await fs.readFile(path.join(site,'assets/image-manifest.json'),'utf8'))}catch{}
 const known=new Map(previous.map(a=>[a.source,a]));let next=0,completed=0;const records=[],failures=[];
 async function worker(){while(next<sources.length){const source=sources[next++];const url=new URL(source.url);if(url.origin!=='https://www.vriksha.co.in')throw new Error('Unexpected asset origin');const relative='assets/images'+decodeURIComponent(url.pathname);const file=path.resolve(site,relative);if(!file.startsWith(path.join(site,'assets/images')+path.sep))throw new Error('Unsafe asset path');
  try{
   const old=known.get(source.url);let buffer;try{const existing=await fs.readFile(file);if(old&&old.sha256===digest(existing))buffer=existing}catch{}
   if(!buffer){let error;for(let attempt=0;attempt<3;attempt++){try{const response=await fetch(url,{signal:AbortSignal.timeout(25000)});if(!response.ok)throw new Error(`HTTP ${response.status}`);buffer=Buffer.from(await response.arrayBuffer());if(!validImage(buffer))throw new Error('Response is not a supported image');break}catch(e){error=e;buffer=null;if(attempt<2)await sleep((attempt+1)*700)}}if(!buffer)throw error;await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file+'.part',buffer);await fs.rename(file+'.part',file)}
   records.push({source:source.url,path:relative,bytes:buffer.length,sha256:digest(buffer)});
  }catch(error){failures.push({source:source.url,error:error.message})}
  completed++;if(completed%40===0||completed===sources.length)console.log(`${completed}/${sources.length} image references processed`);
 }}
 await Promise.all(Array.from({length:4},worker));records.sort((a,b)=>a.path.localeCompare(b.path));await fs.mkdir(path.join(site,'assets'),{recursive:true});await fs.writeFile(path.join(site,'assets/image-manifest.json'),JSON.stringify(records,null,2)+'\n');await fs.writeFile(path.join(root,'research/asset-migration.json'),JSON.stringify({references:sources.length,migrated:records.length,bytes:records.reduce((n,a)=>n+a.bytes,0),failures},null,2)+'\n');console.log(`${records.length} images migrated; ${failures.length} failures.`);if(failures.length){console.error(JSON.stringify(failures,null,2));process.exitCode=1}
})().catch(error=>{console.error(error);process.exitCode=1});
