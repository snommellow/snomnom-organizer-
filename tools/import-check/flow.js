/* The whole spreadsheet import in the real page: drop or choose a file, the confirm step, folders, undo and redo,
   repeats, wrong files, sheets, a fixed column remembered, and the paste formats that share the add step.
   python3 tools/import-check/layouts.py /tmp/fx   then   node tools/import-check/flow.js /tmp/fx "path/to/UGC Tasks (Week 4)_v1.xlsx" [phone]
   Nothing leaves this machine: every request that is not to the local server is stopped. */
const fs=require('fs'),path=require('path'),B=require('./page.js');
const FX=path.resolve(process.argv[2]||'fx'),REAL=process.argv[3],PHONE=process.argv[4]==='phone';
let pass=0,fail=0;const ok=(c,t,x)=>{c?pass++:fail++;console.log((c?'PASS  ':'FAIL  ')+t+(c||x===undefined?'':'\n      got: '+JSON.stringify(x)))};
(async()=>{const s=await B.serve();
const page=async()=>{const o=await B.open(s,PHONE?{vp:{width:390,height:844},touch:!0}:{});const reqs=[];o.p.on('request',r=>reqs.push(r.url()));o.reqs=reqs;return o};
const b64=f=>fs.readFileSync(f).toString('base64');
/* a file dropped on the paste box, the way a person drags it there */
const drop=(p,file,name,type)=>p.evaluate(([d,name,type])=>{const u=Uint8Array.from(atob(d),c=>c.charCodeAt(0)),f=new File([u],name,{type:type||''}),t=new DataTransfer;t.items.add(f);
 const el=document.getElementById('si');el.dispatchEvent(new DragEvent('dragover',{dataTransfer:t,bubbles:!0,cancelable:!0}));el.dispatchEvent(new DragEvent('drop',{dataTransfer:t,bubbles:!0,cancelable:!0}))},[file?b64(file):Buffer.from(name).toString('base64'),name,type]);
const shown=p=>p.waitForFunction(()=>{const e=document.getElementById('imppop');return e&&e.classList.contains('show')&&!e.classList.contains('run')&&!!e.querySelector('#impbody .scard')&&_layers.includes('imp')},null,{timeout:8000}).then(()=>p.waitForTimeout(300));
const body=p=>p.evaluate(()=>document.getElementById('impbody').innerText.replace(/\s+/g,' '));
const addBtn=p=>p.evaluate(()=>{const b=document.querySelector('#impft [data-a=add]');return{dis:!b||b.disabled,t:b?b.textContent.trim():''}});
/* on a phone the messages sit over a panel's footer for a few seconds; close them first, as a person would with their × */
const click=async(p,sel)=>{PHONE&&await p.evaluate(()=>document.querySelectorAll('#tstack .tcard-x').forEach(x=>x.click()));PHONE&&await p.waitForTimeout(400);await p.click(sel);await p.waitForTimeout(350)};
const state=p=>p.evaluate(()=>({n:stages.length,fd:_FD.map(f=>f.n),per:_FD.map(f=>stages.filter(s=>s.fd===f.id).length),name:sessionName,first:stages[0]&&{n:stages[0].name,as:stages[0].as},
 s3:stages[2]&&stages[2].name,s7:stages[6]&&stages[6].name,s17:stages[16]&&stages[16].as.tw,last:stages.length&&stages[stages.length-1].name,log:infLog[0]&&infLog[0].msg,ofd:!!O.fd}));
const bk=p=>p.evaluate(()=>{const t=_bkmkLoadSlots(),a=t.find(x=>x.id===_bkmkActiveSlotId);return{labels:t.map(x=>x.label),active:a?a.label:'',n:a?a.stages.length:0,fd:a&&a.folders?a.folders.length:-1}});
const W4=REAL&&fs.existsSync(REAL)?REAL:path.join(FX,'01 this week.xlsx');

/* 1. nothing of the reader loads with the page */
{const {b,p,reqs,errs}=await page();ok(!reqs.some(u=>/xlsx|import\.js/.test(u)),'the reader is not loaded with the page');
 ok(await p.evaluate(()=>!!document.getElementById('si-box-xl')),'the paste box has the spreadsheet button');
/* 2. Folders off: the line offering it, then a flat list */
 await drop(p,W4,'UGC Tasks (Week 4)_v1.xlsx');await shown(p);ok(reqs.some(u=>/js\/xlsx\.js/.test(u))&&reqs.some(u=>/import\.js/.test(u)),'the reader loads on the first drop');
 let t=await body(p);ok(/49 stages in 4 groups/.test(t),'confirm step: 49 stages in 4 groups',t.slice(0,200));ok(/Folders is off/.test(t),'confirm step: one line offering Folders while it is off');
 ok(/The session will be named Week 4/.test(t),'confirm step: says the session takes the sheet name');
 ok(/saved as the bookmark UGC Tasks \(Week 4\)_v1/.test(t),'confirm step: says it is saved as a bookmark named after the file',t.slice(0,240));
 ok(/A.*No name.*Group/.test(t)&&/os_tw,hk,mo/.test(t),'confirm step: the unnamed group column and the region columns are listed',t.slice(0,600));
 ok((await addBtn(p)).t==='Add 49 stages','the button says Add 49 stages',await addBtn(p));
 await click(p,'#impft [data-a=add]');let S=await state(p);
 ok(S.n===49&&S.fd.length===0&&!S.ofd,'Folders off: 49 stages in one list, no folders made, Folders still off',S);
 ok(S.name==='Week 4','the empty session name became the sheet name',S.name);
 ok(S.first.n==="Let's Play the World"&&S.first.as.na==='33296942310'&&S.first.as.tw==='33594713831','first stage, name and IDs exact',S.first);
 ok(S.s3==='Shanghai in Stickers/造景贴纸：沪上风情'&&S.s7==='提瓦特奇闻录','Chinese and mixed names kept',[S.s3,S.s7]);
 ok(S.s17==='','a "-" is no ID',S.s17);ok(S.log==='49 stages added. Saved as the bookmark UGC Tasks (Week 4)_v1.','the message names the bookmark, in the Log',S.log);
 let K=await bk(p);ok(K.active==='UGC Tasks (Week 4)_v1'&&K.n===49&&K.labels.length===1,'a bookmark named after the file, with the 49 stages, now saving the table',K);
/* 3. the same file again: everything is already there */
 await drop(p,W4,'UGC Tasks (Week 4)_v1.xlsx');await shown(p);t=await body(p);const a=await addBtn(p);
 ok(/All of them are already in the table/.test(t)&&a.dis,'a second import finds only repeats and adds nothing',[t.slice(0,160),a]);
 ok(!/The session will be named/.test(t),'a named session keeps its name');await click(p,'#imppop [data-a=close]');
/* 4. undo takes the import away in one step */
 await p.keyboard.press(process.platform==='darwin'?'Meta+z':'Control+z');await p.waitForTimeout(500);
 S=await state(p);ok(S.n===0,'one undo removes the whole import',S.n);
 ok(errs.length===0,'no console errors (Folders off run)',errs);await b.close()}

/* 5. Folders on: a folder per group, in file order; undo and redo take the folders too */
{const {b,p,errs}=await page();await p.evaluate(()=>{O.fd||togO('fd')});
 await p.click('#si-box-xl');await p.waitForTimeout(700);
 ok(await p.evaluate(()=>{const e=document.getElementById('imppop');return _sideOn('imppop')&&e.classList.contains('scn-empty')&&/Drop a spreadsheet/.test(e.innerText)&&document.getElementById('impft').hidden}),'the button opens the Sheet card with its drop area, like Scan');
 await click(p,'#imppop [data-a=close]');ok(await p.evaluate(()=>!_sideOn('imppop')),'and × closes it');
 await p.evaluate(()=>openScan());await p.waitForTimeout(400);await p.evaluate(()=>_impOpen());await p.waitForTimeout(500);ok(await p.evaluate(()=>_sideOn('imppop')&&!_sideOn('scanpop')),'opening Sheet closes an empty Scan');
 await p.evaluate(()=>openRecall());await p.waitForTimeout(500);ok(await p.evaluate(()=>_sideOn('rcpop')&&!_sideOn('imppop')),'opening Recall closes Sheet');
 await p.evaluate(()=>document.getElementById('si-sheet').click());await p.waitForTimeout(500);ok(await p.evaluate(()=>_sideOn('imppop')&&!_sideOn('rcpop')),'the Sheet button in the row does the same');
 const onCard=(kind)=>p.evaluate(([d,kind])=>{const u=Uint8Array.from(atob(d),c=>c.charCodeAt(0)),t=new DataTransfer;t.items.add(new File([u],'02 renamed.xlsx'));const e=document.getElementById('imp-drop');e.dispatchEvent(kind==='paste'?new ClipboardEvent('paste',{clipboardData:t,bubbles:!0,cancelable:!0}):new DragEvent('drop',{dataTransfer:t,bubbles:!0,cancelable:!0}))},[b64(path.join(FX,'02 renamed.xlsx')),kind]);
 for(const k of['drop','paste']){await onCard(k);await shown(p);ok(/5 stages/.test(await body(p)),'a file '+(k==='drop'?'dropped on':'pasted into')+' the card is read');await click(p,'#imppop [data-a=close]');await p.evaluate(()=>_impOpen());await p.waitForTimeout(500);ok(await p.evaluate(()=>document.getElementById('imppop').classList.contains('scn-empty')),'and the card opens empty again after ×')}
 const ch=p.waitForEvent('filechooser');await p.click('#imp-drop');await (await ch).setFiles(W4);await shown(p);let t=await body(p);ok(/Groups/.test(t)&&/A 12 new stages New folder/.test(t)&&/D 12 new stages/.test(t),'chosen with the button; groups listed as new folders',t.slice(-260));
 await click(p,'#impft [data-a=add]');let S=await state(p);
 ok(S.n===49&&JSON.stringify(S.fd)==='["A","B","C","D"]'&&JSON.stringify(S.per)==='[12,13,12,12]','4 folders A to D with 12, 13, 12, 12 stages',S);
 ok(S.log==='49 stages added in 4 folders. Saved as the bookmark UGC Tasks (Week 4)_v1.','message: 49 stages added in 4 folders, and the bookmark',S.log);
 let K=await bk(p);ok(K.n===49&&K.fd>=4,'the bookmark keeps the folders',K);
 const z=process.platform==='darwin'?'Meta':'Control';await p.locator('body').click({position:{x:5,y:5}}).catch(()=>{});
 await p.keyboard.press(z+'+z');await p.waitForTimeout(500);S=await state(p);ok(S.n===0&&S.fd.length===0,'undo removes the stages and their new folders',S);
 await p.keyboard.press(z+'+Shift+z');await p.waitForTimeout(500);S=await state(p);ok(S.n===49&&S.fd.length===4&&JSON.stringify(S.per)==='[12,13,12,12]','redo brings both back',S);
/* 6. a folder that already has the group's name is used again */
 await p.evaluate(()=>{_FD.forEach(f=>f.n==='A'&&(f.n='Keep'));_FD.find(f=>f.n==='B').n='B';_fdSave()});
 await drop(p,path.join(FX,'02 renamed.xlsx'),'02 renamed.xlsx');await shown(p);await click(p,'#impft [data-a=add]');S=await state(p);
 ok(S.fd.filter(n=>n==='Group A').length===1&&S.n===54,'new groups get their own folders, 5 more stages',S);
 ok(errs.length===0,'no console errors (Folders on run)',errs);await b.close()}

/* 7. fixing a column, and the fix remembered for the same layout */
{const {b,p,errs}=await page();await drop(p,path.join(FX,'02 renamed.xlsx'),'02 renamed.xlsx');await shown(p);
 await click(p,'#impbody [data-a="pick:1"]');await click(p,'#imp-menu .sdrop-item[data-v=""]');let t=await body(p);ok(/Left out/.test(t)&&/TW \/ HK \/ MO/.test(t.split('Left out')[1]||''),'a column set to Leave out moves to Left out',t.slice(-300));
 await click(p,'#impft [data-a=add]');let S=await state(p);ok(S.n===5&&S.first.as.tw==='','the left-out column is not used',S.first);
 let K=await bk(p);ok(K.active==='02 renamed','a .xlsx named 02 renamed makes the bookmark 02 renamed',K);
 await drop(p,W4,'UGC Tasks (Week 4)_v1.xlsx');await shown(p);t=await body(p);ok(/The bookmark you are working in keeps it/.test(t),'adding to a table already in a bookmark: it says that bookmark keeps it',t.slice(0,240));
 await click(p,'#imppop [data-a=close]');K=await bk(p);ok(K.labels.length===1,'and no new bookmark is made',K);
 await drop(p,path.join(FX,'02 renamed.xlsx'),'another name.xlsx');await shown(p);const r=await p.evaluate(()=>{const R=document.getElementById('impbody').innerText;return /remembered/.test(R)||/Left out/.test(R)});ok(r,'the same layout under another file name opens with the fix');
 await click(p,'#impbody [data-a=rematch]');t=await body(p);ok(!/Left out/.test(t),'Match again forgets it');await click(p,'#imppop [data-a=close]');
/* 8. wrong and odd files */
 await drop(p,null,'not a sheet.xlsx');await p.waitForTimeout(1200);let L=await p.evaluate(()=>infLog[0].msg);ok(/not a spreadsheet/.test(L)&&await p.evaluate(()=>!_layers.includes('imp')),'a .xlsx that is not one: a clear message, nothing added',L);
 await drop(p,null,'old.xls');await shown(p);t=await body(p);ok(/older \.xls/.test(t)&&(await addBtn(p)).dis,'an old .xls: explained, nothing to add');await click(p,'#imppop [data-a=close]');
 await p.evaluate(()=>{const f=new File([new Uint8Array(21*1048576)],'huge.xlsx'),t=new DataTransfer;t.items.add(f);document.getElementById('si').dispatchEvent(new DragEvent('drop',{dataTransfer:t,bubbles:!0,cancelable:!0}))});await shown(p);t=await body(p);ok(/too large/.test(t)&&/21 MB/.test(t),'too large: explained, nothing to add',t);await click(p,'#imppop [data-a=close]');
 fs.writeFileSync('/tmp/fx/notes.csv','Some notes\nNothing here\n');await drop(p,'/tmp/fx/notes.csv','notes.csv');await shown(p);t=await body(p);ok(/No column names found|No stages on this sheet/.test(t)&&(await addBtn(p)).dis,'no header and no stages: explained, nothing to add',t);await click(p,'#imppop [data-a=close]');
 S=await state(p);ok(S.n===5,'none of the wrong files added anything',S.n);
 await drop(p,null,'list.txt');await p.waitForTimeout(600);ok(await p.evaluate(()=>document.getElementById('si').value==='list.txt'),'other files still go into the paste box as text');await p.evaluate(()=>document.getElementById('si').value='');
/* 9. sheets: the stage sheet is picked; another can be chosen; one group per sheet */
 await drop(p,path.join(FX,'09 two sheets.xlsx'),'09 two sheets.xlsx');await shown(p);t=await body(p);ok(/Sheet Tasks/.test(t)&&/4 stages/.test(t),'two sheets: the one with stages is picked',t.slice(0,120));
 await click(p,'#impbody [data-a=sheet]');await click(p,'#imp-sheet .sdrop-item[data-v="0"]');t=await body(p);ok(/No stages on this sheet/.test(t)&&/Use Tasks/.test(t),'the instructions sheet: empty, with a way back',t.slice(0,240));
 await click(p,'#impbody [data-a="use:1"]');t=await body(p);ok(/4 stages/.test(t),'Use Tasks goes back');await click(p,'#imppop [data-a=close]');
 await p.evaluate(()=>{_clearAllNow();O.fd||togO('fd')});await drop(p,path.join(FX,'10 sheet per group.xlsx'),'10 sheet per group.xlsx');await shown(p);await click(p,'#impbody [data-a=sheet]');await click(p,'#imp-sheet .sdrop-item[data-v="all"]');t=await body(p);
 ok(/6 stages in 2 groups/.test(t),'All sheets: one group per sheet',t.slice(0,160));await click(p,'#impft [data-a=add]');S=await state(p);ok(S.fd.includes('Group A')&&S.fd.includes('Group B')&&S.n===6,'sheet names become folders',S);
 ok(errs.length===0,'no console errors (files and sheets)',errs);await b.close()}

/* 10. the paste formats still work through the shared add step */
{const {b,p,errs}=await page();const paste=async(t)=>{await p.evaluate(t=>{document.getElementById('si').value=t;loadStages()},t);await p.waitForTimeout(1300);return p.evaluate(()=>stages.map(s=>[s.name,s.as?s.as.na:'',s.sv]))};
 let r=await paste('No.\tStage Name\tos_usa\tos_euro\tos_asia\tos_tw,hk,mo\n1\tAlpha\t11111111111\t22222222222\t-\t33333333333\n2\t风之谷\t44444444444\t-\t55555555555\t-');ok(r.length===2&&r[0][0]==='Alpha'&&r[0][1]==='11111111111'&&r[1][0]==='风之谷','paste: a region table with its header',r);
 r=await paste('Gamma\t66666666666\t77777777777\t88888888888\t99999999999');ok(r.length===3&&r[2][0]==='Gamma'&&r[2][1]==='66666666666','paste: a region table with no header',r);
 r=await paste('Alpha\t11111111111\t22222222222\tN/A\t33333333333');ok(r.length===3,'paste: a repeat is skipped',r.length);
 r=await paste('Delta\tos_euro\t12121212121\nEpsilon\tos_usa\t34343434343');ok(r.length===5&&r[3][0]==='Delta','paste: name, region and ID lines',r);
 r=await paste('Zeta 123456\nEta');ok(r.length===7&&r[5][0]==='Zeta'&&r[6][0]==='Eta','paste: plain lines',r.slice(5));
 ok(await p.evaluate(()=>infLog[0].msg)==='2 stages added.','paste: the usual message');
 await p.keyboard.press(process.platform==='darwin'?'Meta+z':'Control+z');await p.waitForTimeout(400);ok(await p.evaluate(()=>stages.length)===5,'paste: undo takes back the last paste');
 ok(errs.length===0,'no console errors (paste)',errs);await b.close()}
console.log('\n'+pass+' passed, '+fail+' failed'+(PHONE?' (phone width)':''));s.close()})();
