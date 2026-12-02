/* SHARED: flat table icons.
   A table icon is an <svg> with several shapes inside, and every shape is one more element the page has to
   style and lay out on each change. Once an icon is drawn, its shapes are turned into one picture that the
   <svg> shows as a mask in its own colour, and the shapes are taken out. It looks the same, but a row has
   about 40% fewer elements. Icons that move, or that use a colour other than their own, are left as they are.
   Turn off with window._icfOff = 1 (before load) to compare. */
(function(){
  if(window._icfOff||typeof CSS==="undefined"||!CSS.supports||!(CSS.supports("mask-image","none")||CSS.supports("-webkit-mask-image","none")))return;
  const NS="http://www.w3.org/2000/svg",PAINT=["fill","stroke"],KEEP=["stroke-width","stroke-linecap","stroke-linejoin","stroke-miterlimit","stroke-dasharray","stroke-dashoffset","opacity","fill-opacity","stroke-opacity","fill-rule","clip-rule"];
  const cache=new Map; // icon markup -> mask url, or "" when it can't be made flat
  const keyOf=s=>(s.getAttribute("viewBox")||"")+"|"+(s.getAttribute("preserveAspectRatio")||"")+"|"+s.innerHTML;
  // builds the mask picture from what is on screen, so styles set from CSS come along
  function build(s){
    const col=getComputedStyle(s).color,out=document.createElementNS(NS,"svg");
    out.setAttribute("xmlns",NS);
    ["viewBox","preserveAspectRatio"].forEach(a=>s.hasAttribute(a)&&out.setAttribute(a,s.getAttribute(a)));
    const vb=(s.getAttribute("viewBox")||"").split(/[\s,]+/).map(Number);
    if(vb.length===4&&vb.every(isFinite)){out.setAttribute("width",vb[2]);out.setAttribute("height",vb[3])}
    const walk=(src,dst)=>{
      for(const c of src.children){
        const cs=getComputedStyle(c);
        if(cs.display==="none")continue;
        if(cs.visibility==="hidden"||cs.animationName!=="none"||cs.filter!=="none")return false;
        if(cs.transform!=="none"&&!c.hasAttribute("transform"))return false;
        const d=c.cloneNode(false);d.removeAttribute("class");d.removeAttribute("style");
        for(const p of PAINT){const v=cs.getPropertyValue(p).trim();if(v==="none"){d.setAttribute(p,"none");continue}if(v!==col&&!/^rgba?\(0, 0, 0, 0\)$/.test(v))return false;d.setAttribute(p,/rgba?\(0, 0, 0, 0\)/.test(v)?"none":"#000")}
        for(const k of KEEP){const v=cs.getPropertyValue(k).trim();v&&d.setAttribute(k,v)}
        dst.appendChild(d);
        if(c.children.length&&walk(c,d)===false)return false;
      }
    };
    if(walk(s,out)===false)return "";
    return 'url("data:image/svg+xml,'+encodeURIComponent(new XMLSerializer().serializeToString(out))+'")';
  }
  function flat(s){
    if(!s.isConnected||s.hasAttribute("data-icf")||!s.firstElementChild||s.closest("svg svg,[data-icf-keep]"))return;
    if(s.getAnimations&&s.getAnimations({subtree:true}).length)return;
    const k=keyOf(s);let u=cache.get(k);
    if(u===undefined){u=build(s);cache.size>400&&cache.clear();cache.set(k,u)}
    if(!u)return;
    s.style.setProperty("--icf",u);s.setAttribute("data-icf","");
    while(s.firstChild)s.removeChild(s.firstChild);
  }
  window._icfRec=function(m){let t=m.target;t=t&&1!==t.nodeType?t.parentElement:t;return!!(t&&t.closest&&t.closest("svg[data-icf]"))};
  const q=new Set;let raf=0;
  const run=()=>{raf=0;const L=[...q];q.clear();L.forEach(flat)};
  const add=n=>{if(1!==n.nodeType)return;"svg"===n.localName?q.add(n):n.querySelectorAll&&n.querySelectorAll("svg").forEach(e=>q.add(e))};
  const go=()=>{const t=document.getElementById("mtb");if(!t)return;
    new MutationObserver(L=>{for(const m of L)m.addedNodes.forEach(add);q.size&&!raf&&(raf=requestAnimationFrame(run))}).observe(t,{childList:!0,subtree:!0});
    add(t);q.size&&(raf=requestAnimationFrame(run))};
  "loading"===document.readyState?document.addEventListener("DOMContentLoaded",go):go();
})();
