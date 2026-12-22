import asyncio, sys, base64, urllib.parse
sys.path.insert(0,'/home/claude/mk'); import art
SVG = urllib.parse.quote(art.backdrop())
MON = 11
CSS = r"""
:root{--paper:#f6f2e9}
.main.thm{position:relative;background:var(--paper)!important;isolation:isolate}
.main.thm::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;opacity:var(--art-o,.85);
  background:url("data:image/svg+xml,__SVG__") center bottom/cover no-repeat}
.thm .month{background:transparent!important;border-color:transparent!important;box-shadow:none!important}
.thm .day:not(.legal):not(.pto):not(.off):not(.pre):not(.ctx):not(.leave){background:color-mix(in srgb,var(--surface) 80%,transparent)}
.thm .day.off,.thm .day.ctx{background:repeating-linear-gradient(135deg,color-mix(in srgb,var(--off) 72%,transparent) 0 5px,color-mix(in srgb,var(--off-hatch) 72%,transparent) 5px 7px)}
.thm .empty-day{background:transparent}
#year.one{grid-template-columns:1fr!important}
#year.one>.month{display:none}
#year.one>.month.show{display:block}
#year.one .month>h3{display:none}
#year.one .dow div{font-family:var(--f-data);font-size:11px;font-weight:600;letter-spacing:.08em;color:var(--muted);text-transform:uppercase}
#year.one .grid{gap:4px}
#year.one .day,#year.one .empty-day{aspect-ratio:auto;min-height:var(--rowh,96px)}
#year.one .day .n{font-size:15px}
#year.one .day .lbl{font-size:12px;line-height:1.25}
#year.one .day .ln{white-space:normal;overflow:visible;-webkit-line-clamp:2}
#year.one .day.pto::after,#year.one .day.pre::after{font-size:9px}
.mhd{display:flex;align-items:center;gap:14px;margin:2px 4px 14px}
.mhd .nav{width:32px;height:32px;border:1px solid var(--field);border-radius:6px;background:color-mix(in srgb,var(--surface) 85%,transparent);display:grid;place-items:center;color:var(--muted);font-size:18px;line-height:1}
.mhd .t{display:flex;flex-direction:column;gap:3px;min-width:260px}
.mhd .t b{font-family:var(--f-display);font-size:30px;font-weight:700;letter-spacing:-.01em;line-height:1}
.mhd .t b span{font-family:var(--f-data);font-weight:600;font-size:18px;color:var(--muted);margin-left:10px;letter-spacing:.02em}
.mhd .t i{font-style:normal;font-size:12px;color:var(--muted);letter-spacing:.04em}
.mhd .seal{width:40px;height:40px;border-radius:4px;background:#1f2329;color:#f6f2e9;display:grid;place-items:center;font:600 13px/1.05 "Noto Serif CJK JP","Noto Sans CJK JP",serif;writing-mode:vertical-rl;opacity:.88;padding:2px}
.mhd .sp{flex:1}
.mhd .vtog2{display:flex;border:1px solid var(--field);border-radius:6px;overflow:hidden;height:32px;background:var(--surface)}
.mhd .vtog2 span{display:grid;place-items:center;padding:0 16px;font-size:13px;color:var(--muted);min-width:78px}
.mhd .vtog2 span+span{border-left:1px solid var(--field)}
.mhd .vtog2 span.on{background:var(--pick);color:var(--ink);font-weight:700}
.annot{position:fixed;z-index:9999;background:#fff8c4;border:1px solid #c9b100;color:#333;font:12px/1.35 Arial;padding:6px 8px;border-radius:4px;max-width:260px;box-shadow:0 2px 6px rgba(0,0,0,.15)}
"""
HDR = """<div class="mhd"><span class="nav">‹</span><div class="t"><b>December<span>2027</span></b><i>SHIWASU · 師走 · THE MONTH TEACHERS RUN</i></div><span class="nav">›</span><span class="seal">師走</span><span class="sp"></span>__TOG__</div>"""
async def setup(pg, mode="basic"):
    await pg.goto("file:///home/claude/pto_maxxer/build/pto-planner.html")
    await pg.wait_for_timeout(1800)
    if mode=="adv":
        await pg.get_by_text("Advanced", exact=True).first.click(); await pg.wait_for_timeout(800)
    await pg.click("text=Balanced"); await pg.wait_for_timeout(700)
    await pg.add_style_tag(content=CSS.replace("__SVG__", SVG))
async def one(pg, tog, rowh=96, theme=True):
    await pg.evaluate("""([hdr,mon,rowh,theme])=>{const y=document.getElementById('year');y.classList.add('one');y.style.setProperty('--rowh',rowh+'px');
      document.getElementById('m'+mon).classList.add('show');const d=document.createElement('div');d.innerHTML=hdr;y.parentElement.insertBefore(d.firstChild,y);
      if(theme) y.closest('.main').classList.add('thm'); y.closest('.main').scrollTop=0;}""", [HDR.replace("__TOG__",tog), MON, rowh, theme])
    await pg.wait_for_timeout(400)
async def shot(name, mode, fn, w=1440, h=900):
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        pg = await b.new_page(viewport={"width":w,"height":h})
        await setup(pg, mode); await fn(pg)
        await pg.screenshot(path=f"/home/claude/mk/out/{name}.png")
        await b.close()
TOG_B = '<span class="vtog2"><span>Months</span><span class="on">Month</span></span>'
async def A(pg): await one(pg, TOG_B, 96)
if __name__=="__main__":
    asyncio.run(shot("A", "basic", A))
