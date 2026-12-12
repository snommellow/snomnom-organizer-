# Builds the mocked .xlsx files for the import checks. Text cells are inline strings, ("n","...") cells are numbers.
import zipfile,json,sys,os
from xml.sax.saxutils import escape as E
OUT=sys.argv[1]
os.makedirs(OUT,exist_ok=True)
def L(c):
  s=""
  while c: c,r=divmod(c-1,26); s=chr(65+r)+s
  return s
def sheet(rows,merges):
  x=['<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>']
  for r,row in enumerate(rows,1):
    cs=[]
    for c,v in enumerate(row,1):
      if v is None or v=="": continue
      ref=L(c)+str(r)
      if isinstance(v,tuple): cs.append('<c r="%s"><v>%s</v></c>'%(ref,v[1]))
      else: cs.append('<c r="%s" t="inlineStr"><is><t xml:space="preserve">%s</t></is></c>'%(ref,E(str(v))))
    if cs: x.append('<row r="%d">%s</row>'%(r,"".join(cs)))
  x.append('</sheetData>')
  if merges: x.append('<mergeCells count="%d">%s</mergeCells>'%(len(merges),"".join('<mergeCell ref="%s"/>'%m for m in merges)))
  x.append('</worksheet>');return "".join(x)
def book(path,sheets):
  z=zipfile.ZipFile(path,"w",zipfile.ZIP_DEFLATED)
  n=len(sheets)
  z.writestr("[Content_Types].xml",'<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+"".join('<Override PartName="/xl/worksheets/sheet%d.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'%(i+1) for i in range(n))+'</Types>')
  z.writestr("_rels/.rels",'<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>')
  z.writestr("xl/workbook.xml",'<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'+"".join('<sheet name="%s" sheetId="%d" r:id="rId%d"/>'%(E(s["name"]),i+1,i+1) for i,s in enumerate(sheets))+'</sheets></workbook>')
  z.writestr("xl/_rels/workbook.xml.rels",'<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+"".join('<Relationship Id="rId%d" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet%d.xml"/>'%(i+1,i+1) for i in range(n))+'</Relationships>')
  for i,s in enumerate(sheets): z.writestr("xl/worksheets/sheet%d.xml"%(i+1),sheet(s["rows"],s.get("merges",[])))
  z.close()
ID=lambda k:str(24700000000+k*1013)
def st(nm,k,dash=()):
  return [nm]+[("-" if j in dash else ID(k*4+j)) for j in range(4)]
L1=[]
# 1  this week's layout: group letters in an unnamed first column, os_ names
rows=[["","No.","Stage Name","os_usa","os_euro","os_asia","os_tw,hk,mo"]]
for i in range(6): rows.append(["AB"[i//3],str(i+1)]+st("Stage %d"%(i+1),i,(3,) if i==2 else ()))
L1.append(dict(f="01 this week.xlsx",why="Group letters in a column with no name, os_ names, a dash for no ID",sheets=[dict(name="Week 4",rows=rows)],
 exp=dict(n=6,groups=["A","B"],map={"A":"grp","B":"num","C":"nm","D":"na","E":"eu","F":"asia","G":"tw"},extra=[])))
# 2  reordered, renamed, number column removed, group named at the end
rows=[["TW / HK / MO","Name","NA","Asia","EU","Group"]]
for i in range(5): s=st("Stage %d"%(i+1),i); rows.append([s[4],s[0],s[1],s[3],s[2],"Group "+"AB"[i//3]])
L1.append(dict(f="02 renamed.xlsx",why="Columns reordered and renamed (NA, Name, TW / HK / MO), number column gone, Group at the end",sheets=[dict(name="Sheet1",rows=rows)],
 exp=dict(n=5,groups=["Group A","Group B"],map={"A":"tw","B":"nm","C":"na","D":"asia","E":"eu","F":"grp"},extra=[])))
# 3  title rows above, blank rows between groups, group title rows merged across, spelling slips
rows=[["UGC Tasks, Week 5"],["Due Friday"],[],["No","Stage Nmae","os_usa","Eurpoe","os_asia","TW,HK,MO"],["Group A"]]
mg=["A5:F5"]
for i in range(3): rows.append([str(i+1)]+st("Stage %d"%(i+1),i))
rows+= [[],["Group B"]];mg.append("A%d:F%d"%(len(rows),len(rows)))
for i in range(3,5): rows.append([str(i+1)]+st("Stage %d"%(i+1),i))
L1.append(dict(f="03 titles and gaps.xlsx",why="Title rows above the names (row 4), blank rows, merged group title rows, misspelt names",sheets=[dict(name="Tasks",rows=rows,merges=mg)],
 exp=dict(n=5,groups=["Group A","Group B"],map={"A":"num","B":"nm","C":"na","D":"eu","E":"asia","F":"tw"},extra=[],head=4)))
# 4  the column names repeated for every group, Team 1 / Team 2 title rows
H=["#","Stage","USA","Europe","Asia","Taiwan"];rows=[]
for t in range(2):
  rows+=[["Team %d"%(t+1)],H]
  for i in range(3): k=t*3+i; rows.append([str(k+1)]+st("Stage %d"%(k+1),k))
  rows.append([])
L1.append(dict(f="04 header per group.xlsx",why="Team 1 / Team 2 title rows, the column names repeated for each group",sheets=[dict(name="Sheet1",rows=rows)],
 exp=dict(n=6,groups=["Team 1","Team 2"],map={"A":"num","B":"nm","C":"na","D":"eu","E":"asia","F":"tw"},extra=[],head=2)))
# 5  merged group cells written once per block, full words
rows=[["Team","Stage Name","os_na","os_eu","os_asia","os_cht"]]
for i in range(7): rows.append(["Alpha" if i==0 else ("Bravo" if i==4 else "")]+st("Stage %d"%(i+1),i))
L1.append(dict(f="05 merged groups.xlsx",why="Group names in merged cells (A2:A5, A6:A8), full words",sheets=[dict(name="Sheet1",rows=rows,merges=["A2:A5","A6:A8"])],
 exp=dict(n=7,groups=["Alpha","Bravo"],map={"A":"grp","B":"nm","C":"na","D":"eu","E":"asia","F":"tw"},extra=[])))
# 6  columns the app has no field for, and a new region
rows=[["Group","Stage Name","os_usa","os_euro","os_asia","os_tw,hk,mo","os_sea","Score","Feedback","Reviewer"]]
for i in range(4): rows.append(["A"]+st("Stage %d"%(i+1),i)+[ID(90+i),"8","good","Sam"])
L1.append(dict(f="06 extra columns.xlsx",why="Score, Feedback, Reviewer and a new os_sea region column",sheets=[dict(name="Sheet1",rows=rows)],
 exp=dict(n=4,groups=["A"],map={"A":"grp","B":"nm","C":"na","D":"eu","E":"asia","F":"tw"},extra=["G","H","I","J"])))
# 7  IDs written every way
rows=[["Group","Stage Name","os_usa","os_euro","os_asia","os_tw,hk,mo"],
 ["A","Numbers",("n","33296942310"),("n","123789095023"),("n","1.23789095023E+11"),("n","4441643042")],
 ["A","Text with .0","33296942310.0"," 332 969 42310 ","N/A","123789095023"],
 ["A","Leading text","'33296942310","—",("n","33296942310.0"),"-"]]
L1.append(dict(f="07 id formats.xlsx",why="IDs as numbers, as text, with spaces, a trailing .0, 12 digits and scientific notation",sheets=[dict(name="Sheet1",rows=rows)],
 exp=dict(n=3,groups=["A"],map={"A":"grp","B":"nm","C":"na","D":"eu","E":"asia","F":"tw"},extra=[],
  ids=[{"na":"33296942310","eu":"123789095023","asia":"123789095023","tw":"4441643042"},{"na":"33296942310","eu":"33296942310","asia":"","tw":"123789095023"},{"na":"33296942310","eu":"","asia":"33296942310","tw":""}])))
# 8  no column names and no groups: a flat list
rows=[st("Stage %d"%(i+1),i,(1,) if i==1 else ()) for i in range(5)]
L1.append(dict(f="08 flat no names.xlsx",why="No row of column names and no group column: imported flat, regions in the usual order",sheets=[dict(name="Sheet1",rows=rows)],
 exp=dict(n=5,groups=[],map={"A":"nm","B":"na","C":"eu","D":"asia","E":"tw"},extra=[],head=0)))
# 9  several sheets: instructions first, the list second
rows=[["Stage Name","os_usa","os_euro","os_asia","os_tw,hk,mo","Group"]]+[st("Stage %d"%(i+1),i)+["Pool 1"] for i in range(4)]
L1.append(dict(f="09 two sheets.xlsx",why="An instructions sheet before the stage sheet; the stage sheet is picked",sheets=[dict(name="Read me",rows=[["How to fill this in"],["Play each stage and score it."]]),dict(name="Tasks",rows=rows)],
 exp=dict(n=4,groups=["Pool 1"],map={"A":"nm","B":"na","C":"eu","D":"asia","E":"tw","F":"grp"},extra=[],sheet="Tasks")))
# 10 one sheet per group, same layout, another spelling of the TW column
mk=lambda o:[["Name","NA","EU","Asia","TW, HK & MO"]]+[st("Stage %d"%(o+i+1),o+i) for i in range(3)]
L1.append(dict(f="10 sheet per group.xlsx",why="One sheet per group with the same layout, \"TW, HK & MO\"; sheet names can be the groups",sheets=[dict(name="Group A",rows=mk(0)),dict(name="Group B",rows=mk(3))],
 exp=dict(n=3,groups=[],map={"A":"nm","B":"na","C":"eu","D":"asia","E":"tw"},extra=[],bySheet=True)))
# 11 a .csv with quotes, a semicolon list separator, a byte order mark and Chinese names
rows=[["","No.","Stage Name","os_usa","os_euro","os_asia","os_tw,hk,mo"]]+[["AB"[i//2],str(i+1)]+st(n,i) for i,n in enumerate(["提瓦特奇闻录","Oh No; Ronova!","叠影重重/Layers of Illusion",'Say "hi"'])]
L1.append(dict(f="11 semicolons.csv",why="A .csv with ; between values, quotes, a byte order mark and Chinese names",csv=rows,
 exp=dict(n=4,groups=["A","B"],map={"A":"grp","B":"num","C":"nm","D":"na","E":"eu","F":"asia","G":"tw"},extra=[])))
def q(v): v=str(v); return '"'+v.replace('"','""')+'"' if any(ch in v for ch in ';"\n') else v
for l in L1:
  if "csv" in l: open(os.path.join(OUT,l["f"]),"w",encoding="utf-8-sig").write("\r\n".join(";".join(q(v) for v in r) for r in l["csv"])+"\r\n")
  else: book(os.path.join(OUT,l["f"]),l["sheets"])
json.dump([{k:v for k,v in l.items() if k not in ("sheets","csv")} for l in L1],open(os.path.join(OUT,"cases.json"),"w"),indent=1)
print(len(L1),"files")
