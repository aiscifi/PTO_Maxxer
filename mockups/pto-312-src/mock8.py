import asyncio, sys
sys.path.insert(0,'/home/claude/mk'); import mock6, mock2, mock
from mock import shot
HATCH = ".thm #tl-view,.thm .tlp,.thm .tlmh,.thm #tlsec{background:transparent!important}.thm .tlp{background:color-mix(in srgb,#fbf8f1 70%,transparent)!important}.thm .day.off,.thm .day.ctx{background:repeating-linear-gradient(135deg,color-mix(in srgb,#e9e2d3 55%,transparent) 0 5px,color-mix(in srgb,#b9ad96 75%,transparent) 5px 7px)!important}"
async def theme(pg):
    await pg.evaluate("()=>document.body.classList.add('thmQ')")
    await pg.add_style_tag(content=mock6.css(22)+HATCH)
async def advMonth(pg):
    await mock2.D(pg); await theme(pg); await pg.wait_for_timeout(400)
async def advTl(pg):
    await pg.locator(".vtog button", has_text="Timeline").first.click(); await pg.wait_for_timeout(1500)
    print(await pg.evaluate("()=>{const t=document.querySelector('.tl');let e=t,o=[];for(let i=0;i<4&&e;i++){o.push(e.tagName+'#'+e.id+'.'+e.className);e=e.parentElement}return o.join(' < ')}"))
    await pg.evaluate("()=>{const m=document.querySelector('.tl').closest('.main')||document.querySelector('.main');m.classList.add('thm')}")
    await theme(pg); await pg.wait_for_timeout(500)
asyncio.run(shot("pto-312-E-advanced-month-light","adv",advMonth))
asyncio.run(shot("pto-312-F-advanced-timeline-light","adv",advTl))
