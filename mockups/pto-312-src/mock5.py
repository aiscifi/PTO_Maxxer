import asyncio, sys, urllib.parse
sys.path.insert(0,'/home/claude/mk'); import mock3, mock2, mock
from mock import shot
FIB = urllib.parse.quote('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><filter id="f"><feTurbulence type="fractalNoise" baseFrequency=".9 .04" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .30  0 0 0 0 .22  0 0 0 .07 0"/></filter><rect width="300" height="300" filter="url(#f)"/></svg>')
mock.CSS += r"""
body.thmQ{--bg:#ebe3d3;--surface:#fbf8f1;--line:#d8cfbd;--field:#8f8572;--muted:#6b6354;--off:#e9e2d3;--off-hatch:#d5cbb8;
  --pick:color-mix(in srgb,#1f2329 12%,#fbf8f1);background:var(--bg)!important}
body.thmQ .panel{background:#f4eee2 url("data:image/svg+xml,__FIB__")!important}
body.thmQ .panel button:not(.day):not(.sug *),body.thmQ .panel input,body.thmQ header button,body.thmQ header input,body.thmQ .mhd .nav{background-color:#fbf8f1}
body.thmQ .panel button[aria-pressed=true]:not(.sug *),body.thmQ .panel button.on:not(.sug *),body.thmQ .panel .on:not(.sug):not(.sug *){background-color:var(--pick)}
body.thmQ .main.thm{background:#f6f2e9!important}
""".replace("__FIB__", FIB)
async def A4(pg):
    await mock2.A(pg)
    await pg.evaluate("()=>document.body.classList.add('thmQ')")
    await pg.wait_for_timeout(200)
asyncio.run(shot("pto-312-A4-controls-tint-light","basic",A4))
