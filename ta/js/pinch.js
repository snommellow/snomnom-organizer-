/* Pinch to zoom out on phones: two fingers pinch the page (panels and table together) down until the whole table
   fits across the screen. Pinching back opens it up to normal size; past normal size the phone's own zoom takes over.
   The bars fixed to the screen keep their size. The last size is remembered on this device. */
(()=>{if(!matchMedia("(pointer:coarse)").matches)return;let z=1,z0=1,d0=0,on=!1;
 const els=()=>[...document.body.children].filter(e=>"SCRIPT"!==e.tagName&&"fixed"!==getComputedStyle(e).position);
 const minZ=()=>{const t=document.getElementById("mt");if(!t)return 1;const w=t.getBoundingClientRect().width/z+48;return Math.min(1,Math.max(.3,innerWidth/w))};
 const set=v=>{z=Math.round(Math.max(minZ(),Math.min(1,v))*1e3)/1e3;els().forEach(e=>{e.style.zoom=1===z?"":z});document.documentElement.classList.toggle("pz-out",z<1);"function"==typeof _twSx&&_twSx()};
 const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
 addEventListener("touchstart",e=>{if(2!==e.touches.length||e.target.closest("input,textarea,select,[contenteditable=true]"))return;d0=dist(e.touches);z0=z;on=!0},{passive:!0});
 addEventListener("touchmove",e=>{if(!on||2!==e.touches.length)return;const v=z0*dist(e.touches)/d0;if(v>=1&&z>=1)return;e.preventDefault();set(v)},{passive:!1});
 addEventListener("touchend",e=>{if(on&&e.touches.length<2){on=!1;try{localStorage.setItem("snomnom_pzoom",String(z))}catch(x){}}},{passive:!0});
 /* Safari: stop its own page zoom while the page is being pinched smaller */
 addEventListener("gesturestart",e=>{z<1&&e.preventDefault()});addEventListener("gesturechange",e=>{(z<1||e.scale<1)&&e.preventDefault()});
 let s=1;try{s=parseFloat(localStorage.getItem("snomnom_pzoom"))||1}catch(x){}s<1&&requestAnimationFrame(()=>set(s));
 addEventListener("resize",()=>{z<1&&set(z)})})();
