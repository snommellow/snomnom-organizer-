/* SHARED: motion. One named motion for each kind of surface, made from the three lengths (_DUR) and five curves (_EZ) in core.js.
   _mo(el, name, way, opt) plays one: way is "in" or "out" (or a number for "tab": 1 forward, -1 back). It moves only translate, scale and opacity (the parts of a transform that add to one already set, so a centred dialog stays centred),
   with the browser's own animations, and always gives back something with .finished and .cancel(), so callers never wait on motion:
   do the work first, let the motion follow. When motion is off, .finished is already done.
     dialog  Settings, Help, Log, File, Bookmarks and confirm boxes      menu   Sort, Filter, tag popups, dropdowns
     fade    the dark layer behind a dialog
     side    Recall, Scan, Fetch, Sheet, Workspace                        layer  the full-screen layer (rise: its content)
     tab     the page under a tab or switch                               row    a table row coming or going
     toast   a toast                                                      mark   a tint behind a row whose score or check changed
     goal    a target bar reaching its goal (land: the number)            press  a button press
   _moMove(el, dx, dy)   slides an element from where it was (rows that change place)
   _moList(els, name)    plays "in" on the elements on screen, up to 12 in turn; skipped when the table draws more than 60 rows
   _moValue(bar, a, b)   a bar from a to b (0 to 1, scaleX)      _moRoll(el, up)   digits roll in
   _moSpring(el, x, y, vx, vy)   lets go of a dragged element, keeping the speed of the hand
   _moKeep(box, sel, key, change)  a list redrawn in place: entries glide, new ones come in;  _moGone(el, then)  an entry fades out, then then()
   _layFlipSnap() / _layFlipPlay(s)  around a layout switch: toolbar buttons glide, new ones come in, the table settles
   _moMark(row, fam)     the mark tint over a table row, in its family colour (--fam-ck, --fam-sc), on the next frame; only rows on screen, 6 at most
   Phones: a panel follows the finger down from its header and closes past a third of its height or on a quick flick (_moSheet).
   Motion is off with Disable animations or the system reduce-motion preference (_animOff), always.
   Adaptive, with no setting: while something moves, frames are watched. When many come late the page steps down to light motion
   (no stagger, no spring), then to fades only, and steps back up once frames are steady again or after a quiet spell. _moLevel() says which. */
