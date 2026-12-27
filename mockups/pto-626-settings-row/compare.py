"""Click the same 64 steps on the live page and on the mockup and list where the plan, totals or cards differ. Usage: compare.py <live url> <mockup url>"""
import asyncio,os,sys
from playwright.async_api import async_playwright
ST='''()=>JSON.stringify({pto:[...document.querySelectorAll('#year .day.pto:not(.ctx)')].map(d=>+d.dataset.i),str:[...document.querySelectorAll('#year .day.str')].map(d=>+d.dataset.i),leg:[...document.querySelectorAll('#year .day.legal')].map(d=>+d.dataset.i),used:document.querySelector('#used2027').textContent,left:document.querySelector('#left2027').textContent,sum:document.querySelector('#sumpd').textContent,cards:[...document.querySelectorAll('.sug')].map(s=>s.className+s.querySelector('.sugc').textContent).join('|')})'''
async def run(pg,mk,adv,log):
    out=[]
    async def s(n): await pg.wait_for_timeout(230); out.append((n,await pg.evaluate(ST)))
    async def op(i):
        if mk and not await pg.evaluate("i=>document.getElementById(i).open",i): await pg.click(f'#{i} > summary'); await pg.wait_for_timeout(120)
    async def old(i):
        if not mk and not await pg.evaluate("i=>document.getElementById(i).open",i): await pg.click(f'#{i} > summary'); await pg.wait_for_timeout(120)
    async def esc(): await pg.keyboard.press('Escape'); await pg.wait_for_timeout(60)
    async def fold(i,j=None):
        if mk: await op(i)
        else: await old(j or i)
    async def day(i,dx=.5):
        e=pg.locator(f'#year .day[data-i="{i}"]:not(.ctx)').first; await e.scroll_into_view_if_needed(); await pg.wait_for_timeout(80); b=await e.bounding_box(); await pg.mouse.click(b['x']+b['width']*dx,b['y']+b['height']*.5)
    if adv: await pg.click('#md-a'); await pg.wait_for_timeout(500)
    await s('open'); await day(186); await s('add day'); await day(186,.04); await s('remove at edge')
    for k in('long','week','ext','bal'): await pg.click(f'#au-strat button[data-k={k}]'); await s(k)
    await pg.click('#mcg2027 .mstep.up'); await pg.click('#mcg2027 .mstep.up'); await s('+2')
    if mk: await op('mk-hol')
    await pg.click('#hpkg label[for$="bank"]'); await s('bank'); await pg.click('#hpkg label >> nth=2'); await s('core'); await pg.click('#hpkg label >> nth=0'); await s('federal')
    if not mk: await pg.click('#legal summary')
    await pg.click('#legal .lfold input >> nth=3'); await s('untick one'); await pg.click('#hdef'); await pg.click('#hdef'); await s('holidays reset'); await esc()
    if mk: await op('mk-sch')
    await pg.click('#wk-5'); await s('fri off'); await pg.click('#wk-5'); await s('fri on')
    if adv:
        for k in('980','223','44','2448','4896','4896'): await fold('mk-sch','oshift'); await pg.click('#sp-'+k); await s('shift '+k)
        await fold('mk-sch','oshift'); await pg.click('#sdef'); await pg.click('#sdef'); await s('sched reset'); await esc()
        await fold('cof'); await pg.click('#mcc2027 .mstep.up'); await s('carry 1'); await pg.fill('#ub-in2027','03/31'); await pg.keyboard.press('Tab'); await s('use by'); await esc()
        await fold('accf')
        for k in('semi','biweekly','weekly','monthly'): await pg.click('#pc-'+k); await s('acc '+k)
        await pg.click('#pc-monthly'); await s('acc off'); await esc()
        await fold('hrf'); await pg.click('#hr-on'); await s('hours'); await pg.click('#hr-off'); await s('days'); await esc()
        await fold('bof'); await pg.click('#mp-teacher'); await s('teaching'); await pg.click('#mp-teacher'); await pg.click('#mp-teacher'); await s('teaching off'); await esc()
        await fold('ref'); await pg.fill('#pers-date','07/14/27'); await pg.keyboard.press('Enter'); await s('reminder'); await esc()
        if mk: await op('mk-st')
        await pg.fill('#usst-in','Oregon'); await pg.keyboard.press('Enter'); await s('state'); await esc()
        await fold('auf'); await pg.evaluate("()=>{const r=document.querySelector('#au-n2027');r.value=5;r.dispatchEvent(new Event('input'))}"); await s('use 5'); await esc()
        await pg.click('#au-strat button[data-k=week]'); await s('weeks 5')
        c=pg.locator('.pip:not(.none):not(.lit)').first; await c.scroll_into_view_if_needed(); await c.click(); await s('chevron')
        c=pg.locator('.sug.on .sugc').nth(2); await c.scroll_into_view_if_needed(); await c.click(); await s('center')
        await pg.click('#pr-pl .calw:nth-child(2 of .calw) button'); await s('cal B'); await pg.click('#pr-pl .calw:nth-child(2 of .calw) button'); await s('cal A')
        await pg.click('#vw-tl') ; await s('timeline'); await pg.click('#vw-cal'); await s('calendar')
    await pg.click('#aureset'); await pg.click('#aureset'); await s('auto reset'); await pg.click('#pdef'); await pg.click('#pdef'); await s('PTO reset'); await pg.click('#calcdef'); await pg.click('#calcdef'); await s('plan reset')
    return out
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
        for adv in(0,1):
            async def one(url,mk):
                c=await b.new_context(viewport={'width':1440,'height':900}); pg=await c.new_page(); pg.set_default_timeout(6000); er=[]; pg.on('pageerror',lambda e:er.append(str(e))); await pg.goto(url); await pg.wait_for_timeout(1200)
                try: r=await run(pg,mk,adv,er)
                except Exception as e: print('FAIL',url,str(e)[:300]); r=[]
                return r,er
            (a,e1),(m,e2)=await one(sys.argv[1],0),await one(sys.argv[2],1); d=[x[0] for x,y in zip(a,m) if x[1]!=y[1]]; print('adv' if adv else 'basic','steps',len(a),len(m),'differ',d,'errors',e1,e2)
        await b.close()
asyncio.run(main())
