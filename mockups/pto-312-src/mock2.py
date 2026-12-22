import asyncio, sys, urllib.parse
sys.path.insert(0,'/home/claude/mk'); import art, mock
from mock import shot, setup
q = lambda s: urllib.parse.quote(s)
mock.SVG = q(art.backdrop(dx=.24))
mock.CSS = mock.CSS.replace("color-mix(in srgb,var(--surface) 80%,transparent)","color-mix(in srgb,var(--surface) 70%,transparent)").replace("var(--art-o,.85)","var(--art-o,1)")
mock.HDR = """<div class="mhd"><span class="nav">‹</span><span class="nav">›</span><div class="t"><b>December<span>2027</span></b><i>SHIWASU · 師走 · THE MONTH THE TEACHERS RUN</i></div><span class="seal">師走</span><span class="sp"></span>__TOG__</div>"""
EXTRA = r"""
.thmB{position:relative}
.thmB .scrollp{position:absolute;left:12px;top:12px;bottom:12px;width:236px;border-radius:6px;border:1px solid var(--line);overflow:hidden;
  background:url("data:image/svg+xml,__P__") center/cover no-repeat}
.thmB .scrollp .kj{position:absolute;left:20px;top:22px;writing-mode:vertical-rl;font:600 34px/1.1 "Noto Serif CJK JP",serif;color:#1f2329;opacity:.78;letter-spacing:.12em}
.thmB .scrollp .rd{position:absolute;left:66px;top:26px;writing-mode:vertical-rl;font:600 11px/1 var(--f-data);color:#1f2329;opacity:.55;letter-spacing:.24em}
.thmB .scrollp .rod{position:absolute;left:-1px;right:-1px;height:8px;background:#3b3f46;opacity:.55}
.thmB .mhd,.thmB #year{margin-left:256px!important}
.thmB{background:var(--paper)!important}
.tpane{position:fixed;z-index:60;width:480px;background:var(--surface);border:1px solid var(--line);border-radius:6px;box-shadow:0 8px 24px rgba(20,24,32,.14);padding:18px 20px}
.tpane h3{font-size:17px;font-weight:700;margin:0 0 4px}
.tpane p{font-size:13px;color:var(--muted);margin:0 0 14px}
.tpane .tg{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px}
.tpane .tl{border:1px solid var(--line);border-radius:6px;padding:6px;font-size:13px;text-align:left}
.tpane .tl .im{height:70px;border-radius:4px;background:#fff center/cover;border:1px solid var(--line);margin-bottom:6px}
.tpane .tl.on{background:var(--pick);border:2px solid var(--ink);font-weight:700;padding:5px}
.tpane .tl.off{opacity:.4}
.tpane .tl small{display:block;font:500 10px var(--f-data);color:var(--muted);margin-top:2px}
.tdrop{position:fixed;z-index:60;width:250px;background:var(--surface);border:1px solid var(--line);border-radius:6px;box-shadow:0 8px 24px rgba(20,24,32,.14);padding:10px 0 6px}
.tdrop .vt{display:flex;margin:0 10px 8px;border:1px solid var(--field);border-radius:6px;overflow:hidden;height:32px}
.tdrop .vt span{flex:1;display:grid;place-items:center;font-size:13px;color:var(--muted)}
.tdrop .vt span+span{border-left:1px solid var(--field)}
.tdrop .vt span.on{background:var(--pick);color:var(--ink);font-weight:700}
.tdrop .h{font:600 10px var(--f-data);letter-spacing:.08em;color:var(--muted);margin:6px 14px 4px;text-transform:uppercase}
.tdrop .r{display:flex;align-items:center;gap:10px;padding:6px 14px;font-size:14px}
.tdrop .r i{width:40px;height:24px;border-radius:3px;border:1px solid var(--line);background:#fff center/cover}
.tdrop .r.on{background:var(--pick);font-weight:700}
.tdrop .r.off{color:var(--muted);opacity:.55}
"""
mock.CSS += EXTRA.replace("__P__", q(art.backdrop(500,1000,dx=.15,dy=.0)))
DOW = "()=>{document.querySelectorAll('#year .month.show .dow div').forEach((d,i)=>d.textContent=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][i])}"
TOGB = '<span class="vtog2"><span>Months</span><span class="on">Month</span></span>'
THUMB = "url('data:image/svg+xml,"+q(art.backdrop(600,360,dx=.1))+"')"

