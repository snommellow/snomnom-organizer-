(()=>{const card=(a,e)=>{const r=document.createElement("div")
r.className="tbcard",r.id=a,e[0].before(r),e.forEach((a=>r.append(a)))},$=a=>document.getElementById(a)
card("tbcard1",[$("si-wrap"),$("mainbar")]),card("tbcard2",[$("ssnbar"),$("mbar"),$("obar")])})()
