// 0.19.2b: bramki z serii (sonda cityEco, p018.reit, politics). node bramki_0192b.mjs baza=pliki nowa=pliki
// Oddziały (udział spółek z ≥ 1 oddziałem na końcu), miasta ponad pojemność (udział kwartałów z ≤ 3), zanieczyszczenie (kraj na końcu, |średnia ważona − kraj|),
// handel (min. mnożnik popytu Z), REIT (CAGR wyniku z dywidendą według typu), poparcie Zielonych, blackouty lokalne, błędy i zapis.
import fs from 'node:fs';
const load = f => f.split(',').flatMap(x => JSON.parse(fs.readFileSync(x, 'utf8'))).filter(r => !r.error);
const mean = a => { const v = a.filter(Number.isFinite); return v.reduce((x, y) => x + y, 0) / Math.max(1, v.length); };
const se = a => { const v = a.filter(Number.isFinite), m = mean(v); return v.length > 1 ? Math.sqrt(v.reduce((x, y) => x + (y - m) ** 2, 0) / (v.length - 1) / v.length) : 0; };
const f = (v, d = 2) => Number.isFinite(v) ? v.toFixed(d) : '—';
const reit = g => { const acc = {}; for (const r of g) for (const e of Object.values(r.p018?.reit || {})) { const c = e.cagr ?? (e.n ? Math.pow(e.idx, 4 / e.n) - 1 : null); (acc[e.type] = acc[e.type] || []).push(c); } return acc; };
const arms = Object.fromEntries(process.argv.slice(2).map(a => a.split('=')).map(([k, v]) => [k, load(v)]));
const out = {};
for (const [k, g] of Object.entries(arms)) {
    const ce = g.map(r => r.cityEco?.q || []), has = ce.some(q => q.length);
    const last = q => q.at(-1) || {};
    const polEnd = g.map(r => r.politics?.q?.at(-1)?.pol), green = g.map(r => mean((r.politics?.q || []).map(x => x.r === 'green' ? 1 : 0)) * 100);
    const R = reit(g);
    out[k] = { R, polEnd };
    console.log(`== ${k}: ${g.length} gier; błędy JS ${g.filter(r => (r.errors || []).length).length}; niezmienniki ${g.filter(r => (r.invariants || []).length).length}; ujemna gotówka ${g.filter(r => (r.negCash || []).length).length}; zapis ${Math.round(mean(g.map(r => r.saveSizes?.now)))}; ms/kw. ${f(mean(g.map(r => r.msPerQuarter)), 0)}`);
    console.log(`   zanieczyszczenie kraju na końcu ${f(mean(polEnd), 1)} (SE ${f(se(polEnd), 1)}); Zieloni u władzy ${f(mean(green), 1)}% kwartałów; REIT CAGR: ${Object.entries(R).map(([t, a]) => `${t} ${f(mean(a) * 100)}% (SE ${f(se(a) * 100)}, n ${a.length})`).join(', ')}`);
    if (has) {
        const br = ce.map(q => last(q).br), over = ce.map(q => q.length ? q.filter(x => x.over <= 3).length / q.length : null), overMax = Math.max(...ce.flatMap(q => q.map(x => x.over)));
        const polW = Math.max(...ce.flatMap(q => q.map(x => Math.abs(x.polW ?? 0)))), ret = Math.min(...ce.flatMap(q => q.map(x => x.ret ?? 1))), bo = ce.reduce((t, q) => t + q.reduce((s, x) => s + (x.bo || 0), 0), 0);
        const use0 = ce.map(q => q.find(x => x.use > 0)?.use), cons = ce.map(q => Math.max(0, ...q.map(x => x.con || 0))), adv = ce.map(q => q.filter(x => x.adv > 0).length / Math.max(1, q.length));
        console.log(`   spółki z ≥ 1 oddziałem na końcu ${f(mean(br) * 100, 1)}% (min ${f(Math.min(...br) * 100, 1)}, maks ${f(Math.max(...br) * 100, 1)}); kwartały z ≤ 3 miastami ponad pojemność: średnio ${f(mean(over) * 100, 1)}%, najgorsza gra ${f(Math.min(...over) * 100, 1)}% (maks. miast ponad ${overMax})`);
        console.log(`   wykorzystanie na starcie ${f(mean(use0) * 100, 1)}%; |zanieczyszczenie ważone − kraj| maks ${f(polW, 3)}; mnożnik popytu Z min ${f(ret, 4)}; blackouty lokalne ${bo} (miasto-kwartały); konsolidacje maks ${Math.max(...cons)}; kwartały ze szokiem nauki ${f(mean(adv) * 100, 1)}%`);
    }
}
const [A, B] = Object.values(out);
if (A && B) console.log(`różnica (nowa − baza): zanieczyszczenie ${f(mean(B.polEnd) - mean(A.polEnd), 1)} (SE ${f(Math.hypot(se(B.polEnd), se(A.polEnd)), 1)}); REIT: ${Object.keys(B.R).map(t => `${t} ${f((mean(B.R[t]) - mean(A.R[t] || [])) * 100)} pp (SE ${f(Math.hypot(se(B.R[t]), se(A.R[t] || [])) * 100)})`).join(', ')}`);
