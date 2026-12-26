import {chromium,url,out,fail,page,sheet,bad} from './lib.mjs';
const langs=[process.argv[2]],b=await chromium.launch();
const look=sel=>{document.getAnimations().forEach(a=>{try{a.finish()}catch{}});const o=[],root=document.querySelector(sel);if(document.documentElement.scrollWidth>innerWidth||root.scrollWidth>innerWidth)o.push('橫向溢出');
  for(const e of [...root.querySelectorAll('button,a,h1,h2,p,li>span,.ends span,.steps span,b')].filter(e=>e.getClientRects().length&&e.textContent.trim())){e.scrollIntoView({block:'center'});
    const r=document.createRange();r.selectNodeContents(e);const q=r.getBoundingClientRect(),g=e.getBoundingClientRect(),t=document.elementFromPoint(q.x+q.width/2,q.y+q.height/2),n=e.textContent.trim().slice(0,30);
    if(!e.contains(t)&&!t?.contains(e))o.push('被蓋住 '+n);if(q.left<-.5||q.right>innerWidth+.5||!e.matches('.code')&&e.tagName!=='H1'&&(q.left<g.left-1||q.right>g.right+1))o.push('切字 '+n);if(e.matches('button,a')&&!e.matches('.code')&&(g.height<43.9||g.width<43.9))o.push('太小 '+n);}
  scrollTo(0,0);root.scrollTop=0;if(/到了|undefined|null|NaN/.test(document.body.innerText))o.push('不該出現的字');return{o,h:document.documentElement.scrollHeight}};
const jobs=[],H=new Set;
for(const lang of langs)for(const[w,h]of[[390,844],[320,568],[768,1024],[1440,900]])for(const z of[1,2])for(const mode of['tra','hsr'])jobs.push(async()=>{let ask;const id0=`${lang} ${w} ${z}x ${mode}`,p=await page(b,w,h,id0);
  const big=()=>z===2&&p.addStyleTag({content:'html{font-size:200%}'});const see=async(s,n)=>(await p.evaluate(look,s)).o.forEach(x=>fail(`${id0} ${n} ${x}`));
  for(const dir of['out','back'])for(let i=0,n=1;i<n;i++){await p.goto(`${url}?step=${i}&mode=${mode}&dir=${dir}&lang=${lang}`);n=await p.evaluate('steps().length');await big();
    const id=`${id0} ${dir} ${i} `,r=await p.evaluate(look,'main');r.o.forEach(x=>fail(id+x));if(z===1&&r.h>h)H.add(w+'寬最高'+r.h);
    if(w===390&&z===1){const y=await p.evaluate(()=>Math.round(document.querySelector('#steps').getBoundingClientRect().bottom));if(y!==828)fail(id+'小熊列高度 '+y)}
    if(w===390&&z===1||mode==='tra'&&dir==='out'&&[0,3].includes(i)){await p.waitForTimeout(800);await p.screenshot({path:`${out}${lang}_${w}_${z}_${mode}_${dir}_${i}.png`,fullPage:true})}
    const L=await p.evaluate('cur().say.length');await p.click('[data-do=ask]');await see('#cards','問路'+i);if(w===390&&z===1&&(await p.evaluate(()=>document.querySelector('#nowList').lastElementChild.getBoundingClientRect().bottom))>h)fail(id+'現在用的句子要捲才看得到');if(i===1&&dir==='out')await p.screenshot({path:`${out}${lang}_${w}_${z}_cards.png`});for(let k=0;k<L;k++){await p.click(`#nowList [data-card="${k}"]`);await see('#talk',dir+i+'泡泡'+k);if(await p.evaluate(()=>document.querySelector('#say').getBoundingClientRect().top<0))fail(id+'泡泡看不到字');if(!(k===0&&i===1&&dir==='out'))await p.click('#talk [data-shut]');else{await p.waitForTimeout(350);await p.screenshot({path:`${out}${lang}_${w}_${z}_talk.png`});await p.click('#talk [data-shut]')}}
    await p.click('#cards [data-shut]');const q=await p.evaluate(()=>{const r=document.querySelector('.ask').getBoundingClientRect();return[r.left,r.bottom].map(Math.round).join()});if(w===390&&z===1){ask??=q;if(q!==ask)fail(id+'問路位置跑掉 '+q)}
    if(await p.$('[data-do=how]')){await p.click('[data-do=how]');await see('#how','說明');await p.screenshot({path:`${out}${lang}_${w}_${z}_how_${mode}.png`});await p.click('#how [data-shut]')}}
  await p.click('#more');await see('#menu','更多');await p.screenshot({path:`${out}${lang}_${w}_${z}_menu.png`});await p.click('#menu [data-shut]');await p.click('[data-do=ask]');for(let k=0;k<4;k++){await p.click(`[data-scene="${k}"]`);await see('#cards','句子'+k);}
  await p.click('#cards [data-shut]');await p.click('#sos');await see('#talk','SOS');await p.waitForTimeout(350);await p.screenshot({path:`${out}${lang}_${w}_${z}_sos.png`});await p.context().close()});
const run=async()=>{while(jobs.length){const j=jobs.shift();await j().catch(e=>fail(e.message.slice(0,300)))}};await Promise.all(Array.from({length:6},run));
await b.close();console.log(langs[0],[...H].sort().slice(-2).join('；'),'版面問題',bad);
