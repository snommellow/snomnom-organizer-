/* Excel templates: reads an .xlsx, works out where things go, and fills a copy of it. No library and nothing sent anywhere.
   An .xlsx is a zip of small XML files. Only the files that have to change are rewritten (the sheet itself, and its table when
   rows are added); every other file goes into the copy byte for byte, so the template's own formatting stays.
   _xl.open(buffer) -> workbook   _xl.sheet(wb, i) -> cells   _xl.plan(sheet, head) -> what was found   _xl.fill(wb, i, plan, data) -> Blob
   Errors carry .code: "type" (not an .xlsx), "lock" (password or old .xls), "big", "bad" (damaged). */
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
let T=null;function crc(b){T||(T=Array.from({length:256},((_,n)=>{for(let k=8;k--;)n=1&n?0xedb88320^n>>>1:n>>>1;return n>>>0})));let c=-1;for(let i=0;i<b.length;i++)c=T[255&(c^b[i])]^c>>>8;return~c>>>0}
async function zip(wb){const parts=[],dir=[];let off=0,len=0;for(const e of wb.ents){let x=e;if(e.name in wb.out){const b=enc.encode(wb.out[e.name]);const raw=await pipe(b,new CompressionStream("deflate-raw"));x={name:e.name,m:8,tm:e.tm,crc:crc(b),cs:raw.length,us:b.length,raw}}
const nm=enc.encode(x.name),hd=c=>{const v=new DataView(new ArrayBuffer((c?46:30)+nm.length));let q=0;const w=(...a)=>a.forEach((n=>{v.setUint16(q,n,!0);q+=2})),l=(...a)=>a.forEach((n=>{v.setUint32(q,n,!0);q+=4}));l(c?0x02014b50:0x04034b50);c&&w(20);w(20,2048,x.m);l(x.tm,x.crc,x.cs,x.us);w(nm.length,0);c&&(w(0,0,0),l(0,off));const b=new Uint8Array(v.buffer);b.set(nm,q);return b};
const h=hd(0);dir.push(hd(1));parts.push(h,x.raw);off+=h.length+x.raw.length}dir.forEach((b=>len+=b.length));const v=new DataView(new ArrayBuffer(22));v.setUint32(0,0x06054b50,!0);v.setUint16(8,dir.length,!0);v.setUint16(10,dir.length,!0);v.setUint32(12,len,!0);v.setUint32(16,off,!0);return new Blob([...parts,...dir,v.buffer],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"})}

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
async function sheet(wb,i){const path=wb.sheets[i].path,d=xml(await text(wb,path)),S={path,doc:d,rows:new Map,cell:new Map,maxR:0,maxC:0,merges:els(d,"mergeCell").map((e=>area(e.getAttribute("ref")))).filter(Boolean),tables:[]};let r=0;
els(d,"row").forEach((e=>{r=+e.getAttribute("r")||r+1;S.rows.set(r,e);let c=0;for(let k=e.firstElementChild;k;k=k.nextElementSibling){if("c"!==k.localName)continue;const a=ref(k.getAttribute("r"));c=a?a.c:c+1;const v=kid(k,"v"),t=k.getAttribute("t"),x="s"===t?wb.ss[+(v&&v.textContent)]||"":"inlineStr"===t?words(k):v?v.textContent:"";S.cell.set(r+","+c,{el:k,t:x,f:!!kid(k,"f"),s:+k.getAttribute("s")||0});if(""!==x.trim()||kid(k,"f"))S.maxR=Math.max(S.maxR,r),S.maxC=Math.max(S.maxC,c)}}));
const R=await rels(wb,path);for(const k in R)if(/\/table$/.test(R[k].type)){const x=await text(wb,R[k].path);if(x){const t=xml(x).documentElement;S.tables.push({path:R[k].path,a:area(t.getAttribute("ref")),tot:+t.getAttribute("totalsRowCount")||0})}}
S.at=(r,c)=>{const x=S.cell.get(r+","+c);return x?x.t.trim():""};return S}

/* ---- what is in it ---- */
const isNum=s=>/^(no|#|number|num|index|row)$/.test(norm(s)),isName=s=>/^(stage|level|game|map|stages)?(name|title)$|^stage$/.test(norm(s)),isFb=s=>/^(your)?(feedback|comments?|review|remarks?)$/.test(norm(s)),isScore=s=>/(rank|ranking|score|rating|points)$/.test(norm(s));
const REG=[["na",/^(na|us|usa|america|northamerica)$/],["eu",/^(eu|eur|euro|europe)$/],["asia",/^asia$/],["tw",/^(tw|cht|sar|taiwan|twhk|twhkmo)$/]],reg=s=>{const n=norm(s).replace(/^os(?=.)/,"").replace(/(id|code|server)$/,"");const h=REG.find((e=>e[1].test(n)));return h?h[0]:""};
const INF=[["user",/^(your)?discord(user)?(name|tag|handle)?$|^username$/],["did",/^(your)?discord(user)?id$/],["uid",/^(main|game|player|your|account)?uid$/],["mail",/^(your)?e?mail(address)?$/]];
/* one score for a row: how many of its cells are names we know */
const hits=(S,r)=>{let n=0,nm=0,all=0;for(let c=1;c<=S.maxC;c++){const t=S.at(r,c);if(!t)continue;all++;isName(t)&&(nm=1);(isName(t)||isFb(t)||isScore(t)||reg(t))&&n++}return{r,n,nm,all}};
function plan(S,head){const C=[];for(let r=1;r<=Math.min(S.maxR,200);r++){const h=hits(S,r);(h.nm&&h.n>1||h.n>2)&&C.push(h)}
const blank=r=>{for(let c=1;c<=S.maxC;c++){const t=S.at(r,c);if(t&&!/^\d+$/.test(t))return!1}return!0};
/* the same labels can appear twice (an example with its own header): the real one has the most empty rows under it */
let auto=0;if(C.length){const top=Math.max(...C.map((e=>e.n)));auto=C.filter((e=>e.n>=top-2)).map((e=>{let o=0;for(let r=e.r+1;r<=Math.max(S.maxR,e.r+2)&&!C.some((x=>x.r===r));r++)blank(r)&&o++;return{r:e.r,o}})).sort(((a,b)=>b.o-a.o||b.r-a.r))[0].r}
const P={auto,head:head||auto,likely:[],cols:[],info:[],skip:[],ref:""};
for(let r=1;r<=Math.min(S.maxR,60);r++){const l=[];for(let c=1;c<=S.maxC;c++)S.at(r,c)&&l.push(S.at(r,c));l.length&&P.likely.push({r,l})}P.likely.sort(((a,b)=>b.l.length-a.l.length||a.r-b.r));if(!P.head)return P;
const H=P.head;for(let c=1;c<=S.maxC;c++){const t=S.at(H,c);t&&P.cols.push({c,l:colL(c),t})}
const num=P.cols.find((e=>isNum(e.t)));P.num=num?num.c:0;const tb=S.tables.find((t=>t.a&&t.a.r1===H));P.tb=tb||null;
/* rows ready for stages: the table's rows, or the rows that already have a number */
let last=0;if(tb)last=tb.a.r2-tb.tot;else if(num)for(let r=H+1;/^\d+$/.test(S.at(r,num.c));r++)last=r;
const own=(r,c)=>{const x=S.cell.get(r+","+c);return x&&!x.f?x.t.trim():""},mine=r=>P.cols.some((e=>e.c!==P.num&&own(r,e.c)));let used=H;if(last)for(let r=H+1;r<=last;r++)mine(r)&&(used=r);else for(;used<S.maxR&&mine(used+1);)used++;
P.first=used+1;P.last=Math.max(last,used);P.free=last?Math.max(0,last-used):0;
/* past the last ready row: rows can be added until something else is in the way */
P.wall=tb&&tb.tot?tb.a.r2:0;for(let r=P.last+1;r<=S.maxR&&!P.wall;r++)for(let c=1;c<=S.maxC;c++)if(own(r,c)){P.wall=r;break}
/* a column the template works out by itself is never written to */
P.cols.forEach((e=>{const x=S.cell.get(P.first+","+e.c);x&&x.f&&(e.f=1)}));
for(let r=1;r<=S.maxR;r++){if(r===H)continue;const ex=P.cols.some((e=>/^(example|sample|e\.?g\.?)\b/i.test(S.at(r,e.c))))&&(r<P.first);ex&&P.skip.push(r);r<H&&C.some((e=>e.r===r))&&P.skip.push(r)}P.ex=P.skip.find((r=>!C.some((e=>e.r===r))))||0;
let R=null;for(let r=1;r<H;r++){if(P.skip.includes(r))continue;for(let c=1;c<=S.maxC;c++){const t=S.at(r,c);if(!t)continue;const k=INF.find((e=>e[1].test(norm(t))&&!P.info.some((x=>x.k===e[0]))));if(k){const m=S.merges.find((e=>e.r1<=r&&r<=e.r2&&e.c1<=c&&c<=e.c2)),to=(m?m.c2:c)+1;P.info.push({k:k[0],t:t.replace(/\s*:\s*$/,""),r,c,to,at:colL(to)+r});continue}
if(P.info.some((e=>e.r===r&&e.to===c)))continue;R=R?{r1:Math.min(R.r1,r),r2:Math.max(R.r2,r),c1:Math.min(R.c1,c),c2:Math.max(R.c2,c)}:{r1:r,r2:r,c1:c,c2:c}}}
if(R){P.ref=colL(R.c1)+R.r1+(R.r1===R.r2&&R.c1===R.c2?"":":"+colL(R.c2)+R.r2);const l=[];for(let c=R.c1;c<=R.c2;c++)S.at(R.r1,c)&&l.push(S.at(R.r1,c));P.refT=l.join(", ")}return P}
/* what each column takes, from its label. Rank-style columns take the categories' scores: by name first, then the next one left */
function match(P,cats){const m={},used=new Set,put=(e,k)=>{m[e.c]=k;"num"===k||used.add(k)};P.cols.forEach((e=>{const r=reg(e.t);let k=e.c===P.num||e.f?"num":isName(e.t)?"nm":isFb(e.t)?"fb":r;k&&"num"!==k&&used.has(k)&&(k="");k&&put(e,k)}));
const sc=P.cols.filter((e=>!m[e.c]&&isScore(e.t)));sc.forEach((e=>{const n=norm(e.t).replace(/(rank|ranking|score|rating|points)$/,"");const c=n&&cats.find((c=>{const l=norm(c.label);return!used.has("s:"+c.id)&&l.length>1&&(n.startsWith(l)||l.startsWith(n))}));c&&put(e,"s:"+c.id)}));
sc.forEach((e=>{if(m[e.c])return;const c=cats.find((c=>!used.has("s:"+c.id)));c&&put(e,"s:"+c.id)}));P.cols.forEach((e=>m[e.c]||(m[e.c]="?")));return m}

/* ---- filling a copy ---- */
const CTRL=/[\u0000-\u0008\u000b\u000c\u000e-\u001f￾￿]/g;
async function fill(wb0,i,P,D){const wb={ents:wb0.ents,ss:wb0.ss,txt:wb0.txt,sheets:wb0.sheets,out:{}},S=await sheet(wb,i),d=S.doc,pre=d.documentElement.prefix,mk=t=>d.createElementNS(NS,pre?pre+":"+t:t),body=els(d,"sheetData")[0];let skipF=0;
const row=r=>{let e=S.rows.get(r);if(e)return e;e=mk("row");e.setAttribute("r",r);const src=S.rows.get(P.last)||S.rows.get(r-1);src&&["ht","customHeight","s","customFormat","spans"].forEach((a=>src.hasAttribute(a)&&e.setAttribute(a,src.getAttribute(a))));let nx=null;for(const[k,v]of S.rows)k>r&&(!nx||k<nx[0])&&(nx=[k,v]);body.insertBefore(e,nx?nx[1]:null);S.rows.set(r,e);return e};
const cell=(r,c)=>{const k=r+","+c;let x=S.cell.get(k);if(!x){const R=row(r),e=mk("c");e.setAttribute("r",colL(c)+r);let nx=null;for(let q=R.firstElementChild;q&&!nx;q=q.nextElementSibling){const a=ref(q.getAttribute("r"));a&&a.c>c&&(nx=q)}R.insertBefore(e,nx);x={el:e,t:"",f:!1,s:0};S.cell.set(k,x)}return x};
const put=(r,c,v,num)=>{v=String(null==v?"":v).replace(CTRL,"").replace(/\r\n?/g,"\n").slice(0,32767);if(!v)return;const x=cell(r,c),e=x.el;if(x.f)return void skipF++;for(;e.firstChild;)e.firstChild.remove();const s=+e.getAttribute("s")||0;
if(num&&!wb.txt[s]&&/^-?\d+(\.\d+)?$/.test(v)){e.removeAttribute("t");const n=mk("v");n.textContent=v;e.append(n);return}e.setAttribute("t","inlineStr");const a=mk("is"),t=mk("t");t.textContent=v;/^\s|\s$|\n/.test(v)&&t.setAttributeNS("http://www.w3.org/XML/1998/namespace","xml:space","preserve");a.append(t);e.append(a)};
D.info.forEach((e=>put(e.r,e.to,e.v)));
const sty=c=>{const x=S.cell.get(P.last+","+c)||S.cell.get(P.first+","+c);return x?x.s:0},n0=P.num?+S.at(P.last,P.num)||0:0;
D.rows.forEach(((o,q)=>{const r=P.first+q,add=P.free&&r>P.last;if(add)for(let c=P.tb?P.tb.a.c1:P.cols[0].c;c<=(P.tb?P.tb.a.c2:P.cols[P.cols.length-1].c);c++){const s=sty(c),x=cell(r,c);s&&x.el.setAttribute("s",s)}if(P.num&&!S.at(r,P.num)){const n=add?n0+r-P.last:q+1;(n0||!add)&&put(r,P.num,n,!0)}o.forEach((e=>put(r,e.c,e.v,e.n)))}));
const end=P.first+D.rows.length-1,save=x=>'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'+new XMLSerializer().serializeToString(x.documentElement);
if(P.tb&&end>P.tb.a.r2){const t=xml(await text(wb,P.tb.path)),E=t.documentElement,fx=e=>{const a=area(e.getAttribute("ref"));a&&a.r2===P.tb.a.r2&&e.setAttribute("ref",colL(a.c1)+a.r1+":"+colL(a.c2)+end)};fx(E);els(t,"autoFilter").forEach(fx);wb.out[P.tb.path]=save(t)}
const dm=els(d,"dimension")[0],da=dm&&area(dm.getAttribute("ref"));da&&end>da.r2&&dm.setAttribute("ref",colL(da.c1)+da.r1+":"+colL(da.c2)+end);wb.out[S.path]=save(d);
/* a template with formulas works them out again when it opens */
if(els(d,"f").length||wb.ents.some((e=>"xl/calcChain.xml"===e.name))){const w=xml(await text(wb,"xl/workbook.xml")),c=els(w,"calcPr")[0];c&&(c.setAttribute("fullCalcOnLoad","1"),wb.out["xl/workbook.xml"]=save(w))}
return{blob:await zip(wb),skipF}}
window._xl={open,sheet,plan,match,fill,norm,colL};
})();
