/* ICON MOTION: what each toolbar and paste box icon does. One entry per button id, and no two move alike.
   on  = plays on hover, on a tap, and when the button turns on
   off = plays when an Optional button turns off
   p   = the same drawing cut into parts that can move on their own. Only for icons drawn as one piece elsewhere.
   alt = used when the button shows another icon (Layouts)
   Loaded before app.js, which leaves these buttons out of its own hover motion (_imHas). Colours and the fill are in css/icon-motion.css. */
(function(){
const P=(...d)=>d.map(x=>x[0]==='<'?x:'<path d="'+x+'"/>').join('');
/* t: move parts i through the steps f in d ms.  draw: draw a line in (rev 1: pull it back and out again, rev 2: rub it out, then return) */
const t=(i,f,d,o)=>Object.assign({i:[].concat(i),f,d},o||{}),draw=(i,d,delay,rev)=>({i:[].concat(i),draw:1,d,delay:delay||0,rev});
const O='cubic-bezier(.2,.8,.3,1)',B='cubic-bezier(.34,1.56,.64,1)',S='cubic-bezier(.4,0,.2,1)';
const IM={
/* Region: the globe turns once on its axis */
'oRg':{
 on:[t([0,1,2],['scaleX(1)','scaleX(-1)','scaleX(1)'],520,{e:S})],off:[t([0,1,2],['skewY(0deg)','scaleX(.15) skewY(12deg)','skewY(0deg)'],300,{e:S})]},
/* Players: a second player walks in and the first one nods */
'oPl':{
 on:[t([2,3],[{transform:'translateX(7px)',opacity:0},{transform:'translateX(3px) translateY(-1.5px)',opacity:1},{transform:'none',opacity:1}],380,{e:O}),t(1,['none','translateY(2px)','none'],260,{delay:260})],
 off:[t([2,3],[{transform:'none',opacity:1},{transform:'translateX(6px)',opacity:0},{transform:'none',opacity:1}],360,{e:S})]},
/* Duration: the button clicks down and the hand runs a full lap */
'oDr':{
 on:[t([1,2],['none','translateY(2px)','none'],200),t(3,['rotate(0deg)','rotate(360deg)'],520,{o:'12px 13px',e:O,delay:90})],
 off:[t([1,2],['none','translateY(2px)','none'],180),t(3,['rotate(0deg)','rotate(-110deg)','rotate(0deg)'],340,{o:'12px 13px',e:S})]},
/* Genre: the tag swings from its hole */
'oGr':{
 on:[t([0,1],['rotate(0deg)','rotate(-26deg)','rotate(17deg)','rotate(-8deg)','rotate(0deg)'],560,{o:'7px 7px',e:S})],
 off:[t([0,1],['none','rotate(45deg) scaleY(.15)','none'],320,{o:'7px 7px',e:S})]},
/* Link: the two halves fly together, click, and the bar locks them */
'oLk':{
 on:[t(1,['translate(5px,-5px) rotate(25deg)','translate(-1.2px,1.2px)','none'],360,{o:'15px 9px',e:O}),t(2,['translate(-5px,5px) rotate(25deg)','translate(1.2px,-1.2px)','none'],360,{o:'9px 15px',e:O}),draw(0,200,230)],
 off:[draw(0,360,0,2),t(1,['none','translate(3.5px,-3.5px) rotate(14deg)','none'],380,{o:'15px 9px',e:S}),t(2,['none','translate(-3.5px,3.5px) rotate(14deg)','none'],380,{o:'9px 15px',e:S})]},
/* Note: three lines get written, one after another, and the page leans into it */
'oNt':{
 on:[draw(1,170,40),draw(2,170,190),draw(3,150,340),t([0,1,2,3],['rotate(0deg)','rotate(-5deg)','rotate(4deg)','rotate(0deg)'],500,{e:S})],
 off:[draw(3,300,0,2),draw(2,300,70,2),draw(1,300,140,2)]},
/* Emote: it tips its head, winks and grins */
'oIc':{
 p:P('<circle cx="12" cy="12" r="9"/>','M9 10h.01','M15 10h.01','M9.500 15a3.500 3.500 0 0 0 5 0'),
 on:[t([0,1,2,3],['rotate(0deg)','rotate(14deg)','rotate(0deg)'],460,{e:S}),t(2,['none','translateX(-1.5px) scaleX(1.02)','none'],10),{i:[2],op:[1,0,0,1],d:360,delay:60},t(3,['none','translateY(-2px) scale(1.45)','none'],460,{o:'12px 15px',e:S})],
 off:[{i:[1,2],op:[1,.1,1],d:320},t(3,['none','scaleY(.1)','none'],320,{o:'12px 15.5px',e:S})]},
/* Translate: the two letters trade places */
'oTr':{
 on:[t([0,1,2],['translate(9px,7px)','translate(6px,-1px)','none'],440,{e:O}),t([3,4],['translate(-9px,-7px)','translate(-6px,1px)','none'],440,{e:O})],
 off:[t([0,1,2],['none','translateY(4px)','none'],320,{e:S}),t([3,4],['none','translateY(-5px)','none'],320,{e:S})]},
/* Feedback: the bubble pops up from its tail, then the words come in */
'oFb':{
 p:P('M8 9h8','M8 13h6','M18 4a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-5l-5 3v-3h-2a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3z'),
 on:[t([0,1,2],['scale(.35)','scale(1.1)','none'],320,{o:'8px 21px',e:O}),draw(0,150,200),draw(1,130,310)],
 off:[t([0,1,2],['none','scale(.45) rotate(-10deg)','none'],340,{o:'8px 21px',e:S})]},
/* Progress: a heartbeat runs across */
'oPg':{
 on:[draw(0,520,0)],off:[t(0,['none','scaleY(.03)','scaleY(.03)','none'],420,{e:S})]},
/* Checkmark: the tick is struck and the box takes the hit */
'oCk':{
 p:P('M9 11l3 3 8-8','M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9'),
 on:[draw(0,220,60),t(1,['none','none','scale(.84)','none'],380,{e:O})],
 off:[{i:[0],f:[{transform:'none',opacity:1},{transform:'translateY(8px) rotate(25deg)',opacity:0},{transform:'none',opacity:0},{transform:'none',opacity:1}],d:400,e:S}]},
/* Rank: the bars climb one by one */
'oRk':{
 on:[t(2,['scaleY(.05)','scaleY(1.15)','none'],280,{o:'6px 20px',e:O}),t(0,['scaleY(.05)','scaleY(1.12)','none'],300,{o:'18px 20px',e:O,delay:90}),t(1,['scaleY(.05)','scaleY(1.08)','none'],320,{o:'12px 20px',e:O,delay:180})],
 off:[t(2,['none','rotate(28deg)','none'],320,{o:'6px 20px',e:S}),t(1,['none','rotate(28deg)','none'],320,{o:'12px 20px',e:S,delay:50}),t(0,['none','rotate(28deg)','none'],320,{o:'18px 20px',e:S,delay:100})]},
/* Score: the needle sweeps up from zero and quivers */
'oSc':{
 on:[t(0,['rotate(-150deg)','rotate(22deg)','rotate(-9deg)','rotate(0deg)'],540,{o:'12px 14px',e:O})],
 off:[t(0,['rotate(0deg)','rotate(-150deg)','rotate(0deg)'],420,{o:'12px 14px',e:S})]},
/* Folders: the folder leans open and shuts with a bounce */
'oFd':{
 p:P('M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.900a2 2 0 0 1-1.690-.9L9.600 3.900A2 2 0 0 0 7.930 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z'),
 on:[t(0,['none','skewX(-16deg) scaleY(.78)','skewX(5deg) scaleY(1.06)','none'],460,{o:'12px 20px',e:S})],
 off:[t(0,['none','scaleY(.25)','none'],320,{o:'12px 20px',e:S})]},
/* Hide stage: the eye blinks shut and the slash cuts across */
'oHd':{
 p:P('M10.600 10.600a2 2 0 0 0 2.800 2.800','M16.700 16.700A8.700 8.700 0 0 1 12 18c-3.600 0-6.600-2-9-6 1.300-2.100 2.700-3.700 4.300-4.700m2.900-1.100A9 9 0 0 1 12 6c3.600 0 6.600 2 9 6-.7 1.100-1.400 2.100-2.100 2.900','M3 3l18 18'),
 on:[t([0,1],['none','scaleY(.08)','none'],360,{e:S}),draw(2,240,160)],
 off:[draw(2,440,0,2),t([0,1],['none','scale(1.18)','none'],380,{e:S})]},
/* Hide empty: the tag fades out behind the slash, then settles */
'oHideEmpty':{
 p:P('M7.800 7.800a1 1 0 0 0 1.400 1.400','M4.900 4.900A3 3 0 0 0 4 7v4.200a3 3 0 0 0 .9 2.100l7.700 7.700a2.400 2.400 0 0 0 3.400 0l.6-.6m2.300-2.300l2.100-2.100a2.400 2.400 0 0 0 0-3.400l-7.700-7.700A3 3 0 0 0 11.200 4H9','M3 3l18 18'),
 on:[{i:[0,1],op:[1,.08,.08,1],d:520},t(2,['translate(-14px,-14px)','translate(1px,1px)','none'],320,{e:O})],
 off:[t(2,[{transform:'none',opacity:1},{transform:'translate(10px,10px)',opacity:0},{transform:'none',opacity:1}],400,{e:S}),t([0,1],['none','rotate(-9deg)','rotate(8deg)','rotate(-4deg)','none'],400,{e:S})]},
/* Normal: rows deal in from the left, each bullet popping first */
'bN':{
 p:P('M9 6h11','M9 12h11','M9 18h11','<circle cx="4.500" cy="6" r="1"/>','<circle cx="4.500" cy="12" r="1"/>','<circle cx="4.500" cy="18" r="1"/>'),
 on:[0,1,2].flatMap(n=>[t(3+n,['scale(0)','scale(1.7)','none'],240,{o:'4.500px '+(6+6*n)+'px',e:O,delay:n*80}),t(n,[{transform:'translateX(-5px)',opacity:0},{transform:'none',opacity:1}],240,{e:O,delay:60+n*80})])},
/* Extend: the lower card slides out from behind the top one */
'bX':{
 p:P('<rect x="3" y="3.500" width="18" height="7.500" rx="2"/>','<rect x="3" y="13" width="18" height="7.500" rx="2"/>'),
 on:[t(1,[{transform:'translateY(-9.500px)',opacity:0},{transform:'translateY(1.500px)',opacity:1},{transform:'none',opacity:1}],380,{e:O}),t(0,['none','translateY(-1px)','none'],380,{e:S})]},
/* Select: the pointer taps and sparks fly off the spot */
'bS':{
 on:[t(4,['translate(5px,5px)','translate(-1.500px,-1.500px)','none'],320,{e:O}),t([0,1,2,3],[{transform:'scale(.3)',opacity:0},{transform:'scale(.3)',opacity:0},{transform:'scale(1.25)',opacity:1},{transform:'none',opacity:1}],440,{o:'9px 9px',e:O})]},
/* Edit: the pencil scribbles */
'bE':{
 p:P('M4 20l1.500-5L16 4.500a2 2 0 0 1 3 0 2 2 0 0 1 0 3L8.500 18z','M14 6.500l3 3'),
 on:[t([0,1],['none','translate(1px,-1px) rotate(-9deg)','translate(3px,0) rotate(5deg)','translate(4px,-1px) rotate(-8deg)','translate(5px,0) rotate(4deg)','none'],560,{o:'4px 20px',e:S})]},
/* Order: the top and bottom lines swap into order while the arrow climbs */
'bR':{
 p:P('M4 6h7','M4 12h7','M4 18h9','M15 9l3-3 3 3','M18 6v12'),
 on:[t(0,['translateY(12px)','none'],420,{e:S}),t(2,['translateY(-12px)','none'],420,{e:S}),t([3,4],['translateY(4px)','translateY(-2px)','none'],420,{e:O})]},
/* Playlist: the queue rolls up one line and play jumps forward */
'bPl':{
 p:P('M4 6h11','M4 12h11','M4 18h7','<path d="M16 15.500v5l4.500-2.500z" fill="currentColor"/>'),
 on:[t([0,1,2],[{transform:'translateY(6px)',opacity:.2},{transform:'none',opacity:1}],360,{e:O}),t(3,['none','translateX(-2.500px)','translateX(2.500px)','none'],460,{e:S})]},
/* Layouts: the four tiles move round one place */
'prof-drop-btn':{
 on:[t(0,['translateY(11px)','none'],420,{e:S}),t(1,['translateX(-11px)','none'],420,{e:S}),t(3,['translateY(-11px)','none'],420,{e:S}),t(2,['translateX(11px)','none'],420,{e:S})],
 alt:[t('svg',['none','rotate(90deg)','none'],420,{e:S})]},
/* Goals: the arrow flies in and the rings shake */
'golbtn':{
 on:[t([2,3],[{transform:'translate(9px,-9px)',opacity:0},{transform:'translate(-1px,1px)',opacity:1},{transform:'none',opacity:1}],300,{e:O}),t(1,['none','none','scale(1.500)','none'],460,{o:'11px 13px',e:O}),t(0,['none','none','none','scale(1.090)','none'],500,{o:'11px 13px',e:O})]},
/* Timer: the hourglass is turned over and lands */
'timerbtn':{
 on:[t('svg',['rotate(0deg)','rotate(195deg)','rotate(176deg)','rotate(180deg)'],560,{e:O})]},
/* Calculation: keys are tapped one after another and the display answers */
'rwcountbtn':{
 p:P('<rect x="5" y="2" width="14" height="20" rx="2"/>','<rect x="8" y="5" width="8" height="4" rx=".8"/>','M8.500 13h.01','M12 13h.01','M15.500 13h.01','M8.500 16h.01','M12 16h.01','M15.500 16h.01','M8.500 19h.01','M12 19h3.500'),
 on:[...[2,6,4,9].map((p,n)=>({i:[p],op:[1,.05,1],d:170,delay:n*85})),t(1,['none','scaleX(.3)','none'],260,{o:'16px 7px',e:O,delay:340})]},
/* Workspace: the loose block drops in and the stack gives a little */
'wsbtn':{
 on:[t(0,['translate(2px,-9px) rotate(40deg)','translate(-1px,1.500px) rotate(0deg)','none'],360,{o:'17.500px 6.500px',e:S}),t(1,['none','none','translateY(1.300px) scaleY(.94)','none'],460,{o:'10px 21px',e:O})]},
/* Copy scores: a copy slides out of the original and its lines print */
'cpyallbtn':{
 p:P('<rect x="8" y="8" width="12" height="12" rx="2"/>','M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2','M11 12h6','M11 14.800h6','M11 17.400h3'),
 on:[t([0,2,3,4],['translate(-4px,-4px)','translate(1px,1px)','none'],320,{e:O}),draw(2,130,200),draw(3,130,270),draw(4,110,340)]},
/* Clear all: the lid swings up, something falls in, and it shuts */
'clearallbtn':{
 p:P('M4 7h16','M10 11v6','M14 11v6','M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12','M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3'),
 on:[t([0,4],['none','translateY(-2px) rotate(-28deg)','translateY(-2px) rotate(-28deg)','none'],500,{o:'4px 7px',e:S}),t([1,2],[{transform:'translateY(-9px)',opacity:0},{transform:'translateY(-9px)',opacity:0},{transform:'translateY(1px)',opacity:1},{transform:'none',opacity:1}],480,{e:S})]},
/* Undo: the line is pulled back into the arrow */
'undobtn':{
 on:[draw(1,360,0,1),t(0,['none','translateX(-2.500px)','none'],360,{e:S})]},
/* Redo: the arrow hops forward */
'redobtn':{
 on:[t([0,1],['none','translate(-2px,1px) rotate(-8deg)','translate(2px,-4px) rotate(8deg)','none'],420,{o:'12px 10px',e:S})]},
/* Bookmarks: the ribbon unrolls and the star spins into place */
'bkmkbtn':{
 on:[t(0,['scaleY(.2)','scaleY(1.120)','none'],340,{o:'12px 3px',e:O}),t(1,['rotate(-144deg) scale(0)','rotate(10deg) scale(1.350)','none'],420,{o:'12px 10px',e:O,delay:120})]},
/* File: the drawer pulls out and the file sinks into it */
'filebtn':{
 on:[t([0,3],['none','translateY(4px) scaleY(.6)','none'],460,{o:'12px 13px',e:S}),t([1,2],['none','translateY(1.500px) scale(1.070)','none'],460,{o:'12px 17px',e:S})]},
/* Log: the hands wind back through time */
'logbtn':{
 on:[t(0,['rotate(0deg)','rotate(-360deg)'],560,{e:O}),t([1,2],['rotate(0deg)','rotate(-35deg)','rotate(0deg)'],560,{e:S})]},
/* Settings: the gear clicks round two teeth and the hub answers */
'settingsbtn':{
 on:[t(1,['rotate(0deg)','rotate(52deg)','rotate(45deg)','rotate(97deg)','rotate(90deg)'],560,{e:S}),t(0,['none','scale(.6)','none'],420,{e:S})]},
/* Help: the question mark is drawn, then its dot bounces */
'helpbtn':{
 on:[draw(1,280,0),t(2,['translateY(-9px)','translateY(0)','translateY(-2.500px)','translateY(0)'],420,{e:S,delay:120})]},
/* Add: the two strokes shoot out from the middle and turn */
'si-box-add':{
 p:P('M12 5v14','M5 12h14'),
 on:[t(0,['rotate(-90deg) scaleY(.1)','none'],340,{e:B}),t(1,['rotate(-90deg) scaleX(.1)','none'],340,{e:B,delay:50})]},
/* Paste: the clip lifts, the board slides up and the clip snaps shut */
'si-box-paste':{
 on:[t(0,['none','translateY(-2px) rotate(-14deg)','translateY(-2px) rotate(-14deg)','none'],440,{o:'8px 4px',e:S}),t(1,['translateY(5px)','translateY(-.5px)','none'],340,{e:O})]},
/* Scan: the corners close in and the beam passes down and up */
'si-box-scan':{
 p:P('M4 8V6a2 2 0 0 1 2-2h2','M16 4h2a2 2 0 0 1 2 2v2','M20 16v2a2 2 0 0 1-2 2h-2','M8 20H6a2 2 0 0 1-2-2v-2','M7 12h10'),
 on:[t([0,1,2,3],['scale(1.180)','scale(.9)','none'],520,{e:S}),t(4,['translateY(0)','translateY(-6px)','translateY(6px)','translateY(0)'],560,{e:S})]},
/* Sheet: the arrow shoots in and the cells split open */
'si-box-xl':{
 on:[t([0,1],[{transform:'translateX(-8px)',opacity:0},{transform:'translateX(2.500px)',opacity:1},{transform:'none',opacity:1}],320,{e:O}),t(3,['translateY(3px) scaleX(0)','none'],240,{o:'18px 9px',e:O,delay:220}),t(4,['translateY(-3px) scaleX(0)','none'],240,{o:'18px 15px',e:O,delay:220})]},
/* Fetch: the cloud puffs up, dips to drop its load and floats back */
'si-box-fetch':{
 on:[t(0,['none','translateY(-2px) scale(1.120,1.060)','translateY(3px) scale(1.060,.82)','translateY(-1px)','none'],580,{o:'12px 14px',e:S})]},
/* Recall: the two arrows chase each other back */
'si-box-recall':{
 on:[t(0,[{transform:'translateX(8px)',opacity:0},{transform:'translateX(-2px)',opacity:1},{transform:'none',opacity:1}],340,{e:O}),t(1,[{transform:'translateX(5px)',opacity:0},{transform:'translateX(-1.500px)',opacity:1},{transform:'none',opacity:1}],340,{e:O,delay:130})]}
};
/* the same icons in the paste box's larger row */
Object.assign(IM,{'si-add':IM['si-box-add'],'si-paste-btn':IM['si-box-paste'],'si-scan':IM['si-box-scan'],'si-sheet':IM['si-box-xl'],'si-recall':IM['si-box-recall'],'si-clr':IM.clearallbtn});
window._imHas=id=>Object.prototype.hasOwnProperty.call(IM,id);
const DA=(o,op,at)=>({strokeDasharray:'1 1',strokeDashoffset:o,opacity:op,...(at==null?{}:{offset:at})});
const DRAW=[[DA(1,0),DA(.92,1,.08),DA(0,1)],[DA(0,1),DA(.85,1,.45),DA(0,1)],[DA(0,1),DA(.98,1,.5),DA(1,0,.55),DA(0,0,.7),DA(0,1)]];
/* off with Disable animations or reduced motion; on a slow page (shared motion level 1+) lines are not drawn and the colour does not spread, at level 2 icons stay still */
const off=()=>'function'==typeof _animOff?_animOff():document.documentElement.classList.contains('no-anim'),lv=()=>'function'==typeof _moLevel?_moLevel():0;
const icon=b=>b.querySelector('#tmr-hg')||b.querySelector(':scope > svg:not([aria-hidden]),#rw-btn-icon > svg');
/* swap in the drawing cut into parts; again later if the app redraws the icon (Calculation redraws with its total) */
const cut=(b,m)=>{const s=icon(b);if(!s||!m.p||s._imCut===m.p)return;s._im0==null&&(s._im0=s.innerHTML);s.innerHTML=m.p;s._imCut=m.p};
const live=new WeakMap();
function play(b,list){
 cut(b,IM[b.id]||{});const s=icon(b);if(!s)return;(live.get(b)||[]).forEach(a=>a.cancel());const L=lv();if(off()||!list||L>1)return;const run=[];
 list.forEach(a=>a.draw&&L||a.i.forEach(i=>{const e='svg'===i?s:s.children[i];if(!e)return;
  let f;if(a.draw){e.setAttribute('pathLength',1);f=DRAW[a.rev||0]}else f=a.op?a.op.map(o=>({opacity:o})):a.f.map(x=>typeof x==='string'?{transform:x}:x);
  const at='svg'===i?'50% 50%':a.o||'12px 12px';f=f.map(k=>({...k,transformOrigin:at}));
  run.push(e.animate(f,{duration:a.d,delay:a.delay||0,easing:a.e||'ease-in-out',fill:'backwards'}))}));
 live.set(b,run);if(run.length){s.classList.add('im-go');Promise.all(run.map(a=>a.finished.catch(()=>0))).then(()=>live.get(b)===run&&s.classList.remove('im-go'))}run[0]&&'function'==typeof _moWatch&&_moWatch(run[0])}
const on=b=>{const m=IM[b.id];play(b,m.alt&&!b.querySelector(':scope > svg > rect:nth-child(4):last-child')?m.alt:m.on)};
const busy=b=>(live.get(b)||[]).some(a=>'running'===a.playState);
/* Optional buttons: the colour spreads out from the icon, and drains back into it */
function fill(b,v){if(off()||lv())return;const s=icon(b),r=b.getBoundingClientRect(),q=s&&s.getBoundingClientRect();if(!q||!r.width)return;
 const x=q.left+q.width/2-r.left,R=Math.hypot(Math.max(x,r.width-x),r.height/2)+1,k=n=>({opacity:1,'--im-x':x+'px','--im-r':n+'px'});
 b.animate([k(v?0:R),k(v?R:0)],{duration:v?280:240,easing:v?O:S,pseudoElement:'::before'})}
function wire(){
 Object.keys(IM).forEach(id=>{const b=document.getElementById(id),m=IM[id];if(!b||!m.p)return;
  const i=b.querySelector(':scope > i.ti');let s=icon(b);
  if(i){s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('width',12);s.setAttribute('height',12);s.setAttribute('fill','none');
   s.dataset.ti=[...i.classList].find(c=>c.startsWith('ti-'));i.replaceWith(s)}
  if(s)cut(b,m)});
 const of=e=>{const b=e.target.closest&&e.target.closest('button[id]');return b&&_imHas(b.id)&&!b.disabled?b:null};
 document.addEventListener('pointerover',e=>{const b=of(e);if(!b||'mouse'!==e.pointerType||b.contains(e.relatedTarget)||busy(b))return;on(b)});
 const was=new Map(),t0=performance.now();
 /* a tap has no hover, so the press plays it (a frame later, after the button's own click has redrawn it); buttons that turn on and off are played below, however they were switched, and a mode already on plays on its press */
 document.addEventListener('click',e=>{const b=of(e);b&&(!was.has(b)||'opt'!==b.dataset.bar&&b.classList.contains('on'))&&'mouse'!==e.pointerType&&requestAnimationFrame(()=>on(b))},true);
 const see=new MutationObserver(L=>{new Set(L.map(x=>x.target)).forEach(b=>{const v=b.classList.contains('on');if(v===was.get(b))return;was.set(b,v);
  if(performance.now()-t0<1500)return;const m=IM[b.id];if('opt'===b.dataset.bar){play(b,v?m.on:m.off);fill(b,v)}else v&&on(b)})});
 document.querySelectorAll('#mbar .tbn,#obar .tbn').forEach(b=>{if(!_imHas(b.id))return;was.set(b,b.classList.contains('on'));see.observe(b,{attributes:true,attributeFilter:['class']})})}
'loading'===document.readyState?document.addEventListener('DOMContentLoaded',wire):wire();
})();
