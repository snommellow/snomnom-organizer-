/* How many people use and favorite each theme. The relay adds them up. Only the theme's name and "view", "fav" or "unfav" is sent.
   A theme counts as viewed when you switch to it, once a day at most. Your own themes are never sent. When the counts can't be
   reached nothing is shown, and it waits an hour before asking again. */
const _TCN_URL=_OLK_URL.replace(/level\/$/,"themes"),_TCN_EYE='<svg viewBox="0 0 24 24" fill="none"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/></svg>'
let _tcn=_lsJson("snomnom_theme_counts",null),_tcnT=0,_tcnQ=Promise.resolve();_tcn&&"object"==typeof _tcn||(_tcn={at:0,off:0,c:null})
const _tcnKeep=()=>_lsPut("snomnom_theme_counts",JSON.stringify(_tcn)),_tcnOff=()=>Date.now()-(_tcn.off||0)<36e5,_tcnPriv=()=>!0===navigator.globalPrivacyControl||"1"===navigator.doNotTrack
const _tcnNum=n=>n<1e3?String(n):n<1e6?(n/1e3).toFixed(n<1e4?1:0).replace(/\.0$/,"")+"k":(n/1e6).toFixed(1).replace(/\.0$/,"")+"m"
/* one request at a time */
function _tcnAsk(body){const go=async()=>{if(_tcnOff())return null;const ac=new AbortController,t=setTimeout((()=>ac.abort()),8e3);try{const r=await fetch(_TCN_URL,body?{method:"POST",body:JSON.stringify(body),signal:ac.signal}:{signal:ac.signal});if(429===r.status)return null;if(!r.ok)throw 0;return await r.json()}catch(e){_tcn.off=Date.now(),_tcnKeep();return null}finally{clearTimeout(t)}};return _tcnQ=_tcnQ.then(go,go)}
async function _tcnGet(){if(_tcn.c&&Date.now()-_tcn.at<3e4)return!0;const r=await _tcnAsk();if(!r||!r.counts)return!1;const c={};Object.entries(r.counts).forEach((([k,v])=>{Array.isArray(v)&&(c[k]=[+v[0]||0,+v[1]||0])}));_tcn.c=c,_tcn.at=Date.now(),_tcnKeep(),_tcnPaint();return!0}
async function _tcnSend(id,what){const r=await _tcnAsk({id,do:what});if(!r||!Array.isArray(r.count))return!1;_tcn.c&&(_tcn.c[id]=[+r.count[0]||0,+r.count[1]||0],_tcnKeep(),_tcnPaint());return!0}
const _tcnBuiltIn=id=>{const e=_glyById(id);return!!e&&!e.mine}
async function _tcnView(id){if(_tcnPriv()||!_tcnBuiltIn(id))return;const s=_lsJson("snomnom_theme_viewed",null)||{},d=(new Date).toDateString();if(s[id]===d)return;Object.keys(s).forEach((k=>s[k]!==d&&delete s[k]));s[id]=d,_lsPut("snomnom_theme_viewed",JSON.stringify(s));await _tcnSend(id,"view")}
/* send what changed since the last time, so favorites from before, or from while it was offline, catch up once */
let _tcnBusy=0,_tcnMore=0
async function _tcnFavs(){if(_tcnPriv())return;if(_tcnBusy)return void(_tcnMore=1);_tcnBusy=1;try{do{_tcnMore=0;let s=_lsJson("snomnom_theme_favs_sent",[]);Array.isArray(s)||(s=[]);const f=_glyFav.filter(_tcnBuiltIn),todo=[...f.filter((e=>!s.includes(e))).map((e=>[e,"fav"])),...s.filter((e=>!f.includes(e)&&_tcnBuiltIn(e))).map((e=>[e,"unfav"]))];for(const[id,w]of todo){if(!await _tcnSend(id,w))return;s="fav"===w?[...s,id]:s.filter((e=>e!==id)),_lsPut("snomnom_theme_favs_sent",s.length?JSON.stringify(s):null)}}while(_tcnMore)}finally{_tcnBusy=0}}
function _tcnHtml(e){if(e.mine||!_tcn.c||_tcnOff())return"";const[v,f]=_tcn.c[e.id]||[0,0];return'<span aria-label="'+v+(1===v?" view":" views")+'">'+_TCN_EYE+_tcnNum(v)+'</span><span aria-label="'+f+(1===f?" favorite":" favorites")+'"><svg viewBox="0 0 24 24" fill="none">'+_GLY_STAR+"</svg>"+_tcnNum(f)+"</span>"}
const _tcnNote=()=>_tcn.c&&!_tcnOff()?"Views and favorites from everyone. No names are sent.":""
function _tcnPaint(){document.querySelectorAll("#thg-grid .tt").forEach((t=>{const c=t.querySelector(".tt-c"),e=_glyById(t.dataset.theme),h=e?_tcnHtml(e):"";c&&c._h!==h&&(c.innerHTML=h,c._h=h)}));const n=document.querySelector("#thm-ft>span");n&&!_mkD&&document.getElementById("thg-grid")&&(n.textContent=_tcnNote())}
/* live while the gallery is open and on screen: a fresh look every minute */
async function _tcnLive(){clearTimeout(_tcnT);const p=document.getElementById("thmpop");if(!p||"none"===p.style.display)return;document.hidden||await _tcnGet()&&await _tcnFavs();_tcnOff()?_tcnPaint():_tcnT=setTimeout(_tcnLive,6e4)}
