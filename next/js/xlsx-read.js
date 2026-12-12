/* Reading a stage list out of an .xlsx whose layout changes from week to week. Nothing here is fixed to one layout:
   the column names are found by their labels (a list of known wordings, then near spellings), and by their values when
   a column has no label. Groups come from a group column, from group title rows, or not at all (a flat list).
   _xl.read(sheet, {fix}) -> what was found, and the stages   _xl.readBook(wb) -> every sheet read, the likeliest picked
   _xl.mem.get(fp) / _xl.mem.put(fp, cols) -> column choices remembered per layout, in this browser only.
   Builds on the shared reader in xlsx.js. */
(function(){
const X=window._xl;if(!X)return;
const {lab,id,dash,RG,NAMES,norm}=X,GRPW=/^(group|grp|team|set|batch|pool|squad|block|round|section|bucket|week|day)\b/i;
function read(S,o){o=o||{};const at0=(r,c)=>S.at(r,c);
/* a cell under a merge reads as the merge's own value, down the first column only, so group columns written once per block fill in */
const mv=new Map;S.merges.forEach((m=>{if(m.r2>m.r1){const v=at0(m.r1,m.c1);if(v)for(let r=m.r1+1;r<=m.r2;r++)mv.set(r+","+m.c1,v)}}));
const at=(r,c)=>at0(r,c)||mv.get(r+","+c)||"",wide=new Set;S.merges.forEach((m=>{m.c2>m.c1&&m.r1===m.r2&&wide.add(m.r1)}));
const maxR=Math.min(S.maxR,5000),maxC=Math.min(S.maxC,60),R={head:0,headHow:"",cols:[],grp:0,grpHow:"none",stages:[],skip:[],extra:[],groups:[],fp:"",saved:!1,warn:[]};
/* the column names: the row (in the first 30) with the most labels we know, with a stage name or two regions among them */
let best=null;for(let r=1;r<=Math.min(maxR,30);r++){let n=0,nm=0,rg=0;for(let c=1;c<=maxC;c++){const l=lab(at0(r,c));if(!l||!l.k)continue;n++;"nm"===l.k&&(nm=1);RG.includes(l.k)&&rg++;if(id(at0(r,c)))n-=9}
(n>=2&&(nm||rg>=2))&&(!best||n>best.n)&&(best={r,n})}
R.head=best?best.r:0;R.headHow=best?"row "+best.r+" has "+best.n+" known column names":"no row of column names: columns read from their values";
const H=R.head,cols=[];for(let c=1;c<=maxC;c++){const t=H?at0(H,c):"",l=t?lab(t):null;cols.push({c,l:X.colL(c),t,k:l?l.k:"",how:l?l.how:"",v:l?l.v:"",rank:l?l.rank:99,kind:l?l.kind:""})}
/* one column per field: the best wording keeps it */
["nm","num","grp",...RG].forEach((k=>{const h=cols.filter((e=>e.k===k)).sort(((a,b)=>a.rank-b.rank||a.c-b.c));h.slice(1).forEach((e=>{e.k="";e.dup=k}))}));
/* columns without a label are read from their values, over the rows under the column names */
const rows=[];for(let r=H+1;r<=maxR;r++)rows.push(r);
const prof=c=>{let n=0,ids=0,ds=0,txt=0,sh=0,ints=0,len=0;const d=new Map;rows.forEach((r=>{const v=at(r,c);if(!v)return;n++;if(id(v))ids++;else if(dash(v))ds++;else{txt++;len+=v.length;v.length<=14&&sh++;/^\d{1,4}$/.test(v)&&ints++;d.set(v,(d.get(v)||0)+1)}}));return{n,ids,ds,txt,sh,ints,dist:d.size,rep:[...d.values()].filter((x=>x>1)).length,len:txt?len/txt:0}};
const P=new Map;cols.forEach((e=>P.set(e.c,prof(e.c))));
const free=e=>!e.k&&!e.t&&!e.dup,has=k=>cols.some((e=>e.k===k));
if(!has("nm")){const c=cols.filter((e=>free(e)||!H&&!e.k)).map((e=>({e,p:P.get(e.c)}))).filter((x=>x.p.txt>=2&&x.p.ints<x.p.txt/2)).sort(((a,b)=>b.p.dist-a.p.dist||b.p.len-a.p.len))[0];c&&(c.e.k="nm",c.e.how="values")}
if(!H){let i=0;cols.forEach((e=>{const p=P.get(e.c);!e.k&&p.n>=2&&(p.ids+p.ds)>=.6*p.n&&p.ids&&(i<4?(e.k=RG[i++],e.how="order"):e.newRg=1)}))}
/* with no column names, only a list that has ID columns counts: plain notes are not stages */
if(!H&&!cols.some((e=>RG.includes(e.k))))cols.forEach((e=>{e.k="";e.how=""}));
if(H&&!has("num")||!H&&cols.some((e=>RG.includes(e.k)))&&!has("num")){const c=cols.find((e=>(free(e)||!H&&!e.k)&&(x=>x.n>=2&&x.ints===x.txt&&x.txt>=.8*x.n&&x.dist>=.8*x.txt)(P.get(e.c))));c&&(c.k="num",c.how="values")}
if(!has("grp")){const nm=cols.find((e=>"nm"===e.k)),c=cols.filter((e=>(free(e)||!H&&!e.k)&&e!==nm)).find((e=>{const p=P.get(e.c);return p.n>=2&&!p.ids&&p.sh===p.txt&&p.txt>=.5*p.n&&(p.dist<=Math.max(1,p.txt/2)||p.rep>0)}));c&&(c.k="grp",c.how="values")}
/* the layout's fingerprint is its column names in order (blank where there is none), never the file name */
let last=0;cols.forEach((e=>(e.t||e.k||P.get(e.c).n)&&(last=e.c)));cols.length=last;
R.fp=(H?"h:":"v:")+cols.map((e=>H?norm(e.t):P.get(e.c).n?"x":"")).join("|");
/* choices remembered for this layout, then the ones made in the confirm step, win over what was guessed */
const mem=o.fix?null:X.mem.get(R.fp),fx=o.fix||mem;if(fx){R.saved=!!mem;for(const c in fx){const e=cols[c-1];if(e){const k=fx[c];k&&cols.forEach((x=>x!==e&&x.k===k&&(x.k="",x.how=""))),e.k=k,e.how=mem?"saved":"you"}}}
R.cols=cols;const C={};cols.forEach((e=>e.k&&(C[e.k]=e.c)));R.grp=C.grp||0;
/* anything left over is listed and ignored */
cols.forEach((e=>{if(e.k)return;const p=P.get(e.c);if(!e.t&&!p.n)return;R.extra.push({c:e.c,l:e.l,t:e.t,why:e.dup?"another "+NAMES[e.dup]+" column":"rg"===e.kind||e.newRg?"a region the app has no field for":"fb"===e.kind?"feedback":"sc"===e.kind?"scores":e.t?"no field for it":"no column name"})}));
if(!C.nm){R.warn.push("No stage name column found. Pick one in the confirm step.");return R}
const hl=cols.filter((e=>e.t)).map((e=>[e.c,norm(e.t)])),G=new Set;let g="";
/* the first group's title can sit just above the column names when they repeat for every group */
for(let r=H-1;r>=1;r--){const v=[];for(let c=1;c<=maxC;c++)at0(r,c)&&v.push(at0(r,c));if(!v.length)continue;1===v.length&&GRPW.test(v[0])&&!/^(week|day)\b/i.test(v[0])&&(g=v[0].trim().replace(/\s+/g," "),G.add(g));break}
for(let r=H+1;r<=maxR;r++){const cs=[];for(let c=1;c<=maxC;c++){const v=at0(r,c);v&&(c!==C.num||!/^\d+$/.test(v))&&cs.push([c,v])}
const sk=w=>R.skip.push({r,why:w});
if(!cs.length){sk(C.num&&at0(r,C.num)?"no stage name":"blank");continue}
if(hl.length>=2&&hl.filter((([c,t])=>norm(at0(r,c))===t)).length>=Math.max(2,.6*hl.length)){sk("column names again");continue}
const ids={};RG.forEach((k=>ids[k]=C[k]?id(at(r,C[k])):""));const anyId=RG.some((k=>ids[k]));
/* a group title row: one value and no IDs, set apart (spread across the row, in a column that is not the name, or worded like a group) */
if(1===cs.length&&!anyId){const[c,v]=cs[0];if(wide.has(r)||c!==C.nm||GRPW.test(v)||/^[A-Z]$/.test(v)){g=v.trim().replace(/\s+/g," ");G.add(g);sk("group title");continue}}
const nm=at0(r,C.nm);if(!nm){sk(anyId?"IDs but no stage name":"no stage name");continue}
if(id(nm)&&!anyId){sk("a number where the name goes");continue}
const gc=C.grp?at(r,C.grp).trim().replace(/\s+/g," "):"";gc&&(g=gc);g&&G.add(g);
R.stages.push({r,nm:nm.trim(),ids,g:C.grp||G.size?g:""})}
R.groups=[...new Set(R.stages.map((e=>e.g)).filter(Boolean))];R.grpHow=C.grp?(cols[C.grp-1].how==="values"?"column "+X.colL(C.grp)+" by its values":"column "+X.colL(C.grp)+" by its name"):G.size?"group title rows":"none: a flat list";
return R}

/* every sheet, the one with the most stages first picked */
async function readBook(wb){const out=[];for(let i=0;i<wb.sheets.length;i++){try{const S=await X.sheet(wb,i);out.push({i,name:wb.sheets[i].name,S,R:read(S)})}catch(e){out.push({i,name:wb.sheets[i].name,err:e.code||"bad"})}}
const ok=out.filter((e=>e.R)),fl=ok.filter((e=>e.R.stages.length&&!e.R.groups.length));let pick=ok.length?ok.reduce(((a,b)=>b.R.stages.length>a.R.stages.length?b:a)):null;/* the same layout on several sheets with no groups of their own: each sheet can be a group, named after the sheet */
const bySheet=fl.length>1&&fl.every((e=>e.R.fp===fl[0].R.fp));return{sheets:out,pick:pick?pick.i:-1,bySheet}}

/* remembered column choices: {fingerprint: {column number: field}}, kept in this browser and out of the data file */
const KEY="_snm_imp",ld=()=>{try{const v=JSON.parse(("function"==typeof _lsGet?_lsGet(KEY):localStorage.getItem(KEY))||"{}");return v&&"object"==typeof v?v:{}}catch(e){return{}}},
sv=v=>{const s=JSON.stringify(v);try{"function"==typeof _lsPut?_lsPut(KEY,s):localStorage.setItem(KEY,s)}catch(e){}};
X.mem={get:fp=>{const v=ld()[fp];return v&&v.m||null},put:(fp,m)=>{const v=ld();v[fp]={m,t:Date.now()};const k=Object.keys(v).sort(((a,b)=>v[b].t-v[a].t));k.slice(30).forEach((x=>delete v[x]));sv(v)},forget:fp=>{const v=ld();delete v[fp];sv(v)},clear:()=>sv({})};
Object.assign(X,{read,readBook});
})();
