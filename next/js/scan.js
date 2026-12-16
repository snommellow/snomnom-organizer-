/* Scan and Fetch panel (#scanpop). Reading, matching and Apply live in app.js, fetching in fetch.js; this file draws the panel.
   Stages being read sit in one group and glide into Check these, New stages, Updates or Couldn't read as they finish.
   Rows are kept between paints (keyed by item id), so effects, focus and pictures carry on while other stages come in. */
const _SCAN_SPRING=window.CSS&&CSS.supports&&CSS.supports("animation-timing-function","linear(0, 1)")?"linear(0, .14 6%, .43 14%, .7 24%, .87 34%, .95 44%, .985 56%, .997 70%, 1)":"cubic-bezier(.2,.8,.3,1)";
const _SCN_UP='<path d="M12 15V4"/><path d="M7 9l5-5 5 5"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>';
Object.assign(_EMP_IC,{upload:_SCN_UP,get cloud(){return _icP("ext:cloud")}});
function _scnIco(k,z){return'<svg width="'+z+'" height="'+z+'" viewBox="0 0 24 24" fill="none" stroke-width="1.8" data-ic='+k+"></svg>"}
function _scnItem(x){const r=x&&x.closest(".scn-it");return r?_SCAN.items.find((e=>e.id===+r.dataset.id)):null}
/* will Apply use this stage? */
function _scanUse(e){return!!e.r&&!e.off&&!e.gone&&(null==e.target||e.f.some((f=>f.on)))}
/* does it have a guess to check? */
function _scanGuess(e){return e.f.some((f=>f.unsure))||null==e.target&&!!(e.r.unsure&&e.r.unsure.name)}

