/* Opens the popups and panels with made-up stages and checks every tag, chip and group label in them.
   node tools/tag-check/check.js            8 themes, desktop and phone width
   node tools/tag-check/check.js all        every theme
   node tools/tag-check/check.js dark,snom  only these
   Fails on: a shared tag (.tca-tag) whose colour is not a family, category, region or players colour, or whose look is not the Accent style's;
   a missing icon; a height or corner that differs from the others in its group; cut-off text; contrast under 4.5:1 on the Auto accent.
   Nothing leaves this machine: every request that is not to the local server is stopped (tools/import-check/page.js). */
const fs=require('fs'),path=require('path'),B=require('../import-check/page.js');
const ALL=fs.readdirSync(path.join(B.ROOT,'themes')).filter(f=>f.endsWith('.css')).map(f=>f.slice(0,-4));
const arg=process.argv[2],THEMES=!arg?['dark','light','snom','matrix','spreadsheet','seafoam','hotdog','vaporwave']:arg==='all'?ALL:arg.split(',');
const ACCENTS=['pastel','neon','tint','outline','stamp','aura'];

/* made-up stages: every kind of player count, all regions, long and short genres */
const seed=()=>{const P=['1','1','1-4','1,2','2,3','2','2-4','3-4','4','none','1-1','1,2,3'],G=['Exploration & Puzzle Solving','Competitive Multiplayer','Party','Puzzle','Parkour'];
 _stImport(P.map((x,i)=>({name:'Mock '+i,as:{na:'7'+i+'000000001'},nt:''})),'ok');
 P.forEach((pl,i)=>{const s=stages[i];Object.assign(s,{name:'Mock stage '+(i+1),as:{na:'7'+i+'000000001',eu:i%2?'8'+i+'000000002':'',asia:i%3?'':'9'+i+'000000003',tw:i%4?'':'6'+i+'000000004'},pl,dr:60*(i*3+1),gr:i%2?[G[i%5],G[(i+1)%5]]:[G[i%5]],ck:i%3===0,nt:i%2?'note':'',fb:i%3?'feedback':'',lk:i%4?'':'https://example.invalid/'});
  categories.forEach((c,j)=>{s[_catRf(c.id)]=i<8?String((i+j)%8+1):'';s[_catSf(c.id)]=i<8?String(95-i*7-j):''})});showAvgScore=true;renderTable()};