async def A(pg):
    await mock.one(pg, TOGB, 96); await pg.evaluate(DOW)
async def B(pg):
    await mock.one(pg, TOGB, 96, theme=False); await pg.evaluate(DOW)
    await pg.evaluate("""()=>{const m=document.querySelector('.main');m.classList.add('thmB');
      const p=document.createElement('div');p.className='scrollp';p.innerHTML='<div class="rod" style="top:0"></div><div class="kj">師走</div><div class="rd">SHIWASU</div><div class="rod" style="bottom:0"></div>';m.prepend(p);
      document.querySelector('.mhd .seal').remove();document.querySelector('.mhd i').textContent='THE MONTH THE TEACHERS RUN';}""")
async def C1(pg):
    await A(pg)
    await pg.click(".mnav .nbtn:first-child"); await pg.wait_for_timeout(300)
    await pg.evaluate("""(th)=>{const ex=document.getElementById('menu-exp');const b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');
      b.innerHTML='Theme<small>Asian</small>';ex.after(b);b.style.background='var(--pick)';
      const mr=document.querySelector('.menu-l').getBoundingClientRect();const p=document.createElement('div');p.className='tpane';
      p.style.left=(mr.left-488)+'px';p.style.top=(b.getBoundingClientRect().top)+'px';
      const t=(n,img,cls,sm)=>`<div class="tl ${cls}"><div class="im" style="background-image:${img}"></div>${n}${sm?'<small>'+sm+'</small>':''}</div>`;
      p.innerHTML='<h3>Theme</h3><p>A faded picture behind the calendar. Your PTO, holidays and breaks keep their colors.</p><div class="tg">'+
       t('None','none','','')+t('Asian',th,'on','Ink and paper')+t('Nature','none','off','Not yet drawn')+t('Abstract','none','off','Not yet drawn')+t('Antiquity','none','off','Not yet drawn')+t('Astronomy','none','off','Not yet drawn')+'</div>';
      document.body.append(p);}""", THUMB)
    await pg.wait_for_timeout(300)
async def C2(pg):
    await A(pg)
    await pg.evaluate("""(th)=>{const tb=document.querySelectorAll('.mnav .nbtn')[1];tb.style.background='var(--pick)';const r=tb.getBoundingClientRect();
      const d=document.createElement('div');d.className='tdrop';d.style.right=(innerWidth-r.right)+'px';d.style.top=(r.bottom+6)+'px';
      const row=(n,img,cls)=>`<div class="r ${cls}"><i style="background-image:${img}"></i>${n}</div>`;
      d.innerHTML='<div class="vt"><span class="on">Light</span><span>Dark</span></div><div class="h">Theme</div>'+row('None','none','')+row('Asian',th,'on')+row('Nature','none','off')+row('Abstract','none','off')+row('Antiquity','none','off')+row('Astronomy','none','off');
      document.body.append(d);}""", THUMB)
    await pg.wait_for_timeout(300)
async def D(pg):
    await mock.one(pg, '', 96); await pg.evaluate(DOW)
    await pg.evaluate("""()=>{const yb=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()=='Year'&&b.closest('.vtog'));
      const mb=[...yb.parentElement.children].find(b=>b.textContent.trim()=='Months');const n=mb.cloneNode(true);n.textContent='Month';mb.before(n);
      [...yb.parentElement.children].forEach(b=>{b.setAttribute('aria-checked','false');b.classList.remove('on')});n.setAttribute('aria-checked','true');n.classList.add('on');const v=yb.parentElement;v.style.cssText+='flex:0 0 auto;width:auto;display:flex';[...v.children].forEach(b=>{b.style.whiteSpace='nowrap';b.style.padding='0 10px';b.style.width='auto';b.style.flex='1 0 auto'});}""")
    await pg.wait_for_timeout(200)
async def main():
    await shot("pto-312-A-month-backdrop-light","basic",A)
    await shot("pto-312-B-month-scroll-light","basic",B)
    await shot("c1","basic",C1)
    await shot("c2","basic",C2)
    await shot("pto-312-D-advanced-light","adv",D)
asyncio.run(main())
