/* Adding stages from a spreadsheet: the Sheet card, opened and laid out like Scan. A file dropped on the paste box or given to the card is read by
   xlsx-read.js; this shows what was found (stages, groups, which column holds what, anything left out) and lets you fix a
   wrong match or pick another sheet. Nothing is added until you press Add. The rows then go through _stImport in app.js,
   the same add step a paste uses, so undo, repeats, order and the Log work the same way.
   Groups become folders only while Folders (Optional row) is on; it is never turned on from here. The frame and drop area are
   Scan's (css/base.css, css/scan.css), the lines inside the File screen's (css/file.css). Loaded on first use, with the reader, by _xlLoad("read") in core.js. */
(function(){
const X=window._xl,$=e=>document.getElementById(e),E=e=>_escH(String(e==null?"":e)),ic=n=>_scIc(_icP(n)),FDC="#e879f9",MAX=20971520;
const pl=(n,a,b)=>n+" "+(1===n?a:b||a+"s");
/* each import that starts a session of its own (the table is not saving to a bookmark) is kept as a bookmark named after the file */
const bkName=()=>{const b=J.name.replace(/\.[^.]+$/,"").trim()||"Spreadsheet",t=_bkmkLoadSlots();let n=b,k=2;for(;t.some((s=>s.label===n));)n=b+" ("+k+++")";return n};
const bkNew=()=>!_bkmkActiveSlotId||"auto"===_bkmkActiveSlotId||!stages.length;
function bookmark(n){const t=_bkmkLoadSlots();if(t.length>=BKMK_MAX_SLOTS)return" The bookmark list is full, so no bookmark was made.";const e=_getState();e.id=_bkmkGenId();e.icon=null;e.label=n;e.named=!0;t.unshift(e);if(!_bkmkSaveSlotsArr(t))return"";
_bkmkUnlinkEv();_bkmkActiveSlotId=e.id;autoSaveEnabled&&_lsPut(BKMK_KEYS[0],null);_bkmkAutoSig=_bkmkStateSig(e);_bkmkRender();btnFlash("bkmkbtn","s");return" Saved as the bookmark "+n+"."}
let J=null,busy=0;

/* the card, made once: the same frame, drop area and footer as Scan */
let BUSY="";const SS=/\.(xlsx|xlsm|xls|csv)$/i;
function mount(){let p=$("imppop");if(p)return p;p=document.createElement("div");p.className="cfm scn-empty";p.id="imppop";p.setAttribute("role","dialog");p.setAttribute("aria-labelledby","imp-ttl");
p.innerHTML='<div class="scn-hd"><span>'+ic("app:sheet-import")+'<b id="imp-ttl" style="font-weight:inherit">Sheet</b></span><button type="button" class="hclose" data-a="close" aria-label="Close">&times;</button></div><input type="file" accept=".xlsx,.xlsm,.csv" hidden id="imp-file"><div class="sp-body" id="impbody"></div><div class="rc-ft" id="impft"></div>';
document.body.appendChild(p);_PANELS.imp={pop:"imppop",btn:"si-sheet",cls:"show",close:()=>close()};
const file=$("imp-file");file.addEventListener("change",(()=>{const f=file.files[0];open(f);file.value=""}));
p.addEventListener("click",(e=>{const t=e.target.closest("[data-a]");t&&p.contains(t)&&!t.disabled&&act(t.dataset.a,t)}));
/* a file dragged over the card, or pasted into it */
const off=()=>p.classList.remove("drag"),take=L=>{const a=[...L||[]],f=a.find((f=>SS.test(f.name)))||a[0];f&&open(f);return!!f};
p.addEventListener("dragover",(e=>{e.dataTransfer&&[...e.dataTransfer.types||[]].includes("Files")&&(e.preventDefault(),p.classList.add("drag"))}));
p.addEventListener("dragleave",(e=>{p.contains(e.relatedTarget)||off()}));
p.addEventListener("drop",(e=>{e.preventDefault();off();take(e.dataTransfer&&e.dataTransfer.files)}));
p.addEventListener("paste",(e=>{e.clipboardData&&take(e.clipboardData.files)&&e.preventDefault()}));return p}
function show(){const p=mount(),on=_sideOn("imppop");closeRecall();_sideOn("scanpop")&&!_SCAN.items.length&&closeScan();
if(!on){document.body.appendChild(p);draw();_panelShow("imp");_sfScan()}btnFlash("si-sheet","i");btnFlash("si-box-xl","i");_sideDock();const d=$("imp-drop");!on&&d&&d.focus({preventScroll:!0})}
function close(){if(!_sideOn("imppop"))return;_panelHide("imp");J=null;_sideDock()}
/* the drop area: tall while there is no file, one line after */
function drop(){const n=!J||!!J.err;return'<button type="button" class="scn-drop" id="imp-drop" data-a="browse">'+(BUSY?_empHtml("Reading "+E(BUSY),"",{sm:1,ico:"upload"}):n?_empHtml("Drop a spreadsheet","or paste, or <u>browse</u>",{sm:1,ico:"upload"}):ic("app:sheet-import")+"<span>Another file: drop, paste or <u>browse</u></span>")+"</button>"}

/* ---- reading the file ---- */
const WHY={type:["That file is not a spreadsheet","Choose an .xlsx or .csv file. Nothing was added."],lock:["This file can’t be opened","“%” is an older .xls file, or it has a password. Open it in Excel, save it as an Excel Workbook (.xlsx) without a password, then choose it again. Nothing was added."],
big:["That file is too large","Spreadsheets up to 20 MB, and .csv files up to 5 MB, can be read. “%” is %s. Nothing was added."],bad:["This file is damaged","“%” couldn’t be read to the end. Open it in Excel and save it again, then choose the new file. Nothing was added."],
old:["This browser can’t open Excel files","Update the browser, or save the sheet as .csv and choose that. Nothing was added."]};
const mb=n=>n>=1048576?(n/1048576).toFixed(1).replace(/\.0$/,"")+" MB":Math.max(1,Math.round(n/1024))+" KB";
async function open(f){if(!f||busy)return;const csv=/\.csv$/i.test(f.name)||/text\/csv/.test(f.type),xl=/\.(xlsx|xlsm)$/i.test(f.name);
if(!csv&&!xl&&!/\.xls$/i.test(f.name))return void showInf(WHY.type[0]+". "+WHY.type[1],"e");
busy=1;BUSY=f.name;_siXlTip(0,"Reading "+f.name);const P=$("imppop");if(P&&_sideOn("imppop")){J=null;draw();P.classList.add("run")}const s=document.getElementById("si-wrap");s&&s.classList.add("xl-busy");
let o={name:f.name,size:f.size,csv};try{if(/\.xls$/i.test(f.name))throw{code:"lock"};if(f.size>(csv?5242880:MAX))throw{code:"big"};if(!csv&&"undefined"==typeof DecompressionStream)throw{code:"old"};
const buf=await f.arrayBuffer(),wb=csv?X.csv(buf,f.name):await X.open(buf),B=await X.readBook(wb);Object.assign(o,{wb,B,i:B.pick<0?0:B.pick,fix:null,all:!1,changed:0});pickSheet(o,o.i)}
catch(e){o.err=WHY[e&&e.code]?e.code:"bad"}finally{busy=0;BUSY="";_siXlTip(0);P&&P.classList.remove("run");s&&s.classList.remove("xl-busy")}
if("type"===o.err)return void showInf(WHY.type[0]+". "+WHY.type[1],"e");
J=o;mount();draw();show()}
function pickSheet(o,i){const s=o.B.sheets.find((e=>e.i===i))||o.B.sheets[0];o.i=s.i;o.S=s.S||null;o.R=s.R||null;o.sheetErr=s.err||"";o.fix=null;o.changed=0}

/* ---- what will be added ---- */
const FIELDS=["nm","grp","na","eu","asia","tw"];
function fld(k){if("nm"===k){const e=(_CA.flatMap((g=>g.items)).find((e=>"nm"===e.k)))||{};return{t:"Stage name",c:e.col,ic:e.icon}}if("grp"===k)return{t:"Group",c:FDC,ic:_FD_IC};
return X.RG.includes(k)?{t:{na:"NA ID",eu:"EU ID",asia:"Asia ID",tw:"TW ID"}[k],c:"var(--rtag-"+k+"-fg)",bg:"var(--rtag-"+k+"-bg)",br:"var(--rtag-"+k+"-br)",ic:_icP("app:region-"+k)}:null}
const sty=f=>f?(f.bg?"--f:"+f.c+";--fb:"+f.bg+";--fr:"+f.br:"--f0:"+f.c):"";
/* every stage that would be added, with its group: one sheet, or every sheet of the same layout as a group each */
function rows(){const R=J.R;if(!R)return[];if(!J.all)return R.stages;const out=[];J.B.sheets.forEach((s=>{if(!s.R||s.R.fp!==R.fp)return;const r=J.fix?X.read(s.S,{fix:J.fix}):s.R;r.stages.forEach((e=>out.push(Object.assign({},e,{g:s.name.trim()}))))}));return out}
const groups=L=>[...new Set(L.map((e=>e.g)).filter(Boolean))];
/* the same check a paste makes: name and the ID in the region the table uses */
function fresh(L){const o=_stKeys(),out=[];L.forEach((s=>{const u=_rgPick(s.ids),y=s.nm.toLowerCase()+"|"+(s.ids[u]||"");o.has(y)||(o.add(y),out.push(s))}));return out}

/* ---- drawing ---- */
const btn=(a,t,c,x)=>'<button type="button" class="btn'+(c?" "+c:"")+'" data-a="'+a+'"'+(x||"")+">"+t+"</button>";
const hd=(t,em,r)=>'<div class="sgrp sc-hd">'+t+(em?"<em>"+em+"</em>":"")+(r?'<span class="xf-r">'+r+"</span>":"")+"</div>";
const msg=(c,t,h,r)=>'<div class="scard"><div class="xf-n"><span class="xf-o '+c+'">'+ic("app:ui-warning")+"</span><div><b>"+t+"</b><i>"+h+"</i></div>"+(r?'<span class="xf-a">'+r+"</span>":"")+"</div></div>";
const cl=t=>'<span class="xf-cl">'+t+"</span>",ln=(i,t,v,r)=>'<div class="xf-l xf-fd"><span class="xf-i">'+i+"</span><span>"+t+'</span><span class="xf-v">'+v+"</span><span>"+(r||"")+"</span></div>";
const lab=k=>{const f=fld(k);return f?'<span class="xf-f" style="'+sty(f)+'">'+_scIc(f.ic)+"<span>"+f.t+"</span></span>":'<span class="xf-f"><span>Leave out</span></span>'};
const dd=(k,c,al)=>'<button type="button" class="sdrop-btn xf-mb'+(k?"":" bl")+'" style="'+sty(fld(k))+'" aria-haspopup="menu" aria-label="'+E(al)+'" data-a="pick:'+c+'">'+lab(k)+'<span class="dd-car"></span></button>';
const HOW={values:"found by its values",order:"in the usual order, check it",spelling:"close spelling",saved:"remembered"};
function col(e){const k=e.k,n="num"===k,w=k&&HOW[e.how]||e.why||"";
return'<div class="xf-l xf-mt" style="'+sty(fld(k))+'">'+cl(e.l)+'<span class="xf-v xf-nm">'+(e.t?E(e.t):'<span class="xf-mu">No name</span>')+(w?' <span class="xf-mu">('+E(w)+")</span>":"")+'</span><span class="xf-da"></span><span>'+(n?'<span class="xf-mu">Row numbers, left out</span>':dd(k,e.c,(e.t||e.l)+" holds"))+"</span></div>"}
function draw(){const b=$("impbody"),ft=$("impft");if(!b)return;const y=b.scrollTop,n=!J||!!J.err;$("imppop").classList.toggle("scn-empty",n);b.innerHTML=drop()+(J?body():"");ft.innerHTML=n?"":foot();ft.hidden=n;b.scrollTop=y;b.querySelectorAll("svg[data-ic]").forEach(_icFill);_sideDock()}
function body(){if(J.err){const w=WHY[J.err];return msg("e",w[0],w[1].replace("%",E(J.name)).replace("%s",mb(J.size)))}
const R=J.R,many=J.B.sheets.length>1,sh=many?_ddBtnH("","<em>Sheet</em> "+E(J.all?"All sheets":J.B.sheets.find((e=>e.i===J.i)).name),"",{attr:' data-a="sheet"'}):"";
const L=rows(),N=fresh(L),G=groups(L),fd=!!O.fd&&G.length>0,rep=L.length-N.length,named=!String(sessionName||"").trim(),sname=J.all?"":(J.B.sheets.find((e=>e.i===J.i))||{}).name||"";
const sub=!R?"This sheet couldn’t be read.":!L.length?"No stages on this sheet.":pl(L.length,"stage")+(G.length?" in "+pl(G.length,"group"):"")+"."+(rep?" "+(rep===L.length?"All of them are":rep+" "+(1===rep?"is":"are"))+" already in the table.":"")+(named&&sname&&N.length?" The session will be named "+E(sname)+".":"")+(N.length?bkNew()?" It is saved as the bookmark "+E(bkName())+".":" The bookmark you are working in keeps it.":"");
let h='<div class="scard"><div class="xf-n"><span class="xf-o">'+ic("ext:file-text")+"</span><div><b>"+E(J.name)+"</b><i>"+sub+"</i></div>"+(sh?'<span class="xf-a">'+sh+"</span>":"")+"</div></div>";
if(!R)return h+msg("e","This sheet couldn’t be read","Pick another sheet, or open the file in Excel, save it again and choose the new file. Nothing was added.");
const o=!L.length&&J.B.sheets.filter((e=>e.R&&e.R.stages.length&&e.i!==J.i)).sort(((a,b)=>b.R.stages.length-a.R.stages.length))[0];
if(!o&&!R.head&&!R.cols.some((e=>"nm"===e.k)))return h+msg("e","No column names found","None of the first 30 rows has a stage name or region columns, and there are no ID columns to go by. Nothing was added. Check the file, or choose another.");
if(!L.length){return h+'<div class="scard xf-none">'+_empHtml("No stages on this sheet",o?"The sheet "+E(o.name)+" has "+pl(o.R.stages.length,"stage")+".":"Each stage needs a name in the column picked for Stage name below.",{ico:!1})+(o?btn("use:"+o.i,"Use "+E(o.name),"p"):"")+"</div>"+cols(R)}
G.length&&!O.fd&&(h+=msg("w","Folders is off, so the groups are not used","The stages go in as one list. Turn Folders on in the Optional row to put each group in its own folder.",btn("fd","Turn on Folders")));
!R.head&&(h+=msg("w","No row of column names","Each column was read from its values, and the IDs in the usual order: NA, EU, Asia, TW. Check them below."));
h+=cols(R);
const ex=R.extra,SK={"group title":["group title row","group title rows"],"column names again":["repeated row of column names","repeated rows of column names"],"no stage name":["row with no stage name","rows with no stage name"],"IDs but no stage name":["row with IDs but no stage name","rows with IDs but no stage name"],"a number where the name goes":["row with a number for a name","rows with a number for a name"]},sk={};R.skip.forEach((e=>SK[e.why]&&(sk[e.why]=(sk[e.why]||0)+1)));const sks=Object.entries(sk).map((([k,v])=>v+" "+SK[k][1===v?0:1])).join(", ");
(ex.length||sks)&&(h+='<div class="scard">'+hd("Left out","Pick one to use it")+ex.map((e=>col(Object.assign({},R.cols[e.c-1],{k:"",how:"",why:e.why}),R.stages[0]))).join("")+(sks?ln(ic("app:action-none"),"Rows skipped",sks):"")+"</div>");
fd&&(h+='<div class="scard">'+hd("Groups","Each becomes a folder")+G.map((g=>{const n=N.filter((s=>s.g===g)).length,old=_FD.some((f=>f.n===g));return ln('<svg viewBox="0 0 24 24" fill=none style="color:'+FDC+'">'+_FD_IC+"</svg>",E(g),n?pl(n,"new stage"):"Already in the table",'<span class="xf-mu">'+(n?old?"Into the folder of that name":"New folder":"")+"</span>")})).join("")+"</div>");
return h}
function cols(R){return'<div class="scard">'+hd("Columns",R.head?"Found in row "+R.head:"Read from their values",'<button type="button" class="sc-rst" aria-label="Match again from the column names" data-tip="Match again from the column names" data-a="rematch">'+ic("app:ui-reset")+"</button>")+R.cols.filter((e=>e.k)).map((e=>col(e))).join("")+'<div class="xf-h">Your choices are remembered for this layout, in this browser only.</div></div>'}
function foot(){const L=J&&!J.err&&J.R?fresh(rows()):[],n=L.length;return'<button type="button" class="btn p rc-go" data-a="add"'+(n?"":" disabled")+">"+(n?"Add "+pl(n,"stage"):"Add stages")+"</button>"}

/* ---- choices ---- */
function setCol(c,k){const R=J.R,fix={};R.cols.forEach((e=>fix[e.c]=e.k));fix[c]=k;J.fix=fix;J.changed=1;J.R=X.read(J.S,{fix})}
function act(a,b){const[k,v]=a.split(/:(.*)/);switch(k){case"close":return close();case"browse":return BUSY||$("imp-file").click();case"fd":return O.fd||togO("fd"),draw();case"use":return pickSheet(J,+v),J.all=!1,draw();
case"rematch":X.mem.forget(J.R.fp);J.fix=null;J.changed=0;J.R=X.read(J.S);return draw();
case"sheet":return _ddOpen("imp-sheet",b,{css:"min-width:200px",html:J.B.sheets.map((s=>_ddRow(s.i,E(s.name),{on:!J.all&&s.i===J.i,h:s.R?pl(s.R.stages.length,"stage"):"Can’t be read"}))).join("")+(J.B.bySheet?_ddSep()+_ddRow("all","All sheets, one group each",{on:J.all}):""),pick:i=>{"all"===i?(pickSheet(J,J.B.pick),J.all=!0):(pickSheet(J,+i),J.all=!1);draw()}});
case"pick":{const c=+v,cur=J.R.cols[c-1].k,used=f=>{const e=J.R.cols.find((e=>e.c!==c&&e.k===f));return e?"In "+e.l:""},row=f=>{const x=fld(f);return _ddRow(f,x?x.t:"Leave out",{on:cur===f,c:x?x.c:"",ico:x?_scIc(x.ic):ic("app:action-none"),h:used(f)})};
return _ddOpen("imp-menu",b,{key:c,css:"min-width:180px",html:row("nm")+row("grp")+_ddHdr("IDs")+X.RG.map(row).join("")+_ddSep()+row(""),pick:f=>{setCol(c,f||"");draw()}})}
case"add":return add()}}
function add(){const L=fresh(rows());if(!L.length)return;const G=groups(L),fd=!!O.fd&&G.length>0,sname=J.all?"":(J.B.sheets.find((e=>e.i===J.i))||{}).name||"";
J.changed&&X.mem.put(J.R.fp,Object.fromEntries(J.R.cols.map((e=>[e.c,e.k]))));
pushUndo("Add from a spreadsheet");const id={};let made=0;
/* each group into the folder of the same name, or a new one, in file order */
fd&&G.forEach((g=>{const f=_FD.find((f=>f.n===g));if(f)return void(id[g]=f.id);const n={id:"f"+Date.now().toString(36)+Math.random().toString(36).slice(2,5),n:g,c:_FD_C[_FD.length%_FD_C.length],f:!1};_FD.push(n);_FD_IMP.set(n.id,JSON.parse(JSON.stringify(n)));id[g]=n.id;made++}));fd&&_fdSave();
!String(sessionName||"").trim()&&sname&&_ssnNameSet(sname);
const used=new Set;fd&&L.forEach((s=>used.add(s.g)));const bk=bkNew()&&bkName();
_stImport(L.map((s=>({name:s.nm,as:Object.assign({},s.ids),fd:fd?id[s.g]||"":""}))),(r=>pl(r,"stage")+" added"+(fd?" in "+pl(used.size,"folder"):"")+"."+(bk&&r?bookmark(bk):"")));
close()}

window._imp={open,show,close};
})();
