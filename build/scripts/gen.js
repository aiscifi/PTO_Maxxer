// National public holidays abroad -> world.json, for every page year. Countries come from countries.tsv. (npm i date-holidays@3.38.0)
// Run from a folder holding countries.tsv and settings.tsv.
const Holidays = require('date-holidays'), fs = require('fs');
const tsv = f => { const L = fs.readFileSync(f, 'utf8').split('\n').filter(l => l && !l.startsWith('#')); const h = L.shift().split('\t');
  return L.map(l => { const c = l.split('\t'); return Object.fromEntries(h.map((k, i) => [k, c[i] || ''])); }); };
const years = tsv('settings.tsv').find(r => r.key === 'years').value.split(',').map(Number);
const out = [];
for (const year of years) for (const c of tsv('countries.tsv')) {
  const hd = c.subdivision ? new Holidays(c.code, c.subdivision, { languages: ['en'] }) : new Holidays(c.code, { languages: ['en'] });
  const ex = c.exclude ? new RegExp(c.exclude) : null;
  const list = hd.getHolidays(year, 'en').filter(h => h.type === 'public' && !(ex && ex.test(h.name)));
  for (const h of list) out.push({ c: c.code, d: h.date.slice(0, 10), n: h.name, sub: !!h.substitute });
}
fs.writeFileSync('world.json', JSON.stringify(out));
console.error('world', out.length);
