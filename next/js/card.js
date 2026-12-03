/* Extended view: the open stage becomes one card. The cover is on top (slow drift), the title with its emote and the ID sit on it,
   and a light frosted strip holds the row's own parts in one line: tags, link, note, feedback, stage info, then progress,
   checkmark, rank and score. Empty parts are hidden (empty rank and score stay as faint slots to add one). The real row
   parts are moved into the card, so every click and popover works as before; closing redraws the row. */
(()=>{
const _K=e=>e>=1e6?(e/1e6).toFixed(1).replace(/\.0$/,"")+"M":e>=1e3?(e/1e3).toFixed(1).replace(/\.0$/,"")+"K":String(Math.round(e));
const _RG={na:"NA",eu:"EU",asia:"Asia",tw:"TW, HK, MO"};
const _SPD_E="cubic-bezier(.32,.72,0,1)",_SPD_PIC=".snm,.srv,.rtag,.ptag,.drtag,.grtag,.ntd,.ec,.tic,.pgp,.ctag,.ictag,.trtag";
const _SPD_F={k:v=>_K(v),p:v=>Math.round(v)+"%",r:v=>"#"+Math.round(v)};
let _spdFlipMap=null;
function _spdN(v,f){return'<span class="spd-n" data-n="'+(+v)+'" data-f="'+f+'">'+_SPD_F[f](+v)+"</span>"}
function _spdCount(root){root.querySelectorAll(".spd-n").forEach((el,k)=>{const v=+el.dataset.n,f=_SPD_F[el.dataset.f];"function"==typeof _odoRoll?_odoRoll(el,f(v),160+90*k):(el.textContent=f(0),setTimeout(()=>el.isConnected&&"function"==typeof _prCount&&_prCount(el,0,v,f),180+70*k))})}
/* an Extend card's strip comes alive the first time the card is really on screen: icons pop, numbers roll, the vote bar fills */
function _spdIntroX(tr){if(tr._spdIn||"function"==typeof _animOff&&_animOff())return;tr._spdIn=1;const E="cubic-bezier(.34,1.4,.64,1)";tr.querySelectorAll(".spk-st .spk-s").forEach((el,k)=>el.animate([{opacity:0,transform:"translateY(6px)"},{opacity:1,transform:"none"}],{duration:380,delay:40*k,easing:E,fill:"backwards"}));tr.querySelectorAll(".spk-st .spk-ic").forEach((el,k)=>el.animate([{transform:"scale(.5) rotate(-14deg)"},{transform:"none"}],{duration:520,delay:80+50*k,easing:"cubic-bezier(.34,1.56,.64,1)",fill:"backwards"}));tr.querySelectorAll(".spk-st .spd-dtb > i[data-n]").forEach(b=>b.animate([{flexGrow:0},{flexGrow:+b.dataset.n}],{duration:700,delay:220,easing:_EZ.soft,fill:"backwards"}));_spdCount(tr)}
let _spxIntroIO=null;
const _svg=k=>'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke-width="1.8" data-ic='+k+'></svg>';
function _spdStats(a){const o=a.ol;if(!o)return"";const it=[];
 /* each icon and color follows the number: a new stage sprouts, a busy one burns hotter; votes turn the thumb; top ranks get trophies */
 if(null!=o.p&&!isNaN(o.p)){const p=+o.p,v=p>=1e4?["ext:flame","#ef4444","very hot"]:p>=1e3?["ext:flame","#f97316","hot"]:p>=100?["ext:flame","#f59e0b","warming up"]:["ext:sprout","#84cc16","just getting started"];it.push({ic:v[0],c:v[1],t:"Popularity, last 30 days: "+v[2],h:_spdN(p,"k")})}
 if(null!=o.r&&!isNaN(o.r)){const pc=Math.max(0,Math.min(100,Math.round(o.r/100))),v=pc>=80?["ext:thumbs-up","#22c55e","most players recommend it"]:pc>=50?["ext:thumbs-up","#eab308","mixed"]:pc>0?["ext:thumbs-down","#f87171","few players recommend it"]:["ext:thumbs-down","#94a3b8","no recommendations yet"];it.push({ic:v[0],c:v[1],t:"Recommended: "+v[2],h:_spdN(pc,"p")+'<span class="dt-bar spd-dtb"><i data-n="'+pc+'" style="flex:'+pc+';background:'+v[1]+'"></i>'+(pc<100?'<i style="flex:'+(100-pc)+';background:transparent"></i>':"")+"</span>"})}
 const rkn=o.rk&&(o.rk.r||o.rk.g),rkv=!rkn?null:1===rkn?["ext:crown","#facc15"]:2===rkn?["ext:trophy","#cbd5e1"]:3===rkn?["ext:trophy","#d97706"]:rkn<=10?["ext:medal","#a78bfa"]:rkn<=100?["ext:award","#60a5fa"]:["ext:hash","#94a3b8"];
 rkn&&it.push({act:"rk",ic:rkv[0],c:rkv[1],t:"Rank in "+(o.g||"its genre")+(o.rk.r?": #"+o.rk.r+" in "+(_RG[o.rg]||"region"):"")+(o.rk.g?", #"+o.rk.g+" overall":""),h:o.rk.r?_spdN(o.rk.r,"r")+'<em>'+_escH(_RG[o.rg]||"")+"</em>":_spdN(o.rk.g,"r")+"<em>overall</em>"});
 /* more from the stage's page: who made it, when, how it is played, languages and comments; like the numbers above, each icon and colour follows its value */
 o.by&&it.push({ic:"ext:pen-tool",c:"#c084fc",t:"Made by "+o.by+(o.bi?" (opens their page)":""),h:'<em>by</em> '+_escH(o.by),act:o.bi?"by":""});
 if(o.mk){const t=new Date(o.mk).getTime();if(t>0){const days=Math.max(0,(Date.now()-t)/864e5),rel=days<1?"today":days<30?Math.round(days)+"d ago":days<365?Math.round(days/30.4)+" mo ago":Math.round(days/365*10)/10+"y ago",full=new Date(t).toLocaleDateString(void 0,{month:"long",day:"numeric",year:"numeric"}),v=days<30?["ext:sparkles","#4ade80","New"]:days<180?["ext:calendar","#38bdf8",rel]:days<365?["ext:calendar","#94a3b8",rel]:["ext:calendar","#64748b",rel];it.push({ic:v[0],c:v[1],t:"Published "+full+(days<30?", new this month":""),h:'<span class="spd-rel">'+_escH(v[2])+"</span>"})}}
 if(o.ctl&&o.ctl.length){const km=o.ctl.some(x=>/key|mouse|pc/i.test(x)),gp=o.ctl.some(x=>/pad|controller|joy/i.test(x)),tc=o.ctl.some(x=>/touch|mobile/i.test(x));(km||gp||tc)&&it.push({ic:km?"ext:keyboard-mouse":"ext:gamepad",c:km&&gp?"#22d3ee":gp?"#f472b6":"#38bdf8",t:"Controls: "+[km&&"keyboard and mouse",gp&&"controller",tc&&"touch"].filter(Boolean).join(", "),h:(km&&gp?'<span class="spk-ic spk-ic2" aria-hidden="true">'+_svg("ext:gamepad")+"</span>":"")+'<em>'+[km&&"PC",gp&&"Pad",tc&&"Touch"].filter(Boolean).join(" · ")+"</em>"})}
 o.lg>1&&it.push({ic:"ext:languages",c:o.lg>=6?"#2dd4bf":o.lg>=3?"#5eead4":"#94a3b8",t:"Available in "+o.lg+" languages",h:_spdN(o.lg,"k")});
 o.cm>0&&it.push({ic:"ext:chat",c:o.cm>=50?"#c084fc":o.cm>=10?"#a78bfa":"#94a3b8",t:o.cm+" comment"+(1===o.cm?"":"s")+" on the stage's page. Click to read them",h:_spdN(o.cm,"k"),act:"cm"});
 if(o.site){let d="";try{d=new Date(o.at).toLocaleDateString(void 0,{month:"short",day:"numeric",year:"numeric"})}catch(e){}
  it.push({ic:"ext:globe",c:"#38bdf8",t:"Info from miliastra.world"+(d?", checked "+d:""),h:'<a class="spd-a" href="'+_escH(o.site)+'" target="_blank" rel="noopener noreferrer">Site</a>'})}
 return it.map(x=>'<span class="spk-s'+(x.act?" spk-act":"")+'" style="--ic:'+x.c+'"'+(x.act?' data-act="'+x.act+'" role="button" tabindex="0"':"")+' data-tip="'+_escH(x.t)+'"><span class="spk-ic" aria-hidden="true">'+_svg(x.ic)+"</span>"+x.h+"</span>").join("")}
function _spdBelow(tr){const out=[],lim=innerHeight+240;for(let r=tr.nextElementSibling;r;r=r.nextElementSibling){if(!r.getClientRects().length)continue;if(r.getBoundingClientRect().top>lim)break;out.push(r)}return out}
function _spdSnap(){const m=new Map;document.querySelectorAll("#mtb > tr[data-si]").forEach(r=>{r.getClientRects().length&&m.set(r.dataset.si,r.getBoundingClientRect().top)});return m}
function _spdFlip(m,E,D){const lim=innerHeight+240;document.querySelectorAll("#mtb > tr[data-si]").forEach(r=>{if(!m.has(r.dataset.si)||!r.getClientRects().length)return;const t=r.getBoundingClientRect().top,t0=m.get(r.dataset.si);if(t>lim&&t0>lim)return;const dy=t0-t;Math.abs(dy)>.5&&r.animate([{transform:"translateY("+dy+"px)"},{transform:"none"}],{duration:D,easing:E})})}
/* About: the description, the full text and the stage's screenshots, shown in the cover area. It loads when opened
   (one request through the relay) and is kept for this visit only, so stages and the data file stay small. */
let _spdAbOn=null;const _spdAbMem={};
function _spdIds(a){const c=a.cr||S.region,id=a.as&&a.as[c]||a.sv||"";return{id:String(id),rg:c}}
async function _spdAboutLoad(a){const{id,rg}=_spdIds(a);if(!/^\d{6,14}$/.test(id))throw 0;const k=id+"|"+rg;if(_spdAbMem[k])return _spdAbMem[k];
 if(Date.now()<(_olkStop||0)||!1===navigator.onLine)throw 0;const q={tw:"sar"}[rg]||rg||"na";
 const w=_olkLast+_OLK_GAP-Date.now();w>0&&await _olkWait(w);_olkLast=Date.now();
 const r=await fetch(_OLK_URL+encodeURIComponent(id)+"?region="+q,{cache:"no-store"});if(!r.ok)throw 0;const d=await r.json();
 const ok=u=>"string"==typeof u&&/^https:\/\//.test(u)?u.replace(/["\\\s<>]/g,encodeURIComponent):"";
 const ref=v=>/^\$[0-9a-f]+$/i.test(String(v||""))?"":String(v||"");return _spdAbMem[k]={short:ref(d.short),text:ref(d.description),by:String(d.creatorName||""),byAv:ok(d.creatorAvatar),byId:String(d.creator||""),shots:(d.screenshots||[]).map(ok).filter(Boolean).slice(0,6),url:/^https:\/\/miliastra\.world\//.test(d.url||"")?d.url:"",at:d.checked||"",cm:(d.comments||[]).filter(c=>c&&c.t).map(c=>({u:String(c.u||""),av:ok(c.av),t:String(c.t),r:!!c.r,l:+c.l||0,at:c.at||""})),cmN:+d.commentsTotal||0}}
/* the slideshow: one screenshot at a time, moving on by itself until an arrow is used */
/* the slideshow: screenshots and the stage's videos (YouTube links in its description). A video plays, muted, until it ends, then the next slide shows; screenshots change every few seconds */
const _SPD_YT=/(?:youtube\.com\/(?:watch\?[^\s"'<>]*?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/g;
function _spdVids(d){const t=[d.short,d.text].join(" "),o=[];for(const m of t.matchAll(_SPD_YT))o.includes(m[1])||o.push(m[1]);return o.slice(0,3).map(v=>"yt:"+v)}
function _spdShow(tr,list){const sh=tr.querySelector(".spk-shots");clearInterval(sh._t);sh._off&&sh._off();if(!list.length)return void(sh.innerHTML="");let i=0,auto=!0,vid=0,t0=Date.now();
 const yt=u=>/^yt:/.test(u)?u.slice(3):"",img=u=>yt(u)?"https://i.ytimg.com/vi/"+yt(u)+"/hqdefault.jpg":u;
 sh.innerHTML='<div class="spk-ss1">'+list.map((u,k)=>yt(u)?'<div class="spk-sl vid'+(k?"":" on")+'" data-u="'+_escH(img(u))+'" data-yt="'+_escH(yt(u))+'" style="background-image:url(&quot;'+_escH(img(u))+'&quot;)" role="group" aria-label="Video"></div>':'<button type="button" class="spk-sl'+(k?"":" on")+'" data-u="'+_escH(u)+'" style="background-image:url(&quot;'+_escH(u)+'&quot;)" aria-label="Show as the cover"></button>').join("")+(list.length>1?'<button type="button" class="spk-arw l" aria-label="Previous">‹</button><button type="button" class="spk-arw r" aria-label="Next">›</button><span class="spk-dots">'+list.map((u,k)=>"<i"+(k?"":' class="on"')+"></i>").join("")+"</span>":"")+"</div>";
 const sl=[...sh.querySelectorAll(".spk-sl")],dt=[...sh.querySelectorAll(".spk-dots i")];
 /* a video slide gets its player only while it shows, so leaving it stops the sound and the download */
 const play=b=>{if(b.querySelector("iframe"))return;const r=b.getBoundingClientRect();/* not laid out yet (the About view is still opening): try again shortly, so the player starts at its real size */if(r.width<40){clearTimeout(b._pt);b._pt=setTimeout(()=>b.classList.contains("on")&&b.isConnected&&play(b),250);return}const f=document.createElement("iframe");f.className="spk-yt";f.width=Math.round(r.width);f.height=Math.round(r.height);"undefined"!=typeof ResizeObserver&&(f._ro=new ResizeObserver(()=>{const q=b.getBoundingClientRect();q.width>40&&(f.width=Math.round(q.width),f.height=Math.round(q.height))}),f._ro.observe(b));f.allow="autoplay; encrypted-media; picture-in-picture";f.setAttribute("allowfullscreen","");f.title="Video";f.src="https://www.youtube-nocookie.com/embed/"+encodeURIComponent(b.dataset.yt)+"?autoplay="+(_spStill()?0:1)+"&mute=1&playsinline=1&rel=0&modestbranding=1&enablejsapi=1&origin="+encodeURIComponent(location.origin);f.addEventListener("load",()=>{try{f.contentWindow.postMessage(JSON.stringify({event:"listening",id:1,channel:"widget"}),"*")}catch(e){}});b.appendChild(f)},
  stop=b=>{clearTimeout(b._pt);const f=b.querySelector("iframe");f&&(f._ro&&f._ro.disconnect(),f.remove())},
  go=k=>{i=(k+sl.length)%sl.length;sl.forEach((e,n)=>{e.classList.toggle("on",n===i);n===i&&e.dataset.yt?play(e):stop(e)});dt.forEach((e,n)=>e.classList.toggle("on",n===i));vid=sl[i]&&sl[i].dataset.yt?1:0;t0=Date.now()};
 const msg=ev=>{if(!sh.isConnected)return sh._off&&sh._off();const f=sh.querySelector("iframe.spk-yt");if(!f||ev.source!==f.contentWindow)return;let d;try{d="string"==typeof ev.data?JSON.parse(ev.data):ev.data}catch(e){return}const st=d&&(d.event==="onStateChange"?d.info:d.info&&d.info.playerState);/* 0 = the video ended */0===st&&sl.length>1&&go(i+1)};
 addEventListener("message",msg);sh._off=()=>{removeEventListener("message",msg);sh._off=null};
 sl.forEach(b=>b.addEventListener("click",ev=>{ev.stopPropagation();b.dataset.yt?play(b):_spdAboutPick(tr,b.dataset.u)}));
 sh.querySelectorAll(".spk-arw").forEach(b=>b.addEventListener("click",ev=>{ev.stopPropagation();auto=!1;go(i+(b.classList.contains("l")?-1:1))}));
 go(0);
 /* screenshots move on by themselves; a video is left to finish (or after 10 minutes, in case it never reports its end) */
 _spStill()||(sh._t=setInterval(()=>{if(!sh.isConnected){clearInterval(sh._t);return sh._off&&sh._off()}if(!auto||sh.matches(":hover"))return;if(vid){Date.now()-t0>6e5&&go(i+1);return}Date.now()-t0>=4200&&go(i+1)},700))}
/* a comment bubble under the slideshow, changing to the next popular one until it is clicked */
function _spdCmDate(at){try{return new Date(at).toLocaleDateString(void 0,{month:"short",day:"numeric",year:"numeric"})}catch(e){return""}}
function _spdAv(c){return c.av?'<img class="spk-av" alt="" loading="lazy" referrerpolicy="no-referrer" src="'+_escH(c.av)+'">':'<span class="spk-av">'+_escH((c.u||"?").slice(0,1).toUpperCase())+"</span>"}
function _spdBadge(c){return'<span class="spk-rec'+(c.r?"":" no")+'">'+(c.r?"Recommended":"Not recommended")+"</span>"}
function _spdBubble(tr,d,si){const bw=tr.querySelector(".spk-bub");clearInterval(bw._t);if(!d.cm.length)return void(bw.innerHTML="");let i=0;
 const paint=()=>{const c=d.cm[i];bw.innerHTML='<button type="button" class="spk-bb" aria-label="Show comments">'+_spdAv(c)+'<span class="spk-bt"><span><b>'+_escH(c.u)+'</b><i class="spk-rdot'+(c.r?"":" no")+'" title="'+(c.r?"Recommended":"Not recommended")+'" aria-label="'+(c.r?"Recommended":"Not recommended")+'">'+_svg(c.r?"ext:thumbs-up":"ext:thumbs-down")+'</i></span><span class="spk-bx">'+_escH(c.t)+"</span></span></button>";bw.querySelector(".spk-bb").addEventListener("click",ev=>{ev.stopPropagation();_spdComments(tr,d,si)})};paint();
 /* the next comment rises in with a little spring, its avatar pops and wobbles, the words follow a beat later */
 const enter=()=>{const b=bw.querySelector(".spk-bb");if(!b||!b.animate||_spStill())return;b.animate([{opacity:0,transform:"translateY(12px) scale(.94)"},{opacity:1,transform:"translateY(-2px) scale(1.015)",offset:.65},{opacity:1,transform:"none"}],{duration:560,easing:"cubic-bezier(.34,1.4,.64,1)"});const av=b.querySelector(".spk-av");av&&av.animate([{transform:"scale(.4) rotate(-18deg)"},{transform:"scale(1.18) rotate(8deg)",offset:.6},{transform:"none"}],{duration:520,delay:90,easing:"ease-out",fill:"backwards"});const tx=b.querySelector(".spk-bt");tx&&tx.animate([{opacity:0,transform:"translateX(-6px)"},{opacity:1,transform:"none"}],{duration:380,delay:160,easing:"ease-out",fill:"backwards"})};
 _spStill()||d.cm.length<2||(bw._t=setInterval(()=>{if(!bw.isConnected)return clearInterval(bw._t);if(bw.matches(":hover"))return;const b=bw.querySelector(".spk-bb");b&&b.classList.add("out");setTimeout(()=>{i=(i+1)%d.cm.length;paint();enter()},380)},5200))}
function _spdComments(tr,d,si){const t=tr.querySelector(".spk-abt");t.classList.add("cm");
 t.innerHTML='<button type="button" class="spk-back">‹ Description</button><p class="spk-cmh">Comments'+(d.cmN?" ("+d.cmN+")":"")+" · most liked first</p>"+d.cm.map(c=>'<div class="spk-c">'+_spdAv(c)+'<span class="spk-ct"><span><b>'+_escH(c.u)+'</b><em>'+_escH(_spdCmDate(c.at))+"</em>"+_spdBadge(c)+'</span><span class="spk-cx">'+_escH(c.t)+'</span><span class="spk-cl">'+_svg("ext:thumbs-up")+c.l+"</span></span></div>").join("")+(d.url?'<p class="spk-src"><a href="'+_escH(d.url)+'" target="_blank" rel="noopener noreferrer">See all comments on miliastra.world</a></p>':"");
 "function"==typeof _icoHydrate&&_icoHydrate(t);t.scrollTop=0;_spdFade(t);t.animate&&!_spStill()&&t.animate([{opacity:0,transform:"translateY(8px)"},{opacity:1,transform:"none"}],{duration:320,easing:_SPD_E});
 t.querySelector(".spk-back").addEventListener("click",ev=>{ev.stopPropagation();_spdText(tr,d)})}
function _spdFade(t){if(!t||t._sff)return _sfUpd(t);t._sff=1;t.classList.add("sfade");t.addEventListener("scroll",()=>_sfUpd(t),{passive:!0});"undefined"!=typeof _sfRO&&_sfRO&&_sfRO.observe(t);requestAnimationFrame(()=>_sfUpd(t))}
function _spdText(tr,d){const t=tr.querySelector(".spk-abt");setTimeout(()=>_spdFade(t),0);t.classList.remove("cm");let dt=_spdCmDate(d.at);d.at||(dt="");
 t.innerHTML=(d.short?'<p class="spk-q">'+_escH(d.short)+"</p>":"")+(d.text&&d.text!==d.short?'<p class="spk-tx">'+_escH(d.text)+"</p>":"")+(d.short||d.text?"":'<p class="spk-tx">This stage has no description yet.</p>')+(d.by?'<p class="spk-by">'+(d.byAv?'<img class="spk-av" alt="" loading="lazy" referrerpolicy="no-referrer" src="'+_escH(d.byAv)+'">':'<span class="spk-av">'+_escH(d.by.slice(0,1).toUpperCase())+"</span>")+'<span><em>Created by</em>'+(d.byId?'<a href="https://miliastra.world/creators/'+encodeURIComponent(d.byId)+'" target="_blank" rel="noopener noreferrer">'+_escH(d.by)+"</a>":_escH(d.by))+"</span></p>":"")+'<p class="spk-src">From '+(d.url?'<a href="'+_escH(d.url)+'" target="_blank" rel="noopener noreferrer">miliastra.world</a>':"miliastra.world")+(dt?", checked "+_escH(dt):"")+"</p>";t.scrollTop=0}
function _spdAboutPick(tr,u){const box=tr.querySelector(".spk"),old=box.querySelector(".spk-cvx");const x=document.createElement("div");x.className="spk-cvx";u&&(x.style.backgroundImage='url("'+u+'")');box.insertBefore(x,box.querySelector(".spk-rn"));requestAnimationFrame(()=>x.classList.add("on"));old&&(old.classList.remove("on"),setTimeout(()=>old.remove(),500));tr.querySelectorAll(".spk-sh").forEach(b=>b.classList.toggle("on",b.dataset.u===(u||"")))}
async function _spdAboutShow(tr,si,quiet){const a=stages[si],box=tr.querySelector(".spk"),t=tr.querySelector(".spk-abt"),sh=tr.querySelector(".spk-shots"),bb=tr.querySelector(".spk-abb");
 box.classList.add("ab-on");bb.setAttribute("aria-pressed","true");quiet&&box.classList.add("ab-still");
 const tt=tr.querySelector(".spk-tt");if(tt){tt.style.transform="";const br=box.getBoundingClientRect(),tr0=tt.getBoundingClientRect(),rn=tr.querySelector(".spk-rn"),rr=rn&&rn.getBoundingClientRect(),nm=tt.querySelector(".spk-nm")||tt,nr=nm.getBoundingClientRect(),ch=rn&&rn.querySelector(".rnchip"),cr=ch&&ch.getBoundingClientRect(),
 /* the title's line sits level with the number chip: their middles line up */
 dy=cr&&cr.height?cr.top+cr.height/2-(nr.top+nr.height/2):br.top+10-tr0.top,dx=rr&&rr.width?Math.max(0,rr.right+10-tr0.left-16):0;tt.style.transform="translate("+dx+"px,"+dy+"px)"}
 t.innerHTML='<span class="spk-abl"><i class="spk-spin"></i>Loading the description</span>';sh.innerHTML="";tr.querySelector(".spk-bub").innerHTML="";
 let d;try{d=await _spdAboutLoad(a)}catch(e){if(_spdAbOn===si&&tr.isConnected)t.innerHTML='<span class="spk-abl">The description couldn’t be loaded. Try again in a moment.</span>';return}
 if(_spdAbOn!==si||!tr.isConnected)return;
 _spdText(tr,d);
 const cv=a.cv&&/^https:/.test(a.cv)?a.cv:"",list=[..._spdVids(d),...[...(cv?[cv]:[]),...d.shots.filter(u=>u!==cv)].slice(0,6)];
 _spdShow(tr,list);_spdBubble(tr,d,si);
 const p0=list.find(u=>!/^yt:/.test(u));!cv&&p0&&_spdAboutPick(tr,p0)}
function _spdAboutHide(tr){const box=tr.querySelector(".spk");[".spk-shots",".spk-bub"].forEach(x=>{const e=tr.querySelector(x);e&&(clearInterval(e._t),e._off&&e._off())});tr.querySelectorAll(".spk-shots iframe").forEach(f=>f.remove());box.classList.remove("ab-on","ab-still");tr.querySelector(".spk-abb").setAttribute("aria-pressed","false");const tt=tr.querySelector(".spk-tt");tt&&(tt.style.transform="");box.querySelectorAll(".spk-cvx").forEach(x=>{x.classList.remove("on");setTimeout(()=>x.remove(),500)})}
function _spdAboutToggle(tr,si){tr.querySelector(".spk").classList.contains("ab-on")?(_spdAbOn=null,_spdAboutHide(tr)):(_spdAbOn=si,_spdAboutShow(tr,si))}
function _spdGlow(tr){const W=tr.closest(".tw-inner"),k=tr.querySelector(".spk");if(!W||!k)return;let g=W.querySelector(":scope>.spk-glow");const nw=!g;
 if(nw){g=document.createElement("div");g.className="spk-glow";g.innerHTML='<i class="spk-gl"></i>';g.setAttribute("aria-hidden","true");W.insertBefore(g,W.firstChild)}clearTimeout(g._t);g._tr=tr;g.classList.toggle("cv-ld",tr.classList.contains("cv-ld"));
 const img=getComputedStyle(tr).getPropertyValue("--sp-img").trim(),c=getComputedStyle(tr).getPropertyValue("--sp-c").trim();g.classList.toggle("cv",!!img&&tr.classList.contains("has-cv"));img&&g.style.setProperty("--g-img",img);["--cv-x","--cv-y"].forEach(k=>{const v=tr.style.getPropertyValue(k);v?g.style.setProperty(k,v):g.style.removeProperty(k)});c&&g.style.setProperty("--sp-c",c);
 const at=()=>{if(!g._tr||!g._tr.isConnected)return;const a=g._tr.querySelector(".spk").getBoundingClientRect(),b=W.getBoundingClientRect(),T=document.getElementById("mt").getBoundingClientRect();let t=a.top-40,bt=a.bottom+40;document.querySelectorAll("#mtb > tr.spk-near").forEach(e=>{const x=e.getBoundingClientRect();t=Math.min(t,x.top);bt=Math.max(bt,x.bottom)});const h=Math.max(1,bt-t),gl=g.firstChild;
  /* the layer spans the table across the nearby rows; the light fades to nothing at its top and bottom edge */
  g.style.left=(T.left-b.left)+"px";g.style.top=(t-b.top)+"px";g.style.width=T.width+"px";g.style.height=h+"px";
  gl.style.left=(a.left-T.left+10)+"px";gl.style.width=Math.max(0,a.width-20)+"px";gl.style.setProperty("--m1",((a.top-t)/h*100).toFixed(1)+"%");gl.style.setProperty("--m2",((a.bottom-t)/h*100).toFixed(1)+"%")};
 g._ro&&g._ro.disconnect();"undefined"!=typeof ResizeObserver&&(g._ro=new ResizeObserver(at),g._ro.observe(k));
 /* two rows above and two below let the light through */
 document.querySelectorAll("#mtb > tr.spk-near").forEach(e=>e.classList.remove("spk-near"));const near=(r,dir)=>{let n=0;for(;r&&n<2;r=r[dir]){if(!r.dataset.si||r.classList.contains("sp-card")||!r.getClientRects().length)continue;r.classList.add("spk-near");n++}};near(tr.previousElementSibling,"previousElementSibling");near(tr.nextElementSibling,"nextElementSibling");at();
 nw?requestAnimationFrame(()=>requestAnimationFrame(()=>g.classList.add("on"))):g.classList.add("on")}
function _spdGlowOff(){const g=document.querySelector(".tw-inner>.spk-glow");if(!g)return;clearTimeout(g._t);
 /* wait a tick: a redraw that keeps the card open paints the glow again before this runs */
 g._t=setTimeout(()=>{if(g._tr&&g._tr.isConnected&&document.contains(g._tr))return;const R=g.getBoundingClientRect();document.querySelectorAll("#mtb > tr[data-si]").forEach(e=>{const x=e.getBoundingClientRect();x.bottom>R.top+1&&x.top<R.bottom-1&&e.classList.add("spk-near")});g.classList.remove("on");g._ro&&g._ro.disconnect();g._t=setTimeout(()=>{document.querySelectorAll("#mtb > tr.spk-near").forEach(e=>e.classList.remove("spk-near"));g.remove()},520)},0)}
const _spdImg={},_spdCol={};
/* the cover's main color: a tiny copy of the picture, weighted toward its most colorful pixels. Needs the picture's
   site to allow reading it; when it does not, the card keeps its usual look */
function _spdCvCol(u,cb){if(u in _spdCol){const v=_spdCol[u];return void(v&&"object"!=typeof v?cb(v):v&&v.push&&v.push(cb))}const w=_spdCol[u]=[cb];const im=new Image;im.crossOrigin="anonymous";im.decoding="async";
 const done=c=>{_spdCol[u]=c||"";w.forEach(f=>{try{f(c)}catch(e){}})};
 im.onload=()=>{try{const c=document.createElement("canvas");c.width=c.height=24;const x=c.getContext("2d",{willReadFrequently:!0});x.drawImage(im,0,0,24,24);const d=x.getImageData(0,0,24,24).data;let R=0,G=0,B=0,W=0,r0=0,g0=0,b0=0;
  for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],b=d[i+2],mx=Math.max(r,g,b),mn=Math.min(r,g,b),st=mx?(mx-mn)/mx:0,l=(mx+mn)/510;r0+=r;g0+=g;b0+=b;if(st>.25&&l>.18&&l<.85){const k=st*st*st;R+=r*k;G+=g*k;B+=b*k;W+=k}}
  const n=d.length/4;done(W>.5?"rgb("+Math.round(R/W)+","+Math.round(G/W)+","+Math.round(B/W)+")":"rgb("+Math.round(r0/n)+","+Math.round(g0/n)+","+Math.round(b0/n)+")")}catch(e){done("")}};
 im.onerror=()=>done("");im.src=u}let _spFw=null,_spRnAt=null;{const b0=bldHdr;bldHdr=function(){const v=b0.apply(this,arguments);try{_extHdr()}catch(e){}return v}}/* SHARED: an element's box where it sits in the layout, leaving out any transform or motion on it */function _restRect(e){const p=e.offsetParent;if(!p)return e.getBoundingClientRect();const r=p.getBoundingClientRect(),x=r.left+p.clientLeft+e.offsetLeft,y=r.top+p.clientTop+e.offsetTop;return{left:x,top:y,width:e.offsetWidth,height:e.offsetHeight,right:x+e.offsetWidth,bottom:y+e.offsetHeight}}function _spdRemove(){_spdGlowOff();document.querySelectorAll("#mtb > tr.sp-dtr").forEach(e=>e.remove());document.querySelectorAll("#mtb > tr.sp-open").forEach(e=>e.classList.remove("sp-open","sp-card"))}
function _spdHid(el){if(!el)return!0;if(el.matches(".ntd-empty,.pgp.pg-zero,.rtag.rtag-empty,.ptag.none,.drtag.empty,.grtag.grtag-empty,.trtag.tr-none"))return!0;if(el.matches(".ctag")&&!el.classList.contains("on"))return!0;if(el.matches(".ictag")&&parseFloat(el.style.opacity||"1")<.5)return!0;return!1}
/* a cell's contents keep their cell id and colours, so its popover still finds them */
function _spdCell(td,cls){const sp=document.createElement("span");sp.className="poptd spk-cell "+(cls||"");td.id&&(sp.id=td.id,td.removeAttribute("id"));["--cc","--cd"].forEach(v=>{const x=td.style.getPropertyValue(v);x&&sp.style.setProperty(v,x)});for(;td.firstChild;)sp.appendChild(td.firstChild);return sp}
/* builds one stage card from the row's own parts. host: the row itself (Extend shows every stage as a card in place);
   without it a separate card row is made for Normal's single open card */
/* Extend: every visible stage becomes its card, built inside its own row so dragging, selecting and the row's other
   wiring keep working. Covers drift only while their card is on screen. */
let _spxIO=null,_spxW=0;window._spxSwap=w=>_spxSwap(w);
/* Normal <-> Extend: every stage on screen opens into its card (or folds back into its row) the same way a single card
   opens and closes: the row's parts glide between their two places, the cover grows out of the row or shrinks into it,
   and the rows below follow. Rows off screen just switch. */
function _spxSwap(w){const E=_SPD_E,D=520,still=_spStill()||_rwOff(),SEL=".snm,.srv,.ictag,.trtag,.rtag,.ptag,.drtag,.grtag,.ntd,.pgp,.ctag,.rnchip,.tl-b,.ec",vis=r=>{const b=r.getBoundingClientRect();return b.height&&b.bottom>-80&&b.top<innerHeight+80};
 const k0=el=>[...el.classList].filter(x=>!/^(pic|on|em|nv|wait)$/.test(x)).sort().join("."),key=(el,n)=>{const c=el.closest("[id^=td-]");return c&&el.matches(".ec")?"#"+c.id:k0(el)+"@"+n};
 const old=new Map,hgt=new Map,cov=[];
 still||document.querySelectorAll("#mtb > tr[data-si]").forEach(r=>{if(!vis(r))return;const si=r.dataset.si,cnt={};hgt.set(si,r.getBoundingClientRect().height);r.querySelectorAll(SEL).forEach(el=>{const k=k0(el);cnt[k]=(cnt[k]||0)+1;const b=el.getBoundingClientRect();b.width&&old.set(si+"|"+key(el,cnt[k]),b)});
  if(!w){const box=r.querySelector(".spk");if(box){const c=box.querySelector(".spk-cv"),im=c?getComputedStyle(c).backgroundImage:"none";cov.push({si:si,br:box.getBoundingClientRect(),img:im&&"none"!==im?im:getComputedStyle(box).backgroundImage})}}});
 const snap=still?null:_spdSnap(),ft=document.getElementById("stats-tfoot"),ft0=!still&&ft&&ft.getClientRects().length?ft.getBoundingClientRect().top:null,twb=document.querySelector(".tw"),tw0=!still&&twb?twb.getBoundingClientRect().height:0;
 EXT=w;_spSi=null;_spdAbOn=null;updM();updSB();if(!_cWManual)cW=null;const y=scrollY;renderTable();Math.abs(scrollY-y)>1&&scrollTo(0,y);
 if(still)return;
 ft&&ft.getAnimations().forEach(x=>x.cancel());snap&&_spdFlip(snap,E,D);if(ft&&null!=ft0){const d=ft0-ft.getBoundingClientRect().top;Math.abs(d)>.5&&ft.animate([{transform:"translateY("+d+"px)"},{transform:"none"}],{duration:D,easing:E})}
 const hd=document.getElementById("mth");hd&&hd.animate([{opacity:.15},{opacity:1}],{duration:D*.8,easing:"ease-out"});
 /* the table's card grows or shrinks with its rows instead of jumping */
 if(twb&&tw0){const h1=twb.getBoundingClientRect().height;if(Math.abs(h1-tw0)>2){const ov=twb.style.overflow;twb.style.overflow="clip";const an=twb.animate([{height:tw0+"px"},{height:h1+"px"}],{duration:D,easing:E}),dn=()=>{twb.style.overflow=ov};an.onfinish=dn;an.oncancel=dn}}
 /* a part that sits inline cannot be moved by transform; it glides as a box for the length of the morph */
 const fl=(el,kf,o)=>{const inl="inline"===getComputedStyle(el).display;inl&&(el.style.display="inline-block");const an=el.animate(kf,o);inl&&an.finished.catch(()=>0).then(()=>{el.style.display=""})};
 document.querySelectorAll("#mtb > tr[data-si]").forEach(r=>{if(!vis(r))return;const si=r.dataset.si,cnt={};
  r.querySelectorAll(SEL).forEach(el=>{const k=k0(el);cnt[k]=(cnt[k]||0)+1;const o=old.get(si+"|"+key(el,cnt[k])),b=el.getBoundingClientRect();if(!b.width)return;
   if(o){const dx=o.left-b.left,dy=o.top-b.top,sx=o.height&&b.height?Math.max(.5,Math.min(2,o.height/b.height)):1;(Math.abs(dx)>.5||Math.abs(dy)>.5||Math.abs(sx-1)>.02)&&fl(el,[{transform:"translate("+dx+"px,"+dy+"px) scale("+sx+")",transformOrigin:"left top"},{transform:"none",transformOrigin:"left top"}],{duration:D,easing:E})}
   else el.animate([{opacity:0},{opacity:0,offset:.4},{opacity:1}],{duration:D,easing:"ease-out"})});
  if(w){const box=r.querySelector(".spk"),h0=hgt.get(si);if(!box||null==h0)return;const H=box.getBoundingClientRect().height;
   box.animate([{clipPath:"inset(0 0 "+Math.max(0,H-h0)+"px 0 round 0)",opacity:.6},{clipPath:"inset(0 0 0px 0 round 0)",opacity:1}],{duration:D,easing:E});
   const c=box.querySelector(".spk-cv");c&&(c.animate([{opacity:0},{opacity:1}],{duration:D+140,easing:E}),c.animate([{transform:"scale(1.06)"},{transform:"none"}],{duration:D+140,easing:E,composite:"add"}));
   r.querySelectorAll(".spk-s,.spk-tl>*").forEach((el,k)=>el.animate([{opacity:0,transform:"translateY(8px)"},{opacity:1,transform:"none"}],{duration:420,delay:110+22*k,easing:E,fill:"backwards"}))}});
 if(!w&&cov.length){const host=document.createElement("div");host.style.cssText="position:fixed;inset:0;pointer-events:none;z-index:0";document.body.appendChild(host);const tw=document.querySelector(".tw-inner")||document.body,iso=!tw.style.isolation;iso&&(tw.style.isolation="isolate");let left=cov.length;
  cov.forEach(c=>{const row=document.querySelector('#mtb > tr[data-si="'+c.si+'"]');if(!row){left--;return}const fr=row.getBoundingClientRect(),td=row.querySelector("td.tds")||row.querySelector("td"),rr=(td||row).getBoundingClientRect(),lay=document.createElement("div");
   Object.assign(lay.style,{position:"fixed",left:c.br.left+"px",top:c.br.top+"px",width:c.br.width+"px",height:c.br.height+"px",borderRadius:"12px",overflow:"hidden",backgroundImage:c.img,backgroundSize:"cover",backgroundPosition:_cvPosFor(c.img)});host.appendChild(lay);
   lay.animate([{left:c.br.left+"px",top:c.br.top+"px",width:c.br.width+"px",height:c.br.height+"px",borderRadius:"12px",opacity:1},{opacity:.85,offset:.55},{left:fr.left+"px",top:fr.top+"px",width:rr.right-fr.left+"px",height:fr.height+"px",borderRadius:"0px",opacity:0}],{duration:D,easing:E,fill:"forwards"}).finished.catch(()=>0).then(()=>{--left||(host.remove(),iso&&(tw.style.isolation=""))})})}}
function _spdPaintAll(){const rows=[...document.querySelectorAll("#mtb > tr[data-si]")].filter(r=>"none"!==r.style.display&&!r.querySelector(".spd-td"));
 _spxIO&&_spxIO.disconnect();_spxIO="undefined"!=typeof IntersectionObserver?new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle("spx-v",e.isIntersecting)),{rootMargin:"100% 0px"}):null;_spxIntroIO&&_spxIntroIO.disconnect();_spxIntroIO="undefined"!=typeof IntersectionObserver?new IntersectionObserver(es=>es.forEach(e=>{e.isIntersecting&&(_spdIntroX(e.target),_spxIntroIO.unobserve(e.target))}),{threshold:.35}):null;
 rows.forEach(n=>{const si=+n.dataset.si,a=stages[si];if(!a)return;const tr=_spdMake(si,n,n),q=x=>tr.querySelector(x),cv=a.cv&&/^(https:|data:image\/)/.test(a.cv)?a.cv:"";
  cv&&_spdCvCol(cv,col=>{col&&tr.isConnected&&(tr.style.setProperty("--cv-c",col),tr.classList.add("cv-col"))});
  {const k=q(".spk");let raf=0,px=0,py=0;k.addEventListener("pointermove",ev=>{if(!coverTilt||"mouse"!==ev.pointerType)return;const b=k.getBoundingClientRect();px=Math.max(-1,Math.min(1,(ev.clientX-b.left)/b.width*2-1));py=Math.max(-1,Math.min(1,(ev.clientY-b.top)/b.height*2-1));raf||(raf=requestAnimationFrame(()=>{raf=0;k.classList.add("tilt");k.style.setProperty("--tx",px.toFixed(3));k.style.setProperty("--ty",py.toFixed(3))}))});k.addEventListener("pointerleave",()=>{k.style.setProperty("--tx","0");k.style.setProperty("--ty","0")})}
  q(".spk-cv").style.animationDelay=-(performance.now()%2e4)/1e3+"s";
  _spdAbOn===si&&_spdAboutShow(tr,si,!0);
  _spxIO?_spxIO.observe(tr):tr.classList.add("spx-v"),_spxIntroIO&&_spxIntroIO.observe(tr)});
 "function"==typeof _icoHydrate&&_icoHydrate(document.getElementById("mtb"));_extHdr()}
/* Extend's header: the column labels would not line up with cards, so they go; the session line and the search line
   each run the full width instead */
function _extHdr(){if("n"!==M||!EXT||document.body.classList.contains("pres-mode"))return;const rows=document.querySelectorAll("#mth tr");if(rows.length<2)return;const r1=rows[0],r2=rows[1],ses=r1.querySelector(".thl-ses"),srch=r2.querySelector(".ths-main");if(!ses||!srch||ses.dataset.x)return;
 const cols=[...r2.children].reduce((t,c)=>t+(c.colSpan||1),0)+[...r1.children].filter(c=>c.rowSpan>1).reduce((t,c)=>t+(c.colSpan||1),0);[...r1.children].forEach(c=>c!==ses&&c.remove());[...r2.children].forEach(c=>c!==srch&&c.remove());ses.colSpan=cols;srch.colSpan=cols;ses.dataset.x=1}
function _spdMake(si,n,host){const a=stages[si];
 const cols=[...n.children].reduce((t,c)=>t+("none"===c.style.display?0:c.colSpan||1),0);
 const cv=a.cv&&/^(https:|data:image\/)/.test(a.cv)?a.cv:"";
 const tr=host||document.createElement("tr");host?(tr.classList.add("spk-tr","spx"),tr.classList.toggle("has-cv",!!cv)):tr.className="sp-dtr spk-tr"+(cv?" has-cv":"");tr.dataset.for=si;tr.style.setProperty("--sp-c",_spMood(a));
 cv&&tr.style.setProperty("--sp-img",'url("'+cv.replace(/["\\\s]/g,encodeURIComponent)+'")');cv&&_cvfApply(tr,cv);
 /* the cover fades in once it has loaded instead of popping in; an image already loaded shows at once, so redraws never flash */
 if(cv){const im=_spdImg[cv]||(_spdImg[cv]=Object.assign(new Image,{decoding:"async",src:cv}));const ok=()=>{tr.classList.add("cv-ld");const g=document.querySelector(".tw-inner>.spk-glow");g&&g._tr===tr&&g.classList.add("cv-ld")};im.complete?ok():(im.addEventListener("load",ok,{once:!0}),im.addEventListener("error",ok,{once:!0}))}
 const _td='<td class="spd-td" colspan="'+Math.max(1,cols)+'"><div class="spk"><div class="spk-cv"></div><div class="spk-rn"></div><div class="spk-tl"></div><div class="spk-tt"><div class="spk-nm"></div><div class="spk-id"></div></div><div class="spk-st"><span class="spk-a"></span><span class="spk-sep"></span><span class="spk-ss"></span><span class="spk-r"><span class="spk-stt"></span><span class="spk-sc"></span><button type="button" class="hclose spk-abb" aria-label="About this stage" aria-pressed="false">'+_svg("ext:book")+'</button></span></div><div class="spk-ab" aria-live="polite"><div class="spk-abt"></div><div class="spk-rc"><div class="spk-shots"></div><div class="spk-bub"></div></div></div></div></td>';host?tr.insertAdjacentHTML("beforeend",_td):tr.innerHTML=_td;
 const q=x=>tr.querySelector(x);
 /* title, emote, ID */
 /* pick each part out of the row first (tags and the emote can sit inside the title's suffix), then place it */
 const ic=n.querySelector(".ictag"),trt=n.querySelector(".trtag"),chips=[...n.querySelectorAll(".rtag,.ptag,.drtag,.grtag,.ntd")];ic&&ic.remove();trt&&trt.remove();chips.forEach(e=>e.remove());
 /* the title line reads like the row: name, translation, emote */
 const sn=n.querySelector(".sn");sn&&q(".spk-nm").appendChild(sn);trt&&!_spdHid(trt)&&q(".spk-nm").appendChild(trt);ic&&!_spdHid(ic)&&q(".spk-nm").appendChild(ic);
 const id=n.querySelector(".srv");id&&q(".spk-id").appendChild(id);
 /* the strip */
 chips.forEach(el=>{_spdHid(el)||q(".spk-a").appendChild(el)});
 const inf=n.querySelector("td.td-info");inf&&a.fb&&String(a.fb).trim()&&q(".spk-a").appendChild(_spdCell(inf,"spk-fb"));
 const st=_spdStats(a);st?q(".spk-ss").innerHTML=st:(q(".spk-sep").remove(),q(".spk-ss").remove());q(".spk-a").children.length||(q(".spk-sep")&&q(".spk-sep").remove(),q(".spk-a").remove());
 const tst=n.querySelector("td.td-status");tst&&tst.querySelectorAll(".pgp,.ctag").forEach(el=>{_spdHid(el)||q(".spk-stt").appendChild(el)});
 n.querySelectorAll("td.th-rk,td.th-sc").forEach((td,k,all)=>{const c=_spdCell(td,td.classList.contains("th-rk")?"spk-rk":"spk-scc");q(".spk-sc").appendChild(c);td.classList.contains("th-rk")&&all[k+1]&&all[k+1].classList.contains("th-sc")&&q(".spk-sc").insertAdjacentHTML("beforeend",'<span class="spk-gap"></span>')});
 /* tools: copy, delete and the rest, plus the cover */
 n.querySelectorAll("td.th-tl .tl-b").forEach(b=>q(".spk-tl").appendChild(b));
 {const rc=n.querySelector(".rnchip");if(rc&&host){q(".spk-rn").classList.add("pres-drag");q(".spk-rn").appendChild(rc);ttOn(rc,()=>"Drag to move")}else {const rc=n.querySelector(".rnchip");if(rc){/* where the number rests, without the press or hover motion it may be in */tr._rnAt=_spRnAt||[_restRect(rc),n.getBoundingClientRect()];_spRnAt=null;q(".spk-rn").appendChild(rc);rc.setAttribute("role","button");rc.setAttribute("tabindex","0");rc.setAttribute("aria-label","Close");rc.addEventListener("click",ev=>{ev.stopPropagation();_spClose()});rc.addEventListener("keydown",ev=>{("Enter"===ev.key||" "===ev.key)&&(ev.preventDefault(),_spClose())});ttOn(rc,()=>"Close")}}}
 q(".spk-tl").insertAdjacentHTML("beforeend",'<button type="button" class="hclose spk-cvb" aria-label="'+(a.cv?"Change cover":"Add cover")+'">'+_svg("app:scan-screenshots")+'</button><button type="button" class="hclose spk-more" aria-label="Stage tools" aria-expanded="false">⋯</button>');
 {const mo=q(".spk-more"),tl=q(".spk-tl");let tm=0;const set=o=>{clearTimeout(tm);tl.classList.toggle("open",o);mo.setAttribute("aria-expanded",o)};
 /* hover opens the tools; leaving closes them only after a short pause, so moving across the gap or a menu does not snap them shut */
 mo.addEventListener("click",ev=>{ev.stopPropagation();set(!tl.classList.contains("open"))});
 tl.addEventListener("pointerenter",ev=>{"mouse"===ev.pointerType&&set(!0)});
 tl.addEventListener("pointerleave",ev=>{"mouse"===ev.pointerType&&(clearTimeout(tm),tm=setTimeout(()=>{document.querySelector(".sdrop-menu.open,.cvm-pop")||set(!1)},450))});
 tl.addEventListener("focusout",ev=>{tl.contains(ev.relatedTarget)||set(!1)})}
 const cb=q(".spk-cvb");cb.addEventListener("click",ev=>{ev.stopPropagation();"undefined"!=typeof _ftt&&_ftt.hide();_spCoverMenu(si,cb)});ttOn(cb,()=>a.cv?"Change or remove the cover":"Add a cover");
 tr.querySelectorAll(_SPD_PIC).forEach(e=>e.classList.add("pic"));
 {const bb=q(".spk-abb");bb.addEventListener("click",ev=>{ev.stopPropagation();"undefined"!=typeof _ftt&&_ftt.hide();_spdAboutToggle(tr,si)});ttOn(bb,()=>q(".spk").classList.contains("ab-on")?"Back to the stage":"About this stage")}
 tr.querySelectorAll("[data-tip]").forEach(e=>{const t=e.dataset.tip;e.removeAttribute("data-tip");"function"==typeof ttOn&&ttOn(e,()=>t)});
 return tr}
_spPaint=function(){
 {const x="n"===M&&EXT&&!document.body.classList.contains("pres-mode"),mt=document.getElementById("mt");document.documentElement.classList.toggle("m-ext",x);
  /* the cards are as wide as the table is in Normal, so switching keeps the same width */
  if(x){mt&&_spxW&&(mt.style.minWidth=_spxW+"px");return _spSi=null,_spdRemove(),void _spdPaintAll()}mt&&mt.style.minWidth&&(mt.style.minWidth="");mt&&"n"===M&&!_spSi&&(_spxW=Math.round(mt.getBoundingClientRect().width))}
 if(null==_spSi)return void _spdRemove();
 if(!_mNorm()||!stages[_spSi])return _spSi=null,void _spdRemove();
 const si=_spSi,a=stages[si],n=document.querySelector('#mtb > tr[data-si="'+si+'"]');
 document.querySelectorAll("#mtb > tr.sp-dtr").forEach(e=>e.remove());
 document.querySelectorAll("#mtb > tr.sp-open").forEach(e=>e!==n&&e.classList.remove("sp-open","sp-card"));
 if(!n||"none"===n.style.display)return;
 const fresh=_spFresh;_spFresh=!1;const rowH=n.getBoundingClientRect().height;
 const tr=_spdMake(si,n,null),q=x=>tr.querySelector(x),cv=a.cv&&/^(https:|data:image\/)/.test(a.cv)?a.cv:"";
 tr.dataset.rh=rowH;n.classList.add("sp-open","sp-card");n.after(tr);
 /* the card keeps the width it opened with: a tag that grows while its popup is open (the + button) must not widen the whole table */
 {const k=q(".spk");(fresh||!_spFw||_spFw.si!==si)&&(_spFw={si:si,w:Math.ceil(k.getBoundingClientRect().width)});k.style.minWidth=_spFw.w+"px";k.classList.add("spk-fw")}
 _spdGlow(tr);
 cv&&_spdCvCol(cv,col=>{if(!col||!tr.isConnected)return;tr.style.setProperty("--cv-c",col);tr.classList.add("cv-col")});
 {const k=q(".spk");let raf=0,px=0,py=0;k.addEventListener("pointermove",ev=>{if(!coverTilt||"mouse"!==ev.pointerType)return;const b=k.getBoundingClientRect();px=Math.max(-1,Math.min(1,(ev.clientX-b.left)/b.width*2-1));py=Math.max(-1,Math.min(1,(ev.clientY-b.top)/b.height*2-1));raf||(raf=requestAnimationFrame(()=>{raf=0;k.classList.add("tilt");k.style.setProperty("--tx",px.toFixed(3));k.style.setProperty("--ty",py.toFixed(3))}))});k.addEventListener("pointerleave",()=>{k.style.setProperty("--tx","0");k.style.setProperty("--ty","0")})}
 /* the number leaves the row from exactly where it was and glides with the card into its place in the card (measured on screen, so it holds at any zoom) */{const at=tr._rnAt,rn=q(".spk-rn"),rc=rn&&rn.querySelector(".rnchip");if(at&&rn&&rc&&fresh&&!_spStill()&&rn.animate){const T=tr.getBoundingClientRect(),c=rc.getBoundingClientRect(),dx=at[0].left-c.left,dy=at[0].top-at[1].top+T.top-c.top,z=rc.offsetWidth?c.width/rc.offsetWidth||1:1;(Math.abs(dx)>.3||Math.abs(dy)>.3)&&rn.animate([{translate:dx/z+"px "+dy/z+"px"},{translate:"0 0"}],{duration:540,easing:_SPD_E})}}delete tr._rnAt
 "function"==typeof _icoHydrate&&_icoHydrate(tr);
 /* the drift continues across redraws instead of restarting */
 q(".spk-cv").style.animationDelay=-(performance.now()%2e4)/1e3+"s";
 const crl=()=>{"function"==typeof _crLayout&&_crLayout()};
 _spdAbOn===si&&!fresh?_spdAboutShow(tr,si,!0):_spdAbOn!==si&&(_spdAbOn=null);
 if(fresh&&!_spStill()&&tr.animate){const box=q(".spk"),H=box.getBoundingClientRect().height,E=_SPD_E,D=540;
  _spdFlipMap?_spdFlip(_spdFlipMap,E,D):_spdBelow(tr).forEach(r=>r.animate([{transform:"translateY("+(rowH-H)+"px)"},{transform:"none"}],{duration:D,easing:E}));_spdFlipMap=null;
  box.animate([{clipPath:"inset(0 0 "+Math.max(0,H-rowH)+"px 0 round 0)",opacity:.6},{clipPath:"inset(0 0 0px 0 round 0)",opacity:1}],{duration:D,easing:E});
  q(".spk-cv").animate([{opacity:0},{opacity:1}],{duration:D+140,easing:E});q(".spk-cv").animate([{transform:"scale(1.06)"},{transform:"none"}],{duration:D+140,easing:E,composite:"add"});
  tr.querySelectorAll(".spk-nm,.spk-id,.spk-a>*,.spk-s,.spk-stt>*,.spk-sc>*,.spk-tl>*").forEach((el,k)=>el.animate([{opacity:0,transform:"translateY(8px)"},{opacity:1,transform:"none"}],{duration:420,delay:110+22*k,easing:E,fill:"backwards"}));
  tr.querySelectorAll(".spd-dtb > i[data-n]").forEach(b=>b.animate([{flexGrow:0},{flexGrow:+b.dataset.n}],{duration:700,delay:300,easing:_EZ.soft,fill:"backwards"}));
  tr.querySelectorAll(".spk-ic").forEach((el,k)=>el.animate([{transform:"scale(.6) rotate(-12deg)"},{transform:"none"}],{duration:520,delay:180+70*k,easing:"cubic-bezier(.34,1.56,.64,1)",fill:"backwards"}));
  _spdCount(tr);
  setTimeout(()=>{crl();const b=tr.getBoundingClientRect();(b.bottom>innerHeight||b.top<0)&&tr.scrollIntoView({block:"nearest",behavior:"smooth"})},D+30)}
 else{_spdFlipMap=null;crl()}
};
_spClose=function(done){"function"==typeof clsAllPops&&clsAllPops();_spTipOff();const tr=document.querySelector("#mtb > tr.sp-dtr"),box=tr&&tr.querySelector(".spk");
 const end=()=>{_spSi=null;_spdAbOn=null;const y=scrollY;_spdRemove();renderTable();Math.abs(scrollY-y)>1&&scrollTo(0,y)};
 if(!box||_spStill()||!box.animate){end();return void(done&&done())}if(tr._closing)return;tr._closing=1;
 /* a real morph: each part of the row glides from its place in the card to its place in the row, the cover shrinks into the
    row's own cover strip, and the rows and footer below glide up. The row is never empty. */
 const E=_SPD_E,D=520,si=tr.dataset.for,SEL=".snm,.srv,.ictag,.trtag,.rtag,.ptag,.drtag,.grtag,.ntd,.pgp,.ctag,.rnchip,.tl-b,.ec";
 const key=(el,n)=>{const c=el.closest("[id^=td-]");return c&&el.matches(".ec")?"#"+c.id:[...el.classList].filter(x=>!/^(pic|on|em|nv|wait)$/.test(x)).sort().join(".")+"@"+n};
 const old=new Map,cnt={};tr.querySelectorAll(SEL).forEach(el=>{const k0=[...el.classList].filter(x=>!/^(pic|on|em|nv|wait)$/.test(x)).sort().join(".");cnt[k0]=(cnt[k0]||0)+1;const r=el.getBoundingClientRect();r.width&&old.set(key(el,cnt[k0]),r)});
 const br=box.getBoundingClientRect(),cvEl=box.querySelector(".spk-cv"),g2=cvEl?getComputedStyle(cvEl):null,img=g2&&g2.backgroundImage||"none",bgb=getComputedStyle(box).backgroundImage;
 const snap=_spdSnap(),ft=document.getElementById("stats-tfoot"),ft0=ft&&ft.getClientRects().length?ft.getBoundingClientRect().top:null;
 end();
 const row=document.querySelector('#mtb > tr[data-si="'+si+'"]');if(!row)return void(done&&done());
 ft&&ft.getAnimations().forEach(x=>x.cancel());
 _spdFlip(snap,E,D);if(ft&&null!=ft0){const d=ft0-ft.getBoundingClientRect().top;Math.abs(d)>.5&&ft.animate([{transform:"translateY("+d+"px)"},{transform:"none"}],{duration:D,easing:E})}
 const cnt2={};row.querySelectorAll(SEL).forEach(el=>{const k0=[...el.classList].filter(x=>!/^(pic|on|em|nv|wait)$/.test(x)).sort().join(".");cnt2[k0]=(cnt2[k0]||0)+1;const o=old.get(key(el,cnt2[k0])),r=el.getBoundingClientRect();if(!r.width)return;
  if(o){const dx=o.left-r.left,dy=o.top-r.top,sx=o.height&&r.height?Math.max(.5,Math.min(2,o.height/r.height)):1;el.animate([{transform:"translate("+dx+"px,"+dy+"px) scale("+sx+")",transformOrigin:"left top"},{transform:"none",transformOrigin:"left top"}],{duration:D,easing:E})}
  else el.animate([{opacity:0},{opacity:0,offset:.4},{opacity:1}],{duration:D,easing:"ease-out"})});
 /* the cover: a plain layer behind the row that shrinks from the card to the row's cover strip */
 const tds=row.querySelector("td.tds")||row.querySelector("td"),rr=(tds||row).getBoundingClientRect(),fr=row.getBoundingClientRect();
 const lay=document.createElement("div");lay.className="spk-morph";Object.assign(lay.style,{position:"fixed",left:br.left+"px",top:br.top+"px",width:br.width+"px",height:br.height+"px",borderRadius:"12px",overflow:"hidden",pointerEvents:"none",zIndex:"0",backgroundImage:"none"!==img?img:bgb,backgroundSize:"cover",backgroundPosition:_cvPosFor(img)});
 document.body.appendChild(lay);const tw=row.closest(".tw-inner,.tw")||document.body;tw.style.isolation||(tw.dataset.spIso=1,tw.style.isolation="isolate");
 row.style.position="relative";row.style.zIndex="1";
 const a=lay.animate([{left:br.left+"px",top:br.top+"px",width:br.width+"px",height:br.height+"px",borderRadius:"12px",opacity:1},{opacity:.85,offset:.55},{left:fr.left+"px",top:fr.top+"px",width:rr.right-fr.left+"px",height:fr.height+"px",borderRadius:"0px",opacity:0}],{duration:D,easing:E,fill:"forwards"});
 a.finished.catch(()=>0).then(()=>{lay.remove();row.style.position="";row.style.zIndex="";tw.dataset.spIso&&(tw.style.isolation="",delete tw.dataset.spIso);"function"==typeof _crLayout&&_crLayout();done&&done()})};
_spToggle=function(e){if(!_mNorm()||EXT&&"n"===M||document.body.classList.contains("pres-mode"))return;if(_spSi===e)return void _spClose();{/* where the number sits on screen right now, before anything changes, so the card can keep it there */const r=document.querySelector('#mtb > tr[data-si="'+e+'"]'),c=r&&r.querySelector(".rnchip");_spRnAt=c?[c.getBoundingClientRect(),r.getBoundingClientRect()]:null}
 _spTipOff();"undefined"!=typeof _ftt&&_ftt.hide();"function"==typeof clsAllPops&&clsAllPops();
 const had=document.querySelector("#mtb > tr.sp-dtr");_spdFlipMap=!_spStill()?_spdSnap():null;_spSi=e;_spFresh=!0;
 had?renderTable():_spPaint()};
/* the Opening briefing shows the same stats line */window._spdStats=_spdStats;
})();

/* cover crop: each cover is looked at once, as a small copy, and how much picture each row and column holds is remembered. Colourful detail (characters, objects) counts for a spot; rows of title lettering (bright letters with dark outlines) are kept out of view. Each card then places its cover from that, for its own shape: a wide card shows a thin band of the cover, a narrow one a tall slice, with a little room kept for the drift. A picture the browser may not read keeps the usual crop. */
const _CVF_K="snomnom_cvpos6",_CVF={m:null,run:0,q:[],p:{},last:{}};
function _cvfMap(){if(!_CVF.m){try{_CVF.m=JSON.parse(_lsGet(_CVF_K)||"{}")||{}}catch(e){_CVF.m={}}}return _CVF.m}
function _cvfKey(u){u=String(u||"");return u.length>240?u.slice(0,60)+"|"+u.length+"|"+u.slice(-120):u}
function _cvfUrl(u){u=String(u||"");const m=u.match(/^url\((["']?)(.*)\1\)$/);return m?m[2]:u}
function _cvPosFor(u){const v=u&&_CVF.last[_cvfKey(_cvfUrl(u))];return v?v[0]+"% "+v[1]+"%":"50% 30%"}
function _cvfBest(A,f,mid){const n=A.length,w=Math.max(1,Math.round(n*f));if(w>=n)return 50;let s=0;for(let j=0;j<w;j++)s+=A[j];let bs=-1/0,bt=0;for(let t=0;t+w<=n;t++){t&&(s+=A[t+w-1]-A[t-1]);const c=(t+w/2)/n,sc=s-Math.abs(s)*.3*Math.abs(c-mid);sc>bs&&(bs=sc,bt=t)}return Math.round(bt/(n-w)*100)}
function _cvfPlace(el,pr,k,tries){const box=el.querySelector&&el.querySelector(".spk")||el,r=box.getBoundingClientRect();if(r.width<40||r.height<40){(tries||0)<20&&setTimeout((()=>el.isConnected&&_cvfPlace(el,pr,k,(tries||0)+1)),250);return}const ca=r.width/r.height,ia=pr.a||16/9,fy=ca>ia?ia/ca:1,fx=ca>ia?1:ca/ia,v=[fx<.98?_cvfBest(pr.C,fx*.92,.5):50,fy<.98?_cvfBest(pr.R,fy*.9,.42):50];_CVF.last[k]=v;el.style.setProperty("--cv-x",v[0]+"%"),el.style.setProperty("--cv-y",v[1]+"%"),el.dataset.cvf="smart"}
function _cvfApply(el,u){const k=_cvfKey(u),v=_cvfMap()[k];if(v&&v.R)return void _cvfPlace(el,v,k);if(0===v||-1===v)return void(el.dataset.cvf=-1===v?"plain":"blocked");el.dataset.cvf="wait";_cvfCalc(u).then((r=>{el.isConnected&&(r?_cvfPlace(el,r,k):(el.dataset.cvf=-1===_cvfMap()[k]?"plain":"blocked"))}))}
function _cvfCalc(u){const k=_cvfKey(u);if(_CVF.p[k])return _CVF.p[k];return _CVF.p[k]=new Promise((done=>{_CVF.q.push([u,k,done]),_cvfNext()}))}
function _cvfNext(){if(_CVF.run>=2||!_CVF.q.length)return;const[u,k,done]=_CVF.q.shift();_CVF.run++;const end=r=>{_CVF.run--;const m=_cvfMap();m[k]=r||0;r=r&&r.R?r:null;const ks=Object.keys(m);ks.length>400&&ks.slice(0,ks.length-300).forEach((x=>delete m[x]));try{_lsPut(_CVF_K,JSON.stringify(m))}catch(e){}done(r);setTimeout(_cvfNext,30)};const im=new Image;/^data:/.test(u)||(im.crossOrigin="anonymous");im.decoding="async";im.onload=()=>{let r=null;try{r=_cvfScan(im)||-1}catch(e){r=null}end(r)};im.onerror=()=>end(null);im.src=u}
function _cvfScan(im){const W=120,H=Math.max(8,Math.round(W*im.naturalHeight/Math.max(1,im.naturalWidth)));const c=document.createElement("canvas");c.width=W,c.height=H;const g=c.getContext("2d",{willReadFrequently:!0});g.drawImage(im,0,0,W,H);const d=g.getImageData(0,0,W,H).data;/* throws for a picture the browser may not read */const L=new Float32Array(W*H),S=new Float32Array(W*H);for(let i=0;i<W*H;i++){const r=d[4*i],gg=d[4*i+1],b=d[4*i+2],mx=Math.max(r,gg,b),mn=Math.min(r,gg,b);L[i]=.299*r+.587*gg+.114*b,S[i]=mx?(mx-mn)/mx:0}
 /* each row: how much colourful detail it holds, and how many places jump straight from near black to bright within a step, which is how title lettering is drawn (bright letters with a dark outline). A row full of those jumps is a title row and is kept out of view; a dark figure on a bright sky has far fewer */const R=new Array(H).fill(0),C=new Array(W).fill(0),T=new Array(H).fill(0);let tot=0;for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){const i=y*W+x,e=Math.abs(L[i+1]-L[i-1])+Math.abs(L[i+W]-L[i-W]),v=e*(.45+S[i]);R[y]+=v,C[x]+=v,tot+=e;const lo=Math.min(L[i],L[i-2],L[i+2],L[i-2*W],L[i+2*W]),hi=Math.max(L[i],L[i-2],L[i+2],L[i-2*W],L[i+2*W]);lo<45&&hi>175&&T[y]++}
 if(tot<W*H*4)return null;/* a plain picture: the usual crop is fine */
 const mx=Math.max(1,...R);for(let y=0;y<H;y++){const t=Math.max(T[y],T[y-1]||0,T[y+1]||0);t>=.12*W&&(R[y]=-1.5*mx)}
 return{a:Math.round(im.naturalWidth/im.naturalHeight*1e3)/1e3,R:R.map(v=>Math.round(v/10)),C:C.map(v=>Math.round(v/10))}}

/* the strip's details that lead somewhere: the creator's page, the stage's comments, the region's rankings */
document.addEventListener("click",(e=>{const b=e.target.closest&&e.target.closest(".spk-s[data-act]");if(!b)return;const tr=b.closest("tr[data-si],tr[data-for]"),si=tr?+(tr.dataset.si??tr.dataset.for):-1,a=stages[si],o=a&&a.ol;if(!o)return;e.stopPropagation();const go=u=>window.open(u,"_blank","noopener");const k=b.dataset.act;if("by"===k&&o.bi)go("https://miliastra.world/creators/"+encodeURIComponent(o.bi));else if("rk"===k)go("https://miliastra.world/rankings/hot?region="+encodeURIComponent({tw:"sar"}[o.rg]||o.rg||"na"));else if("cm"===k){const t=b.closest(".spk-tr")||tr;t&&t.querySelector(".spk-abb")?t.querySelector(".spk-abb").click():o.site&&go(o.site)}}),!0);
document.addEventListener("keydown",(e=>{"Enter"!==e.key&&" "!==e.key||!e.target.matches||!e.target.matches(".spk-s[data-act]")||(e.preventDefault(),e.target.click())}));
