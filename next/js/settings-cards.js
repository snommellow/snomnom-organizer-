/* SETTINGS CARDS: Columns, Categories and Region priority in Settings > General, and "What Scan and Fetch read" in Settings > Behavior.
   Dragging, arrows and keys come from the shared order list (_mkOrderList in app.js). Styles: css/settings-cards.css. */

/* ---- Columns: the table header in its real order, with your first stage under it ---- */
const _CLC_TH={tags:"Tags",note:"Extras",status:"Status",rank:"Rank",score:"Score",info:"Info",tool:"Tool"};
const _CLC_OFF={tags:"Off. Turn on Tags in own column in Behavior, and a tag in the Optional row",note:"Off. Turn on Link or Note in the Optional row",status:"Off. Turn on Checkmark or Progress in the Optional row",rank:"Off. Rank is hidden",score:"Off. Score is hidden",info:"Off. Turn on Feedback in the Optional row",tool:"Off in this mode"};
function _clcIc(p){return'<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8">'+p+"</svg>"}
function _clcChip(k,v){try{const e=_hpChip(k,v);e.classList.remove("hp-wired");return e.outerHTML}catch(e){return""}}
function _clcDim(k){return'<span class="clc-none" style="color:'+(_thInk(k)||"inherit")+'">'+_clcIc(_TH_ICO[k]||"")+"</span>"}
/* what your first stage has in that column; a value it does not have yet shows as the column's faded icon */
function _clcCell(k,s){const cats=categories.slice(0,3);
if("rank"===k)return cats.map((c=>_rcRk(s&&s[_catRf(c.id)]))).join("");
if("score"===k)return cats.map((c=>_rcSc(s?s[_catSf(c.id)]:""))).join("");
if("tags"===k)return s&&s.cr&&O.rg?_clcChip("rg",s.cr):s&&s.gr&&s.gr.length&&O.gr?_clcChip("gr",s.gr[0]):_clcDim("Region")+_clcDim("Players")+_clcDim("Genre");
if("note"===k)return _clcDim("Link")+_clcDim("Note");
if("status"===k){const v=s?_ckState(s):"none";return"none"!==v?_clcChip("ck",v):s&&parseInt(s.pg)?_clcChip("pg",parseInt(s.pg)):_clcDim("Checkmark")+_clcDim("Progress")}
if("info"===k)return _clcDim("Feedback");
return _clcDim("Cpy")+_clcDim("Del")}
function _buildColOrdUI(){const s=stages.find((e=>!e.hd))||null,cell=(h)=>'<span class="clc-v">'+h+"</span>";
_mkOrderList(document.getElementById("s-colord"),colOrder,(e=>{const a=_CLC_TH[e];
return'<span class="clc-h" style="--rc:'+(_thInk(a)||"var(--color-text-secondary)")+'">'+_clcIc(_TH_ICO[a]||_COL_META[e][1])+'<span class="ordrow-lbl">'+_COL_META[e][0].split(" (")[0]+"</span></span>"+(_colShown(e)?cell(_clcCell(e,s)):'<span class="clc-v clc-off">off</span>')}),
(()=>{_saveColOrder(),renderTable(),showInf("Column order updated.","i")}),null,
{cards:!0,keys:!0,mv:!0,
lead:'<span class="clc-h" style="--rc:var(--color-text-secondary)">'+_clcIc(_icP("app:order-lock"))+'<span class="ordrow-lbl">Stage</span></span><span class="clc-v clc-st">'+(s?(_rcCv(s)+"<b>"+_escH(_trDispName(s)||s.name)+"</b>"):"<i>Your stages</i>")+"</span>",
cls:e=>_colShown(e)?"":"clc-x",
tip:e=>_colShown(e)?_COL_META[e][0]+" · drag to move":_CLC_OFF[e],
anim:e=>{const a=_COL_ANIM[e];return"undefined"!=typeof _BTN_ANIM&&_BTN_ANIM[a]||(_ANIM_TIME[a]?a:"tick")}})}

/* ---- Region priority: a line you read left to right. The first one is what new stages get ---- */
const _RGC_D={na:"North America",eu:"Europe",asia:"East and Southeast Asia",tw:"Taiwan, Hong Kong and Macau"};
function _buildRgOrdUI(){_mkOrderList(document.getElementById("s-rgord"),regionOrder,(e=>'<span class="rgc-g">'+_rgGlobe(e).replace(/width="\d+"/,'width="22"').replace(/height="\d+"/,'height="22"')+'</span><span class="rgc-t"><b>'+String(RL[e]).split(/\s*,\s*/).join(" / ")+"</b><span>"+(_RGC_D[e]||"")+'</span></span><span class="rgc-new">New stages get this</span>'),
(()=>(saveCfg(),_rgFromOrder())),null,
{cards:!0,keys:!0,mv:!0,cls:()=>"rgc",style:e=>"--rc:var(--rtag-"+e+"-fg,var(--color-text-info));--rb:var(--rtag-"+e+"-br,var(--color-border-secondary))",anim:()=>"pulse",tip:e=>(_RGC_D[e]||e)+" · drag to move"})}

