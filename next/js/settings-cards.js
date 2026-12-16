/* SETTINGS CARDS in Settings > General: Columns, Categories, Region priority, What Scan and Fetch read and Date and time. Each one is a small picture of what it controls.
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

/* ---- SHARED: a card that can show a picture or a short list. _vwSeg(key) is the switch in the header, _vwBox(key, picture, list) holds both. The choice is remembered; a card starts on the picture unless its key is in _VW_DEF ---- */
const _VW_LS={sk:"snomnom_list_keys",tc:"snomnom_list_clicks",rd:"snomnom_list_scan",xf:"snomnom_list_file"},_VW_DEF={pg:1,xf:1};
function _vwOn(k){const v=_lsGet(_VW_LS[k]);return _VW_DEF[k]?"0"!==v:"1"===v}
function _vwSeg(k){const b=(n,i)=>[n,_scIc(_icP(i)),{attr:' aria-label="'+("pic"===n?"Picture":"List")+'" data-tip="'+("pic"===n?"Picture":"List")+'"'}];
return _hpxSeg("",[b("pic","app:eye-open"),b("list","app:bullet-list")],_vwOn(k)?"list":"pic",{cls:"sseg vw-seg",aria:"Show as",attr:' data-vs="'+k+'"',click:v=>"_vwSet('"+k+"','"+v+"')"})}
function _vwBox(k,pic,list){return'<div class="vw'+(_vwOn(k)?" vw-on":"")+'" data-vw="'+k+'"><div class="vw-p">'+pic+'</div><div class="vw-l">'+list+"</div></div>"}
function _vwSet(k,v){const on="list"===v;_lsPut(_VW_LS[k],on===!!_VW_DEF[k]?null:on?"1":"0");document.querySelectorAll('[data-vs="'+k+'"]').forEach((e=>_segMark(e,v)));
document.querySelectorAll('[data-vw="'+k+'"]').forEach((e=>{e.classList.toggle("vw-on",on);const p=e.querySelector(on?":scope>.vw-l":":scope>.vw-p");"function"==typeof _swapIn&&_swapIn(p)}))}
/* move a switch's pill to a choice */
function _segMark(e,v){e.querySelectorAll(".hpx-b").forEach((b=>{const on=b.dataset.v===v;b.classList.toggle("on",on);b.setAttribute("aria-checked",on)}))}

/* ---- SHARED: a stage drawn like a row of the table, with the table's own tags. Made-up stage when the table is empty.
   _mrwTag(stage, key, opts) is one tag: opts.lab puts a word in it, opts.off draws it empty, opts.at adds attributes. _mrwHtml(stage, {main, side, at, off, lab, cv}) is the whole row ---- */
