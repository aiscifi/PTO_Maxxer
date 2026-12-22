import asyncio, sys
sys.path.insert(0,'/home/claude/mk'); import mock3, mock2, mock
from mock import shot
mock.CSS += r"""
body.thmP{--bg:#efe8da;--surface:#fbf8f1;--pick:#e7dfcf;background:var(--bg)!important}
body.thmP .main.thm{background:#f6f2e9!important}
"""
async def A3(pg):
    await mock2.A(pg)
    await pg.evaluate("()=>document.body.classList.add('thmP')")
    await pg.wait_for_timeout(200)
asyncio.run(shot("pto-312-A3-page-tint-light","basic",A3))
