/* Speed check: how the preview holds up with long tables. Made-up stages only; every request off this machine is stopped (tools/import-check/page.js).
   node tools/speed-check/check.js            50, 150 and 300 rows, desktop and phone, normal and 4x slower
   node tools/speed-check/check.js 150 phone 4    one of them
   Exits 1 when something is over a limit below. Numbers go to the file in OUT=path too. */
const B=require('../import-check/page.js'),fs=require('fs');
const LIMIT={1:{task:50,resp:100,p95:17.5,drop:2,delay:50,cls:.02},4:{task:200,resp:250,p95:34,drop:15,delay:100,cls:.02},heapMB:5,nodes:500,listeners:50};
const arg=process.argv.slice(2),num=arg.filter(x=>/^\d+$/.test(x)).map(Number);
const ROWS=num[0]?[num[0]]:[50,150,300],VPS=['desktop','phone'].filter(v=>!arg.some(a=>/desktop|phone/.test(a))||arg.includes(v)),RATES=num[1]?[num[1]]:[1,4];
const VP={desktop:{width:1280,height:800},phone:{width:390,height:844}};
const POPS=[['Settings','openSettings()'],['Help','openHelp()'],['Log','openLog()'],['Sort','_togSortDrop()'],['Filter','_togFiltMenu()'],['Recall','openRecall()'],['Scan','openScan()'],['Fetch','olkOn=true;openFetch()'],['Workspace','openWs()'],['Bookmarks','openBookmarks()'],['File','openFile()'],['Goals','openGoals()'],['Timer','openTimer()'],['Calculation','openReward()']];
const wait=ms=>new Promise(r=>setTimeout(r,ms)),md=a=>[...a].sort((x,y)=>x-y)[a.length>>1];
async function run(s,rows,vp,rate){
 const {b,p,errs}=await B.open(s,{vp:VP[vp],touch:vp==='phone',dpr:vp==='phone'?2:1}),c=await p.context().newCDPSession(p),R={rows,vp,rate,m:{}};
 await p.evaluate(()=>{const f={};Object.keys(O).forEach(k=>f[k]=k!=='fd');localStorage.setItem('snomnom_remember_opt','1');localStorage.setItem('snomnom_opt',JSON.stringify(f))});await p.reload();await p.waitForTimeout(2200);
 await p.evaluate(n=>{const G=GR_LIST,P=['1','1-4','1,2','4'];_stImport([...Array(n)].map((x,i)=>({name:'Mock stage '+((i*37)%n),as:{na:String(7000000000+i*1001)},nt:''})),'ok');
  stages.forEach((s,i)=>{Object.assign(s,{pl:P[i%4],dr:60*(i%20+1),gr:[G[i%G.length]],ck:i%3===0,nt:i%5?'':'note',fb:i%6?'':'feedback'});categories.forEach((c,j)=>{s[_catSf(c.id)]=String(99-(i*7+j)%60)})});renderTable();
  const M=window.__m={f:[],lt:[],cls:0,ev:[],on:0};let l=0;(function t(n){M.on&&l&&M.f.push(n-l);l=M.on?n:0;requestAnimationFrame(t)})(0);
  new PerformanceObserver(L=>L.getEntries().forEach(e=>M.on&&M.lt.push(Math.round(e.duration)))).observe({type:'longtask'});
  new PerformanceObserver(L=>L.getEntries().forEach(e=>{/* a shift right after an action is the action itself, as browsers count it */if(M.on&&!e.hadRecentInput&&e.startTime>(M.q||0)){M.cls+=e.value;(M.who=M.who||[]).push(...e.sources.map(x=>x.node&&(x.node.id||x.node.className||x.node.nodeName)))}})).observe({type:'layout-shift'});
  new PerformanceObserver(L=>L.getEntries().forEach(e=>M.on&&M.ev.push(e.processingStart-e.startTime))).observe({type:'event',durationThreshold:16})},rows);
 await p.waitForTimeout(1500);R.drawn=await p.evaluate(()=>document.querySelectorAll('#mtb>tr[data-si]').length);
 await c.send('Emulation.setCPUThrottlingRate',{rate});
 const start=()=>p.evaluate(()=>{Object.assign(__m,{f:[],lt:[],cls:0,ev:[],on:1,who:[]})}),
 stop=async(k,x)=>{await wait(120);const r=await p.evaluate(()=>{__m.on=0;const f=__m.f.slice().sort((a,b)=>a-b),q=n=>f.length?+f[Math.min(f.length-1,Math.floor(f.length*n))].toFixed(1):0;return{p95:q(.95),worst:q(1),drop:f.length?+(100*f.filter(x=>x>25).length/f.length).toFixed(1):0,task:Math.max(0,...__m.lt),tasks:__m.lt.length,cls:+__m.cls.toFixed(4),delay:Math.round(Math.max(0,...__m.ev)),who:[...new Set(__m.who)].slice(0,4)}});R.m[k]=Object.assign(R.m[k]||{},r,x);return r};
 /* do something, and time it to the first frame that shows it */
 const act=js=>p.evaluate(js=>new Promise(r=>{const t=performance.now();__m.q=t+500;(0,eval)(js);requestAnimationFrame(()=>{const c=new MessageChannel;c.port1.onmessage=()=>r(performance.now()-t);c.port2.postMessage(0)})}),js);
 const shut=async()=>{const t=await act("(()=>{for(let i=0;i<6&&_layers.length;i++){const P=_PANELS[_layers[_layers.length-1]];P&&P.close&&P.close()}_closeAllMenus();clsAllPops()})()");return t};
 /* scroll */
 await p.evaluate(()=>scrollTo(0,0));await start();for(let k=0;k<2;k++)for(const d of[-1,1])await c.send('Input.synthesizeScrollGesture',{x:VP[vp].width/2|0,y:VP[vp].height*.7|0,yDistance:d*2400,speed:2600,gestureSourceType:vp==='phone'?'touch':'mouse'});await stop('Scroll');
 /* drag a row by its handle */
 await p.evaluate(()=>{const r=document.querySelector('#mtb>tr[data-si] .dh');r.scrollIntoView({block:'center'})});await wait(500);
 const h=await p.evaluate(()=>{const L=[...document.querySelectorAll('#mtb>tr[data-si] .dh')].map(e=>e.getBoundingClientRect()).filter(r=>r.top>60&&r.bottom<innerHeight-120);const r=L[0];return r&&{x:r.x+r.width/2,y:r.y+r.height/2,o:stages.map(s=>s.name).join()}});
 if(h){await start();await p.mouse.move(h.x,h.y);await p.mouse.down();for(let i=1;i<=50;i++){await p.mouse.move(h.x+2,h.y+i*4);await wait(12)}await p.mouse.up();await wait(600);const mv=await p.evaluate(o=>stages.map(s=>s.name).join()!==o,h.o);await stop('Drag a row',{moved:mv})}
 await p.evaluate(()=>scrollTo(0,0));await wait(400);
 /* popups */
 for(const[n,js]of POPS){const o=[],cl=[];try{await act(js);await wait(700);await shut();await wait(500);
  await start();for(let i=0;i<3;i++){o.push(await act(js));await wait(450);cl.push(await shut());await wait(400)}await stop(n,{resp:Math.round(md(o)),close:Math.round(md(cl))})}catch(e){R.m[n]={err:e.message.slice(0,120)}}}
 /* sort, filter, type, score, switch */
 await start();const so=[];for(let i=0;i<3;i++){await p.evaluate(()=>_togSortDrop());await wait(500);so.push(await act("document.querySelector('#sort-drop-fixed:not([data-ghost]) .fchip').click()"));await wait(900);await shut();await wait(400)}await stop('Sort the table',{resp:Math.round(md(so))});
 await p.evaluate(()=>{const x=document.querySelector('#sort-drop-fixed .fm-clr');_togSortDrop();});await wait(400);await p.evaluate(()=>{const x=document.querySelector('#sort-drop-fixed .fm-clr');x&&x.click()});await wait(600);await shut();await wait(400);
 await start();const fi=[];for(let i=0;i<3;i++){await p.evaluate(()=>_togFiltMenu());await wait(500);fi.push(await act("document.querySelector('#filt-menu .fchip').click()"));await wait(900);await shut();await wait(400)}await stop('Filter the table',{resp:Math.round(md(fi))});
 await p.evaluate(()=>_togFiltMenu());await wait(300);await p.evaluate(()=>{const x=document.querySelector('#filt-menu .fm-clr');x&&x.click()});await shut();await wait(500);
 await start();const op=[];for(let i=0;i<4;i++){op.push(await act('togO("nt")'));await wait(700)}await stop('Switch a column',{resp:Math.round(md(op))});
 await start();const ck=[];for(let i=0;i<4;i++){const q=await p.evaluate(i=>{const e=document.querySelectorAll('#mtb .ctag')[i];e.id=e.id||'zz'+i;return e.id},i);ck.push(await act(`document.getElementById(${JSON.stringify(q)}).click()`));await wait(500)}await stop('Check a stage',{resp:Math.round(md(ck))});
 /* memory: 100 opens and closes, after everything has been opened once */
 if(rate===1){const mem=async()=>{await c.send('HeapProfiler.enable');await c.send('HeapProfiler.collectGarbage');await wait(200);await c.send('HeapProfiler.collectGarbage');return c.send('Memory.getDOMCounters').then(async d=>({heap:(await c.send('Runtime.getHeapUsage')).usedSize/1048576,nodes:d.nodes,listeners:d.jsEventListeners}))};
  const cyc=async n=>{for(let i=0;i<n;i++){await p.evaluate(POPS[i%POPS.length][1]);await wait(110);await shut();await wait(110)}await wait(800)};await cyc(POPS.length);const a=await mem();await cyc(100);const z=await mem();R.mem={heapMB:+(z.heap-a.heap).toFixed(2),nodes:z.nodes-a.nodes,listeners:z.listeners-a.listeners,total:+z.heap.toFixed(1)}}
 R.errs=[...new Set(errs)];await b.close();return R}
