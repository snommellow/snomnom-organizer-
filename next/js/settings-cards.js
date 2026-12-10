/* SETTINGS CARDS in Settings > General: Columns, Categories, Region priority and What Scan and Fetch read. Each one is a small picture of what it controls.
   Columns and regions drag like the table's own columns: _ordDrag below uses the same pointer code (_ptrTrack), timing (_rdDur) and easing (_RD_EASE). Styles: css/settings-cards.css. */
function _scIc(p){return'<svg viewBox="0 0 24 24" fill="none">'+p+"</svg>"}

/* ---- SHARED: drag things in one line into a new order.
   box holds the items ([data-key]); anything else with .ord-ln between them is a connector. The lifted item follows the pointer, the others slide aside, then it settles.
   Mouse: drag. Touch: hold, then drag. Keys: left and right arrows. Escape cancels. done(order) runs after a change and redraws. ---- */
let _ordLive=null;
function _ordDrag(box,done){if(!box||box._ord)return;box._ord=1;
const items=()=>[...box.querySelectorAll("[data-key]")],keysOf=l=>l.map((e=>e.dataset.key)),
commit=(ord,focus)=>{const was=new Map(items().map((e=>[e.dataset.key,e.getBoundingClientRect()])));done(ord);
/* the redraw can change sizes (the first region is bigger), so glide from where things were */
_animOff()||items().forEach((e=>{const a=was.get(e.dataset.key),b=e.getBoundingClientRect();if(!a||!e.animate)return;const x=a.left-b.left;Math.abs(x)>1&&e.animate([{transform:"translateX("+x+"px)"},{transform:"none"}],{duration:_RD_MS,easing:_RD_EASE})}));
if(focus){const f=box.querySelector('[data-key="'+focus+'"]');f&&f.focus()}};
const start=(el,x)=>{"undefined"!=typeof _ftt&&_ftt.hide();const its=items(),i0=its.indexOf(el);if(i0<0||its.length<2)return null;
const r=its.map((e=>e.getBoundingClientRect())),lines=[...box.querySelectorAll(".ord-ln")].map((e=>[e,e.getBoundingClientRect()]));
const h={el,its,i0,at:i0,x0:x,x,l:r.map((e=>e.left)),w:r.map((e=>e.width)),g:r[1].left-r[0].right,lines};
getSelection&&getSelection().removeAllRanges();document.documentElement.classList.add("rd-on");box.classList.add("ord-on");el.classList.add("ord-src");
const t=_rdDur();its.forEach((e=>{e!==el&&(e.style.transition="transform "+t+"ms "+_RD_EASE)}));lines.forEach((([e])=>e.style.transition="transform "+t+"ms "+_RD_EASE));return _ordLive=h};
const pos=(h,to)=>{const o=h.its.map(((e,i)=>i));o.splice(h.i0,1);o.splice(to,0,h.i0);const dx=[],ln=[];let x=h.l[0];o.forEach(((i,n)=>{dx[i]=x-h.l[i];x+=h.w[i];h.lines[n]&&ln.push(x+(h.g-h.lines[n][1].width)/2-h.lines[n][1].left);x+=h.g}));return{o,dx,ln}};
const move=h=>{const first=h.l[0],last=h.l[h.its.length-1]+h.w[h.its.length-1]-h.w[h.i0],left=Math.max(first-8,Math.min(last+8,h.l[h.i0]+h.x-h.x0));
let best=0,bd=1e9;for(let n=0;n<h.its.length;n++){const d=Math.abs(left-(h.l[h.i0]+pos(h,n).dx[h.i0]));d<bd&&(bd=d,best=n)}
h.el.style.transform="translateX("+(left-h.l[h.i0])+"px)";if(best===h.at)return;h.at=best;const q=pos(h,best);
h.its.forEach(((e,i)=>{i!==h.i0&&(e.style.transform=q.dx[i]?"translateX("+q.dx[i]+"px)":"")}));h.lines.forEach((([e],i)=>e.style.transform=q.ln[i]?"translateX("+q.ln[i]+"px)":""))};
const drop=(h,ok)=>{const to=ok?h.at:h.i0,q=pos(h,to),t=_rdDur();h.its.forEach(((e,i)=>{e.style.transition="transform "+t+"ms "+_RD_EASE+",box-shadow "+t+"ms ease";e.style.transform=q.dx[i]?"translateX("+q.dx[i]+"px)":""}));h.lines.forEach((([e],i)=>e.style.transform=q.ln[i]?"translateX("+q.ln[i]+"px)":""));h.el.classList.add("ord-back");
setTimeout((()=>{const ch=to!==h.i0&&h.el.isConnected,ord=q.o.map((i=>h.its[i].dataset.key));ch&&commit(ord);[...h.its,...h.lines.map((e=>e[0]))].forEach((e=>{e.style.transition=e.style.transform="";e.classList.remove("ord-src","ord-back")}));box.classList.remove("ord-on");document.documentElement.classList.remove("rd-on");_ordLive=null;"undefined"!=typeof _ftt&&_ftt.hide()}),t+20)};
box.addEventListener("touchmove",(e=>{(_ordLive||box.querySelector(".ord-hold"))&&e.cancelable&&e.preventDefault()}),{passive:!1});
box.addEventListener("contextmenu",(e=>{_ordLive&&e.preventDefault()}));
box.addEventListener("pointerdown",(e=>{const el=e.target.closest("[data-key]");if(0!==e.button||_ordLive||!el||!box.contains(el))return;
const x=e.clientX,y=e.clientY,touch="touch"===e.pointerType;let h=null,tm=0,go=!touch;touch||(e.preventDefault(),el.focus({focusVisible:!1}));
touch&&(tm=setTimeout((()=>{go=!0;el.classList.add("ord-hold");navigator.vibrate&&navigator.vibrate(12)}),380));
const mv=a=>{if(!h){if(!go){(Math.abs(a.clientX-x)>8||Math.abs(a.clientY-y)>8)&&end();return}if(Math.abs(a.clientX-x)<4&&!touch)return;if(h=start(el,x),!h)return end()}a.cancelable&&a.preventDefault();h.x=a.clientX;move(h)},
end=a=>{clearTimeout(tm);el.classList.remove("ord-hold");off();h&&drop(h,!!a&&"pointerup"===a.type&&!h.cancel)},off=_ptrTrack(mv,end,(()=>h),{mv:{passive:!1}})}));
box.addEventListener("keydown",(e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key],el=e.target;if(!d||_ordLive||!el.dataset||!el.dataset.key)return;e.preventDefault();const k=keysOf(items()),i=k.indexOf(el.dataset.key),j=i+d;if(j<0||j>=k.length)return;k.splice(i,1);k.splice(j,0,el.dataset.key);commit(k,el.dataset.key)}))}

