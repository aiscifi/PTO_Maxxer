import asyncio, sys
sys.path.insert(0,'/home/claude/mk'); import mock5, mock3, mock2, mock
from mock import shot
def css(a): return r"""
.main.thm::before{background:url('file:///home/claude/art_dl/kambara-faded-%d.webp') center 62%%/cover no-repeat!important;opacity:1!important}
.mhd .seal{display:none}
""" % a
async def run(pg, a):
    await mock2.A(pg)
    await pg.evaluate("()=>document.body.classList.add('thmQ')")
    await pg.add_style_tag(content=css(a)); await pg.wait_for_timeout(400)
async def r22(pg): await run(pg,22)
async def r30(pg): await run(pg,30)
asyncio.run(shot("pto-312-A5-hiroshige-22-light","basic",r22))
asyncio.run(shot("pto-312-A5-hiroshige-30-light","basic",r30))