/* runs in the page: the faults among the tags that are on screen now */
const look=({strict})=>{const bad=[],cv=window._tcv=window._tcv||Object.assign(document.createElement('canvas'),{width:1,height:1}).getContext('2d',{willReadFrequently:true});
 const rgba=c=>{cv.clearRect(0,0,1,1);cv.fillStyle=c;cv.fillRect(0,0,1,1);const d=cv.getImageData(0,0,1,1).data;return[d[0],d[1],d[2],d[3]/255]},over=(a,b)=>[0,1,2].map(i=>a[i]*a[3]+b[i]*(1-a[3])).concat(1);
 const lum=c=>{const f=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4;return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])},ratio=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 const back=e=>{const L=[];for(let n=e;n;n=n.parentElement)L.push(rgba(getComputedStyle(n).backgroundColor));let b=rgba(getComputedStyle(document.documentElement).getPropertyValue('--color-background-primary'));b[3]=1;return L.reverse().reduce((a,c)=>over(c,a),b)};
 const hue=c=>{const r=rgba(c);return _hexHue('#'+r.slice(0,3).map(v=>v.toString(16).padStart(2,'0')).join(''))};
 const root=getComputedStyle(document.documentElement),ok=new Set;['nm','ic','rk','sc','ck','pg','rg','pl','dr','gr','nt','lk','tr','fb','hd','tmr','calc','gol','bk'].forEach(k=>ok.add(hue(root.getPropertyValue('--fam-'+k))));
 categories.forEach(c=>ok.add(hue(c.color)));Object.values(_RG_TC).forEach(c=>ok.add(hue(c)));['single','solo','coop','duo','party','group'].forEach(k=>{const v=root.getPropertyValue('--stchip-'+k+'-fg').trim();v&&ok.add(hue(v))});
 Object.keys(_TH_CLR).forEach(k=>/^#/.test(_TH_CLR[k])&&ok.add(hue(_TH_CLR[k])));
 const shown=e=>{if(!e.getClientRects().length||getComputedStyle(e).visibility==='hidden')return!1;const r=e.getBoundingClientRect();return r.width>2&&r.height>2};
 /* the box, or a parent up to the popup, that hides part of it sideways */
 const T=[...document.querySelectorAll('.tca-tag')].filter(e=>shown(e)&&!e.closest('[class^=snd-],[class^=snr-]'));
 const say=(e,w)=>bad.push((e.closest('[id]')||{}).id+' "'+e.innerText.trim().replace(/\s+/g,' ')+'": '+w),groups=new Map;
 T.forEach(e=>{const c=getComputedStyle(e),t=e.innerText.trim(),h=c.getPropertyValue('--h').trim();
  if(h===''||![...ok].some(x=>Math.abs(x-h)<=1))say(e,'colour is not in the shared definition (hue '+h+')');
  /* a label or chip that names a family must wear that family's colour, not just any */
  const K={Name:'nm',General:'nm',Tags:'nm',Filled:'sc',Avg:'sc',Rank:'rk',Score:'sc',Checkmark:'ck',Hidden:'hd',Region:'rg',Players:'pl',Duration:'dr',Genre:'gr',Note:'nt',Feedback:'fb',Link:'lk',Emote:'ic',Translation:'tr',Progress:'pg'},d=e.dataset.k,w=e.matches('.fchip')&&{dr:'dr',gr:'gr'}[d]||!d&&K[t],x=d==='rg'?_RG_TC[e.dataset.v]:d==='pl'?root.getPropertyValue('--stchip-'+e.dataset.v.replace('group','party')+'-fg').trim():w?root.getPropertyValue('--fam-'+w).trim():e.matches('.hfchip')&&/m\s*\d+$/.test(t)?root.getPropertyValue('--fam-dr').trim():'';
  if(x&&Math.abs(hue(x)-h)>1)say(e,'wears another family\'s colour (hue '+h+', its own is '+hue(x)+')');if(w==='nm'&&+c.getPropertyValue('--sm')!==.15)say(e,'should be grey');
  const p=document.createElement('span');p.className='tca-tag';p.style.cssText='position:fixed;visibility:hidden;transition:none;--h:'+h+';--sm:'+(c.getPropertyValue('--sm').trim()||1);document.body.append(p);const q=getComputedStyle(p);
  ['color','backgroundColor','borderTopColor','borderTopLeftRadius'].forEach(k=>c[k]!==q[k]&&say(e,k+' is not the Accent style ('+c[k]+', not '+q[k]+')'));p.remove();
  if(!e.querySelector('svg,i,img')&&!/^\+\d+$/.test(t))say(e,'no icon');
  const l=e.querySelector('.fc-l')||e.lastElementChild||e,lc=getComputedStyle(l);if(l.scrollWidth>l.clientWidth+1&&l.clientWidth&&lc.textOverflow!=='ellipsis')say(e,'text is cut off');
  if(lc.textOverflow==='ellipsis'&&l.scrollWidth>l.clientWidth+1&&!(e.dataset.tip||'').includes(l.textContent))say(e,'shortened without its full name in a tooltip');
  if(strict){const r=ratio(over(rgba(c.color),back(e)),back(e));r<4.5&&say(e,'contrast '+r.toFixed(2))}
  const box=e.closest('#sort-drop-fixed,#filt-menu')||e.parentElement;groups.has(box)||groups.set(box,[]);groups.get(box).push([e,e.offsetHeight,c.borderTopLeftRadius])});
 /* the table's own tags and the picked side of a switch: cut-off text and contrast */
 const X=[...document.querySelectorAll('.rtag,.ptag,.pls,.drtag,.grtag,.stchip,.ec.tg-fill,.hpx-b.on')].filter(e=>shown(e)&&!e.matches('.ptag:has(.pls)')&&!e.closest('[class^=snd-],[class^=snr-],.off,[disabled]')&&e.innerText.trim()&&(!window._tcDone||!window._tcDone.has(e)));
 window._tcDone=window._tcDone||new WeakSet;X.forEach(e=>{window._tcDone.add(e);const c=getComputedStyle(e);if(e.scrollWidth>e.clientWidth+1&&c.display!=='inline'&&c.textOverflow!=='ellipsis'&&c.overflowX==='hidden')say(e,'text is cut off');if(strict){const b=back(e),r=ratio(over(rgba(c.color),b),b);r<4.5&&say(e,'('+e.className.split(' ').slice(0,2).join('.')+') contrast '+r.toFixed(2))}});
 groups.forEach(L=>L.forEach(([e,h,r])=>{h!==L[0][1]&&say(e,'height '+h+', others '+L[0][1]);r!==L[0][2]&&say(e,'corner '+r+', others '+L[0][2])}));return{n:T.length+X.length,k:T.length,bad}};

