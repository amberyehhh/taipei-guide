// 把熊先烤成圖：手機瀏覽器畫這種濾鏡會糊也耗電，烤好後每支手機看起來都一樣
import { createRequire } from 'module'; import { readFileSync, writeFileSync } from 'fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const src=readFileSync('bears2.svg','utf8').replace('<g class="zz"','<g transform="translate(254 0) scale(-1 1)"'); // z 先反一次，整隻翻面後才是正的
const ids=[...src.matchAll(/symbol id="b-(\w+)"/g)].map(m=>m[1]).filter(i=>i!=='sit');
const b=await chromium.launch(),p=await b.newPage({viewport:{width:240,height:216},deviceScaleFactor:3}); const out={};
for(const i of ids){ await p.setContent(`<body style="margin:0;background:transparent"><svg width="240" height="216" viewBox="0 -8 240 216">${src}<g transform="translate(240 0) scale(-1 1)"><use href="#b-${i}" x="8" width="220" height="200"/></g></svg>`);
  const png=(await p.screenshot({omitBackground:true})).toString('base64');
  out[i]=await p.evaluate(async d=>{const m=new Image();m.src='data:image/png;base64,'+d;await m.decode();const c=document.createElement('canvas');c.width=m.width;c.height=m.height;c.getContext('2d').drawImage(m,0,0);return c.toDataURL('image/webp',.86)},png); }
writeFileSync('bears.json',JSON.stringify(out)); console.log(Object.entries(out).map(([k,v])=>k+' '+Math.round(v.length/1024)+'KB').join(', ')); await b.close();
