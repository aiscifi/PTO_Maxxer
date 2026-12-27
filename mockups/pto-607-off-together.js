const L=require("../tools/tests/page-lib.js");
(async()=>{const b=await L.open(),p=await b.newPage();
await p.evaluate(()=>{T.reset();T.auto('bal',10)});
const grab=()=>p.evaluate(()=>{const o={};for(const [i] of CELLS)o[i]=PTO.has(i)?2:isWork(i)?0:1;return o});
const A=await grab();await p.evaluate(()=>{scnShow(1);T.weekOff(["Sat","Sun","Fri"]);T.auto('bal',10)});const B=await grab();
await p.evaluate(()=>scnFlip(0));await p.click('#theme');await p.waitForTimeout(200);
const top=await p.evaluate(()=>{const m=document.querySelector('.main'),c=CELLS.get(dayIndex(2027,10,1));m.scrollTop+=c.getBoundingClientRect().top-m.getBoundingClientRect().top-90;return m.scrollTop});
await p.waitForTimeout(300);await p.screenshot({path:'out/now.png'});
await p.evaluate(([A,B])=>{const ks=Object.keys(A).map(Number).sort((a,b)=>a-b);
 const st=document.createElement('style');st.textContent=`.planl,.clines{display:none!important}
 .day.m-sh{background:#1f7a4d!important;border-color:#1f7a4d!important}.day.m-sh,.day.m-sh *{color:#fff!important}
 .day.m-one{background:none!important}.day.m-none{background:none!important}
 .day{position:relative}.mk{position:absolute;left:5px;bottom:5px;display:flex;gap:4px;font:700 9px Inter,Arial;z-index:9}
 .mk i{font-style:normal;border-radius:3px;padding:2px 5px;line-height:1.2;color:#fff!important}
 .mk i.o{height:5px;width:18px;padding:0;align-self:center}
 .sc{border:1px solid var(--line,#444);border-radius:8px;padding:10px 12px;margin:0 0 8px}.sc b{display:block;font-size:14px;margin-bottom:5px}.sc.on{border-color:#2f9b66;box-shadow:inset 4px 0 0 #2f9b66}
 .sc span{font-size:12px;margin-right:14px}.sc span::before{content:"";display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:5px;background:var(--c)}`;document.head.append(st);
 const C=['#7c4ddb','#0d86a8'];
 const run=new Set();let c=[];const fl=()=>{if(c.length>=3)c.forEach(x=>run.add(x));c=[]};for(const i of ks){if(A[i]&&B[i])c.push(i);else fl()}fl();
 for(const [i,e] of CELLS){const s=run.has(i);e.classList.remove('pto');e.classList.add(s?'m-sh':(A[i]||B[i])?'m-one':'m-none');if(!s&&!(A[i]&&B[i]))e.style.backgroundImage='none';
  const d=document.createElement('div');d.className='mk';let h='';[A,B].forEach((M,k)=>{if(M[i]===2)h+=`<i style="background:${C[k]}">PTO</i>`;else if(M[i]===1&&!s&&!( A[i]&&B[i]))h+=`<i class="o" style="background:${C[k]}"></i>`});d.innerHTML=h;if(h)e.append(d)}
 const f=i=>dateOf(i).toLocaleDateString('en-US',{month:'short',day:'numeric'});
 const pane=document.querySelector('.sugs');const box=pane;box.innerHTML='';
 document.querySelectorAll('.side,.left,aside,[inert]').forEach(x=>{});
 let el=box;while(el&&el!==document.body){el.style.opacity='1';el.style.filter='none';el=el.parentElement}
 const mk=(t,on,a,b2)=>`<div class="sc ${on?'on':''}"><b>${t}</b><span style="--c:${C[0]}">Cal A: ${a} PTO</span><span style="--c:${C[1]}">Cal B: ${b2} PTO</span></div>`;
 let rs=[],r=null;for(const i of ks)if(run.has(i)){if(r&&r[1]===i-1)r[1]=i;else rs.push(r=[i,i])}
 rs=rs.filter(x=>yearOf(x[0])===2027);const n=(M,x)=>{let q=0;for(let i=x[0];i<=x[1];i++)q+=M[i]===2;return q};
 let H='<div style="font-weight:700;font-size:13px;margin:4px 0 8px">Off together: '+rs.length+' breaks, '+rs.reduce((s,x)=>s+x[1]-x[0]+1,0)+' days</div>';
 for(const x of rs.slice(-3))H+=mk(f(x[0])+' to '+f(x[1])+' · '+(x[1]-x[0]+1)+' days',1,n(A,x),n(B,x));
 H+='<div style="font-weight:700;font-size:13px;margin:14px 0 8px">Could be off together</div>';
 let m=0;for(const i of ks){if(yearOf(i)!==2027||i<dayIndex(2027,10,1)||m>=2)continue;if(dateOf(i).getDay()===5&&A[i]===0&&B[i]===1&&A[i+1]&&A[i+2]&&B[i+1]&&B[i+2]){H+=mk(f(i)+' to '+f(i+2)+' · 3 days',0,1,0);m++}}
 box.innerHTML=H;const flt=[...document.querySelectorAll('*')].find(x=>/^Holidays \(12\)$/.test(x.textContent.trim()));if(flt)flt.parentElement.style.display='none';
},[A,B]);
await p.waitForTimeout(200);await p.screenshot({path:'out/mock.png'});console.log(p.errors);await b.close()})()
