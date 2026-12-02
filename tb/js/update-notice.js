/* 4.0: a notice when a new version is up. The page asks the site only for the file's tag (a few bytes, not the page), when you come back to the tab and every 20 minutes. Off until you turn it on in Behavior. */
let updNotice="1"===_lsGet("snomnom_upd_notice");function updNoticeToggle(v){updNotice=!!v;_lsPut("snomnom_upd_notice",updNotice?"1":"0");updNotice&&_updCheck()}
let _updTag=null,_updShown=0,_updLast=0;
async function _updTagNow(){if(!/^https?:$/.test(location.protocol)||!1===navigator.onLine)return null;try{const r=await fetch(location.pathname,{method:"HEAD",cache:"no-store"});return r.ok&&(r.headers.get("etag")||r.headers.get("last-modified"))||null}catch(e){return null}}
async function _updCheck(){if(!updNotice||_updShown||Date.now()-_updLast<6e4)return;_updLast=Date.now();const t=await _updTagNow();if(!t)return;if(null===_updTag)return void(_updTag=t);t!==_updTag&&(_updShown=1,_actToast("A new version is ready.","i","Reload",(()=>location.reload())))}
/* at the start: remember which version this is, then check now and then */
_updTagNow().then((t=>{_updTag=t}));setInterval(_updCheck,12e5);document.addEventListener("visibilitychange",(()=>"visible"===document.visibilityState&&_updCheck()));addEventListener("online",_updCheck);