(async()=>{const s=await B.serve(),all=[],bad=[];
for(const r of ROWS)for(const v of VPS)for(const q of RATES){const x=await run(s,r,v,q);all.push(x);const L=LIMIT[q];
 console.log(`\n${r} rows, ${v}, ${q===1?'normal':q+'x slower'} (${x.drawn} drawn)${x.errs.length?' ERRORS '+x.errs.join(' | ').slice(0,200):''}`);
 for(const[k,m]of Object.entries(x.m)){if(m.err){bad.push(k+': '+m.err);console.log('  '+k+' '+m.err);continue}
  const o=[m.task>L.task&&'task '+m.task+'ms',m.resp>L.resp&&'response '+m.resp+'ms',m.close>L.resp&&'close '+m.close+'ms',/Scroll|Drag/.test(k)&&m.p95>L.p95&&'p95 '+m.p95+'ms',/Scroll|Drag/.test(k)&&m.drop>L.drop&&m.drop+'% late frames',m.delay>L.delay&&'input delay '+m.delay+'ms',m.cls>L.cls&&'shift '+m.cls,m.moved===false&&'the row did not move'].filter(Boolean);
  o.length&&bad.push(`${r} ${v} ${q}x ${k}: ${o.join(', ')}`);
  console.log(`  ${(k+' '.repeat(18)).slice(0,18)} open ${m.resp??'-'} close ${m.close??'-'} | task ${m.task} x${m.tasks} | frame p95 ${m.p95} worst ${m.worst} late ${m.drop}% | delay ${m.delay} | shift ${m.cls}${m.cls>L.cls?' '+m.who:''}${o.length?'  OVER':''}`)}
 if(x.mem){console.log('  memory after 100',JSON.stringify(x.mem));for(const k of['heapMB','nodes','listeners'])x.mem[k]>LIMIT[k]&&bad.push(`${r} ${v} memory: ${k} +${x.mem[k]}`)}
 process.env.OUT&&fs.writeFileSync(process.env.OUT,JSON.stringify(all,null,1))}
console.log(bad.length?'\nOver the limit: '+bad.length+'\n'+bad.map(x=>'  '+x).join('\n'):'\nEverything is inside the limits.');process.exit(bad.length?1:0)})();
