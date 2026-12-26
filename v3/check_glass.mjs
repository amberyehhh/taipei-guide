import {chromium,url,out,ok,page,sheet,bad} from './lib.mjs';import {copyFileSync} from 'fs';
const b=await chromium.launch(),p=await page(b,390,844,'玻璃');await p.goto(url+'?step=1&mode=tra&dir=out&lang=vi');
for(const [btn,d] of [['[data-do=ask]','#cards'],['#more','#menu']]){await p.click(btn);await p.waitForTimeout(450);await p.mouse.click(195,90);ok(!await p.isVisible(d),'點外面要關 '+d);await p.click(btn);await p.waitForTimeout(450);await p.locator(d+' .talk').click({position:{x:40,y:8},timeout:3000});ok(await p.isVisible(d),'點裡面不能關 '+d);await p.click(d+' [data-shut]')}
await p.click('[data-do=done]');await p.waitForTimeout(1000);ok(!await p.$('.fly'),'✓ 飛完要收掉');ok(await p.evaluate(()=>{const l=document.querySelector('#lens').getBoundingClientRect(),c=document.querySelector('[aria-current]').getBoundingClientRect();return Math.abs(l.x+l.width/2-c.x-c.width/2)<1}),'鏡片對準現在這隻');
await p.emulateMedia({reducedMotion:'reduce'});await p.click('[data-do=done]');ok(!await p.$('.fly')&&await p.evaluate('st.i')===3,'減少動態時不飛但照樣換頁');
// 玻璃最深處（熊的黑色正後方）的字還要讀得清楚：量面板實際像素
await p.goto(url+'?step=1&lang=zh');await p.click('[data-do=ask]');await p.addStyleTag({content:'#cards *{visibility:hidden}'});const png=(await p.screenshot()).toString('base64');
const dark=await p.evaluate(async s=>{const i=new Image;i.src='data:image/png;base64,'+s;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);const r=document.querySelector('#cards').getBoundingClientRect(),k=i.width/innerWidth,d=x.getImageData((r.x+20)*k,(r.y+20)*k,(r.width-40)*k,(r.height-40)*k).data;let m=255;for(let n=0;n<d.length;n+=4)m=Math.min(m,d[n],d[n+1]);return m},png);
const L=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4,cr=(L(dark)+.05)/(L(0x45)+.05);console.log('面板最深處灰階',dark,'灰字對比',cr.toFixed(1));ok(cr>=4.5,'玻璃上的字太淡');
await b.close();console.log('玻璃問題',bad);