const _MRW_S={name:"Lantern Harbor Run",tr:"Puerto Farol",sv:"2904 4306",cr:"na",pl:"2-8",dr:540,gr:["Party"],nt:"Run the docks before the lamps go out",lk:"https://example.com",pg:"50",ck:!0,fb:"Nice",ic:"ext:lantern"};
const _MRW_IC={nm:"Name",sv:"ID",ic:"Emote",tr:"Translation",rg:"Region",pl:"Players",dr:"Duration",gr:"Genre",ck:"Checkmark",pg:"Progress",lk:"Link",nt:"Note",fb:"Feedback"};
function _mrwTag(s,k,o){o=o||{};s=o.off||!s?{}:s;const E=_escH,ic=(n,w)=>'<svg width="'+(w||8)+'" height="'+(w||8)+'" viewBox="0 0 24 24" fill="none" style="flex-shrink:0">'+_TH_ICO[n]+"</svg>",lab=o.lab?E(o.lab):"",x=document.createElement("span");
/* a word instead of a value takes the tag's family colour */
let c="",h="",st=lab?"--tgc:"+_TH_CLR[_MRW_IC[k]]:"",e=0;const has=!!lab&&!o.off,fam="ctag mrw-fam";
"nm"===k?(c="snm",h=s.name?E(s.name):ic("Name",9)+lab,e=0):
"sv"===k?(c="srv",h=s.sv?E(s.sv):ic("ID")+lab):
"tr"===k?s.tr?(c="trtag tr-txt",h='<span class="tr-p">(</span><span class="tr-t">'+E(s.tr)+'</span><span class="tr-p">)</span>'):(c="trtag tr-empty",h=ic("Translation")+lab,e=1):
"ic"===k?s.ic?(c="ictag",h=_snIcon(s.ic,11,11)):(c="ictag mrw-ic0",h=ic("Emote",9)+lab,e=1):
"rg"===k?s.cr?(c="rtag "+s.cr,h=_rgGlobe(s.cr)+String(RL[s.cr]).split(",")[0]):(c="rtag "+(has?S.region:S.region+" rtag-empty"),h=ic("Region")+lab,e=1):
"pl"===k?s.pl&&"none"!==s.pl?(c=_plTagCls(s.pl),h=_plTagHtml(s.pl)):(c=has?fam:"ptag none",h=ic("Players")+lab,e=1):
"dr"===k?s.dr?(c="drtag",h=_drHandIconSvg(s.dr)+_drFmt(s.dr)):(c="drtag"+(has?"":" empty"),h=ic("Duration")+lab,e=1):
"gr"===k?s.gr&&s.gr.length?(c="grtag",h=_grTagHtml(s.gr)):(c="grtag"+(has?"":" grtag-empty"),h=ic("Genre")+lab,e=1):
"ck"===k?(_ckPaint(x,s.ck||s.cks?s:has?{ck:1}:{}),c="ctag "+x.className,h=x.innerHTML+lab,e=!s.ck&&!s.cks):
"pg"===k?(e=!(parseInt(s.pg)>0),lab?(c=fam,h=ic("Progress")+lab):(c="pgp pg-"+_pgTier(parseInt(s.pg)||0),st="--f:"+(parseInt(s.pg)||0)/100,h=_pgTagHtml(parseInt(s.pg)||0))):
"lk"===k||"nt"===k?(x.className="ntd"+("lk"===k?" lkd":""),e=!String(s[k]||"").trim(),e&&lab?x.innerHTML=("lk"===k?_NT_LINK_ICO:_NT_ICO)+'<span class="ntd-t">'+lab+"</span>":"lk"===k?_lkPaint(x,s.lk):(x.innerHTML=_NT_ICO+'<span class="ntd-t">'+(E(String(s.nt||"").replace(/\s+/g," ").trim().slice(0,160))||"note")+"</span>"),c=x.className+(e&&!has?" ntd-empty":""),h=x.innerHTML):
"fb"===k&&(e=!s.fb,c=lab?fam:"tic ti ti-message"+(e?"":" fbon"),h=lab?ic("Feedback")+lab:"");
return'<span class="'+c+(e&&!has?" mrw-e":"")+(o.cls?" "+o.cls:"")+'" data-k="'+k+'"'+(st?' style="'+st+'"':"")+(o.at||"")+">"+h+"</span>"}
/* a filled-in copy of a stage carries the real one as _s */
function _mrwHtml(s,o){const d=s||_MRW_S;s&&"_s"in s&&(s=s._s);const i=s?stages.indexOf(s):0,off=o.off||(()=>!1),tag=k=>_mrwTag(d,k,{off:off(k),lab:o.lab&&o.lab(k,d),at:o.at?o.at(k):""}),cv=s?_scCv(s):"background-image:linear-gradient(160deg,#5b4bd0,#d0638a 60%,#f0a35e)",c=s&&!hideStatusDot?stClr(i):"";
return'<div class="mrw'+(!1===o.cv?" mrw-nc":"")+(o.cls?" "+o.cls:"")+'" onkeydown="_mrwKey(event)"><i class="mrw-cv" style="'+cv+'"></i><span class="rnchip'+(c?"":" rnchip-plain")+'"'+(c?' style="--rn:'+c+'"':"")+'><span class="rnn">'+(i+1)+"</span>"+(c?'<span class="sdot" style="background:'+c+';width:5px;height:5px;border-radius:50%"></span>':"")+'</span><div class="mrw-m"><div class="sn">'+o.main.map(tag).join("")+"</div>"+(o.sub?'<div class="mrw-u">'+o.sub.map(tag).join("")+"</div>":"")+'</div><div class="mrw-s">'+o.side.map((g=>"<div>"+g.map((k=>"string"==typeof k&&k.length<3?tag(k):k)).join("")+"</div>")).join("")+"</div></div>"}
/* the tags are spans, like in the table, so Enter and Space click them here */
function _mrwKey(e){"Enter"!==e.key&&" "!==e.key||"button"!==e.target.getAttribute("role")&&"switch"!==e.target.getAttribute("role")||(e.preventDefault(),e.target.click())}