/* ---- Columns: a tiny table with your first two stages. Columns that are off fold into a thin strip ---- */
const _CLC_TH={tags:"Tags",note:"Extras",status:"Status",rank:"Rank",score:"Score",info:"Info",tool:"Tool"};
const _CLC_OFF={tags:"turn on Tags in own column in Behavior, and a tag in the Optional row",note:"turn on Link or Note in the Optional row",status:"turn on Checkmark or Progress in the Optional row",rank:"Rank is hidden",score:"Score is hidden",info:"turn on Feedback in the Optional row",tool:"not shown in this mode"};
function _clcDot(h){const m=/--tgc:([^;"]+)/.exec(h);return'<q'+(m?' style="--k:'+m[1]+'"':' class="no"')+"></q>"}
function _clcCell(k,s){const ic=(n,on)=>'<svg viewBox="0 0 24 24" fill="none"'+(on?"":' class="no"')+">"+_TH_ICO[n]+"</svg>",cats=categories.slice(0,3);
return"rank"===k?cats.map((c=>_clcDot(_rcRk(s&&s[_catRf(c.id)])))).join(""):"score"===k?cats.map((c=>_clcDot(_rcSc(s?s[_catSf(c.id)]:"")))).join(""):
"tags"===k?(O.rg?ic("Region",s&&s.sv):"")+(O.pl?ic("Players",s&&s.pl):"")+(O.gr?ic("Genre",s&&s.gr&&s.gr.length):""):"note"===k?(O.lk?ic("Link",s&&s.lk):"")+(O.nt?ic("Note",s&&s.nt):""):
"status"===k?ic("Checkmark",s&&("none"!==_ckState(s)||parseInt(s.pg))):"info"===k?ic("Feedback",s&&s.fb):ic("Cpy",1)+ic("Del",1)}
function _buildColOrdUI(){const box=document.getElementById("s-colord");if(!box||_ordLive)return;box.className="clc";
const two=stages.filter((e=>!e.hd)).slice(0,2),rows=[two[0]||null,two[1]||null];
const pic=s=>{const cv=s&&s.cv&&/^(https:|data:image\/)/.test(s.cv)?"background-image:url(&quot;"+s.cv.replace(/["\\\s]/g,encodeURIComponent).replace(/&/g,"&amp;")+"&quot;)":s?"background-color:"+_escH(_spMood(s)):"";return'<i><s style="'+cv+'"></s><u style="width:'+(s?Math.min(78,24+3*String(s.name||"").length):40)+'%"></u></i>'};
box.innerHTML='<div class="clc-st" data-tip="Always first" style="--c:var(--color-text-secondary)"><b>'+_scIc(_icP("app:order-lock"))+"<span>Stage</span></b>"+rows.map(pic).join("")+"</div>"+colOrder.map((k=>{const n=_CLC_TH[k],on=_colShown(k),full=_COL_META[k][0];
return'<div class="ico-hov '+(on?/^(rank|score)$/.test(k)?"wd":"":"of")+'" data-key="'+k+'" tabindex="0" role="button" aria-label="'+full+(on?"":", off")+'. Use the left and right arrows to move" data-tip="'+full+(on?" · drag to move":" · off: "+_CLC_OFF[k])+'" style="--c:'+(on&&_thInk(n)||"var(--color-text-tertiary)")+'"><b>'+_scIc(_TH_ICO[n]||_COL_META[k][1]).replace("<svg",'<svg class="si-a-'+_clcAnim(k)+'"')+"<span>"+n+"</span></b>"+rows.map((s=>"<i>"+(on?_clcCell(k,s):"")+"</i>")).join("")+"</div>"})).join("");
_ordDrag(box,(o=>{colOrder.splice(0,colOrder.length,...o);_saveColOrder();renderTable();_buildColOrdUI2()}))}
function _clcAnim(k){const a=_COL_ANIM[k];return"undefined"!=typeof _BTN_ANIM&&_BTN_ANIM[a]||(_ANIM_TIME[a]?a:"tick")}
/* redraw right after a drop, while the drag is still marked as live */
function _buildColOrdUI2(){const l=_ordLive;_ordLive=null;_buildColOrdUI();_ordLive=l}

/* ---- Region priority: a route. New stages start at the first stop, and tags cycle along it ---- */
const _RGC_D={na:"North America",eu:"Europe",asia:"East and Southeast Asia",tw:"Taiwan, Hong Kong and Macau"};
function _buildRgOrdUI(){const box=document.getElementById("s-rgord");if(!box||_ordLive)return;box.className="rgc";const f=e=>"var(--rtag-"+e+"-fg,"+_rgTok(e,"fg")+")";
box.innerHTML=regionOrder.map(((r,i)=>{const n=String(RL[r]).split(/\s*,\s*/);return(i?'<span class="rgc-ln ord-ln" style="--a:'+f(regionOrder[i-1])+";--b:"+f(r)+'"></span>':"")+
'<div class="rgc-s" data-key="'+r+'" tabindex="0" role="button" aria-label="'+_RGC_D[r]+", stop "+(i+1)+'. Use the left and right arrows to move" data-tip="'+_RGC_D[r]+' · drag to move" style="--f:'+f(r)+'"><span class="rgc-g">'+_rgGlobe(r)+"</span><span><b>"+n[0]+(n.length>1?'<span class="lg"> / '+n.slice(1).join(" / ")+"</span>":"")+'</b><small>New stages<span class="lg"> start here</span></small></span></div>'})).join("");
_ordDrag(box,(o=>{regionOrder.splice(0,regionOrder.length,...o);saveCfg();_rgFromOrder();const l=_ordLive;_ordLive=null;_buildRgOrdUI();_ordLive=l}))}

/* ---- Categories: a ring for each one that fills as its stages are done. Click it to rename, change the icon or remove it ---- */
function _renderCatList(){const box=document.getElementById("s-catlist");if(!box)return;box.className="ctc";const n=stages.length,ks=c=>[hideScore?"":_catSf(c.id),hideRank?"":_catRf(c.id)].filter(Boolean);
/* done = every shown value (rank and score) is in */
box.innerHTML=categories.map((c=>{const k=ks(c),v=k.length?stages.filter((s=>k.every((f=>""!==s[f]&&null!=s[f])))).length:0;
return'<button type="button" class="ctc-b ico-hov" data-cat="'+c.id+'" style="--c:'+_thCat("rk-"+c.id).split(";")[0]+";--p:"+(n?v/n:0)+'" aria-haspopup="menu" data-tip="Rename, change the icon or remove"><span class="ctc-o">'+_catMark(c.id,15)+"</span><span><b>"+_escH(c.label)+"</b>"+(n?"<small>"+v+" of "+n+"</small>":"")+"</span></button>"})).join("")+(categories.length<12?'<button type="button" class="ctc-b ctc-add" aria-label="Add category" data-tip="Add category. Each one adds a Rank and a Score column" onclick="catAdd()"><span class="ctc-o"><svg class="si-a-plus" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14"/></svg></span></button>':"");
box.onclick=e=>{const b=e.target.closest("[data-cat]");b&&_ctcMenu(b)};
const co=document.getElementById("s-colord");co&&co.firstChild&&_buildColOrdUI()}
function _ctcMenu(b){const id=b.dataset.cat,c=_catById(id);if(!c)return;const used=_catStagesWithData(id).length,only=categories.length<=1,ink=b.style.getPropertyValue("--c");
_ddOpen("s-cat-menu",b,{key:id,z:10050,minW:176,css:"--rn-bd:color-mix(in srgb,"+ink+" 50%,transparent);--rn-bg:color-mix(in srgb,"+ink+" 10%,transparent);--rn-fg:"+ink,
html:'<div class="ctc-rn"><input class="tbx" style="'+_tbxW+'" maxlength="18" aria-label="Category name" enterkeyhint="done"></div><div class="sdrop-item" role="menuitem" tabindex="0" data-v="icon" style="--c:'+ink+'">'+_scIc(_icP("app:tag-emote"))+'<span class="sdi-lbl">Change icon</span></div><div role="menuitem" tabindex="0" class="sdrop-item'+(used||only?" dis":"")+'" data-v="del" style="--c:var(--color-text-danger)">'+_scIc(_TH_ICO.Del)+'<span class="sdi-lbl">Remove</span>'+(used||only?'<span class="sdi-hint">'+(only?"the last one":used+" stage"+(1===used?"":"s")+" in use")+"</span>":"")+"</div>",
pick:v=>{const n=document.querySelector('[data-cat="'+id+'"]')||b;"icon"===v?_catPickIcon(id,n):catRemove(id)},
after:m=>{const i=m.querySelector("input");i.value=c.label;const save=()=>{i.value.trim()&&i.value.trim()!==c.label&&catRename(id,i.value)};
i.addEventListener("keydown",(e=>{"Enter"===e.key&&(e.preventDefault(),e.stopPropagation(),save(),_ddClose(m))}));i.addEventListener("change",save);matchMedia("(hover:hover)").matches&&setTimeout((()=>{i.focus();i.select()}),30)}})}

/* ---- What Scan and Fetch read: a sample stage. Click a part and it is left alone ---- */
const _RDX=[["scanSkipName","Titles","Name","Scan and Fetch fill in stage names"],["scanSkipId","IDs","ID","Scan and Fetch fill in stage IDs"],["scanSkipPl","Players","Players","Scan and Fetch fill in player counts"],["scanSkipDr","Times","Duration","Scan and Fetch fill in times"],["scanSkipGr","Genres","Genre","Scan and Fetch fill in genres"],["scanSkipTr","Translations","Translation","Scan fills in translations"],["scanSkipNt","Descriptions","Note","Scan copies the description into Note"],["scanSkipCv","Covers","","Scan and Fetch take the cover picture"]];
function _rdxGet(k){return!!{scanSkipName,scanSkipId,scanSkipPl,scanSkipDr,scanSkipGr,scanSkipTr,scanSkipNt,scanSkipCv}[k]}
const _RDX_S={scanSkipName:"Lantern Harbor Run",scanSkipTr:"Puerto Farol",scanSkipId:"2904 4306",scanSkipPl:"2-8",scanSkipDr:"9m",scanSkipGr:"Party",scanSkipNt:"Run the docks before the lamps go out"};
function _rdxTip(k,on){const r=_RDX.find((e=>e[0]===k));return r[1]+(on?" · read. Click to leave alone":" · left alone. Click to read")}
function _rdxHtml(){const part=(k,cls)=>{const r=_RDX.find((e=>e[0]===k)),on=!_rdxGet(k),c=r[2]&&_TH_CLR[r[2]]||"#94a3b8",tag="rdx-t"===cls;
return'<button type="button" class="rdx-b '+cls+(tag&&on?" tca-tag":"")+'" data-rd="'+k+'" aria-pressed="'+on+'" aria-label="'+r[1]+'" data-tip="'+_rdxTip(k,on)+'" style="--tc:'+c+";--h:"+_hexHue(c)+";--c:"+(r[2]&&_thInk(r[2])||c)+'" onclick="_rdxTog(this)">'+("scanSkipName"===k?"":_scIc("scanSkipCv"===k?_BICO.scanSkipCv:_TH_ICO[r[2]]))+(_RDX_S[k]?"<span>"+_RDX_S[k]+"</span>":"")+"</button>"};
return'<div class="srow rdx"><span class="nr-t">What Scan and Fetch read</span><span class="nr-d">'+_RDX.map((e=>e[1])).join(", ")+'</span><div class="rdx-s">'+part("scanSkipCv","rdx-cv")+'<div class="rdx-x"><div>'+part("scanSkipName","rdx-n")+part("scanSkipTr","rdx-t")+"</div><div>"+["scanSkipId","scanSkipPl","scanSkipDr","scanSkipGr"].map((e=>part(e,"rdx-t"))).join("")+part("scanSkipNt","rdx-d")+"</div></div></div></div>"}
function _buildRdx(){const e=document.getElementById("s-rdx");e&&(e.innerHTML=_rdxHtml())}
function _rdxTog(b){const k=b.dataset.rd,off=!_rdxGet(k);scanSkipToggle(k,off);
document.querySelectorAll('.rdx-b[data-rd="'+k+'"]').forEach((e=>{e.classList.contains("rdx-t")&&e.classList.toggle("tca-tag",!off);e.setAttribute("aria-pressed",!off);e.dataset.tip=_rdxTip(k,!off)}));
const s=b.closest(".rdx-s");if(!_animOff()){s.classList.remove("go");void s.offsetWidth;s.classList.add("go")}}
