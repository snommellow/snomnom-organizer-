/* Phones open the page like the desktop: shrunk (panels and table together) so the whole table fits across the screen,
   and it fits again as the table grows. Two fingers pinch it up to normal size and back; past normal size the phone's own
   zoom takes over. Once you pinch, your size is kept for the visit. The bars fixed to the screen keep their size. */
/* switched off for now: the feature is being reworked; the phone's own zoom works as usual */(()=>{if(!0)return;if(!matchMedia("(pointer:coarse)").matches)return;let z=1,z0=1,d0=0,on=!1,man=0;
 const els=()=>[...document.body.children].filter(e=>"SCRIPT"!==e.tagName&&"fixed"!==getComputedStyle(e).position);
 const minZ=()=>{const t=document.getElementById("mt");if(!t)return 1;const w=t.getBoundingClientRect().width/z+48;return Math.min(1,Math.max(.3,innerWidth/w))};
 /* a button in the corner switches between the two: "Normal size" while fitted, "Fit to screen" at normal size when the table is wider than the screen */
 const btn=()=>{let b=document.getElementById("pz-reset");const out=z<1,can=out||minZ()<.995;if(!can)return void(b&&b.remove());if(!b){b=document.createElement("button");b.id="pz-reset";b.type="button";b.className="btn";b.addEventListener("click",()=>{z<1?(man=1,set(1)):(man=0,set(minZ()))});document.body.appendChild(b)}const k=out?"n":"f";b.dataset.k!==k&&(b.dataset.k=k,b.innerHTML=out?'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>Normal size':'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg>Fit to screen')};
 const fit=()=>{if(man||nat())return;const m=minZ();Math.abs(m-z)>.005?set(m):btn()};
 const set=v=>{z=Math.round(Math.max(minZ(),Math.min(1,v))*1e3)/1e3;els().forEach(e=>{e.id!=="pz-reset"&&(e.style.zoom=1===z?"":z)});document.documentElement.classList.toggle("pz-out",z<1);btn();"function"==typeof _twSx&&_twSx()};
 /* while the phone itself is zoomed in, pinching belongs to the phone, so it can always zoom back out */const nat=()=>!!window.visualViewport&&visualViewport.scale>1.01;const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
 addEventListener("touchstart",e=>{if(2!==e.touches.length||nat()||e.target.closest("input,textarea,select,[contenteditable=true]"))return;d0=dist(e.touches);z0=z;on=!0},{passive:!0});
 addEventListener("touchmove",e=>{if(!on||2!==e.touches.length)return;if(nat())return void(on=!1);const r=dist(e.touches)/d0,v=z0*(r>1?Math.pow(r,2):r);if(v>=1&&z>=1)return;e.preventDefault();man=1;set(v)},{passive:!1});
 addEventListener("touchend",e=>{if(on&&e.touches.length<2){on=!1;z<1&&z>=.92&&set(1);}},{passive:!0});
 /* Safari: stop its own page zoom while the page is being pinched smaller */
 addEventListener("gesturestart",e=>{!nat()&&z<1&&e.preventDefault()});addEventListener("gesturechange",e=>{!nat()&&(z<1||e.scale<1)&&e.preventDefault()});
 /* the page never stays shrunk while the phone itself is zoomed in, so the two zooms cannot stack */try{localStorage.removeItem("snomnom_pzoom")}catch(x){}window.visualViewport&&visualViewport.addEventListener("resize",()=>{nat()?z<1&&set(1):fit()});
 addEventListener("resize",()=>{man?z<1&&set(z):fit()});
 /* fit when the page opens and whenever the table changes width */
 let fq=0;const later=()=>{fq||(fq=requestAnimationFrame(()=>{fq=0,fit()}))};const watch=()=>{const t=document.getElementById("mt");if(!t)return void setTimeout(watch,300);"undefined"!=typeof ResizeObserver&&new ResizeObserver(later).observe(t);later()};"loading"===document.readyState?document.addEventListener("DOMContentLoaded",watch):watch()})();
