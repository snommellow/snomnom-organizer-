(function(){let q=0
const fit=()=>{q=0
const e=document.querySelector(".tw-inner"),a=document.getElementById("mtb")
if(!e||!a)return
const n=getComputedStyle(e),o=e.clientWidth-parseFloat(n.paddingLeft)-parseFloat(n.paddingRight)-16
e.scrollWidth>e.clientWidth+1?a.style.setProperty("--tw-vw",Math.max(120,Math.round(o))+"px"):a.style.removeProperty("--tw-vw")}
const later=()=>{q||(q=requestAnimationFrame(fit))}
const init=()=>{const e=document.querySelector(".tw-inner")
if(!e)return setTimeout(init,300)
"undefined"!=typeof ResizeObserver&&(window._twFitRO=new ResizeObserver(later),_twFitRO.observe(e),document.getElementById("mt")&&_twFitRO.observe(document.getElementById("mt"))),addEventListener("resize",later),later()}
"loading"===document.readyState?document.addEventListener("DOMContentLoaded",init):init()})()