const _MO={
 dialog:{in:["base","out",[{opacity:0,translate:"0 6px",scale:".97"},{opacity:1,translate:"0 0",scale:"1"}]],out:["fast","in",[{opacity:1,translate:"0 0",scale:"1"},{opacity:0,translate:"0 4px",scale:".98"}]]},
 menu:{in:["fast","out",[{opacity:0,scale:".95"},{opacity:1,scale:"1"}]],out:["fast","in",[{opacity:1,scale:"1"},{opacity:0,scale:".97"}]]},
 side:{in:["slow","glide",[{translate:"calc(100% + 16px) 0"},{translate:"0 0"}]],out:["base","in",[{translate:"0 0"},{translate:"calc(100% + 16px) 0"}]]},
 layer:{in:["slow","soft",[{opacity:0},{opacity:1}]],out:["base","in",[{opacity:1},{opacity:0}]]},
 fade:{in:["base","out",[{opacity:0},{opacity:1}]],out:["fast","in",[{opacity:1},{opacity:0}]]},
 rise:{in:["slow","soft",[{translate:"0 10px"},{translate:"0 0"}]]},
 tab:{in:["fast","out",d=>[{opacity:0,translate:6*d+"px 0"},{opacity:1,translate:"0 0"}]]},
 row:{in:["base","out",[{opacity:0,translate:"0 -8px"},{opacity:1,translate:"0 0"}]],out:["fast","in",[{opacity:1,translate:"0 0"},{opacity:0,translate:"-14px 0"}]]},
 toast:{in:["slow","glide",[{opacity:0,translate:"0 12px"},{opacity:1,translate:"0 0"}]],out:["base","in",[{opacity:1,translate:"0 0"},{opacity:0,translate:"14px 0"}]]},
 mark:{in:[480,"out",[{opacity:.4},{opacity:0}]]},
 goal:{in:["slow","out",[{scale:"1"},{scale:"1.05 1.8"},{scale:"1"}]]},
 land:{in:["slow","out",[{scale:"1.25"},{scale:"1"}]]},
 press:{in:["fast","out",[{scale:".94"},{scale:"1"}]]}
};
const _MO_NONE={finished:Promise.resolve(),cancel(){},none:1};
let _moLv=0,_moRun=0,_moRaf=0,_moLast=0,_moF=[],_moQuiet=0;
function _moLevel(){return _moLv}
/* fades only: keep the opacity of each step, drop the movement; a motion with no fade in it becomes a short one */
function _moFade(K){return K.some((k=>"opacity"in k))?K.map((k=>"opacity"in k?{opacity:k.opacity}:{})):null}
function _moPlay(el,K,dur,ez,o){if(!el||!el.animate||_animOff())return _MO_NONE;o=o||{};if(2===_moLv&&!(K=_moFade(K)))return _MO_NONE;const k=o.key||"m";el._moA=el._moA||{};el._moA[k]&&el._moA[k].cancel();let a;try{a=el.animate(K,{duration:"number"==typeof dur?dur:_DUR[dur],easing:_EZ[ez]||ez,delay:_moLv?0:o.delay||0,fill:o.fill||"none"})}catch(e){return _MO_NONE}el._moA[k]=a,_moWatch(a);const off=()=>{el._moA&&el._moA[k]===a&&delete el._moA[k]};a.finished.then(off,off);return a}
function _mo(el,name,way,o){const m=_MO[name];if(!m)return _MO_NONE;const t=m["number"==typeof way?"in":way||"in"];if(!t)return _MO_NONE;const K="function"==typeof t[2]?t[2]("number"==typeof way?way:1):t[2];return _moPlay(el,K,t[0],t[1],Object.assign({key:name,fill:"out"===way?"forwards":"none"},o))}
function _moMove(el,dx,dy){if(!dx&&!dy)return _MO_NONE;return _moPlay(el,[{translate:(dx||0)+"px "+(dy||0)+"px"},{translate:"0 0"}],"slow","glide",{key:"move"})}
function _moMany(){const t=document.getElementById("mtb");return!!t&&t.childElementCount>60}
function _moList(els,name){if(_animOff()||_moMany())return;const h=innerHeight;let i=0;[...els].map((e=>[e,e.getBoundingClientRect()])).forEach((([e,r])=>{r.bottom<0||r.top>h||i>=12||_mo(e,name||"row","in",{delay:30*i++})}))}
function _moValue(bar,a,b){return _moPlay(bar,[{transform:"scaleX("+a+")"},{transform:"scaleX("+b+")"}],"slow","soft",{key:"value"})}
function _moRoll(el,up){return _moPlay(el,[{opacity:0,translate:"0 "+(up?70:-70)+"%"},{opacity:1,translate:"0 0"}],"slow","soft",{key:"roll"})}
function _moSpring(el,x,y,vx,vy){if(!el||_animOff())return _MO_NONE;if(_moLv)return _moPlay(el,[{translate:x+"px "+y+"px"},{translate:"0 0"}],"slow","glide",{key:"spring"});const m=1500,c=n=>Math.max(-m,Math.min(m,n||0)),F=[];vx=c(vx),vy=c(vy);for(let i=0;i<60;i++){for(let j=0;j<4;j++){const d=1/240;vx+=(-420*x-30*vx)*d,vy+=(-420*y-30*vy)*d,x+=vx*d,y+=vy*d}F.push({translate:x+"px "+y+"px"});if(Math.abs(x)+Math.abs(y)<.3&&Math.abs(vx)+Math.abs(vy)<8)break}F.push({translate:"0 0"});return _moPlay(el,F,16.7*F.length,"linear",{key:"spring"})}
/* frames are only watched while something moves, 20 at a time */
function _moWatch(a){_moRun++;const done=()=>{_moRun=Math.max(0,_moRun-1),_moQuiet=performance.now()};a.finished.then(done,done);_moRaf||(_moLast=0,_moRaf=requestAnimationFrame(_moTick))}
function _moTick(t){_moLast&&_moF.push(t-_moLast),_moLast=t;if(_moF.length>=20){const l=_moF.filter((x=>x>25)).length/_moF.length;_moF=[],_moSet(l>.3?_moLv+1:l<.05?_moLv-1:_moLv)}_moRaf=_moRun?requestAnimationFrame(_moTick):(_moF=[],0)}
function _moSet(n){n=Math.max(0,Math.min(2,n));if(n===_moLv)return;_moLv=n;const r=document.documentElement;r.classList.toggle("mo-l1",1===n),r.classList.toggle("mo-l2",2===n)}
/* after a quiet half minute with nothing moving, try one step more motion again */
setInterval((()=>{_moLv&&!_moRun&&performance.now()-_moQuiet>3e4&&(_moQuiet=performance.now(),_moSet(_moLv-1))}),1e4);
/* press: the release plays from .94 back to full size; one listener for the whole page */
const _MO_PRESS=".btn,.tbn,.pt,.fchip,.hpx-b";let _moPrs=null;
document.addEventListener("pointerdown",(e=>{const b=e.target.closest&&e.target.closest(_MO_PRESS);_moPrs=b&&!b.disabled&&!b.classList.contains("pill")?b:null}),{passive:!0,capture:!0});
document.addEventListener("pointerup",(e=>{const b=_moPrs;_moPrs=null;b&&b.isConnected&&"win95"!==document.documentElement.dataset.theme&&_mo(b,"press","in")}),{passive:!0,capture:!0});

