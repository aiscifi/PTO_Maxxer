// US state + Canadian province/territory holidays beyond the national lists -> regional.json, for every page year (npm i date-holidays@3.38.0)
// Run from a folder holding subdivisions.tsv, bank_holidays.tsv and settings.tsv.
// US: anything on a Federal Reserve holiday date (bank_holidays.tsv, actual or observed) is dropped — those are renames of federal days.
const H = require('date-holidays'), fs = require('fs');
const tsv = f => { const L = fs.readFileSync(f, 'utf8').split('\n').filter(l => l && !l.startsWith('#')); const h = L.shift().split('\t');
  return L.map(l => { const c = l.split('\t'); return Object.fromEntries(h.map((k, i) => [k, c[i] || ''])); }); };
const years = tsv('settings.tsv').find(r => r.key === 'years').value.split(',').map(Number);
const FED = new Set(tsv('bank_holidays.tsv').map(r => r.date));
const KEEP = t => t === 'public' || t === 'optional' || t === 'bank';
const out = [];
const subs = tsv('subdivisions.tsv').filter(s => s.group !== '-');
for (const year of years) for (const cc of [...new Set(subs.map(s => s.country))]) {
  const natl = new Set(new H(cc, { languages: ['en'] }).getHolidays(year, 'en').map(h => h.date.slice(0, 10) + '|' + h.name));
  for (const s of subs.filter(x => x.country === cc)) {
    for (const h of new H(cc, s.code, { languages: ['en'] }).getHolidays(year, 'en')) {
      const d = h.date.slice(0, 10);
      if (!KEEP(h.type) || natl.has(d + '|' + h.name) || (cc === 'US' && FED.has(d))) continue;
      out.push({ c: cc, s: s.code, d, n: h.name, opt: h.type === 'optional' });
    }
  }
}
fs.writeFileSync('regional.json', JSON.stringify(out));
console.error('regional', out.length);
