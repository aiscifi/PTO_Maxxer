import asyncio, sys
sys.path.insert(0,'/home/claude/mk'); import mock6
from mock import shot
async def f(pg):
    await mock6.run(pg,22)
    await pg.add_style_tag(content=".thm .day.off,.thm .day.ctx{background:repeating-linear-gradient(135deg,color-mix(in srgb,#e9e2d3 55%,transparent) 0 5px,color-mix(in srgb,#b9ad96 75%,transparent) 5px 7px)!important}")
    await pg.wait_for_timeout(300)
asyncio.run(shot("pto-312-A5-hiroshige-light","basic",f))