/* ---- What Scan and Fetch read: a random row from your table. Click a part and it is left alone, which looks the same as an empty tag in the table ---- */
const _RDX=[["scanSkipName","Titles","nm","Scan and Fetch fill in stage names"],["scanSkipId","IDs","sv","Scan and Fetch fill in stage IDs"],["scanSkipPl","Players","pl","Scan and Fetch fill in player counts"],["scanSkipDr","Times","dr","Scan and Fetch fill in times"],["scanSkipGr","Genres","gr","Scan and Fetch fill in genres"],["scanSkipTr","Translations","tr","Scan fills in translations"],["scanSkipNt","Descriptions","nt","Scan copies the description into Note"],["scanSkipCv","Covers","cv","Scan and Fetch take the cover picture"]];
function _rdxGet(k){return!!{scanSkipName,scanSkipId,scanSkipPl,scanSkipDr,scanSkipGr,scanSkipTr,scanSkipNt,scanSkipCv}[k]}
function _rdxTip(r,on){return r[1]+(on?" · read. Click to leave alone":" · left alone. Click to read")}
function _rdxAt(r,on){return' data-rd="'+r[0]+'" role="switch" tabindex="0" aria-checked="'+on+'" aria-label="'+r[1]+'" data-tip="'+_rdxTip(r,on)+'" onclick="_rdxTog(this)"'}
/* the cover's own switch at the end of the row */
function _rdxCvTag(on,lab){const r=_RDX[7];return'<span class="ctag mrw-cvt'+(on?" on":" mrw-e")+'"'+(lab?"":_rdxAt(r,on))+">"+_scIc(_BICO.scanSkipCv)+(lab||"")+"</span>"}
function _rdxRow(){const s=_scPick().rd,R=k=>_RDX.find((r=>r[2]===k)),on=k=>!_rdxGet(R(k)[0]),nl={nm:"Title",tr:"Translation",sv:"ID",pl:"Players",dr:"Time",gr:"Genre",nt:"Description"};
/* a part this stage has nothing for shows its name instead */
const has=(k,d)=>"nm"===k?d.name:"pl"===k?d.pl&&"none"!==d.pl:"gr"===k?d.gr&&d.gr.length:d[k];
return _mrwHtml(s,{cls:"rdx-s",cv:on("cv"),main:["nm","tr","pl","dr","gr"],sub:["sv"],side:[["nt"],[_rdxCvTag(on("cv"))]],off:k=>!/^(nm|sv)$/.test(k)&&!on(k),lab:(k,d)=>has(k,d)?"":on(k)||"sv"===k?nl[k]:"",at:k=>_rdxAt(R(k),on(k))})}
function _rdxSlot(r,on){return"cv"===r[2]?_rdxCvTag(on,"Cover"):_mrwTag(null,r[2],{lab:{nm:"Title",tr:"Translation",sv:"ID",pl:"Players",dr:"Time",gr:"Genre",nt:"Description"}[r[2]],off:!on})}
function _rdxHtml(){return _vwBox("rd",_rdxRow(),'<div class="mtl mtl-2">'+_RDX.map((r=>{const on=!_rdxGet(r[0]);
return'<div class="srow mtl-r'+(on?"":" of")+'" data-rr="'+r[0]+'"><span class="mtl-t">'+_rdxSlot(r,on)+'</span><span class="nr-d">What Scan and Fetch read. '+r[3]+'</span><span class="nr-t">'+r[1]+"</span>"+_stogH(on,{aria:r[1],click:"_rdxTog(this)",attr:' data-rd="'+r[0]+'"'})+"</div>"})).join("")+"</div>")}
function _buildRdx(){const e=document.getElementById("s-rdx");e&&(e.innerHTML=_rdxHtml())}
function _rdxTog(b){const k=b.dataset.rd,r=_RDX.find((e=>e[0]===k)),off=!_rdxGet(k),box=document.querySelector("#s-rdx .vw-p"),foc=document.activeElement===b&&box&&box.contains(b);scanSkipToggle(k,off);
if(box){box.innerHTML=_rdxRow();const s=box.querySelector(".rdx-s");if(foc){const n=s.querySelector('[data-rd="'+k+'"]');n&&n.focus({focusVisible:!1})}_animOff()||(void s.offsetWidth,s.classList.add("go"))}
document.querySelectorAll('[data-rr="'+k+'"]').forEach((e=>{e.classList.toggle("of",off);e.querySelector(".mtl-t").innerHTML=_rdxSlot(r,!off);const g=e.querySelector(".stog");g.classList.toggle("on",!off);g.setAttribute("aria-checked",!off)}))}

