// 0.19.2c: sonda projektów (pole proj). node sonda_projekty.mjs ramie=plik1,plik2 [ramie2=...]
// Suma bonusów rynkowych (średnia z kwartałów sumy wzrostu na spółkach krajowych), wycena, liczba spółek z bonusem, ukończone projekty, konsorcja, opłaty, przepustowość lotnicza, dochód instytutów, obiekty, imprezy, uczelnie, Grupy, opieka.
import fs from 'node:fs';
const load = f => f.split(',').flatMap(x => JSON.parse(fs.readFileSync(x, 'utf8'))).filter(r => !r.error);
const mean = a => { const v = a.filter(Number.isFinite); return v.reduce((x, y) => x + y, 0) / Math.max(1, v.length); };
const se = a => { const v = a.filter(Number.isFinite), m = mean(v); return v.length > 1 ? Math.sqrt(v.reduce((x, y) => x + (y - m) ** 2, 0) / (v.length - 1) / v.length) : 0; };
const f = (v, d = 3) => Number.isFinite(v) ? v.toFixed(d) : '—';
const out = {};
for (const [k, files] of process.argv.slice(2).map(a => a.split('='))) {
    const g = load(files), Q = g.map(r => r.proj?.q || []), last = q => q.at(-1) || {};
    const per = fn => Q.map(q => q.length ? fn(q) : NaN), row = (name, a, d) => console.log(`   ${name}: ${f(mean(a), d)} (SE ${f(se(a), d)})`);
    console.log(`== ${k}: ${g.length} gier, błędy sondy ${g.filter(r => r.proj?.err).length}`);
    const bon = per(q => mean(q.map(x => x.bon))), val = per(q => mean(q.map(x => x.val)));
    row('suma bonusów wzrostu (średnia kwartałów)', bon, 4); row('suma bonusów wyceny (średnia kwartałów)', val, 3); row('suma bonusów wzrostu na końcu', per(q => last(q).bon), 4);
    row('spółki z bonusem (średnia)', per(q => mean(q.map(x => x.nB))), 1); row('maks. bonus wzrostu spółki', per(q => Math.max(...q.map(x => x.maxB))), 4); row('maks. bonus wyceny spółki', per(q => Math.max(...q.map(x => x.maxV))), 3);
    row('projekty ukończone', per(q => last(q).done), 1); row('uczestnicy konsorcjów', per(q => last(q).cons), 1); row('uczestnicy z opłatą', per(q => last(q).fee), 1);
    row('przepustowość lotnicza na końcu', per(q => last(q).air), 3); row('dochód instytutów na kw. (średnia)', per(q => mean(q.map(x => x.inst))), 0);
    if (Q.some(q => q.some(x => x.obj != null))) {
        row('obiekty miast gotowe', per(q => last(q).obj), 1); row('maks. obiekty w budowie', per(q => Math.max(...q.map(x => x.objB || 0))), 1); row('wielkie imprezy', per(q => last(q).evN), 2); row('nieudane', per(q => last(q).evFail), 2);
        row('uczelnie gotowe', per(q => last(q).uni), 2); row('Grupy Naukowe', per(q => last(q).sg), 2); row('Grupy z ofertą', per(q => last(q).sgFloat), 2); row('opieka kraj', per(q => mean(q.map(x => x.care).filter(Number.isFinite))), 3);
    }
    out[k] = { bon, val };
}
const [A, B] = Object.values(out);
if (A && B) console.log(`suma bonusów wzrostu: nowa/baza ${f(mean(B.bon) / mean(A.bon), 3)}; wyceny ${f(mean(B.val) / mean(A.val), 3)} (bramka 0,90–1,10)`);