/* ---- Categories: one card each in its own colour, with how far your stages are ---- */
function _ctcMeter(lbl,k,c){const n=stages.length,v=stages.filter((s=>""!==s[k]&&null!=s[k])).length;
return'<div class="ctc-m'+(v===n?" full":"")+'"><span>'+lbl+'</span><i style="--p:'+(v/n)+'"></i><b>'+v+"<small> of "+n+"</small></b></div>"}
function _renderCatList(){const box=document.getElementById("s-catlist");if(!box)return;box.innerHTML="";
categories.forEach((c=>{const used=_catStagesWithData(c.id).length,only=categories.length<=1,ink=_thCat("rk-"+c.id).split(";")[0];
const card=document.createElement("div");card.className="ctc";card.style.setProperty("--cc",_catColor(c.id));card.style.setProperty("--ci",ink);
card.innerHTML='<div class="ctc-h"><button type="button" class="cat-icb ico-hov" data-tip="Change icon" aria-label="Change '+_escH(c.label)+' icon">'+_catMark(c.id,15)+'</button><input class="sinp cat-name ctc-n" maxlength="18" aria-label="Category name" data-tip="Rename"><button type="button" class="pt ctc-x'+(used||only?" no":"")+'" aria-label="Remove '+_escH(c.label)+'"><i class="ti ti-trash"></i></button></div>'
+(stages.length&&!(hideRank&&hideScore)?'<div class="ctc-ms">'+(hideRank?"":_ctcMeter("Rank",_catRf(c.id)))+(hideScore?"":_ctcMeter("Score",_catSf(c.id)))+"</div>":"");
const ic=card.querySelector(".cat-icb"),nm=card.querySelector(".ctc-n"),x=card.querySelector(".ctc-x");
ic.addEventListener("click",(e=>{e.stopPropagation(),btnFlash(ic,"i"),_catPickIcon(c.id,ic)}));
nm.value=c.label;nm.addEventListener("change",(()=>catRename(c.id,nm.value)));nm.addEventListener("keydown",(e=>{"Enter"===e.key&&(e.preventDefault(),nm.blur())}));
x.dataset.tip=only?"At least one category is required":used?used+" stage"+(1!==used?"s":"")+" still have data here. Clear it first":"Remove category";
x.addEventListener("click",(()=>catRemove(c.id)));
box.appendChild(card)}));
/* the column picture shows these categories too */
const co=document.getElementById("s-colord");co&&co.firstChild&&_buildColOrdUI()}

/* ---- What Scan and Fetch read: one chip per thing, lit while it is read ---- */
const _RDX=[["scanSkipName","Titles","Name","Scan and Fetch fill in stage names"],["scanSkipId","IDs","ID","Scan and Fetch fill in stage IDs"],["scanSkipPl","Players","Players","Scan and Fetch fill in player counts"],["scanSkipDr","Times","Duration","Scan and Fetch fill in times"],["scanSkipGr","Genres","Genre","Scan and Fetch fill in genres"],["scanSkipTr","Translations","Translation","Scan fills in translations"],["scanSkipNt","Descriptions","Note","Scan copies the description into Note"],["scanSkipCv","Covers","","Scan and Fetch take the cover picture"]];
function _rdxGet(k){return!!{scanSkipName,scanSkipId,scanSkipPl,scanSkipDr,scanSkipGr,scanSkipTr,scanSkipNt,scanSkipCv}[k]}
function _rdxRow(){return _nRow({cls:"rdx-r",ico:_icP("ext:cloud"),anim:"pulse",title:"What Scan and Fetch read",
desc:'Press one to leave it alone. Scan still uses titles and IDs to match stages.<span class="rdx-l">'+_RDX.map((([k,l,t,d])=>{const on=!_rdxGet(k),c=t&&_TH_CLR[t]||"#94a3b8";
return'<button type="button" class="rdx-b'+(on?" tca-tag":"")+'" data-rd="'+k+'" aria-pressed="'+on+'" data-tip="'+d+'" style="--tc:'+c+";--h:"+_hexHue(c)+'" onclick="_rdxTog(this)">'+_clcIc(t?_TH_ICO[t]:_BICO.scanSkipCv)+"<span>"+l+"</span></button>"})).join("")+"</span>"})}
function _rdxTog(b){const k=b.dataset.rd,off=!_rdxGet(k);scanSkipToggle(k,off);
document.querySelectorAll('.rdx-b[data-rd="'+k+'"]').forEach((e=>{e.classList.toggle("tca-tag",!off),e.setAttribute("aria-pressed",!off)}));btnFlash(b,"i")}
