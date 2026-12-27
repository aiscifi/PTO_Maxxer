// The same chevrons and strategies on the live page (port 8801) and on this mockup (port 8803): the PTO days and totals must match. Needs Playwright on NODE_PATH.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const er=[];
const mk=async port=>{const p=await b.newPage({viewport:{width:1440,height:900}});p.on('pageerror',e=>er.push(port+' '+e.message));await p.goto('http://localhost:'+port+'/');await p.waitForTimeout(900);if(port==8801){await p.click('#md-a');await p.click('#au-strat button:nth-child(1)');await p.evaluate(()=>{FLT0=['hol','auto','imp'];FLT=new Set(FLT0);renderSugs()})}return p};
const [L,C]=await Promise.all([mk(8801),mk(8803)]);
const ls=()=>[...document.querySelectorAll('.pip:not(.none)')].filter(e=>e.offsetParent).map(e=>[e.dataset.g,e.dataset.side,e.dataset.n].join('|')).sort();
const snap=()=>JSON.stringify([ptoDays(),$('sumpd').innerText]);
let miss=new Set,extra=new Set,diff=0,n=0;
for(const s of [1,2,3,4]){if(s>1)for(const p of [L,C])await p.evaluate(s=>document.querySelector('#au-strat button:nth-child('+s+')').click(),s);
 for(let k=0;k<8;k++){const l=await L.evaluate(ls),c=await C.evaluate(ls);l.filter(x=>!c.includes(x)).forEach(x=>miss.add(s+':'+k+' '+x));c.filter(x=>!l.includes(x)).forEach(x=>extra.add(x));
  const both=c.filter(x=>l.includes(x)),a=both[(k*37)%both.length];
  for(const p of [L,C])await p.evaluate(s=>{const[g,d,n]=s.split('|');[...document.querySelectorAll('.pip')].find(e=>e.dataset.g===g&&e.dataset.side===d&&e.dataset.n===n).click()},a);
  const x=await L.evaluate(snap),y=await C.evaluate(snap);n++;if(x!==y){diff++;console.log('DIFF',s,a)}}}
console.log({n,diff,miss:[...miss].slice(0,20),m:miss.size,extra:[...extra].slice(0,8),er});await b.close()})()
