/* SHARED: run something right after the next frame is on screen. Used for follow-up work that only decorates (marks, tints, stats, grips), so a mode change or redraw shows its first frame without waiting for it. */function _afterPaint(f){requestAnimationFrame((()=>setTimeout(f,0)))}var _PLAT=function(){var t=navigator,e=t.userAgent||"",a=(t.userAgentData&&t.userAgentData.platform||t.platform||"")+"",n=t.userAgentData&&t.userAgentData.mobile,o=t.maxTouchPoints||0,i="other";/iPhone|iPod/.test(e)?i="ios":/iPad/.test(e)||/Mac/i.test(a)&&o>1?i="ipados":/Android/i.test(e)||/Android/i.test(a)?i="android":/CrOS/.test(e)||/Chrome OS|ChromeOS/i.test(a)?i="chromeos":/Mac/i.test(a)||/Macintosh/.test(e)?i="mac":/Win/i.test(a)||/Windows/.test(e)?i="windows":/Linux/i.test(a)||/Linux/.test(e)?i="linux":0
var r=!1
try{r=window.matchMedia("(hover:none) and (pointer:coarse)").matches}catch(t){}var s=Math.min(screen.width||0,screen.height||0)
var d="ios"===i||"android"===i&&(s?s<600:n||/Mobile/.test(e))
return{os:i,apple:/^(mac|ios|ipados)$/.test(i),touch:r,phone:d,label:{mac:"Mac",windows:"Windows",linux:"Linux",chromeos:"ChromeOS",ios:"iPhone",ipados:"iPad",android:d?"Android phone":"Android tablet",other:"This device"}[i]}}()
var _LT_IDS=["light","hospital","parchment","sakura","banana","mint","lavender","peach","candy","mspaint","spreadsheet","comic","win95","sticky","seafoam","kraft","blush"]
!function(){var t=/iP(hone|ad|od)/.test(navigator.userAgent)||"MacIntel"===navigator.platform&&navigator.maxTouchPoints>1,e=document.querySelector('meta[name="viewport"]')
t&&e&&(e.content+=", maximum-scale=1")}()
!function(){var t=document.documentElement,e=null
try{e=localStorage.getItem("snomnom_theme")}catch(t){}e=e||(window.matchMedia&&matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light")
t.setAttribute("data-theme",e),_LT_IDS.indexOf(e)>=0&&t.classList.add("lt")
t.classList.add("boot")
var go=function(){requestAnimationFrame((function(){requestAnimationFrame((function(){t.classList.remove("boot")}))}))}
"loading"===document.readyState?document.addEventListener("DOMContentLoaded",go):go()}()
!function(){var t=document.documentElement,e=!1
try{e="1"===localStorage.getItem("snomnom_no_anim")||matchMedia("(prefers-reduced-motion: reduce)").matches}catch(t){}if(e)return
t.classList.add("intro","intro-hold")
var rel=function(){if(!t.classList.contains("intro-hold"))return
window._introIdx&&_introIdx(1),t.classList.remove("intro-hold"),setTimeout((function(){t.classList.remove("intro"),window._introIdx&&_introIdx(0)}),1900)}
var idle=function(){var a=performance.now(),b=a,n=0;(function f(){requestAnimationFrame((function(){var c=performance.now();n=c-b<34?n+1:0,b=c,n>=3||c-a>1200?rel():f()}))})()}
"complete"===document.readyState?idle():addEventListener("load",idle),setTimeout(rel,3e3)}()
