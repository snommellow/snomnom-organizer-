/* The one spreadsheet reader, shared by the File screen (filling a template) and the spreadsheet import.
   It opens an .xlsx (a zip of small XML files) or a .csv with no library and nothing sent anywhere, and knows the
   column names the app understands. Loaded on first use by _xlLoad() in core.js; xlsx-fill.js and xlsx-read.js build on it.
   _xl.open(buffer) -> workbook   _xl.sheet(wb, i) -> cells   _xl.csv(buffer, name) -> workbook with one sheet
   _xl.lab(text) -> which field a column name is   _xl.id(text) -> an ID exactly as written, or ""
   Errors carry .code: "type" (not a spreadsheet), "lock" (password or old .xls), "big", "bad" (damaged). */
(function(){
const NS="http://schemas.openxmlformats.org/spreadsheetml/2006/main",RN="http://schemas.openxmlformats.org/officeDocument/2006/relationships",MAX=20*1048576,MAXX=80*1048576;
const bad=(code,m)=>Object.assign(new Error(m||code),{code}),dec=new TextDecoder,enc=new TextEncoder;
const pipe=async(b,s)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(s)).arrayBuffer());
const colN=s=>{let n=0;for(const c of s)n=26*n+c.charCodeAt(0)-64;return n},colL=n=>{let s="";for(;n>0;n=(n-1)/26|0)s=String.fromCharCode(65+(n-1)%26)+s;return s};
const ref=s=>{const m=/^\$?([A-Z]+)\$?(\d+)$/.exec(s||"");return m?{c:colN(m[1]),r:+m[2]}:null},area=s=>{const p=String(s||"").split(":"),a=ref(p[0]),b=ref(p[1]||p[0]);return a&&b?{c1:a.c,r1:a.r,c2:b.c,r2:b.r}:null};
const els=(n,t)=>[...n.getElementsByTagNameNS(NS,t)],kid=(n,t)=>{for(let e=n.firstElementChild;e;e=e.nextElementSibling)if(e.localName===t)return e;return null};
const norm=s=>String(s||"").toLowerCase().replace(/[^\p{L}\p{N}#]+/gu,"");

/* ---- the zip ---- */
function unzip(buf){const u=new Uint8Array(buf),d=new DataView(buf);if(u.length<22)throw bad("type");const sig=d.getUint32(0,!1);if(0xd0cf11e0===sig)throw bad("lock");if(0x504b0304!==sig)throw bad("type");
let e=u.length-22;const lo=Math.max(0,e-65535);for(;e>=lo&&0x06054b50!==d.getUint32(e,!0);)e--;if(e<lo)throw bad("bad");
let n=d.getUint16(e+10,!0),p=d.getUint32(e+16,!0);const out=[];for(;n--;){if(0x02014b50!==d.getUint32(p,!0))throw bad("bad");const fl=d.getUint16(p+8,!0),nl=d.getUint16(p+28,!0),o=d.getUint32(p+42,!0),cs=d.getUint32(p+20,!0),us=d.getUint32(p+24,!0);if(1&fl)throw bad("lock");if(0xffffffff===o||0xffffffff===cs)throw bad("big");
const at=o+30+d.getUint16(o+26,!0)+d.getUint16(o+28,!0);out.push({name:dec.decode(u.subarray(p+46,p+46+nl)),m:d.getUint16(p+10,!0),tm:d.getUint32(p+12,!0),crc:d.getUint32(p+16,!0),cs,us,raw:u.subarray(at,at+cs)});p+=46+nl+d.getUint16(p+30,!0)+d.getUint16(p+32,!0)}return out}
async function text(wb,name){if(wb.out&&name in wb.out)return wb.out[name];const e=wb.ents.find((x=>x.name===name));if(!e)return null;if(e.us>MAXX)throw bad("big");if(0!==e.m&&8!==e.m)throw bad("bad");try{return dec.decode(e.m?await pipe(e.raw,new DecompressionStream("deflate-raw")):e.raw)}catch(x){throw bad("bad")}}
/* ---- the workbook ---- */
const xml=s=>{const d=new DOMParser().parseFromString(s,"application/xml");if(d.getElementsByTagName("parsererror").length)throw bad("bad");return d};
const join=(base,t)=>{if("/"===t[0])return t.slice(1);const a=base.split("/").slice(0,-1);t.split("/").forEach((p=>{".."===p?a.pop():"."!==p&&a.push(p)}));return a.join("/")};
async function rels(wb,part){const i=part.lastIndexOf("/"),s=await text(wb,part.slice(0,i+1)+"_rels/"+part.slice(i+1)+".rels"),o={};s&&[...xml(s).documentElement.children].forEach((r=>o[r.getAttribute("Id")]={type:r.getAttribute("Type")||"",path:join(part,r.getAttribute("Target")||"")}));return o}
const words=n=>els(n,"t").filter((t=>"rPh"!==t.parentNode.localName)).map((t=>t.textContent)).join("");
async function open(buf){if(buf.byteLength>MAX)throw bad("big");const wb={ents:unzip(buf),out:{}};const s=await text(wb,"xl/workbook.xml");if(!s)throw bad("type");const d=xml(s),R=await rels(wb,"xl/workbook.xml");
wb.sheets=els(d,"sheet").map((e=>({name:e.getAttribute("name")||"Sheet",hidden:/hidden/i.test(e.getAttribute("state")||""),path:(R[e.getAttributeNS(RN,"id")]||{}).path}))).filter((e=>e.path&&/worksheets\//.test(e.path)&&wb.ents.some((x=>x.name===e.path))));if(!wb.sheets.length)throw bad("type");const vis=wb.sheets.filter((e=>!e.hidden));vis.length&&(wb.sheets=vis);
const ss=await text(wb,"xl/sharedStrings.xml");wb.ss=ss?els(xml(ss),"si").map(words):[];
const st=await text(wb,"xl/styles.xml");wb.txt=[];if(st){const q=xml(st),as=new Set(["49"]);els(q,"numFmt").forEach((e=>"@"===e.getAttribute("formatCode")&&as.add(e.getAttribute("numFmtId"))));const x=els(q,"cellXfs")[0];x&&els(x,"xf").forEach((e=>wb.txt.push(as.has(e.getAttribute("numFmtId")))))}
return wb}
async function sheet(wb,i){if(wb.csv)return wb.S;const path=wb.sheets[i].path,d=xml(await text(wb,path)),S={path,doc:d,rows:new Map,cell:new Map,maxR:0,maxC:0,merges:els(d,"mergeCell").map((e=>area(e.getAttribute("ref")))).filter(Boolean),tables:[]};let r=0;
els(d,"row").forEach((e=>{r=+e.getAttribute("r")||r+1;S.rows.set(r,e);let c=0;for(let k=e.firstElementChild;k;k=k.nextElementSibling){if("c"!==k.localName)continue;const a=ref(k.getAttribute("r"));c=a?a.c:c+1;const v=kid(k,"v"),t=k.getAttribute("t"),x="s"===t?wb.ss[+(v&&v.textContent)]||"":"inlineStr"===t?words(k):v?v.textContent:"";S.cell.set(r+","+c,{el:k,t:x,f:!!kid(k,"f"),s:+k.getAttribute("s")||0});if(""!==x.trim()||kid(k,"f"))S.maxR=Math.max(S.maxR,r),S.maxC=Math.max(S.maxC,c)}}));
const R=await rels(wb,path);for(const k in R)if(/\/table$/.test(R[k].type)){const x=await text(wb,R[k].path);if(x){const t=xml(x).documentElement;S.tables.push({path:R[k].path,a:area(t.getAttribute("ref")),tot:+t.getAttribute("totalsRowCount")||0})}}
S.at=(r,c)=>{const x=S.cell.get(r+","+c);return x?x.t.trim():""};return S}


/* ---- the column names we know ---- */
const low=s=>String(s||"").toLowerCase(),tok=s=>low(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
/* the wordings we know, best first. Regions are also read word by word, so "TW / HK / MO" and "os_tw,hk,mo" both land */
const V={nm:["stagename","name","stage","stagetitle","title","levelname","level","mapname","map","gamename","game","名称","关卡","关卡名","关卡名称","地图名"],
num:["no","#","number","num","index","row","n","sn","sno","serial","序号","编号"],
grp:["group","groups","grp","team","set","batch","pool","squad","folder","section","block","round","bucket","组","组别","分组"],
na:["na","us","usa","america","americas","northamerica"],eu:["eu","eur","euro","europe"],asia:["asia"],tw:["tw","cht","sar","taiwan","twhkmo","twhk","hkmo","hkmotw","tc"],
fb:["feedback","yourfeedback","comment","comments","review","remark","remarks"],sc:["score","scores","rank","ranking","rating","points","total"]};
const RG=["na","eu","asia","tw"],TWW=new Set(["tw","hk","mo","cht","sar","taiwan","hongkong","hong","kong","macao","macau","tc"]),NEW=new Set(["sea","kr","jp","cn","sa","me","latam","oce","ru","br","in","global","gl","mena","kor","jpn"]),
DROP=new Set(["os","id","ids","server","code","region","and","stage","uid"]);
const NAMES={nm:"Stage name",num:"Number",grp:"Group",na:"NA",eu:"EU",asia:"Asia",tw:"TW, HK, MO"};
/* near spellings: one letter added, missing, changed or swapped, for words of four letters or more */
function near(a,b){if(Math.abs(a.length-b.length)>1)return!1;const m=a.length,n=b.length,d=[];for(let i=0;i<=m;i++){d[i]=[i];for(let j=1;j<=n;j++)d[i][j]=i?0:j}
for(let i=1;i<=m;i++)for(let j=1;j<=n;j++){const c=a[i-1]===b[j-1]?0:1;d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+c);i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]&&(d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1))}return d[m][n]<=1}
/* a label -> {k, v: the wording it matched, how: "label" | "spelling"}; k "" when it is a column the app has no field for */
function lab(t){const n=norm(t);if(!n)return null;
const w=tok(t).filter((x=>!DROP.has(x)));if(w.length&&w.every((x=>TWW.has(x))))return{k:"tw",v:t,how:"label"};
const r=n.replace(/^os(?=..)/,"").replace(/(id|ids|server|code|region)$/,"")||n;
for(const k in V){const i=V[k].indexOf(RG.includes(k)?r:n);if(i>=0)return{k:"fb"===k||"sc"===k?"":k,v:V[k][i],rank:i,how:"label",kind:k}}
if(w.length&&w.every((x=>NEW.has(x)))||/^os_[a-z]+$/i.test(String(t).trim()))return{k:"",kind:"rg",how:"label",v:t};
for(const k in V)for(let i=0;i<V[k].length;i++){const v=V[k][i];if(v.length>=4&&near(RG.includes(k)?r:n,v))return{k:"fb"===k||"sc"===k?"":k,v,rank:50+i,how:"spelling",kind:k}}return null}

/* IDs exactly as written: spaces and a trailing ".0" go, a number Excel wrote as 3.3E+10 is spelled out in full */
function id(s){s=String(null==s?"":s).replace(/[\s '’,]/g,"");s=s.replace(/^(\d+)\.0+$/,"$1");const m=/^(\d)(?:\.(\d+))?e\+?(\d+)$/i.exec(s);
if(m){const d=m[1]+(m[2]||""),e=+m[3],a=d.slice(0,1+e).padEnd(1+e,"0");s=/^0*$/.test(d.slice(1+e))?a:""}return/^\d{5,15}$/.test(s)?s:""}
const dash=s=>/^(-+|–|—|n\/?a|none|null|x|\?)$/i.test(String(s).trim());


/* ---- a .csv file: read into the same shape as a sheet, so everything above and after works on it too ---- */
function csv(buf,name){if(buf.byteLength>5*1048576)throw bad("big");const u=new Uint8Array(buf);let t;
if(u[0]===0xff&&u[1]===0xfe)t=new TextDecoder("utf-16le").decode(u.subarray(2));else if(u[0]===0xfe&&u[1]===0xff)t=new TextDecoder("utf-16be").decode(u.subarray(2));
else try{t=new TextDecoder("utf-8",{fatal:!0}).decode(u)}catch(e){t=new TextDecoder("windows-1252").decode(u)}
t=t.replace(/^﻿/,"");if(/[\u0000-\u0008]/.test(t.slice(0,2000)))throw bad("type");
const l1=t.slice(0,t.search(/\r?\n|$/)),dl=[",",";","\t"].map((d=>[d,l1.split(d).length])).sort(((a,b)=>b[1]-a[1]))[0][0];
const S={csv:1,rows:new Map,cell:new Map,maxR:0,maxC:0,merges:[],tables:[]};let r=1,c=1,v="",q=!1,any=!1;
const put=()=>{v.trim()&&(S.cell.set(r+","+c,{t:v,f:!1,s:0}),S.maxR=Math.max(S.maxR,r),S.maxC=Math.max(S.maxC,c));v=""};
for(let i=0;i<t.length;i++){const ch=t[i];if(q){'"'===ch?'"'===t[i+1]?(v+='"',i++):q=!1:v+=ch;continue}
if('"'===ch&&!v)q=!0;else if(ch===dl)put(),c++;else if("\n"===ch||"\r"===ch){"\r"===ch&&"\n"===t[i+1]&&i++;put();r++;c=1;if(r>20000)throw bad("big")}else v+=ch}put();
S.at=(r,c)=>{const x=S.cell.get(r+","+c);return x?x.t.trim():""};return{csv:1,sheets:[{name:String(name||"Sheet").replace(/\.[^.]+$/,"")}],S}}
window._xl={open,sheet,csv,norm,colL,lab,id,dash,RG,NAMES,_:{NS,bad,enc,pipe,ref,area,els,kid,xml,text}};
})();
