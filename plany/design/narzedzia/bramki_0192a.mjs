// 0.19.2a: bramki z serii (sonda cities, politics, h0). node bramki_0192a.mjs baza=pliki nowa=pliki
// Wybory do Sejmu: udział kwartałów u władzy partii rządzącej najczęściej, różnica i błąd z rozkładu na grę;
// komunikaty: maile polityczne na kwartał, zdarzenia lokalne na kwartał; poziom życia: średnia ważona − kraj; zapis; błędy.
import fs from 'node:fs';
const load = f => f.split(',').flatMap(x => JSON.parse(fs.readFileSync(x, 'utf8'))).filter(r => !r.error);
const mean = a => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length), se = a => { const m = mean(a); return a.length > 1 ? Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1) / a.length) : 0; };
const arms = Object.fromEntries(process.argv.slice(2).map(a => a.split('=')).map(([k, v]) => [k, load(v)]));
const share = (r, p) => { const q = r.politics?.q?.slice(1) || []; return q.length ? q.filter(x => x.r === p).length / q.length * 100 : 0; };
const parties = [...new Set(Object.values(arms).flatMap(g => g.flatMap(r => (r.politics?.q || []).map(x => x.r))))].filter(Boolean);
for (const [k, g] of Object.entries(arms)) {
  const ev = g.map(r => { const q = r.cities?.q || []; let worst = 0; const counts = {}; return { lw: Math.max(0, ...q.map(x => Math.abs(x.lw ?? 0))), mails: Math.max(0, ...(r.politics?.q || []).map(x => x.mails || 0)) }; });
  console.log(`== ${k}: ${g.length} gier; maks. maili politycznych na kwartał ${Math.max(...ev.map(x => x.mails))}; |życie ważone − kraj| maks. ${Math.max(...ev.map(x => x.lw)).toFixed(3)}; błędy JS ${g.filter(r => (r.errors || []).length).length}; niezmienniki ${g.filter(r => (r.invariants || []).length).length}; zapis ${Math.round(mean(g.map(r => r.saveSizes?.now || 0)))}`);
  console.log('   u władzy (% kwartałów, SE): ' + parties.map(p => { const a = g.map(r => share(r, p)); return `${p} ${mean(a).toFixed(1)} (${se(a).toFixed(1)})`; }).join(', '));
}
const [A, B] = Object.values(arms);
if (A && B) console.log('różnica (nowa − baza): ' + parties.map(p => { const a = A.map(r => share(r, p)), b = B.map(r => share(r, p)); return `${p} ${(mean(b) - mean(a)).toFixed(1)} pp (SE ${Math.hypot(se(a), se(b)).toFixed(1)})`; }).join(', '));
