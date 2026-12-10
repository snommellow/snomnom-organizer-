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

/* ---- Random stages from the table for the sample rows: two for Columns, one for Scan and Fetch. Picked again each time Settings opens ---- */
let _scSmp=null;
function _scPick(){const ok=s=>s&&!s.hd&&stages.includes(s);if(_scSmp&&(_scSmp.all.length?_scSmp.all.every(ok):!stages.some(ok)))return _scSmp;
const a=stages.filter(ok);for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
/* Scan and Fetch shows a stage with some details filled in when there is one */
const full=s=>[s.sv,s.pl,s.dr,s.gr&&s.gr.length,s.nt,s.cv].filter(Boolean).length,top=a.filter((s=>full(s)>=3)),rd=top[0]||a.slice().sort(((x,y)=>full(y)-full(x)))[0]||null,rest=a.filter((s=>s!==rd)),rows=[...rest,rd].filter(Boolean).slice(0,2);
return _scSmp={rows,rd,all:[...rows,rd].filter(Boolean)}}
function _scCv(s){return s&&s.cv&&/^(https:|data:image\/)/.test(s.cv)?"background-image:url(&quot;"+s.cv.replace(/["\\\s]/g,encodeURIComponent).replace(/&/g,"&amp;")+"&quot;)":s?"background-color:"+_escH(_spMood(s)):""}

/* ---- Columns: a tiny table with two stages from your table and the icon of every Optional tag that is on. Columns that are off fold into a thin strip ---- */
const _CLC_TH={tags:"Tags",note:"Extras",status:"Status",rank:"Rank",score:"Score",info:"Info",tool:"Tool"};
const _CLC_OFF={tags:"turn on Tags in own column in Behavior, and a tag in the Optional row",note:"turn on Link or Note in the Optional row",status:"turn on Checkmark or Progress in the Optional row",rank:"Rank is hidden",score:"Score is hidden",info:"turn on Feedback in the Optional row",tool:"not shown in this mode"};
function _clcDot(h){const m=/--tgc:([^;"]+)/.exec(h);return'<q'+(m?' style="--k:'+m[1]+'"':' class="no"')+"></q>"}
/* the same icons the table shows: one per tag that is on, in its own colour, softer when the stage has nothing there */
function _clcTags(s){const a=[];O.rg&&a.push(["Region",s&&s.sv,s&&s.sv?"var(--rtag-"+(s.cr||S.region)+"-fg)":""]);O.pl&&a.push(["Players",s&&s.pl&&"none"!==s.pl]);O.dr&&a.push(["Duration",s&&s.dr]);O.gr&&a.push(["Genre",s&&s.gr&&s.gr.length]);return a}
function _clcIcons(k,s){const ck=s?_ckState(s):"none";return"tags"===k?_clcTags(s):"note"===k?[O.nt&&["Note",s&&s.nt],O.lk&&["Link",s&&s.lk]].filter(Boolean):"status"===k?[O.ck&&["Checkmark","none"!==ck,{prog:"#f59e0b",inc:"#ef4444"}[ck]],O.pg&&["Progress",s&&parseInt(s.pg)]].filter(Boolean):"info"===k?[["Feedback",s&&s.fb]]:"tool"===k?[!hideScore&&["Cpy",1],O.hd&&["Hd",1],["Del",1]].filter(Boolean):[]}
function _clcDraw(l,s){return l.map((([n,v,c])=>'<svg viewBox="0 0 24 24" fill="none"'+(s&&!v?' class="no"':"")+' style="color:'+(c||_thInk(n))+'">'+_TH_ICO[n]+"</svg>")).join("")}
function _clcCell(k,s){const cats=categories.slice(0,3);return"rank"===k?cats.map((c=>_clcDot(_rcRk(s&&s[_catRf(c.id)])))).join(""):"score"===k?cats.map((c=>_clcDot(_rcSc(s?s[_catSf(c.id)]:"")))).join(""):_clcDraw(_clcIcons(k,s),s)}
function _buildColOrdUI(){const box=document.getElementById("s-colord");if(!box||_ordLive)return;box.className="clc";
const two=_scPick().rows,rows=[two[0]||null,two[1]||null];
/* tags that live beside the name in the table sit beside the name here too */
const own=s=>[...(O.tr?[["Translation",s&&s.tr]]:[]),...(O.ic?[["Emote",s&&s.ic]]:[]),...(tagColumn?[]:_clcTags(s))];
const pic=s=>'<i><s style="'+_scCv(s)+'"></s>'+(s?"<em>"+_escH(s.name||"")+"</em>":"<u></u>")+_clcDraw(own(s),s)+"</i>";
box.innerHTML='<div class="clc-st'+(own(null).length>3?" many":"")+'" data-tip="Always first" style="--c:var(--color-text-secondary);--n:'+own(null).length+'"><b>'+_scIc(_icP("app:order-lock"))+"<span>Stage</span></b>"+rows.map(pic).join("")+"</div>"+colOrder.map((k=>{const n=_CLC_TH[k],on=_colShown(k),full=_COL_META[k][0];
return'<div class="ico-hov '+(on?/^(rank|score)$/.test(k)?"wd":"":"of")+'" data-key="'+k+'" tabindex="0" role="button" aria-label="'+full+(on?"":", off")+'. Use the left and right arrows to move" data-tip="'+full+(on?" · drag to move":" · off: "+_CLC_OFF[k])+'" style="--c:'+(on&&_thInk(n)||"var(--color-text-tertiary)")+";--n:"+(on?_clcIcons(k,null).length:0)+'"><b>'+_scIc(_TH_ICO[n]||_COL_META[k][1]).replace("<svg",'<svg class="si-a-'+_clcAnim(k)+'"')+"<span>"+n+"</span></b>"+rows.map((s=>"<i>"+(on?_clcCell(k,s):"")+"</i>")).join("")+"</div>"})).join("");
_ordDrag(box,(o=>{colOrder.splice(0,colOrder.length,...o);_saveColOrder();renderTable();_buildColOrdUI2()}))}
function _clcAnim(k){const a=_COL_ANIM[k];return"undefined"!=typeof _BTN_ANIM&&_BTN_ANIM[a]||(_ANIM_TIME[a]?a:"tick")}
/* redraw right after a drop, while the drag is still marked as live */
function _buildColOrdUI2(){const l=_ordLive;_ordLive=null;_buildColOrdUI();_ordLive=l}

/* ---- Region priority: a route. New stages start at the first stop, and tags cycle along it ---- */
const _RGC_D={na:"North America",eu:"Europe",asia:"East and Southeast Asia",tw:"Taiwan, Hong Kong and Macau"};
function _buildRgOrdUI(){const box=document.getElementById("s-rgord");if(!box||_ordLive)return;box.className="rgc";const f=e=>"var(--rtag-"+e+"-fg,"+_rgTok(e,"fg")+")";
box.innerHTML=regionOrder.map(((r,i)=>{const n=String(RL[r]).split(/\s*,\s*/);return(i?'<span class="rgc-ln ord-ln" style="--a:'+f(regionOrder[i-1])+";--b:"+f(r)+'"></span>':"")+
'<div class="rgc-s" data-key="'+r+'" tabindex="0" role="button" aria-label="'+_RGC_D[r]+", stop "+(i+1)+'. Use the left and right arrows to move" data-tip="'+_RGC_D[r]+(i?"":" · new stages start here")+' · drag to move" style="--f:'+f(r)+'"><span class="rgc-g">'+_rgGlobe(r)+"</span><b>"+n[0]+(n.length>1?'<span class="lg"> / '+n.slice(1).join(" / ")+"</span>":"")+"</b></div>"})).join("");
_ordDrag(box,(o=>{regionOrder.splice(0,regionOrder.length,...o);saveCfg();_rgFromOrder();const l=_ordLive;_ordLive=null;_buildRgOrdUI();_ordLive=l}))}

/* ---- Categories: one for each, in its own colour. Click it to rename, change the icon or remove it ---- */
function _renderCatList(){const box=document.getElementById("s-catlist");if(!box)return;box.className="ctc";
box.innerHTML=categories.map((c=>'<button type="button" class="ctc-b ico-hov" data-cat="'+c.id+'" style="--c:'+_thCat("rk-"+c.id).split(";")[0]+'" aria-haspopup="menu" data-tip="Rename, change the icon or remove"><span class="ctc-o">'+_catMark(c.id,14)+"</span><b>"+_escH(c.label)+"</b></button>")).join("")+(categories.length<12?'<button type="button" class="ctc-b ctc-add" aria-label="Add category" data-tip="Add category. Each one adds a Rank and a Score column" onclick="catAdd()"><span class="ctc-o"><svg class="si-a-plus" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14"/></svg></span></button>':"");
box.onclick=e=>{const b=e.target.closest("[data-cat]");b&&_ctcMenu(b)};
const co=document.getElementById("s-colord");co&&co.firstChild&&_buildColOrdUI()}
function _ctcMenu(b){const id=b.dataset.cat,c=_catById(id);if(!c)return;const used=_catStagesWithData(id).length,only=categories.length<=1,ink=b.style.getPropertyValue("--c");
_ddOpen("s-cat-menu",b,{key:id,z:10050,minW:176,css:"--rn-bd:color-mix(in srgb,"+ink+" 50%,transparent);--rn-bg:color-mix(in srgb,"+ink+" 10%,transparent);--rn-fg:"+ink,
html:'<div class="ctc-rn"><input class="tbx" style="'+_tbxW+'" maxlength="18" aria-label="Category name" enterkeyhint="done"></div><div class="sdrop-item" role="menuitem" tabindex="0" data-v="icon" style="--c:'+ink+'">'+_scIc(_icP("app:tag-emote"))+'<span class="sdi-lbl">Change icon</span></div><div role="menuitem" tabindex="0" class="sdrop-item'+(used||only?" dis":"")+'" data-v="del" style="--c:var(--color-text-danger)">'+_scIc(_TH_ICO.Del)+'<span class="sdi-lbl">Remove</span>'+(used||only?'<span class="sdi-hint">'+(only?"the last one":used+" stage"+(1===used?"":"s")+" in use")+"</span>":"")+"</div>",
pick:v=>{const n=document.querySelector('[data-cat="'+id+'"]')||b;"icon"===v?_catPickIcon(id,n):catRemove(id)},
after:m=>{const i=m.querySelector("input");i.value=c.label;const save=()=>{i.value.trim()&&i.value.trim()!==c.label&&catRename(id,i.value)};
i.addEventListener("keydown",(e=>{"Enter"===e.key&&(e.preventDefault(),e.stopPropagation(),save(),_ddClose(m))}));i.addEventListener("change",save);matchMedia("(hover:hover)").matches&&setTimeout((()=>{i.focus();i.select()}),30)}})}

/* ---- What Scan and Fetch read: a random stage from your table, or a made-up one when the table is empty. Click a part and it is left alone ---- */
const _RDX=[["scanSkipName","Titles","Name","Scan and Fetch fill in stage names"],["scanSkipId","IDs","ID","Scan and Fetch fill in stage IDs"],["scanSkipPl","Players","Players","Scan and Fetch fill in player counts"],["scanSkipDr","Times","Duration","Scan and Fetch fill in times"],["scanSkipGr","Genres","Genre","Scan and Fetch fill in genres"],["scanSkipTr","Translations","Translation","Scan fills in translations"],["scanSkipNt","Descriptions","Note","Scan copies the description into Note"],["scanSkipCv","Covers","","Scan and Fetch take the cover picture"]];
function _rdxGet(k){return!!{scanSkipName,scanSkipId,scanSkipPl,scanSkipDr,scanSkipGr,scanSkipTr,scanSkipNt,scanSkipCv}[k]}
const _RDX_S={scanSkipName:"Lantern Harbor Run",scanSkipTr:"Puerto Farol",scanSkipId:"2904 4306",scanSkipPl:"2-8",scanSkipDr:"9m",scanSkipGr:"Party",scanSkipNt:"Run the docks before the lamps go out"};
/* what each part says: the stage's own value, or the part's name when that stage has none */
function _rdxVal(k){const s=_scPick().rd;if(!s)return _RDX_S[k]||"";const g=s.gr||[];
return{scanSkipName:s.name,scanSkipTr:s.tr,scanSkipId:s.sv,scanSkipPl:s.pl&&"none"!==s.pl?String(s.pl).replace(/,/g,", "):"",scanSkipDr:s.dr?_drFmt(s.dr):"",scanSkipGr:g.length?g[0]+(g.length>1?" +"+(g.length-1):""):"",scanSkipNt:String(s.nt||"").replace(/\s+/g," ").trim().slice(0,160)}[k]||("scanSkipCv"===k?"":_RDX_N[k])}
const _RDX_N={scanSkipName:"Title",scanSkipTr:"Translation",scanSkipId:"ID",scanSkipPl:"Players",scanSkipDr:"Time",scanSkipGr:"Genre",scanSkipNt:"Description"};
function _rdxTip(k,on){const r=_RDX.find((e=>e[0]===k));return r[1]+(on?" · read. Click to leave alone":" · left alone. Click to read")}
function _rdxHtml(){const rd=_scPick().rd,part=(k,cls)=>{const v=_rdxVal(k),cv="scanSkipCv"===k?_scCv(rd):"";const r=_RDX.find((e=>e[0]===k)),on=!_rdxGet(k),c=r[2]&&_TH_CLR[r[2]]||"#94a3b8",tag=/^rdx-t/.test(cls);
return'<button type="button" class="rdx-b '+cls+(tag&&on?" tca-tag":"")+'" data-rd="'+k+'" aria-pressed="'+on+'" aria-label="'+r[1]+'" data-tip="'+_rdxTip(k,on)+'" style="--tc:'+c+";--h:"+_hexHue(c)+";--c:"+(r[2]&&_thInk(r[2])||c)+(cv?";--cv:"+cv.slice(cv.indexOf(":")+1):"")+'" onclick="_rdxTog(this)">'+("scanSkipName"===k?"":_scIc("scanSkipCv"===k?_BICO.scanSkipCv:_TH_ICO[r[2]]))+(v?"<span>"+_escH(v)+"</span>":"")+"</button>"};
return'<div class="srow rdx"><span class="nr-t">What Scan and Fetch read</span><span class="nr-d">'+_RDX.map((e=>e[1])).join(", ")+'</span><div class="rdx-s">'+part("scanSkipCv","rdx-cv"+(rd?rd.cv?" pic":" mood":""))+'<div class="rdx-x"><div>'+part("scanSkipName","rdx-n")+part("scanSkipTr","rdx-t")+"</div><div>"+["scanSkipId","scanSkipPl","scanSkipDr","scanSkipGr"].map((e=>part(e,"rdx-t"+("scanSkipId"===e?" rdx-id":"")))).join("")+part("scanSkipNt","rdx-d")+"</div></div></div></div>"}
function _buildRdx(){const e=document.getElementById("s-rdx");e&&(e.innerHTML=_rdxHtml())}
function _rdxTog(b){const k=b.dataset.rd,off=!_rdxGet(k);scanSkipToggle(k,off);
document.querySelectorAll('.rdx-b[data-rd="'+k+'"]').forEach((e=>{e.classList.contains("rdx-t")&&e.classList.toggle("tca-tag",!off);e.setAttribute("aria-pressed",!off);e.dataset.tip=_rdxTip(k,!off)}));
const s=b.closest(".rdx-s");if(!_animOff()){s.classList.remove("go");void s.offsetWidth;s.classList.add("go")}}
