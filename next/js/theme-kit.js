/* Themes. Each one lives in next/themes/<id>.css; the build step joins them into css/themes.css and js/themes.js (window._THEMES).
   This file answers everything the app asks about a theme, and runs before the first paint so a theme never flashes in late. */
var THEME_META=window._THEMES||[],_LT_IDS=[],THEME_TAGS={},GR_THEME={}
window.__THEME_T={};window.__THEME_IDS=[]
function _themeIndex(){_LT_IDS.length=0;__THEME_IDS.length=0;for(var k in THEME_TAGS)delete THEME_TAGS[k]
THEME_META.forEach((function(e){__THEME_T[e.id]=e.c;__THEME_IDS.push(e.id);e.light&&_LT_IDS.push(e.id);e.gr&&(GR_THEME[e.id]=e.gr);(e.tags||[]).forEach((function(t){(THEME_TAGS[t]=THEME_TAGS[t]||[]).push(e.id)}))}))}

/* ---- themes people made here ---- Saved in this browser and added after the built-in ones. They can come from someone else's code or file,
   so everything is checked: colours must be plain hex, the rest is short text that is escaped wherever it is shown. */
var _MY_N=["--color-background-primary","--color-background-secondary","--color-background-info","--color-background-success","--color-background-danger","--color-text-primary","--color-text-secondary","--color-text-tertiary","--color-text-info","--color-text-success","--color-text-danger","--color-border-primary","--color-border-secondary","--color-border-tertiary","--color-border-info"]
var _MY_R={square:["0px","0px","0px"],soft:["12px","8px",""],round:["24px","16px","999px"]},_MY_X={dots:["radial-gradient(circle,#L 1px,transparent 1.4px)","14px 14px"],lines:["repeating-linear-gradient(45deg,#L 0 1px,transparent 1px 12px)","auto"],grid:["linear-gradient(#L 1px,transparent 1px),linear-gradient(90deg,#L 1px,transparent 1px)","22px 22px"]}
function _myLum(h){for(var s=0,w=[.2126,.7152,.0722],i=0;i<3;i++){var v=parseInt(h.substr(1+2*i,2),16)/255;s+=w[i]*(v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4))}return s}
function _myClean(e){if(!e||"object"!=typeof e||!Array.isArray(e.c)||15!==e.c.length||!e.c.every((function(c){return/^#[0-9a-f]{6}$/i.test(c)})))return null
var t=function(v,n){return String(null==v?"":v).replace(/[\u0000-\u001f\u007f]+/g," ").trim().slice(0,n)},c=e.c.map((function(c){return c.toLowerCase()}))
return{id:/^my[a-z0-9]{4,12}$/.test(e.id)?e.id:"my"+Math.random().toString(36).slice(2,9).padEnd(5,"0"),label:t(e.label,24)||"My theme",desc:t(e.desc,60)||"Made by hand",ic:/^[a-z0-9:_-]{1,40}$/i.test(e.ic||"")?e.ic:"brush",light:_myLum(c[0])>.3?1:0,c:c,r:_MY_R[e.r]?e.r:"soft",x:_MY_X[e.x]?e.x:"none",mine:1}}
function _myShape(e){var r=_MY_R[e.r],x=_MY_X[e.x],o={"--pk-r":r[0],"--pk-rs":r[1]};r[2]&&(o["--pk-rb"]=r[2]);x&&(o["--pk-tex"]=x[0].replace(/#L/g,e.c[11]+"40"),o["--pk-tsz"]=x[1]);return o}
function _myCss(e,id){var p=_myShape(e),b=function(o){return Object.keys(o).map((function(k){return"  "+k+": "+o[k]})).join(";\n")},c={};_MY_N.forEach((function(n,i){c[n]=e.c[i]}))
return"/* colours */\n:root[data-theme="+id+"]{\n"+b(c)+"\n}\n\n/* theme personality: corners, edges and texture, when that setting is on */\nhtml.th-pers[data-theme="+id+"]{\n"+b(p)+"\n}\n"+(p["--pk-rb"]?"html.th-pers[data-theme="+id+"] :is(.btn,.tbn,.sdrop-btn){\n  border-radius: var(--pk-rb)\n}\n":"")}
function _myAll(){return THEME_META.filter((function(e){return e.mine}))}
/* put the list in place (and save it): metadata, colours and the style tag */
function _mySet(l,save){for(var i=THEME_META.length;i--;)THEME_META[i].mine&&(delete __THEME_T[THEME_META[i].id],THEME_META.splice(i,1));l.forEach((function(e){THEME_META.push(e)}));_themeIndex()
var s=document.getElementById("my-themes");s||(s=document.createElement("style"),s.id="my-themes",document.head.appendChild(s));s.textContent=l.map((function(e){return _myCss(e,e.id)})).join("")
save&&_lsPut("snomnom_themes_mine",l.length?JSON.stringify(l.map((function(e){return{id:e.id,label:e.label,desc:e.desc,ic:e.ic,c:e.c,r:e.r,x:e.x}}))):null)}
_themeIndex();(function(){try{var l=JSON.parse(localStorage.getItem("snomnom_themes_mine")||"[]");Array.isArray(l)&&l.length&&_mySet(l.slice(0,40).map(_myClean).filter(Boolean))}catch(e){}})()