/* mark: a layer laid over the row from outside the table (the row itself is never touched, so it is kept on the next redraw), faded by opacity */
/* marks wait for the next frame: every row is measured there in one go (not in the middle of the click that changed it), then the layers go in */
let _moMkQ=null;
function _moMark(tr,fam){if(!tr||_animOff())return _MO_NONE;if(!_moMkQ){_moMkQ=new Map;requestAnimationFrame(_moMkRun)}_moMkQ.set(tr,fam||"ck");return _MO_NONE}
function _moMkRun(){const q=_moMkQ;_moMkQ=null;if(_animOff())return;const L=[];for(const[tr,fam]of q){if(L.length>5)break;if(!tr.isConnected)continue;const r=tr.getBoundingClientRect(),w=tr.closest(".tw-inner"),c=w?w.getBoundingClientRect():r,x0=Math.max(r.left,c.left),x1=Math.min(r.right,c.right);r.height&&x1>x0&&r.bottom>0&&r.top<innerHeight&&L.push([fam,x0+scrollX,r.top+scrollY,x1-x0,r.height])}
 L.forEach((([fam,x,y,w,h])=>{const m=document.createElement("div");m.className="mo-mark",m.setAttribute("aria-hidden","true"),m.style.cssText="--mk:var(--fam-"+fam+");left:"+x+"px;top:"+y+"px;width:"+w+"px;height:"+h+"px",document.body.appendChild(m);const a=_mo(m,"mark","in",{fill:"forwards"}),z=()=>m.remove();a.none?z():a.finished.then(z,z)}))}
/* a list redrawn in place (bookmarks, the log): entries that stay glide from where they were, new ones come in like a row.
   Only entries on screen move; a list that was not showing (just opened) appears at once. key(el) names an entry across the redraw. */
function _moKeep(box,sel,key,change,o){if(!box||_animOff()||!box.getClientRects().length)return change();o=o||{};const A=new Map;box.querySelectorAll(sel).forEach((e=>{const k=key(e),r=k!=null&&e.getBoundingClientRect();r&&r.height&&A.set(k,r)}));const v=change();if(!A.size)return v;const H=innerHeight;
 [...box.querySelectorAll(sel)].map((e=>{const k=key(e),r=e.getBoundingClientRect();return[e,k!=null?A.get(k):null,r]})).forEach((([e,a,r])=>{if(!r.height||r.bottom<0||r.top>H)return;a?_moMove(e,a.left-r.left,a.top-r.top):o.noIn||_mo(e,"row","in")}));return v}
