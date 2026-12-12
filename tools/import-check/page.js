/* The page for the checks: the app served from next/ on this machine, opened in Chromium. Every other request is stopped. */
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os');
/* Playwright from the project, or else from the npx cache it was last run from */
const pw=(()=>{try{return require('playwright')}catch(e){}const d=path.join(os.homedir(),'.npm','_npx');for(const k of fs.existsSync(d)?fs.readdirSync(d):[]){const m=path.join(d,k,'node_modules','playwright');if(fs.existsSync(m))return require(m)}
console.error('Playwright was not found. Install it with: npm i -D playwright && npx playwright install chromium');process.exit(1)})(),{chromium}=pw;
/* the Chromium this Playwright wants, or else any one already downloaded (CHROME=path picks one by hand) */
const chrome=()=>{if(process.env.CHROME)return process.env.CHROME;try{const x=chromium.executablePath();if(fs.existsSync(x))return x}catch(e){}
const d=path.join(os.homedir(),'Library','Caches','ms-playwright'),L=[];(fs.existsSync(d)?fs.readdirSync(d):[]).filter(k=>/^chromium/.test(k)).sort().reverse().forEach(k=>['chrome-mac/headless_shell','chrome-headless-shell-mac-arm64/chrome-headless-shell','chrome-mac/Chromium.app/Contents/MacOS/Chromium','chrome-mac-arm64/Chromium.app/Contents/MacOS/Chromium'].forEach(t=>L.push(path.join(d,k,t))));
const f=L.find(x=>fs.existsSync(x));if(f)return f;console.error('No Chromium found. Run: npx playwright install chromium');process.exit(1)};
const ROOT=path.join(__dirname,'..','..','next'),MT={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'};
exports.chromium=chromium;exports.ROOT=ROOT;const B=exports;Object.assign(exports,{serve:()=>new Promise(r=>{const s=http.createServer((q,a)=>{let p=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,d)=>{if(e){a.writeHead(404);return a.end()}a.writeHead(200,{'content-type':MT[path.extname(p)]||'text/plain'});a.end(d)})}).listen(0,'127.0.0.1',()=>r(s))}),
open:async(s,o={})=>{const b=await chromium.launch({executablePath:chrome()});const c=await b.newContext({viewport:o.vp||{width:1280,height:800},deviceScaleFactor:o.dpr||1,colorScheme:o.scheme||'dark',hasTouch:!!o.touch,serviceWorkers:'block'});await c.route('**/*',r=>/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(r.request().url())?r.continue():r.abort());
const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('http://127.0.0.1:'+s.address().port+'/');await p.waitForTimeout(2500);return{b,p,errs}}});
