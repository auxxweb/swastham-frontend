import sharp from "sharp";
const [out, ...files] = process.argv.slice(2);
const metas = await Promise.all(files.map(f => sharp(f).metadata()));
const W = metas.reduce((a,m)=>a+m.width+20,0), H = Math.max(...metas.map(m=>m.height));
let x=0; const comps=[];
for (let i=0;i<files.length;i++){ comps.push({input:files[i],left:x,top:0}); x+=metas[i].width+20; }
await sharp({create:{width:W,height:H,channels:3,background:"#f0f"}}).composite(comps).jpeg({quality:70}).toFile(out);
console.log(out,W,H);