/* [name, open, close] */
const V=[['Sort',()=>_togSortDrop(),()=>_ddClose('sort-drop-fixed')],['Filter',()=>_togFiltMenu(),()=>_ddClose('filt-menu')],
 ['Filter, one picked',()=>{_togFiltMenu();document.querySelector('#filt-menu .fchip[data-k=rg]').click()},()=>{clrSrchFilt();_ddClose('filt-menu')}],
 ['Compare',()=>{_wsCm={src:'pick',keys:stages.slice(0,3).map(_wsKey)};openWs('cmp')}],['Help',()=>{openHelp();document.querySelectorAll('#helppop .hfchip').forEach(e=>e.scrollIntoView())}],['Goals',()=>openGoals()],['Log',()=>openLog()],['Bookmarks',()=>openBookmarks()],['Timer',()=>openTimer()],['Calculation',()=>openReward()],['Settings',()=>openSettings()],['Recall',()=>{_lsPut(BKMK_SLOTS_KEY,JSON.stringify([{id:'mock',label:'Mock week',ts:Date.now()-864e5,stages:stages.map(s=>Object.assign({},s,{iS:'77',iR:'9',aR:'9',aS:'66',nt:'older note',dr:999,pl:'4',gr:['Puzzle'],ck:!s.ck}))}]));openRecall()}],['Scan',()=>openScan()],
 ['Opening',()=>_shOpen(true),()=>document.querySelector('#shov .sh-x').click()],['Ending',()=>_shEnd('sc',true),()=>{document.querySelector('#shov .sh-x').click();const e=document.getElementById('shov');e&&e.remove()}]];
const TABS={Help:'helppop',Settings:'setpop',Goals:'golpop'};
(async()=>{const s=await B.serve();let seen=0,faults=0,opened=0;const ran=new Set;
const run=async(theme,phone)=>{const{b,p,errs}=await B.open(s,phone?{vp:{width:390,height:844},touch:true}:{});const at=theme+(phone?' phone':'');
 try{await p.evaluate(t=>{const f={};Object.keys(O).forEach(k=>f[k]=true);localStorage.setItem('snomnom_remember_opt','1');localStorage.setItem('snomnom_opt',JSON.stringify(f));localStorage.setItem('snomnom_theme',t)},theme);await p.reload();await p.waitForTimeout(1500);await p.evaluate(seed);await p.waitForTimeout(900);
 const take=async(n,strict=true)=>{await p.waitForTimeout(450);const r=await p.evaluate(look,{strict});seen+=r.n;opened++;r.k&&ran.add(n);r.bad.forEach(x=>{faults++;console.log('FAIL  '+at+' | '+n+' | '+x)})};
 for(const[n,open,close]of V){await p.evaluate(open);await take(n);const id=TABS[n];if(id){const k=await p.evaluate(id=>document.querySelectorAll('#'+id+' .stabs .stab').length,id);for(let i=0;i<k;i++){await p.evaluate(([id,i])=>document.querySelectorAll('#'+id+' .stabs .stab')[i].click(),[id,i]);await take(n)}}
  await p.evaluate(close||(()=>{try{closeRecall()}catch(e){}for(let i=0;i<5&&_layers.length;i++){const P=_PANELS[_layers[_layers.length-1]];P&&P.close&&P.close()}}));await p.waitForTimeout(300)}
 /* the other Accent styles: the same look everywhere, contrast is theirs */
 if(theme==='dark'||theme==='light')for(const a of ACCENTS){await p.evaluate(a=>setAccentMode(a),a);for(const[n,open,close]of V.slice(0,2)){await p.evaluate(open);await take(n+' ('+a+')',false);await p.evaluate(close);await p.waitForTimeout(250)}}
 /* the stats bar and the Filter popup count players the same way */
 if(theme==='dark'&&!phone){const d=await p.evaluate(()=>{setAccentMode('auto');return[['solo','solo'],['single','single'],['coop','coop'],['duo','duo'],['party','group']].map(([c,f])=>{const w=plFilt;plFilt=f;const n=stages.filter(_plFiltMatch).length;plFilt=w;const e=document.querySelector('.st-'+c);return[c,n,e?+(/\d+$/.exec(e.innerText.replace(/\s+/g,'').replace(/^.*\//,''))||[0])[0]:0]})});d.forEach(([c,a,b])=>{if(a!==b){faults++;console.log('FAIL  stats bar '+c+' says '+b+', the filter finds '+a)}})}
 errs.forEach(e=>{faults++;console.log('FAIL  '+at+' | console | '+e)})}finally{await b.close()}};
for(const t of THEMES){await run(t,false);await run(t,true)}
console.log('\n'+(faults?faults+' faults':'PASS')+': '+seen+' tags in '+opened+' views, '+THEMES.length+' themes, desktop and phone. Tags found in: '+[...ran].filter(n=>!/\(/.test(n)).join(', '));s.close();process.exit(faults?1:0)})();