function _scanEl(){let e=document.getElementById("scanpop");if(e)return e;
e=document.createElement("div");e.className="cfm";e.id="scanpop";e.setAttribute("role","dialog");e.setAttribute("aria-labelledby","scn-ttl");
e.innerHTML='<div class="scn-hd"><span>'+_scnIco("app:scan-screenshots",13)+'<b id="scn-ttl" style="font-weight:inherit">Scan</b></span><span class="scn-status" id="scn-status" role="status"></span><button type="button" class="hclose" onclick="closeScan()" aria-label="Close">&times;</button></div><div class="sp-body">'
+'<input type="file" accept="image/*" multiple hidden id="scn-file"><button type="button" class="scn-drop" id="scn-drop"></button>'
+'<div class="scard scn-fetchbox" id="scn-fetchbox">'+_empHtml("Paste stage IDs or links","One per line",{sm:1,ico:"cloud"})+'<div class="scn-ffld"><textarea id="scn-fids" rows="1" spellcheck="false" aria-label="Stage IDs or links"></textarea><button type="button" class="btn" id="scn-fgo" onclick="_fetchGo()">'+_scnIco("ext:cloud",11)+'Fetch</button></div><div class="scn-fbar">'+_hpxSeg("",[["na","NA"],["eu","EU"],["asia","Asia"],["tw","TW, HK, MO"]],"na",{cls:"sseg",aria:"Region",click:v=>"_fetchRg('"+v+"')"})+'<button type="button" class="btn" id="scn-fall" onclick="_fetchAll()" data-tip="Fetch again for every stage in the table" data-tt-d="300">'+_scnIco("app:layout-list",11)+"All stages</button></div></div>"
+'<div class="tca-sub rc-sub" id="scn-sub">Tap a value to leave it out. Tap the number to change the stage.</div><div class="rc-list" id="scn-list"></div><div class="tca-sub scn-same" id="scn-same"></div>'
+'<div class="scard scn-opt">'+_nRow({cls:"nr-tight",ico:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',title:"Live scan",desc:'<span id="scn-live-d">Watch a window or screen</span>',ctl:'<button type="button" class="btn scn-now" id="scn-now" hidden onclick="_liveNow(this)" data-tip="Read what is on screen now">'+_scnIco("app:scan-update",12)+"Scan now</button>"+_stogH(0,{id:"scn-live",aria:"Live scan",click:"_scanLiveToggle();_sfx(this);btnFlash(this,'i')"})})
+'<div id="scn-dbgbox" hidden></div><div id="scn-opt-auto" hidden>'+_nRow({cls:"nr-tight",ico:'<path d="M20 6 9 17l-5-5"/>',title:"Add sure ones right away",desc:"Stages with no guesses go straight into the table",ctl:_stogH(0,{id:"scn-auto",aria:"Add sure ones right away",click:"_scanAutoToggle();_sfx(this);btnFlash(this,'i')"})})+"</div>"
+_nRow({cls:"nr-tight",ico:'<path d="M4 5h8M8 3v2M6 5c0 4 3 7 6 8M10 5c0 4-3 7-6 8"/><path d="M13 21l4-9 4 9M14.5 18h5"/>',title:"Title languages",desc:'<div class="scn-langs" id="scn-langs"></div>'})+"</div></div>"
+'<div class="rc-ft"><button type="button" class="btn p rc-go" id="scn-apply" onclick="_scanApply()">Apply</button></div>';
document.body.appendChild(e);
const file=e.querySelector("#scn-file");file.addEventListener("change",(()=>{_scanAdd([...file.files]);file.value=""}));
const ids=e.querySelector("#scn-fids");ids.addEventListener("input",_scanFidsFit);
/* dragging screenshots over the panel */
const cnt=x=>{const a=x.dataTransfer&&x.dataTransfer.items;return a?[...a].filter((y=>"file"===y.kind&&(!y.type||/^image\//.test(y.type)))).length:0};
e.addEventListener("dragover",(x=>{if(!x.dataTransfer||![...x.dataTransfer.types||[]].includes("Files"))return;x.preventDefault();e.classList.add("drag");_scanStack.show(x,cnt(x))}));
e.addEventListener("dragleave",(x=>{e.contains(x.relatedTarget)||(e.classList.remove("drag"),_scanStack.hide())}));
e.addEventListener("drop",(x=>{x.preventDefault();e.classList.remove("drag");const n=[...x.dataTransfer&&x.dataTransfer.files||[]].filter((f=>/^image\//.test(f.type)));_scanStack.hide(!!n.length);n.length&&(_SCAN.dropAt={x:x.clientX,y:x.clientY,t:performance.now(),n:n.length},_scanAdd(n))}));
e.addEventListener("click",_scanClick);
["wheel","touchmove","pointerdown","keydown"].forEach((k=>e.addEventListener(k,(()=>{e.querySelector(".sp-body")._mine=performance.now()}),{passive:!0})));
_PANELS.scan={pop:"scanpop",btn:"si-scan",cls:"show",close:()=>closeScan()};
"function"==typeof _icoHydrate&&_icoHydrate(e);return e}
/* the box starts at one line and grows with what is pasted */
function _scanFidsFit(){const t=document.getElementById("scn-fids");t&&(t.style.height="",t.value&&(t.style.height=Math.min(120,t.scrollHeight+2)+"px"))}

function _scanClick(ev){const t=ev.target,q=s=>t.closest(s),it=_scnItem(t);let x;
if(q("#scn-drop"))return void document.getElementById("scn-file").click();
if(x=q(".scn-cpb")){doCopy(x.dataset.cp,"Copied "+x.dataset.what+": "+x.dataset.cp,"s");btnFlash(x,"i");_ftt.hide();x.classList.add("ok");clearTimeout(x._t);x._t=setTimeout((()=>x.classList.remove("ok")),900);return}
if((x=q("[data-k]"))&&it){const f=it.f.find((f=>f.k===x.dataset.k)),was=_scanUse(it);if(!f)return;f.on=!f.on;(it.fOn=it.fOn||{})[f.k]=f.on;
/* switch just this value, so it can fade */
x.classList.toggle("on",f.on);x.setAttribute("aria-pressed",f.on);_scanTip(x,f);const r=q(".scn-it");_scanUse(it)===was&&(r._h=_scanRow(it,r._no));return _scanPaint()}
if(x=q(".rc-all")){const on=!x.classList.contains("on");x.closest(".rc-card").querySelectorAll(".scn-it").forEach((r=>_scanOnOff(_scnItem(r),on)));_scanMatchAll();_scanPaint();return _sfx(x)}
if(q("[data-rk]")&&it){_scanOnOff(it,!_scanUse(it));_scanMatchAll();_scanPaint();return}
if((x=q(".scn-retry"))&&it){btnFlash(x,"i");Object.assign(it,{err:0,why:"",r:null,fx:null,f:[],p:0,fin:0,go:0,_pop:0,_shk:0});_scanPaint();it.fetch?_fetchRun([it]):(_SCAN.q.push(it),_scanRun());return}
if((x=q(".scn-cp,.scn-cr"))&&it)return void(x.classList.contains("scn-cp")?_dbgCopyImg(it,x):(btnFlash(x,"i"),_dbgClip(_dbgRep(it),null,"Scan report copied. Paste it in the chat.")));
if(q(".scn-rm")&&it){it.gone=1;_scanMatchAll();_scanPaint();setTimeout((()=>{URL.revokeObjectURL(it.url);_SCAN.items=_SCAN.items.filter((e=>e!==it));_scanMatchAll();_scanPaint()}),_animOff()?0:210);return}
if(x=q(".scn-tgt")){ev.stopPropagation();return _scanTgtMenu(x)}
if(x=q(".scn-lang[data-l]")){const l=x.dataset.l;if("eng"===l)return;if("auto"===l)_lsPut("snomnom_scan_lauto",_scanLAuto()?"0":"1");else{const a=_scanLangs().filter((e=>"eng"!==e));_lsPut("snomnom_scan_lauto","0");_lsPut("snomnom_scan_langs",JSON.stringify(a.includes(l)?a.filter((e=>e!==l)):a.concat(l)))}_scanLangsPaint();_SCAN.items.length&&showInf("Added for the next screenshots you scan.","i")}}
/* a stage with every value left out counts as off; turning it on brings the values back */
function _scanOnOff(e,on){if(!e||!e.r)return;e.off=!on;on&&null!=e.target&&!e.f.some((f=>f.on))&&e.f.forEach((f=>{(e.fOn=e.fOn||{})[f.k]=!0}))}
function _scanTip(x,f){x.removeAttribute("data-tip");x.title=_scanTipT(f)}
function _scanTipT(f){return(f.unsure?"Not sure, check it. ":"")+(f.on?"Tap to leave out":"Tap to use")}

/* a value, with its text in its own box so long ones end in dots */
function _scanVal(f,v){const d=document.createElement("div");d.innerHTML=_scanTag(f,v);d.querySelectorAll(".grtag,.ptag,.drtag,.ctag").forEach((t=>[...t.childNodes].forEach((n=>{if(3===n.nodeType&&n.data.trim()){const s=document.createElement("span");s.className="scn-tx";s.textContent=n.data.trim();n.replaceWith(s)}}))));return d.innerHTML}
const _SCN_ORD={name:0,tr:1,id:2,pl:3,dr:4,gr:5,nt:6};
function _scanRow(e,no){
const n=null!=e.target?stages[e.target]:null,F=e.fetch,pic=e.url&&e.url!==_FETCH_BLANK,sk=(w,c)=>'<span class="scn-sk'+(c?" "+c:"")+'" style="width:'+w+'px"></span>',
 imgs=pic?'<img class="scn-gh" src="'+e.url+'" alt=""><img class="scn-lv" src="'+e.url+'" alt="">':_scnIco("ext:cloud",16),
 rm=_dbgCardBtns(e)+'<button type="button" class="scn-rm bkmk-act bka-delete" aria-label="Remove" data-tip="Remove"><svg class="si-a-lid" width="12" height="12" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;" data-ic=app:bookmark-delete></svg></button>';
if(e.err){const w=e.why||(F?"Couldn’t reach it":"No stage found in it");return'<span></span><span class="scn-tb">'+imgs+'</span><div class="scn-b"><div class="scn-top"><span class="scn-ldt">'+_escH(F?F.id:e.live?"Live scan":e.file&&e.file.name||"Screenshot")+'</span></div><span class="scn-why">'+_escH(w[0].toUpperCase()+w.slice(1))+'</span></div><span class="scn-sw"><button type="button" class="btn scn-retry">Retry</button>'+rm+"</span>"}
if(!e.r)return sk(20,"scn-sk-n")+'<span class="scn-tb">'+imgs+'</span><div class="scn-b"><div class="scn-top"><span class="scn-ldt">'+(F?e.go?"Fetching…":"Waiting":e.live?"Checking the page… <b></b>":e.go?"Reading… <b></b>":"Waiting")+"</span></div>"+(F?'<span class="scn-why">'+_escH(F.id)+"</span>":sk(84,"scn-sk-l"))+'</div><span class="scn-sw">'+rm+'</span><div class="scn-vs">'+sk(38)+sk(54)+sk(86)+"</div>";
const nm=n?n.name||"Stage "+(e.target+1):e.r.name||"Stage "+no,idf=e.f.find((f=>"id"===f.k)),rg=n&&n.cr||S.region,id=idf?"":(n?n.as&&n.as[rg]||n.sv:"")||e.r.id||"",ek=n&&n.ic||"function"==typeof _emoPick&&(_emoPick({name:e.r.name||nm})||{}).icon||"",cv=e.f.find((f=>"cv"===f.k)),
 cp=(v,what,cls,h)=>'<button type="button" class="scn-cpb '+cls+'" data-cp="'+_escH(v)+'" data-what="'+what+'" data-tip="Copy '+what+'" data-tt-d="300">'+h+_ico("app:edit-tool-copy",'viewBox="0 0 24 24" fill="none"')+"</button>",
 rt=()=>{const s=document.createElement("span");_rgTagPaint(s,rg,!0);return'<span class="'+s.className+'">'+s.innerHTML+"</span>"},
 vals=e.f.filter((f=>"cv"!==f.k)).sort(((a,b)=>_SCN_ORD[a.k.split(":")[0]]-_SCN_ORD[b.k.split(":")[0]])).map(((f,i)=>'<button type="button" class="scn-f'+(f.on?" on":"")+(f.unsure?" unsure":"")+'" style="--i:'+i+'" data-k="'+_escH(f.k)+'" aria-pressed="'+!!f.on+'" title="'+_scanTipT(f)+'">'+(f.cur?'<span class="scn-old">'+_scanVal(f,f.cur)+'</span><span class="scn-ar">→</span>':"")+'<span class="scn-nw">'+_scanVal(f,f.v)+"</span></button>")).join("")||(n&&!cv?'<span class="scn-none">Nothing new: this stage already has all of it</span>':""),
 num=n?e.target+1:no;
return'<button type="button" class="scn-tgt" data-tip="Choose which stage this goes to" data-tt-d="300" aria-label="'+(n?"Updates stage "+num:"New stage "+num)+'. Change">'+(n?_rcNum(e.target):'<span class="rnchip rc-rn" style="--rn:var(--c)"><span class="rnn">'+num+"</span></span>")+"</button>"
+"<"+(cv?'button type="button" class="scn-tb'+(cv.on?" on":"")+'" data-k="cv" aria-pressed="'+!!cv.on+'" aria-label="Cover" title="'+_scanTipT(cv)+'"':'span class="scn-tb on"')+">"+imgs+(cv&&cv.v!==e.url?'<img class="scn-cvi" src="'+_escH(cv.v)+'" alt="">':"")+'<i class="scn-ok">'+_scnIco(n?"app:scan-update":"app:action-step",8)+"</i></"+(cv?"button":"span")+">"
+'<div class="scn-b"><div class="scn-top">'+(ek?'<span class="scn-emo">'+_snIcon(ek,11,11)+"</span>":"")+cp(nm,"name","scn-nm"+(!n&&e.r.unsure&&e.r.unsure.name?" unsure":""),"<span>"+_escH(nm)+"</span>")+"</div>"+(id?cp(id,"ID","scn-idc",rt()+"<span>"+_escH(id)+"</span>"):"")+"</div>"
+'<span class="scn-sw">'+rm+(n&&!e.f.length?"":_stogH(_scanUse(e),{aria:"Use "+nm,attr:" data-rk"}))+"</span>"+(vals?'<div class="scn-vs">'+vals+"</div>":"")}

/* the groups, in the order they show */
function _scanGroups(){const A=_SCAN.items,W=A.filter((e=>!e.r&&!e.err)),ok=A.filter((e=>e.r&&(null==e.target||e.f.length||"you"===e.by))),chk=ok.filter(_scanGuess),rest=ok.filter((e=>!chk.includes(e))),er=A.filter((e=>e.err)),ft=W.length?!!W[0].fetch:_fetchMode(),er0=er.length&&er.every((e=>e.fetch));
return[["run",ft?"Fetching":"Reading",ft?"ext:cloud":"app:scan-screenshots",ft?"#38bdf8":"#a855f7",W],["chk","Check these","app:edit-tool-next-fix","#f59e0b",chk],["new","New stages","app:action-step","#22c55e",rest.filter((e=>null==e.target))],["up","Updates","app:scan-update","#3b82f6",rest.filter((e=>null!=e.target))],["err",er0?"Couldn’t fetch":"Couldn’t read","app:edit-tool-next-fix","#ef4444",er]].filter((g=>g[4].length))}
function _scanPaint(){const L=document.getElementById("scn-list");if(!L)return;const P=document.getElementById("scanpop"),sc=P.querySelector(".sp-body"),anim=!_animOff()&&!matchMedia("(prefers-reduced-motion:reduce)").matches&&P.classList.contains("show");
/* where everything is now: rows glide from here */
const old=new Map,R=L._r||(L._r=new Map),C=L._c||(L._c=new Map);anim&&R.forEach(((r,id)=>old.set(id,r.getBoundingClientRect().top)));
const A=document.activeElement,fr=A&&L.contains(A)?A.closest(".scn-it"):null,fc=fr&&{id:+fr.dataset.id,s:A.dataset.k?'[data-k="'+CSS.escape(A.dataset.k)+'"]':A.matches(".stog")?".stog":"."+A.classList[0]};
_scanShape();
let no=stages.length;const num=new Map;_SCAN.items.forEach((e=>{e.r&&null==e.target&&num.set(e.id,_scanUse(e)?++no:no+1)}));
const G=_scanGroups(),keep=new Set,fresh=[],busy=_SCAN.items.some((e=>!e.r&&!e.err)),sure=_SCAN.items.filter(_scanUse).flatMap((e=>e.f.filter((f=>f.on))));let prev=null,last=null;
G.forEach((([g,t,ic,c,items])=>{let card=C.get(g);const isNew=!card;if(isNew){card=document.createElement("div");card.className="scard rc-card scn-g-"+g;card.innerHTML='<div class="sgrp rc-gh"></div>';C.set(g,card)}
const h=_fldChipH("",t,_scnIco(ic,10),c,{cls:"rc-t rc-sh"})+'<span class="scn-n">'+items.length+"</span>"+("chk"===g&&!busy&&sure.some((f=>!f.unsure))?'<button type="button" class="btn scn-sure" id="scn-sure" onclick="_scanApply(1)" data-tip="Add only the sure ones · dashed stay to check" data-tt-d="300">Apply sure ones</button>':"")+("run"===g||"err"===g?"":_stogH(items.every((e=>_scanUse(e)||e.gone||null!=e.target&&!e.f.length)),{cls:"rc-all",aria:"Use all: "+t}));
const hd=card.firstChild;if(card._h!==h){const was=hd.querySelector(".scn-n"),w=was&&was.textContent;hd.innerHTML=h;card._h=h;w&&w!==items.length+""&&hd.querySelector(".scn-n").classList.add("tick")}
let at=hd;items.forEach((e=>{let r=R.get(e.id);const add=!r;add&&(r=document.createElement("div"),r.dataset.id=e.id,R.set(e.id,r));
const no1=num.get(e.id),html=_scanRow(e,no1);r._no=no1;if(r._h!==html&&!(e.gone&&r._h)){r.innerHTML=html;r._h=html}
const st=e.err?"er":e.r?"ok":"wt",once=[];(e.r&&!e._pop||e.err&&!e._shk)&&!e.gone&&(last=r);e._shown||(once.push("scn-in"),fresh.push(e));e.r&&!e._pop&&(once.push("scn-pop"),e._pop=1);e.err&&!e._shk&&(once.push("scn-shk"),e._shk=1);e._shown=1;
/* one-time effects stay on until they have played, through other paints */
once.length&&(r._fx=once,clearTimeout(r._fxT),r._fxT=setTimeout((()=>{r.classList.remove(...r._fx);r._fx=null}),950));
r.className="scn-it "+st+(e.fetch?" ft":"")+("wt"!==st||e.go?"":" idle")+(e.r&&!_scanUse(e)?" off":"")+(e.gone?" scn-out":"")+(r._fx?" "+r._fx.join(" "):"");
r.style.setProperty("--scp",e.r?1:e.p||0);"wt"===st&&_scanPct(r,e);
keep.add(e.id);at.nextSibling!==r&&at.after(r);at=r}));
prev?prev.nextSibling!==card&&prev.after(card):L.firstChild!==card&&L.prepend(card);prev=card;
isNew&&anim&&card.animate([{opacity:0},{opacity:1}],{duration:240})}));
R.forEach(((r,id)=>{keep.has(id)||(r.remove(),R.delete(id))}));C.forEach(((c,g)=>{G.some((x=>x[0]===g))||(c.remove(),C.delete(g))}));
"function"==typeof _icoHydrate&&_icoHydrate(L);
const same=_SCAN.items.filter((e=>e.r&&!e.gone&&null!=e.target&&!e.f.length&&"you"!==e.by)).length,sm=document.getElementById("scn-same");sm.hidden=!same;sm.textContent=same?same+(G.length?" more ":" ")+(1===same?"is":"are")+" already up to date.":"";
document.getElementById("scn-sub").hidden=!_SCAN.items.some((e=>e.r&&e.f.length));
if(fc){const r=R.get(fc.id),x=r&&r.querySelector(fc.s);x&&x!==document.activeElement&&x.focus({preventScroll:!0})}
/* new ones start at the top of the list */
fresh.length&&!fresh[0].live&&sc.scrollTop>40&&sc.scrollTo({top:0,behavior:anim?"smooth":"auto"});
last&&!fresh.length&&_scanFollow(sc,last,busy,anim);
if(anim){R.forEach(((r,id)=>{if(!old.has(id))return;const dy=old.get(id)-r.getBoundingClientRect().top;Math.abs(dy)>2&&r.animate([{transform:"translateY("+dy+"px)"},{transform:"none"}],{duration:420,easing:_SCAN_SPRING})}));_scanFly()}
_scanFoot()}
/* the list follows each stage as it comes in, and goes back to the top when all are in; scrolling it yourself stops that for a while */
function _scanFollow(sc,r,busy,anim){const top=!busy&&sc._fol;busy||(sc._fol=0);if(performance.now()-(sc._mine||-1e4)<4e3)return;const b=sc.getBoundingClientRect(),o=r.getBoundingClientRect(),m=20;let d=0;if(top)d=-sc.scrollTop;else if(o.bottom>b.bottom-m)d=o.bottom-b.bottom+m;else if(o.top<b.top+m)d=o.top-b.top-m;if(Math.abs(d)<=2)return;busy&&(sc._fol=1);sc.scrollBy({top:d,behavior:anim?"smooth":"auto"})}
function _scanPct(r,e){const b=r.querySelector(".scn-ldt b");b&&(b.textContent=Math.round(100*(e.p||0))+"%")}
function _scanProg(e,p){e.p=Math.max(e.p||0,Math.min(1,p));const L=document.getElementById("scn-list"),r=L&&L._r&&L._r.get(e.id);if(!r)return;r.style.setProperty("--scp",e.p.toFixed(3));_scanPct(r,e);_scanRing()}
/* this one is being read or fetched now */
function _scanGo(e){e.go=1;_scanPaint()}
function _scanRing(){const g=document.querySelector("#scn-status .scn-ring:not(.bad)"),V=_scanVis();g&&g.style.setProperty("--scp",(V.reduce(((a,e)=>a+(e.r||e.err?1:e.p||0)),0)/Math.max(1,V.length)).toFixed(3))}

/* SHARED (scan, recall): while a side panel lists stages the page makes room beside it, and the table marks the stages it lists */
function _sideOn(i){const e=document.getElementById(i);return!!e&&e.classList.contains("show")&&!e._outAnim}
function _sideDock(){document.documentElement.classList.toggle("scan-dock",_sideOn("scanpop")&&_SCAN.items.length>0||_sideOn("rcpop")&&!!document.querySelector("#rcpop .rc-go")||_sideOn("imppop")&&!document.querySelector("#imppop.scn-empty"));setTimeout(_scanMarkRows)}
/* a card near the corner */
function _scanShape(){const e=document.getElementById("scanpop");if(!e)return;const n=!_SCAN.items.length,d=document.getElementById("scn-drop"),t=document.getElementById("scn-fids");
if(d._n!==n){d._n=n;d.innerHTML=n?_empHtml("Drop screenshots","or paste, or <u>browse</u>",{sm:1,ico:"upload"}):'<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8">'+_SCN_UP+"</svg><span>Add more: drop, paste or <u>browse</u></span>";t.placeholder=n?"":"More IDs or links"}
e.classList.toggle("scn-empty",n);_sideDock()}
function _scanMarkRows(){let s=document.getElementById("scn-rows");s||(s=document.createElement("style"),s.id="scn-rows",document.head.appendChild(s));
const R=document.getElementById("rcpop"),a=_sideOn("rcpop")?_rcMarks().map((i=>[i,getComputedStyle(R).getPropertyValue("--hc").trim()||"var(--color-text-info)"])):_sideOn("scanpop")?_SCAN.items.filter((e=>_scanUse(e)&&null!=e.target&&stages[e.target])).map((e=>[e.target,_scanGuess(e)?"var(--color-text-warning,#f59e0b)":"var(--color-text-info)"])):[];
s.textContent=a.map((([i,c])=>{const t="inset 0 0 0 9999px color-mix(in srgb,"+c+" 9%,transparent)",r='#mtb > tr[data-si="'+i+'"] > td';return r+"{box-shadow:"+t+"}"+r+":first-child{box-shadow:inset 3px 0 0 "+c+","+t+"}"})).join("\n")}
/* dropped screenshots fly from the pointer into the list */
function _scanFly(){const d=_SCAN.dropAt;if(!d||!d.ids||performance.now()-d.t>900)return;_SCAN.dropAt=null;const L=document.getElementById("scn-list");d.ids.map((i=>L._r.get(i))).filter(Boolean).forEach(((a,n)=>{const o=a.getBoundingClientRect(),x=d.x-(o.left+50),y=d.y-(o.top+o.height/2);a.classList.remove("scn-in");a.animate([{transform:"translate("+x+"px,"+y+"px) rotate("+(n%2?1:-1)*(4+2*n)+"deg) scale(.55)",opacity:.2,transformOrigin:"50px 50%"},{transform:"none",opacity:1,transformOrigin:"50px 50%"}],{duration:520,delay:55*n,easing:_SCAN_SPRING,fill:"backwards"})}))}
function _scanFoot(){const b=document.getElementById("scn-apply"),s=document.getElementById("scn-status");if(!b)return;const V=_scanVis(),n=V.filter(_scanUse).length,d=V.filter((e=>e.r||e.err)).length,bad=V.filter((e=>e.err)).length,run=d<V.length;
b.disabled=!n||_SCAN.busy>0;b.textContent="Apply"+(n?" "+n+" stage"+(1===n?"":"s"):"");b.parentNode.hidden=!V.length;
document.getElementById("scanpop").classList.toggle("run",run);
const h=V.length?(run?'<i class="scn-ring"></i>':bad===V.length?'<i class="scn-ring bad"></i>':'<span class="scn-done"><svg viewBox="0 0 24 24" fill="none" stroke-width="3"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>')+"<span>"+(d-bad)+" of "+V.length+(_fetchMode()?" fetched":" read")+"</span>":"";
(s._h!==h||!!h!==!!s.firstElementChild||!h&&s.textContent)&&(s.innerHTML=h,s._h=h);_scanRing()}
/* everything is in: a short glow around the panel */
function _scanGlow(){const e=document.getElementById("scanpop");if(_SCAN.busy||!e||!_SCAN.items.length||!_SCAN.items.every((e=>e.r||e.err)))return;e.classList.remove("scn-glow");void e.offsetWidth;e.classList.add("scn-glow");clearTimeout(e._gT);e._gT=setTimeout((()=>e.classList.remove("scn-glow")),1300)}

/* one panel, two tools: Scan reads screenshots, Fetch looks stages up by ID */
function _fetchMode(){const e=document.getElementById("scanpop");return!!e&&e.classList.contains("scn-fetch")}
function _scanMode(on){const e=_scanEl(),h=e.querySelector(".scn-hd svg"),k=on?"ext:cloud":"app:scan-screenshots";e.classList.toggle("scn-fetch",!!on);document.getElementById("scn-ttl").textContent=on?"Fetch":"Scan";_PANELS.scan.btn=on?"si-fetch-btn":"si-scan";h.getAttribute("data-ic")!==k&&(h.setAttribute("data-ic",k),h.innerHTML="",_icoHydrate(e));e.classList.contains("show")&&(_hcSet(e,_PANELS.scan),_scanPaint())}
function openScan(fetch){const e=_scanEl(),on=_sideOn("scanpop");closeRecall();window._imp&&_imp.close();if(on&&!fetch)return;_scanMode(fetch);on||(_scanLangsPaint(),_panelShow("scan"),_scanPaint(),_sfScan());btnFlash(_PANELS.scan.btn,"i");
/* keys and paste go to the panel, not the page behind it */
const f=document.getElementById(fetch?"scn-fids":"scn-drop");f&&f.focus({preventScroll:!0});
fetch||_SCAN.ws[0]||_scanWorker(0).then(_scanFoot,_scanFoot)}