/* ---- Date and time: four small instruments that show your own data in the format you picked. Click one to change its format ---- */
const _DTS={df:["datefmt","Date format","Used in the session header, the log and exports"],tf:["timefmt","Time format","For log times"],rf:["drfmt","Duration display","How time shows in the Duration tag"],sb:["","Shortest stages subtotal","Adds up this many of the shortest stages in the Sub chip. 0 hides it"]};
function _dtsDur(){const a=stages.filter((s=>s&&!s.hd&&s.dr>0)).map((s=>s.dr)).sort(((x,y)=>x-y));return a.length?{a,own:1}:{a:[3,4,5,6,7,9,10,12,15,20].map((m=>60*m))}}
function _dtsFace(){const d=new Date,m=d.getMinutes(),h=d.getHours(),s=d.getSeconds(),f="24h"===cfg.timeFormat,n=f?24:12,hand=(a,y,w,c)=>'<line x1="24" y1="'+(c?28:24)+'" x2="24" y2="'+y+'" stroke-width="'+w+'"'+(c?' style="stroke:var(--color-text-primary)"':"")+' transform="rotate('+a+' 24 24)"/>';
return'<svg width="30" height="30" viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="22" stroke-width="2.5" style="fill:color-mix(in srgb,var(--c) 10%,transparent)"/>'+Array.from({length:n},((_,i)=>'<line x1="24" y1="5.5" x2="24" y2="'+(i%(n/4)?6.5:10)+'" stroke-width="2" transform="rotate('+360*i/n+' 24 24)"/>')).join("")+hand(f?15*(h+m/60):30*(h%12+m/60),14.5,4)+hand(6*m+s/10,10,3)+hand(6*s,8,1.5,1)+"</svg>"}
function _dtsWatch(min){return'<svg width="30" height="32" viewBox="0 0 48 51" fill="none"><path d="M20 3h8M24 3v6M39 12l3 3" stroke-width="3.5"/><circle cx="24" cy="29" r="19" style="stroke:color-mix(in srgb,var(--c) 28%,transparent)" stroke-width="5"/><circle cx="24" cy="29" r="19" stroke-width="5" pathLength="100" stroke-dasharray="'+min%60/60*100+' 100" transform="rotate(-90 24 29)"/><line x1="24" y1="29" x2="24" y2="18" stroke-width="3.5" transform="rotate('+min%60*6+' 24 29)"/></svg>'}
/* many stages share the bars: each bar stands for its place in the list, shortest first */
function _dtsBars(){const{a}=_dtsDur(),n=Math.min(a.length,14),top=a[a.length-1],k=cfg.minStages;return Array.from({length:n},((_,i)=>{const j=Math.floor(i*a.length/n);return"<i"+(j<k?' class="on"':"")+' style="height:'+(14+86*a[j]/top).toFixed()+'%"></i>'})).join("")}
function _dtsSub(){const{a}=_dtsDur(),k=Math.min(cfg.minStages,a.length);return k?"shortest, "+_drFmt(a.slice(0,k).reduce(((x,y)=>x+y),0)):"subtotal off"}
function _dtsHtml(fx){const D=_dtsDur(),tot=D.a.reduce(((x,y)=>x+y),0),d=sessionDate?new Date(sessionDate+"T00:00:00"):new Date,rose=_thInk("Emote"),or=_thInk("Duration");
const cell=(k,c,pic,big,small)=>'<button type="button" class="dts-c'+(fx===k?" go":"")+'" data-dt="'+k+'" style="--c:'+c+'" aria-haspopup="menu" aria-label="'+_DTS[k][1]+": "+big+'" data-tip="'+_DTS[k][1]+". "+_DTS[k][2]+'" onclick="_dtsOpen(\''+k+"',this)\">"+pic+'<span class="dts-x"><b>'+big+"</b><small>"+small+"</small></span></button>";
return'<div class="srow dts"><span class="nr-t">Date and time</span><span class="nr-d">Date format, time format, duration display, shortest stages subtotal</span><div class="dts-s">'+
cell("df",rose,'<span class="dts-lf"><i>'+_CAL_MON[d.getMonth()].slice(0,3)+"</i><u>"+d.getDate()+"</u></span>",_fmtDate(d),_escH(String(sessionName||"").trim())||(sessionDate?"Session date":"Today"))+
cell("tf",rose,'<span class="dts-f">'+_dtsFace()+"</span>",'<span class="dts-t">'+_fmtTsTime(new Date)+"</span>","Log times").replace(/aria-label="Time format: .*?" data-tip/,'aria-label="Time format" data-tip')+
cell("rf",or,_dtsWatch(Math.round(tot/60)),_drFmt(tot),D.own?1===D.a.length?"Your 1 timed stage":"All "+D.a.length+" stages":"A sample")+
'<div class="dts-c" style="--c:'+or+'" data-tip="'+_DTS.sb[1]+". "+_DTS.sb[2]+'"><span class="dts-b">'+_dtsBars()+'</span><span class="dts-x">'+_numStep("s-minstages",cfg.minStages,0,50,"_dtsMin(this)")+'<small class="dts-sb">'+_dtsSub()+"</small></span></div></div></div>"}
function _dtsDraw(fx){const e=document.getElementById("s-dts");e&&(e.innerHTML=_dtsHtml(fx));_dtsRun()}
function _dtsMin(i){cfg.minStages=Math.max(0,parseInt(i.value)||0);saveCfg();_updStats();document.querySelectorAll(".dts-b").forEach((e=>{const n=document.createElement("span");n.innerHTML=_dtsBars();[...e.children].forEach(((b,j)=>{b.className=n.children[j]?n.children[j].className:""}))}));document.querySelectorAll(".dts-sb").forEach((e=>e.textContent=_dtsSub()))}
/* the clock only runs while the card is on screen */
let _dtsT=0;
function _dtsRun(){if(_dtsT)return;_dtsT=setInterval((()=>{const l=[...document.querySelectorAll(".dts-f")].filter((e=>e.getClientRects().length));if(!l.length)return clearInterval(_dtsT),void(_dtsT=0);
l.forEach((e=>{e.innerHTML=_dtsFace();const t=e.parentElement.querySelector(".dts-t");t&&(t.textContent=_fmtTsTime(new Date))}))}),1e3)}
function _dtsOpen(k,b){const L={df:[cfg.dateFormat,setDateFmt,[["mdy",_fmtEx("d","mdy"),"MM/DD/YYYY"],["dmy",_fmtEx("d","dmy"),"DD/MM/YYYY"],["ymd",_fmtEx("d","ymd"),"YYYY/MM/DD"]]],tf:[cfg.timeFormat,setTimeFmt,[["12h",_fmtEx("t","12h"),"12-hour"],["24h",_fmtEx("t","24h"),"24-hour"]]],rf:[cfg.drFmt||"short",setDrFmt,[["short","Short","30m · 1h 30m"],["hm","Always hours","0h 30m · 1h 30m"],["total","Total minutes","30m · 90m"]]]}[k];
_ddOpen("s-dts-menu",b,{key:k,z:10050,minW:170,html:L[2].map((([v,l,h])=>_ddRow(v,l,{on:v===L[0],h}))).join(""),pick:v=>L[1](v)})}
function _dtsReset(b){btnFlash(b,"d");cfg.minStages=5;setDateFmt("mdy");setTimeFmt("12h");setDrFmt("short");_updStats();_dtsDraw();showInf("Date and time reset.","s")}
