// 0.19.2d: sonda budynków (pole bld). node sonda_budynki.mjs ramie=plik1,plik2 [ramie2=...]
// Wolne punkty miast (średnio, najmniej), wykorzystanie, miasta ponad pojemność, koszt biur do przychodu (‱), najem/własność, poziom biur, komfort, afery, działki, współfinansowanie.
import fs from 'node:fs';
const load = f => f.split(',').flatMap(x => JSON.parse(fs.readFileSync(x, 'utf8'))).filter(r => !r.error);
const mean = a => { const v = a.filter(Number.isFinite); return v.length ? v.reduce((x, y) => x + y, 0) / v.length : NaN; };
const f = (v, d = 2) => Number.isFinite(v) ? v.toFixed(d) : '—';
for (const [k, files] of process.argv.slice(2).map(a => a.split('='))) {
    const g = load(files), Q = g.map(r => r.bld?.q || []).filter(q => q.length), at = (q, i) => q[Math.min(q.length - 1, i < 0 ? q.length + i : i)] || {};
    const row = (lab, i) => { const s = Q.map(q => at(q, i)); return `${lab}: wolne ${f(mean(s.map(x => x.free)), 1)} (min ${f(Math.min(...s.map(x => x.freeMin)), 1)}), wykorzystanie ${f(mean(s.map(x => x.use)) * 100, 1)}%, ponad ${f(mean(s.map(x => x.over)), 2)}; utrzymanie oddziałów ${f(mean(s.map(x => x.up)))}‱, biura Δ ${f(mean(s.map(x => x.off)))}‱; najem ${f(mean(s.map(x => x.lease)), 0)}, własność ${f(mean(s.map(x => x.own)), 0)}, poziom ${f(mean(s.map(x => x.lv)))}, komfort ${f(mean(s.map(x => x.cf)), 1)}; afery ${f(mean(s.map(x => x.sc)), 1)}; działki ${f(mean(s.map(x => x.plots)), 1)}; współfin. ${f(mean(s.map(x => x.cofin)), 1)}`; };
    console.log(`== ${k}: ${g.length} gier, błędy sondy ${g.filter(r => r.bld?.err).length}${g.find(r => r.bld?.err) ? ' (' + g.find(r => r.bld?.err).bld.err + ')' : ''}`);
    console.log('  ' + row('start', 1)); console.log('  ' + row('połowa', Math.floor(mean(Q.map(q => q.length)) / 2))); console.log('  ' + row('koniec', -1));
    const sold = Q.map(q => at(q, -1).sold).filter(Boolean);
    if (sold.length) console.log('  działki (suma na grę): ' + Object.keys(sold[0]).map(x => `${x} ${f(mean(sold.map(s => s[x])), 1)}`).join(', '));
}
