/* Reads the mocked layouts with the app's spreadsheet reader (next/js/xlsx.js and xlsx-read.js) in Chromium and prints what was found for each.
   python3 tools/import-check/layouts.py /tmp/fx   then   node tools/import-check/check.js /tmp/fx [a real .xlsx]
   Nothing leaves this machine: every request that is not to the local server is stopped. */
const fs=require('fs'),path=require('path'),B=require('./page.js'),ROOT=B.ROOT;
const FX=path.resolve(process.argv[2]||'fx'),cases=JSON.parse(fs.readFileSync(path.join(FX,'cases.json'),'utf8'));
const REAL=process.argv[3];
(async()=>{const s=await B.serve();const {b,p,errs}=await B.open(s);
await p.evaluate(()=>_xlLoad('read'));
await p.evaluate(()=>_xl.mem.clear());
const run=(b64,f)=>p.evaluate(async([b64,f])=>{const u=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));const wb=/\.csv$/i.test(f||'')?_xl.csv(u.buffer,f):await _xl.open(u.buffer);const B=await _xl.readBook(wb);const pk=B.sheets.find(e=>e.i===B.pick);const R=pk.R;
 const map={};R.cols.forEach(e=>e.k&&(map[e.l]=e.k));const how={};R.cols.forEach(e=>e.k&&(how[e.l]=e.how));
 const sk={};R.skip.forEach(e=>sk[e.why]=(sk[e.why]||0)+1);
 return{sheet:pk.name,sheets:B.sheets.map(e=>e.name+" ("+(e.R?e.R.stages.length:0)+")"),bySheet:!!B.bySheet,head:R.head,headHow:R.headHow,grpHow:R.grpHow,map,how,extra:R.extra.map(e=>e.l+" "+(e.t||"")+": "+e.why),n:R.stages.length,groups:R.groups,ids:R.stages.map(e=>e.ids),first:R.stages[0],last:R.stages[R.stages.length-1],sk,fp:R.fp,saved:R.saved,warn:R.warn}},[b64,f]);
let pass=0;const out=[];
for(const c of cases){const r=await run(fs.readFileSync(path.join(FX,c.f)).toString('base64'),c.f);const e=c.exp,bad=[];
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 r.n!==e.n&&bad.push('stages '+r.n+' (want '+e.n+')');!eq(r.groups,e.groups)&&bad.push('groups '+JSON.stringify(r.groups));
 for(const l in e.map)r.map[l]!==e.map[l]&&bad.push('column '+l+' is '+(r.map[l]||'nothing')+' (want '+e.map[l]+')');
 for(const l in r.map)!(l in e.map)&&bad.push('column '+l+' also took '+r.map[l]);
 const xl=r.extra.map(x=>x.split(' ')[0]);!eq(xl,e.extra)&&bad.push('extra '+JSON.stringify(r.extra));
 'head' in e&&r.head!==e.head&&bad.push('names row '+r.head);e.ids&&!eq(r.ids,e.ids)&&bad.push('ids '+JSON.stringify(r.ids));
 e.sheet&&r.sheet!==e.sheet&&bad.push('sheet '+r.sheet);e.bySheet&&!r.bySheet&&bad.push('sheet per group not seen');
 bad.length||pass++;out.push({c,r,bad})}
for(const {c,r,bad} of out){console.log('\n'+(bad.length?'FAIL':'PASS')+'  '+c.f+'\n  case:    '+c.why);
 console.log('  sheet:   '+r.sheet+(r.sheets.length>1?'  (of '+r.sheets.join(', ')+')'+(r.bySheet?', each sheet can be a group':''):''));
 console.log('  names:   '+r.headHow);console.log('  columns: '+Object.entries(r.map).map(([l,k])=>l+'='+k+(r.how[l]!=='label'?' ('+r.how[l]+')':'')).join('  '));
 console.log('  groups:  '+r.grpHow+(r.groups.length?' -> '+r.groups.join(', '):''));
 r.extra.length&&console.log('  ignored: '+r.extra.join('; '));Object.keys(r.sk).length&&console.log('  skipped: '+Object.entries(r.sk).map(([k,v])=>v+' '+k).join(', '));
 console.log('  stages:  '+r.n+', first "'+r.first.nm+'" '+JSON.stringify(r.first.ids));
 c.exp.ids&&r.ids.forEach((x,i)=>console.log('  ids row '+(i+1)+': '+JSON.stringify(x)));
 bad.forEach(x=>console.log('  !! '+x))}
// remembered matches: fix one column on case 6, then a copy under another name reads the same with no fixing
const f6=fs.readFileSync(path.join(FX,'06 extra columns.xlsx')).toString('base64');
const m=await p.evaluate(async b64=>{const u=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));const wb=await _xl.open(u.buffer);const S=await _xl.sheet(wb,0);const R=_xl.read(S);
 const fix={};R.cols.forEach(e=>fix[e.c]=e.k);fix[10]="";fix[1]="";const R2=_xl.read(S,{fix});_xl.mem.put(R2.fp,fix);
 const wb2=await _xl.open(u.slice().buffer);const R3=_xl.read(await _xl.sheet(wb2,0));return{before:R.groups,after:R3.groups,saved:R3.saved,grp:R3.grp,stored:Object.keys(localStorage).filter(k=>k.includes('snm')||k.includes('imp')).concat([String(localStorage.getItem('_snm_imp')).slice(0,60)]),inData:Object.keys(localStorage).filter(k=>k.startsWith('snomnom_')&&k.includes('imp'))}},f6);
const mp=m.saved&&m.grp===0&&m.after.length===0&&m.inData.length===0;mp&&pass++;
console.log('\n'+(mp?'PASS':'FAIL')+'  remembered matches\n  set column A (Group) to Leave out on 06, then opened a copy: saved='+m.saved+', groups before '+JSON.stringify(m.before)+', after '+JSON.stringify(m.after)+'\n  stored under _snm_imp (not a snomnom_ key, so not in the data file)');
if(REAL){const r=await run(fs.readFileSync(REAL).toString('base64'),REAL);console.log('\nREAL  UGC Tasks (Week 4)_v1.xlsx\n  names:   '+r.headHow+'\n  columns: '+Object.entries(r.map).map(([l,k])=>l+'='+k+(r.how[l]!=='label'?' ('+r.how[l]+')':'')).join('  ')+'\n  groups:  '+r.grpHow+' -> '+r.groups.join(', ')+'\n  stages:  '+r.n+', last "'+r.last.nm+'" '+JSON.stringify(r.last.ids)+'\n  skipped: '+JSON.stringify(r.sk)+(r.extra.length?'\n  ignored: '+r.extra.join('; '):''))}
console.log('\n'+pass+' of '+(cases.length+1)+' passed. Console errors: '+(errs.length?errs.join(' | '):'none'));
await b.close();s.close()})();