/* an entry leaving a list fades out first, then the list is redrawn */
function _moGone(el,then){if(!el||_animOff()||!el.getClientRects().length)return void then();const a=_mo(el,"row","out");a.none?then():a.finished.then(then,then)}
/* layout switch: the toolbar buttons glide to their new places, new ones come in like a menu, the table's footer glides and the table settles in.
   Measured once before and once after; rows inside the table are not touched, so it costs the same at any length. */
const _LAY_B="#obar .tbn,#mbar .tbn";
function _layFlipSnap(){if(_animOff())return null;const B=new Map;document.querySelectorAll(_LAY_B).forEach((b=>{const r=b.getBoundingClientRect();r.width&&B.set(b,r)}));return{B:B,t:"function"==typeof _twGlideSnap?_twGlideSnap():null}}
function _layFlipPlay(s){if(!s||_animOff())return;const L=[];document.querySelectorAll(_LAY_B).forEach((b=>{const r=b.getBoundingClientRect();r.width&&L.push([b,s.B.get(b),r])}));
 L.forEach((([b,o,r])=>{o?_moMove(b,o.left-r.left,o.top-r.top):_mo(b,"menu","in")}));s.t&&_twGlidePlay(s.t);const t=document.getElementById("mt");t&&_moPlay(t,[{opacity:.35},{opacity:1}],"base","out",{key:"lay"})}
/* sheet: on a phone a panel follows the finger 1:1 from its header (not its buttons, fields or tabs). Let go past a third of its height,
   or with a quick flick down, and it carries on down and its own close button closes it (with no second motion); otherwise it glides back. */
const _MO_SHEET_NO="button,input,select,textarea,a,label,.stabs,.hsrch,.sdrop,[data-nodrag]";
document.addEventListener("pointerdown",(e=>{if("touch"!==e.pointerType||!e.isPrimary||_animOff()||!matchMedia("(max-width:600px)").matches)return;const h=e.target.closest&&e.target.closest(".pnl .hhead");if(!h||e.target.closest(_MO_SHEET_NO))return;const el=h.closest(".pnl"),x=el&&el.querySelector(".hclose");x&&_moSheet(el,x,e)}),{passive:!0});
function _moSheet(el,x,e){const y0=e.clientY,id=e.pointerId;let y=0,on=0,vy=0,t=e.timeStamp,ly=y0;el._moSh&&(el._moSh.cancel(),el._moSh=null);
 const mv=e=>{if(e.pointerId!==id)return;const d=e.clientY-y0;if(!on){if(Math.abs(d)<6)return;on=1}const dt=Math.max(1,e.timeStamp-t)/1e3;vy=.7*((e.clientY-ly)/dt)+.3*vy,t=e.timeStamp,ly=e.clientY;y=d>0?d:d/4;el.style.translate="0 "+y.toFixed(1)+"px"},
 up=e=>{if(e.pointerId!==id)return;off();if(!on)return;el.style.translate="";e.timeStamp-t>90&&(vy=0);const H=el.offsetHeight+el.getBoundingClientRect().top;
  if("pointerup"===e.type&&y>0&&(y>el.offsetHeight/3||vy>900&&y>24)){const a=_moPlay(el,[{translate:"0 "+y+"px"},{translate:"0 "+H+"px"}],"base","in",{key:"sheet",fill:"forwards"});el._moSh=a;const shut=()=>{el._moSw=1;try{x.click()}finally{el._moSw=0}el._moSh===a&&(el._moSh=null);const back=()=>{a.cancel();el.getClientRects().length&&getComputedStyle(el).display!=="none"&&_moPlay(el,[{translate:"0 "+H+"px"},{translate:"0 0"}],"slow","glide",{key:"sheet"})};requestAnimationFrame(back)};a.none?shut():a.finished.then(shut,(()=>{}))}
  else y&&_moPlay(el,[{translate:"0 "+y+"px"},{translate:"0 0"}],"slow","glide",{key:"sheet"})},
 off=()=>{removeEventListener("pointermove",mv),removeEventListener("pointerup",up),removeEventListener("pointercancel",up)};
 addEventListener("pointermove",mv,{passive:!0}),addEventListener("pointerup",up),addEventListener("pointercancel",up)}
