const BKMK_KEYS=["snomnom_bkmk_0","snomnom_bkmk_1","snomnom_bkmk_2"]
const BKMK_SLOTS_KEY="snomnom_bkmk_slots",BKMK_MAX_SLOTS=1/0
function _bkmkLoadSlots(){try{const t=_lsGet(BKMK_SLOTS_KEY)
const e=t?JSON.parse(t):[]
return Array.isArray(e)?e:[]}catch(t){return[]}}function _bkmkSaveSlotsArr(t){try{_lsPut(BKMK_SLOTS_KEY,JSON.stringify(t),1)
return true}catch(t){showInf("Save failed: "+t.message,"e")
return false}}function _bkmkGenId(){return"s"+Date.now().toString(36)+Math.random().toString(36).slice(2,7)}function _bkmkMigrateOldSlots(){if(_lsGet(BKMK_SLOTS_KEY)!==null)return
const t=[]
for(let e=1;e<=2;e++){try{const n=_lsGet(BKMK_KEYS[e])
if(!n)continue
const o=JSON.parse(n)
if(!o||!o.stages||!Array.isArray(o.stages)||!o.stages.length)continue
let s=null
try{s=_lsGet("snomnom_bkmk_icon_"+e)||null}catch(t){}t.push(Object.assign({},o,{id:_bkmkGenId(),label:o.bkmkLabel&&o.bkmkLabel!=="Auto"?o.bkmkLabel:"Slot "+e,icon:s}))}catch(t){}}_bkmkSaveSlotsArr(t)
_lsPut(BKMK_KEYS[1],null)
_lsPut(BKMK_KEYS[2],null)
_lsPut("snomnom_bkmk_icon_1",null)
_lsPut("snomnom_bkmk_icon_2",null)}function _bkmkSave(t){if(!stages.length)return void(t>0&&showInf("Nothing to save.","w"))
const e=_getState(),n=(document.getElementById("te"),document.getElementById("te")),o=n&&n.textContent.trim()||"",s=sessionDate||""
e.bkmkLabel=0===t?"Auto":(o||(s?"Session":"Bookmark "+t))+(s?" · "+s:"")
try{_lsPut(BKMK_KEYS[t],JSON.stringify(e))}catch(t){return void showInf("Save failed: "+t.message,"e")}t>0&&showInf("Bookmark "+t+" saved.","s"),_bkmkRender(),btnFlash("bkmkbtn","s")}function _bkmkRestore(t){try{const e=_lsGet(BKMK_KEYS[t])
if(!e)return showInf("Slot is empty.","w")
const n=JSON.parse(e)
if(!n.stages||!Array.isArray(n.stages))return showInf("Invalid save data.","e")
_collapseAndRender((()=>{_applyState(n)
0===t&&_bkmkUnlinkEv()
_bkmkActiveSlotId=0===t?"auto":_bkmkActiveSlotId
closeBookmarks()
showInf((0===t?"Auto-save":"Bookmark "+t)+' restored.',"s")
if(typeof btnFlash==='function')btnFlash('bkmkbtn','i')}))}catch(t){showInf("Restore failed: "+t.message,"e")}}function _bkmkRel(t){if(!t)return""
const e=Math.round((Date.now()-t)/6e4)
if(e<1)return"just now"
if(e<60)return e+" min ago"
const n=Math.round(e/60)
if(n<24)return n+" h ago"
const o=Math.round(n/24)
return 1===o?"yesterday":o<30?o+" days ago":new Date(t).toLocaleDateString(void 0,{month:"short",day:"numeric",year:"numeric"})}function _bkmkFmtTime(t){if(!t)return"Empty"
const e=new Date(t),pad=t=>String(t).padStart(2,"0"),n=`${e.getMonth()+1}/${e.getDate()}/${e.getFullYear()}`,o=e.getHours(),s=pad(e.getMinutes())
return`${n} ${"undefined"!=typeof cfg&&"12h"===cfg.timeFormat?`${o%12||12}:${s}${o<12?" AM":" PM"}`:`${pad(o)}:${s}`}`}function _openBkmkIcPop(t,e){_openIconPick(t,e,_bkmkGetSlotIcon,_bkmkSetSlotIcon,"Slot icon",_bkmkDefaultIconSvg(11,11))}function _openIconPick(t,e,n,o,s,a){_iconLibSync()
const i=document.getElementById("_bkmkicpop_global")
if(i){i.remove()
if(i._slot===t)return}const r=_isLt()
const l=document.createElement("div")
l.id="_bkmkicpop_global"
l._slot=t
l.style.cssText=_popCss(220,{z:9998,extra:"font-size:11px;"})
l.addEventListener("click",(t=>t.stopPropagation()))
document.body.appendChild(l)
const c=typeof SNOMNOM_ICONS!=="undefined"?SNOMNOM_ICONS:{}
let k=""
const _applyIcon=e=>{o(t,e)}
l.innerHTML=`<div class="pop-hd" style="margin-bottom:0">\n      <span style="display:flex;align-items:center;gap:4px;color:var(--color-text-info);">${a}${s}</span>\n      <button class="pt" id="_bkmkicpop_clear" data-tip="Use default icon" aria-label="Use default icon"><i class="ti ti-trash"></i></button>\n    </div>\n    <div id="_bkmkicpop_lib"></div>\n    <div style="display:flex;align-items:center;justify-content:flex-end;margin-top:6px;">\n      <button class="btn p ic-ok-btn acc-apply apl" id="_bkmkicpop_ok">${_aplIc()}Apply</button>\n    </div>`
_anchorPop(l,e,{align:"left"})
const d=_icLib(l.querySelector("#_bkmkicpop_lib"),{active:n(t)||"_default_",defIco:a,defLabel:"Default "+s.toLowerCase(),onPick:t=>_applyIcon(t),onEnter:()=>{const t=l.querySelector("#_bkmkicpop_ok")
t&&btnFlash(t,"rose")
setTimeout((()=>l.remove()),200)},onEsc:()=>l.remove()})
const m=l.querySelector("#_bkmkicpop_clear")
m&&m.addEventListener("click",(t=>{t.stopPropagation()
btnFlash(m,"d")
_applyIcon("_default_")
setTimeout((()=>l.remove()),200)}))
const u=l.querySelector("#_bkmkicpop_ok")
u&&u.addEventListener("click",(t=>{t.stopPropagation()
btnFlash(u,"rose")
setTimeout((()=>l.remove()),200)}))
setTimeout((()=>d.focus()),30)
_outside(l,(()=>l.remove()),{capture:!0})}let _bkmkConfirming=null
let _bkmkConfirmTimer=null
function _bkmkConfirmRestore(t,e){if(!stages.length){e()
return}if(_bkmkConfirming===t){clearTimeout(_bkmkConfirmTimer)
_bkmkConfirming=null
e()
return}_bkmkConfirming=t
clearTimeout(_bkmkConfirmTimer)
_bkmkConfirmTimer=setTimeout((()=>{_bkmkConfirming=null
_bkmkRender()}),2500)
_bkmkRender()}function _bkmkRestoreSlotById(t){const e=_bkmkLoadSlots()
const n=e.find((e=>e.id===t))
if(!n)return showInf("Slot not found.","w")
if(!n.stages||!Array.isArray(n.stages))return showInf("Invalid save data.","e")
_collapseAndRender((()=>{_applyState(n)
_bkmkUnlinkEv()
_bkmkActiveSlotId=t
closeBookmarks()
showInf((n.label||"Slot")+" restored.","s")
if(typeof btnFlash==="function")btnFlash("bkmkbtn","i")}))}function _bkmkAutoLabel(t){var e=document.getElementById("te"),n=e&&e.textContent.trim()||"",o=sessionDate||""
return(n||(o?"Session":"Save "+(t||1)))+(o?" · "+o:"")}function _bkmkSyncLabel(t,e){if(!t||t.named)return t?t.label:""
return t.id===_bkmkActiveSlotId?_bkmkAutoLabel(e):t.label}function _bkmkAddSlot(){if(!stages.length)return showInf("Nothing to save.","w")
const t=_bkmkLoadSlots()
if(t.length>=BKMK_MAX_SLOTS)return showInf(`Slot limit reached (${BKMK_MAX_SLOTS}).`,"w")
const e=_getState()
e.id=_bkmkGenId()
e.icon=null
e.label=_bkmkAutoLabel(t.length+1)
e.named=!1
t.unshift(e)
if(!_bkmkSaveSlotsArr(t))return
_bkmkUnlinkEv()
_bkmkActiveSlotId=e.id
if(autoSaveEnabled)_lsPut(BKMK_KEYS[0],null)
_bkmkAutoSig=_bkmkStateSig(e)
showInf(autoSaveEnabled?"Slot saved. Auto-save now saves here.":"Slot saved.","s")
_bkmkRender()
btnFlash("bkmkbtn","s")}function _bkmkOverwriteSlot(t){if(!stages.length)return showInf("Nothing to save.","w")
const e=_bkmkLoadSlots()
const n=e.findIndex((e=>e.id===t))
if(n===-1)return showInf("Slot not found.","w")
const o=_getState()
o.id=t
o.icon=e[n].icon||null
o.named=!!e[n].named
o.label=_bkmkSyncLabel(e[n],n+1)
e[n]=o
if(!_bkmkSaveSlotsArr(e))return
_bkmkAutoSig=_bkmkStateSig(o)
showInf("Slot updated.","s")
_bkmkRender()
btnFlash("bkmkbtn","s")}function _bkmkDeleteSlot(t){if("function"==typeof _moGone&&!_bkmkDeleteSlot._go){const b=document.querySelector('#bkmk-slots .bkmk-act[data-id="'+CSS.escape(t)+'"]');_bkmkDeleteSlot._go=1;return void _moGone(b&&b.closest(".bkr"),(()=>{try{_bkmkDeleteSlot(t)}finally{_bkmkDeleteSlot._go=0}}))}const e=_bkmkLoadSlots().filter((e=>e.id!==t))
_bkmkSaveSlotsArr(e)
if(_bkmkActiveSlotId===t)_bkmkActiveSlotId="auto"
showInf("Slot deleted.","i")
if(typeof btnFlash==="function")btnFlash("bkmkbtn","d")
_bkmkRender()}function _bkmkNameDate(t){const e=t.label||"",n=/^(.*?)(?: \u00b7 (\d{4})-(\d{2})-(\d{2}))?$/.exec(e),o=n[1],s=n[2]?n[2]+"-"+n[3]+"-"+n[4]:""
const a=_escH
return'<span class="hpill bkr-np" onclick="_hpFocus(event,\'bkl-'+t.id+'\')"><svg class="hp-ico si-a-tick" viewBox="0 0 24 24" fill="none" data-ic=app:edit-mode></svg>'+'<span class="te bkmk-label" id="bkl-'+t.id+'" contenteditable="true" spellcheck="false" data-id="'+t.id+'" data-name="'+a(o)+'" data-date="'+a(s)+'">'+a(o)+'</span></span>'+_buildDateWidget({p:"bk-"+t.id+"-",date:s,bk:t.id})}function _bkmkPillDate(t){const g=e=>t.querySelector('input[id$="-'+e+'"]'),e=g("mo"),n=g("dy"),o=g("yr")
if(![e,n,o].some((t=>t.value)))return""
return _isoDate(new Date(parseInt(o.value)||(new Date).getFullYear(),Math.min(12,Math.max(1,parseInt(e.value)||1))-1,Math.min(31,Math.max(1,parseInt(n.value)||1))))}function _bkmkDateSave(t){const e=t.parentElement.querySelector(".bkmk-label"),n=_bkmkPillDate(t),o=e.textContent.trim()||e.dataset.name||"Bookmark"
e.dataset.date=n,_bkmkRenameSlot(e.dataset.id,o+(n?" · "+n:""))}function _bkmkCal(t){const e="bkmk-cal",n=t.closest(".hpill")
if(document.getElementById(e))return _calUnmount(e)
const o=_bkmkPillDate(n),s=o?new Date(o+"T00:00:00"):new Date,a=s.getFullYear(),i=s.getMonth()+1,set=t=>_bkmkDateSet(n,t)
_calMount({id:e,title:"Bookmark date",icon:"app:pick-a-date",anchor:t,y:a,m:i,sel:o?{y:a,m:i,d:s.getDate()}:null,onPick:(t,e,n)=>set(_isoDate(new Date(t,e-1,n))),onToday:()=>set(_isoDate(new Date)),onClear:()=>set(""),onEnter:()=>_calUnmount(e)})}function _bkmkDateSet(t,e){const g=e=>t.querySelector('input[id$="-'+e+'"]'),n=[g("mo"),g("dy"),g("yr")],o=n.map((t=>t.value)),s=e?new Date(e+"T00:00:00"):null
n[0].value=s?String(s.getMonth()+1).padStart(2,"0"):"",n[1].value=s?String(s.getDate()).padStart(2,"0"):"",n[2].value=s?s.getFullYear():""
_dateFieldsFlash(n.map((t=>t.id)),o),_bkmkDateSave(t)}function _bkmkRenameSlot(t,e){const n=_bkmkLoadSlots()
const o=n.findIndex((e=>e.id===t))
if(o===-1)return
const s=(e||"").trim()
if(!s)return
n[o].label=s
n[o].named=!0
_bkmkSaveSlotsArr(n)}/* Read-only bookmark list for lookups: parsed once, re-parsed only when the saved data changes. Never change what it returns. */let _bkmkRO={raw:null,arr:[]};function _bkmkSlotsRO(){const t=_lsGet(BKMK_SLOTS_KEY)||"";if(t!==_bkmkRO.raw){let e=[];try{e=t?JSON.parse(t):[]}catch(n){}_bkmkRO={raw:t,arr:Array.isArray(e)?e:[]}}return _bkmkRO.arr}function _bkmkGetSlotIcon(t){const e=_bkmkSlotsRO().find((e=>e.id===t))
return e&&e.icon?e.icon:null}function _bkmkSetSlotIcon(t,e){const n=_bkmkLoadSlots()
const o=n.findIndex((e=>e.id===t))
if(o===-1)return
n[o].icon=e==="_default_"?null:e
_bkmkSaveSlotsArr(n)
_bkmkRender()}function _bkmkDefaultIconSvg(t,e){return`<svg width="${t}" height="${e}" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;" data-ic=app:shortcut-open-bookmarks></svg>`}var _DH_SVG='<svg viewBox="0 0 10 16" aria-hidden="true" data-ic=app:drag-handle></svg>'
function _bkmkSlotIconHtml(t,e,n){const o=_bkmkSlotsRO().find((e=>e.id===t))||{},s=_bkmkGetSlotIcon(t)||(bkmkEmoIcon&&o.listEmote&&SNOMNOM_ICONS[o.listEmote]?o.listEmote:_bkmkEmoOf(o.stages))
return s&&typeof _snIcon==="function"?_snIcon(s,e,n):_bkmkDefaultIconSvg(e,n)}function _bkmkEmoOf(t){if(!bkmkEmoIcon||!Array.isArray(t)||!t.length)return""
try{return _emoHdrIcon(t)||""}catch(t){return""}}function _bkmkRestoreIconSvg(t,e){return`<svg width="${t}" height="${e}" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;" data-ic=app:import-json></svg>`}function _bkmkConfirmIconSvg(t,e){return`<svg width="${t}" height="${e}" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;" data-ic=app:bookmark-confirm></svg>`}function _bkmkActBtn(t,e,n){const o=t==="restore"&&_bkmkConfirming===e
const s={restore:o?_bkmkConfirmIconSvg(12,12):_bkmkRestoreIconSvg(12,12),save:`<svg width="12" height="12" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;" data-ic=app:setting-auto-save-enabled></svg>`,delete:`<svg width="12" height="12" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;" data-ic=app:bookmark-delete></svg>`}
const a={restore:o?"Confirm restore?":"Restore",save:"Save",delete:"Delete"}
s[t]=s[t].replace("<svg ",'<svg class="si-a-'+{restore:"swing",save:"drop",delete:"lid"}[t]+'" ')
return`<button class="bkmk-act bka-${t}${o?" bka-cfm":""}" data-bkmk-tip="${a[t]}" data-act="${t}" data-id="${e}" aria-label="${a[t]}">${s[t]}</button>`}/* Bookmark extras (Behavior > Bookmarks and saving): the timer each bookmark has left, and what it earned. Ended timers are not shown. */
function _bkmkTimerLeft(t){const e=t&&t.timer;if(e&&e.paused>0)return{ms:e.paused,paused:!0};const a=t&&(t.timerDl||e&&e.dl);return a&&a>Date.now()?{ms:a-Date.now(),dl:a}:null}
function _bkmkEarned(t){if(!t||!Array.isArray(t.rwRules)||!t.rwRules.length||!Array.isArray(t.stages))return null;const a=stages,n=_rwRules,o=_rwTrigger,r=_rwCurrency,i=_rwCurIcon;let l=null;try{stages=t.stages,_rwRules=t.rwRules.map(_rwNorm),_rwTrigger=t.rwTrigger||o,_rwCurrency=t.rwCurrency||"cookies",_rwCurIcon=t.rwIcon||"";l={n:_rwCalcTotal().total,name:_rwCurName(),ico:_rwCurIco(10)}}catch(e){l=null}finally{stages=a,_rwRules=n,_rwTrigger=o,_rwCurrency=r,_rwCurIcon=i}return l}
function _bkmkExtraChips(t){let e="";if(bkmkTimer){const a=_bkmkTimerLeft(t);a&&(e+='<span class="stchip bkc-tmr"'+(a.dl?' data-dl="'+a.dl+'"':"")+' data-bkmk-tip="'+(a.paused?"Paused, "+_timerFmtLen(a.ms)+" left":"Ends "+_tm2DateTxt(a.dl)+", "+_tm2Clock(a.dl))+'"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" data-ic=ui:clock></svg><span class="tmr-dg">'+_timerFmt(a.ms)+"</span></span>")}if(bkmkEarn){const a=_bkmkEarned(t);a&&(e+='<span class="stchip bkc-earn" data-bkmk-tip="'+a.n+" "+_escH(a.name)+' earned">'+a.ico+a.n+"</span>")}return e}
/* the chips tick every second like the session timer, and leave the moment their deadline passes */setInterval((()=>{if(!bkmkTimer)return;document.querySelectorAll("#bkmk-slots .bkc-tmr[data-dl]").forEach((e=>{if(!e.getClientRects().length||e._gone)return;const a=+e.dataset.dl-Date.now(),n=e.querySelector(".tmr-dg");if(a<=0){e._gone=1;const t=()=>e.remove();return void(e.animate&&!_rwOff()?e.animate([{opacity:1,scale:"1"},{opacity:0,scale:".85"}],{duration:220,easing:_EZ.out}).onfinish=t:t())}n&&_tmrDigits(n,_timerFmt(a),!0)}))}),1e3);
/* entries glide when one is added or removed (shared _moKeep); the auto-save row is keyed too */
const _bkKey=e=>{const b=e.querySelector(".bkmk-act[data-id]");return b?b.dataset.id:e.classList.contains("bkr-auto")?"auto":null}
function _bkmkRender(){if("function"==typeof _moKeep&&!_bkmkRender._in){_bkmkRender._in=1;try{return _moKeep(document.getElementById("bkmk-slots"),".bkr",_bkKey,_bkmkRender)}finally{_bkmkRender._in=0}}requestAnimationFrame((()=>_xEdges(document.getElementById("bkmk-slots"))));_bkmkMigrateOldSlots()
const t=document.getElementById("bkmk-slots")
if(!t)return
const e=typeof autoSaveEnabled!=="undefined"&&autoSaveEnabled?_bkmkToSheet()?"sheet":_bkmkActiveSlotId||"auto":null
const n=`<span data-bkmk-tip="Auto-saving" style="display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--color-text-success);flex-shrink:0;"></span>`
let o=null
try{const t=_lsGet(BKMK_KEYS[0])
t&&(o=JSON.parse(t))}catch(t){}const s=o&&o.stages&&o.stages.length>0
const a=s?`${_bkmkFmtTime(o.ts)} · ${o.stages.length} stage${1!==o.stages.length?"s":""}`:"Nothing captured yet"
const _cnt=t=>t+" stage"+(1!==t?"s":"")
let i=`<div class="bkr bkr-auto${e==="auto"?" live":""}">\n    <span class="bkr-ic ico-hov${s?"":" emp-float"}">${(()=>{const t=_bkmkEmoOf(stages.length?stages:o&&o.stages)
return t?'<span class="si-a-swing bkr-ic-i">'+_snIcon(t,15,15)+"</span>":""})()||`<svg class="si-a-spin" width="15" height="15" viewBox="0 0 24 24" fill="none" data-ic=app:setting-auto-save-enabled></svg>`}</span>\n    <div class="bkr-txt"><div class="bkr-name">Auto-save</div>\n    <div class="bkr-meta">${s?'<span class="stchip st-total">'+_cnt(o.stages.length)+'</span><span class="stchip bkc-date" data-bkmk-tip="'+_bkmkFmtTime(o.ts)+'">'+_bkmkRel(o.ts)+"</span>"+_bkmkExtraChips(o):"Nothing captured yet"}</div></div>\n    <div class="bkr-acts">${s?_bkmkActBtn("restore","auto"):""}</div>\n  </div>\n  <div class="bkr-sec"><span>Saved</span><span class="bkr-n" id="bkmk-slot-count"></span></div>\n  <div id="bkmk-slot-list"></div>\n  <button id="bkmk-add-slot" class="bkr-add"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke-linejoin=miter stroke-width="2.2" data-ic=app:action-step></svg>Save current as a new bookmark</button>`
t.innerHTML=i
const r=_bkmkLoadSlots()
const l=t.querySelector("#bkmk-slot-list")
const c=t.querySelector("#bkmk-slot-count")
if(c)c.textContent=isFinite(BKMK_MAX_SLOTS)?`${r.length}/${BKMK_MAX_SLOTS}`:String(r.length)
let k=""
if(!r.length){k=_empHtml("No saved slots yet","Save the table now and come back to it later",{sm:1,ico:"bookmark"})}else{r.forEach((t=>{const n=t.stages?t.stages.length:0
const o=e===t.id
k+=`<div class="bkr${o?" live":""}">\n        <span class="bkr-ic bkmk-ic ico-hov" data-bkmk-slot="${t.id}" data-bkmk-tip="Choose icon"><span class="si-a-swing bkr-ic-i">${_bkmkSlotIconHtml(t.id,15,15)}</span></span>\n        <div class="bkr-txt"><div class="bkr-name">${_bkmkNameDate(t)}</div>\n        <div class="bkr-meta"><span class="stchip st-total">${_cnt(n)}</span><span class="stchip bkc-date" data-bkmk-tip="${_bkmkFmtTime(t.ts)}">${_bkmkRel(t.ts)}</span>${_bkmkExtraChips(t)}</div></div>\n        <div class="bkr-acts">${_bkmkActBtn("restore",t.id)}${_bkmkActBtn("save",t.id)}${_bkmkActBtn("delete",t.id)}</div>${"function"==typeof _stripOf?_stripOf(t.stages,t.categories):""}\n      </div>`}))}if(l){const t=l._ids,e=r.map((t=>String(t.id)))
l.innerHTML=k,l._ids=e
t&&l.querySelectorAll(".bkr").forEach((e=>{const n=e.querySelector("[data-bkmk-slot]")
n&&!t.includes(String(n.dataset.bkmkSlot))&&e.animate&&!_rwOff()&&e.animate([{opacity:0,translate:"0 -6px",scale:".98"},{opacity:1,translate:"0 0",scale:"1"}],{duration:240,easing:_EZ.out})}))}const d=t.querySelector("#bkmk-add-slot")
if(d){if(r.length>=BKMK_MAX_SLOTS){d.disabled=true
d.style.opacity="0.5"
d.style.cursor="default"
d.innerHTML="Slot limit reached ("+BKMK_MAX_SLOTS+")"}else d.addEventListener("click",(()=>_bkmkAddSlot()))}t.querySelectorAll("[data-bkmk-tip]").forEach((t=>{t.addEventListener("mouseenter",(()=>_ftt.show(t,t.dataset.bkmkTip,300)))
t.addEventListener("mouseleave",(()=>_ftt.hide()))}))
t.querySelectorAll(".bkmk-ic").forEach((t=>{t.addEventListener("click",(e=>{e.stopPropagation()
_openBkmkIcPop(t.dataset.bkmkSlot,t)}))}))
t.querySelectorAll(".bkmk-act").forEach((t=>{t.addEventListener("click",(e=>{e.stopPropagation()
const n=t.dataset.act,o=t.dataset.id
if(n==="restore")_bkmkConfirmRestore(o,o==="auto"?()=>_bkmkRestore(0):()=>_bkmkRestoreSlotById(o))
else if(n==="save")_bkmkOverwriteSlot(o)
else if(n==="delete")_bkmkDeleteSlot(o)}))}))
t.querySelectorAll(".bkr-np,.bkr-dp").forEach((t=>{t.addEventListener("click",(t=>t.stopPropagation()))
t.addEventListener("mousedown",(t=>t.stopPropagation()))}))
t.querySelectorAll(".bkmk-label").forEach((t=>{t.addEventListener("click",(t=>t.stopPropagation()))
t.addEventListener("mousedown",(t=>t.stopPropagation()))
t.addEventListener("blur",(()=>{const e=t.textContent.trim()
e?(t.dataset.name=e,_bkmkRenameSlot(t.dataset.id,e+(t.dataset.date?" · "+t.dataset.date:""))):t.textContent=t.dataset.name}))
t.addEventListener("keydown",(e=>{if(e.key==="Enter"){e.preventDefault()
t.blur()}if(e.key==="Escape"){e.preventDefault()
t.blur()}}))}))}function openBookmarks(){_cardifyPopup("bkmkpop")
btnFlash("bkmkbtn","i"),_bkmkRender(),_panelShow("bkmk")}function closeBookmarks(){_panelHide("bkmk")
_dropFocus()}let _bkmkAutoTimer=null
let _bkmkActiveSlotId=null
let _bkmkAutoSig=null
/* one place gets the auto-saves at a time: a Mine bookmark, or a tab of the evaluation sheet. When the table is cleared or replaced, both let go */
function _bkmkUnlinkEv(){try{"function"==typeof _evLink&&_evLink()&&(_lsPut(_EV_LINK,null),_evSnap=null,clearTimeout(_evT))}catch(e){}}
function _bkmkDetach(quiet){var t=_bkmkActiveSlotId
_bkmkActiveSlotId="auto"
_bkmkAutoSig=null
quiet||_bkmkUnlinkEv()
if(quiet)return
if(!t||"auto"===t)return
var e=""
try{var n=_bkmkLoadSlots(),o=n.findIndex((function(e){return e.id===t}))
o>=0&&(e=n[o].label||"")}catch(t){}showInf("Auto-save switched back to the Auto slot"+(e?'. "'+e+'" stays as you saved it.':"."),"i")
"function"==typeof _bkmkPanelOpen&&_bkmkPanelOpen()&&_bkmkRender()}function _bkmkStateSig(t){try{const e=Object.assign({},t)
delete e.ts
return Object.keys(e).sort().map((function(t){return t+":"+JSON.stringify(e[t])})).join("|")}catch(t){return null}}function _bkmkPanelOpen(){const t=document.getElementById("bkmkpop")
return!!t&&"none"!==t.style.display}function _bkmkAutoOverwriteSlotQuiet(t){if(!stages.length)return false
const e=_bkmkLoadSlots()
const n=e.findIndex((e=>e.id===t))
if(n===-1)return false
const o=_getState()
o.id=t
o.icon=e[n].icon||null
o.named=!!e[n].named
o.label=_bkmkSyncLabel(e[n],n+1)
const s=_bkmkStateSig(o)
if(s&&s===_bkmkAutoSig)return true
_bkmkAutoSig=s
e[n]=o
_bkmkSaveSlotsArr(e)
_bkmkPanelOpen()&&_bkmkRender()
return true}function _bkmkRelabelTracking(){try{if(!_bkmkActiveSlotId||"auto"===_bkmkActiveSlotId)return
var t=_bkmkLoadSlots(),e=t.findIndex((function(t){return t.id===_bkmkActiveSlotId}))
if(e<0||t[e].named)return
var n=_bkmkAutoLabel(e+1)
const m=document.getElementById("te"),q=m?m.textContent.trim():sessionName||""
if(n===t[e].label&&q===(t[e].session||""))return
t[e].label=n,t[e].session=q
_bkmkSaveSlotsArr(t),_bkmkPanelOpen()&&_bkmkRender()}catch(t){}}/* while the table is a tab of the evaluation sheet, auto-saves go to that tab only; the Auto slot and Mine bookmarks wait */function _bkmkToSheet(){try{return"function"==typeof _evLink&&!!_evLink()&&stages.some((s=>s&&s.evRow))}catch(e){return!1}}
function _bkmkAutoTick(){if(!autoSaveEnabled||_bkmkToSheet())return
if(_bkmkActiveSlotId&&_bkmkActiveSlotId!=="auto"){if(_bkmkAutoOverwriteSlotQuiet(_bkmkActiveSlotId))return
_bkmkActiveSlotId="auto"}if(!stages.length)return
const t=_bkmkStateSig(_getState())
if(t&&t===_bkmkAutoSig)return
_bkmkAutoSig=t
_bkmkSave(0)}function _bkmkAutoStart(){clearInterval(_bkmkAutoTimer)
_bkmkAutoTimer=autoSaveEnabled?setInterval(_bkmkAutoTick,6e4):null}function _icoCenter(){if(document.getElementById("ti-center"))return
const t=document.createElementNS("http://www.w3.org/2000/svg","svg")
t.setAttribute("viewBox","0 0 1000 1000"),t.style.cssText="position:absolute;width:0;height:0;visibility:hidden",document.body.appendChild(t)
let e=""
const n=document.createElementNS("http://www.w3.org/2000/svg","path")
t.appendChild(n)
for(const t of document.styleSheets){let o
try{o=t.cssRules}catch(t){continue}for(const t of o){const o=t.selectorText&&t.selectorText.match(/^\.(ti-[\w-]+)$/),s=o&&t.style&&t.style.getPropertyValue("--ti")
if(!s)continue
let a
try{a=decodeURIComponent(s)}catch(t){continue}const i=a.match(/<path d='([^']+)'/)
if(!i||!/viewBox='0 0 1000 1000'/.test(a))continue
n.setAttribute("d",i[1])
try{const t=n.getBBox(),s=(500-(t.x+t.width/2))/1e3,a=(500-(t.y+t.height/2))/1e3;(Math.abs(s)>.004||Math.abs(a)>.004)&&(e+="."+o[1]+"{--tix:"+s.toFixed(4)+";--tiy:"+a.toFixed(4)+"}\n")}catch(t){}}}t.remove()
const o=document.createElement("style")
o.id="ti-center",o.textContent=e,document.head.appendChild(o)}function _initFeatures(){_icoCenter()
_iconLibSync()
_applyStickyToolbar()
_applyScrollTopBtn()
_siUpdateVisibility()
document.querySelectorAll("[data-pulse]").forEach((t=>{t.addEventListener("click",(()=>{btnFlash(t,t.dataset.pulse)}))}))}["mbar","obar"].forEach((t=>{const e=document.getElementById(t)
e&&e.addEventListener("scroll",(()=>e.classList.toggle("bar-scrolled",e.scrollLeft>1)),{passive:!0})}))
function _tbInit(){const t=document.getElementById("mbar")
t&&t.querySelectorAll(".tbn").forEach((t=>{if(t.querySelector(".mlbl"))return
const e=[...t.childNodes].filter((t=>3===t.nodeType&&t.nodeValue.trim())),n=e.map((t=>t.nodeValue.trim())).join(" ")
if(!n)return
e.forEach((t=>t.remove()))
const o=document.createElement("span")
o.className="mlbl",o.textContent=n,t.appendChild(o),t.dataset.tip||(t.dataset.tip=n),t.setAttribute("aria-label",n)}))
t&&!t._modeFirst&&(t._modeFirst=1,t.addEventListener("click",(e=>{const n=e.target.closest&&e.target.closest(".tbn")
if(!n||!/^(bN|bS|bE|bR|bSc|bPl)$/.test(n.id)||n.classList.contains("on")||e._modeLater||_animOff())return
/* the mode switch starts on the click itself: the indicator and the table move together */
t.querySelectorAll(".tbn.on").forEach((t=>t.classList.remove("on"))),n.classList.add("on")
"function"==typeof _modeIndPlace&&_modeIndPlace(),n.dataset.pulse&&btnFlash(n,n.dataset.pulse)}),!0))
if(t&&!t.querySelector(".mode-ind")){const e=document.createElement("span")
e.className="mode-ind",t.insertBefore(e,t.firstChild)
const n=document.createElement("span")
n.className="mode-track",t.insertBefore(n,t.firstChild)
let o=!1
const place=()=>{const s=[...t.querySelectorAll(".tbn.on")].find((t=>t.offsetParent))
if(!s)return void(e.style.opacity="0")
o||t.classList.add("mode-ind-now")
{const t=getComputedStyle(s)
e.style.setProperty("--tb-c",t.getPropertyValue("--bc").trim()||t.getPropertyValue("--tb-c").trim()||"#2dd4bf")}const a=[...t.querySelectorAll(".tbn")].filter((t=>t.offsetParent))
a.forEach((t=>{const e=t.querySelector(".mlbl")
e&&!e._lw&&e.scrollWidth&&(e._lw=e.scrollWidth,e.style.setProperty("--lw",e._lw+"px"))}))
if(n&&a.length){const t=a[0],e=a[a.length-1],o=3
n.style.transform="translate("+(t.offsetLeft-o)+"px,"+(t.offsetTop-o)+"px)",n.style.width=e.offsetLeft+e.offsetWidth-t.offsetLeft+2*o+"px",n.style.height=t.offsetHeight+2*o+"px",n.style.opacity="1"}const tgt=()=>({x:s.offsetLeft,y:s.offsetTop,w:s.offsetWidth,h:s.offsetHeight}),draw=t=>{e.style.transform="translate("+t.x+"px,"+t.y+"px)",e.style.width=t.w+"px",e.style.height=t.h+"px",e._r=t}
e.style.opacity="1"
if(!o||!e._r||_animOff()){t.classList.add("mode-ind-now"),draw(tgt()),void e.offsetWidth,t.classList.remove("mode-ind-now"),o=!0,e._on=s
return}if(e._on===s)return void(performance.now()<(e._until||0)||(t.classList.add("mode-ind-now"),draw(tgt()),void e.offsetWidth,t.classList.remove("mode-ind-now")))
e._on=s
const i=t.cloneNode(!0)
i.removeAttribute("id"),i.id="mbar",i.classList.add("mb-measure"),i.style.cssText="position:absolute;visibility:hidden;pointer-events:none;left:"+t.offsetLeft+"px;top:"+t.offsetTop+"px;width:"+t.offsetWidth+"px"
t.parentElement.appendChild(i)
const r=i.querySelector("#"+s.id),l=r?{x:r.offsetLeft,y:r.offsetTop,w:r.offsetWidth,h:r.offsetHeight}:tgt()
i.remove()
e._until=performance.now()+300,draw(l)}
new MutationObserver((o=>o.some((o=>o.target!==e&&o.target!==n&&o.target!==t))&&place())).observe(t,{subtree:!0,childList:!0,attributes:!0,attributeFilter:["class","style"]})
const later=t=>{let e=0
return()=>{e||(e=requestAnimationFrame((()=>{e=0,t()})))}}
if("undefined"!=typeof ResizeObserver){const e=new ResizeObserver(later(place))
e.observe(t),t.querySelectorAll(".tbn").forEach((t=>e.observe(t)))}addEventListener("resize",place),requestAnimationFrame(place),window._modeIndPlace=place}const e=document.getElementById("obar")
if(e&&!e._tbFit){const fit=()=>{const t=[...e.querySelectorAll(".tbn")].filter((t=>t.offsetParent))
t.forEach((t=>t.dataset.tip||(t.dataset.tip=t.textContent.replace(/\s+/g," ").trim())))
const n=e.classList.contains("tb-compact")
e.classList.remove("tb-compact")
const o=!optFullNames||t.length&&t.some((e=>e.offsetTop>t[0].offsetTop+4))
o&&e.classList.add("tb-compact"),o!==n&&"function"==typeof _modeIndPlace&&requestAnimationFrame(_modeIndPlace)}
e._tbFit=fit
new MutationObserver((t=>t.some((t=>t.target!==e))&&fit())).observe(e,{subtree:!0,childList:!0,attributes:!0,attributeFilter:["style"]})
{let t=0
"undefined"!=typeof ResizeObserver&&new ResizeObserver((()=>{t||(t=requestAnimationFrame((()=>{t=0,fit()})))})).observe(e.parentElement||document.body)}addEventListener("resize",fit),fit()}}"loading"===document.readyState?document.addEventListener("DOMContentLoaded",(()=>{_tbInit()
_bkmkAutoStart()
_initFeatures()
typeof _tbmWire==="function"&&_tbmWire()})):(_tbInit(),_bkmkAutoStart(),_initFeatures(),typeof _tbmWire==="function"&&_tbmWire())
