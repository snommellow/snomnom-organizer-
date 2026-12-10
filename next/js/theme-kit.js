/* Themes. Each one lives in next/themes/<id>.css; the build step joins them into css/themes.css and js/themes.js (window._THEMES).
   This file answers everything the app asks about a theme, and runs before the first paint so a theme never flashes in late. */
var THEME_META=window._THEMES||[],_LT_IDS=[],THEME_TAGS={},GR_THEME={}
window.__THEME_T={};window.__THEME_IDS=[]
function _themeIndex(){_LT_IDS.length=0;__THEME_IDS.length=0;for(var k in THEME_TAGS)delete THEME_TAGS[k]
THEME_META.forEach((function(e){__THEME_T[e.id]=e.c;__THEME_IDS.push(e.id);e.light&&_LT_IDS.push(e.id);e.gr&&(GR_THEME[e.id]=e.gr);(e.tags||[]).forEach((function(t){(THEME_TAGS[t]=THEME_TAGS[t]||[]).push(e.id)}))}))}
_themeIndex()
