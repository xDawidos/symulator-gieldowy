// 0.19.2a: sonda miast z przebiegów. node miasta_serie.mjs etykieta=plik1.json,plik2.json ...
// Na grę: roczne sumy przepływów Stolicy (podatek spółek, przetargi, dotacje państwa, program biznesu, darowizny),
// budżet Stolicy po 5, 10 i 20 latach, saldo roczne, ludność ekonomiczna; od C1: otwarte miasta i budżety wszystkich.
import fs from 'node:fs';
const mean = a => { a = a.filter(Number.isFinite); return a.length ? a.reduce((x, y) => x + y, 0) / a.length : null; };
const se = a => { a = a.filter(Number.isFinite); const m = mean(a); return a.length > 1 ? Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1) / a.length) : null; };
const M = v => v == null ? '—' : (v / 1e6).toFixed(2);
for (const arg of process.argv.slice(2)) {
  const [label, files] = arg.split('=');
  const games = files.split(',').flatMap(f => { const d = JSON.parse(fs.readFileSync(f, 'utf8')); return (Array.isArray(d) ? d : Object.values(d)).filter(r => r.cities?.q?.length); });
  const per = games.map(r => {
    const q = r.cities.q, years = (q.length - 1) / 4, s = k => q.slice(1).reduce((t, x) => t + (x[k] || 0), 0) / years;
    const at = y => q[Math.min(q.length - 1, y * 4)]?.b;
    return { tax: s('tax'), tender: s('tender'), tenderN: s('tenderN'), grant: s('grant'), biz: s('biz'), don: s('don'), b5: at(5), b10: q.length > 40 ? at(10) : null, b20: q.length > 80 ? at(20) : null, bEnd: q.at(-1).b, saldo: (q.at(-1).b - q[0].b) / years, pop: q.at(-1).pop, open: q.at(-1).open, bAll: q.at(-1).bAll, res: q.at(-1).res };
  });
  const row = k => `${k} ${M(mean(per.map(p => p[k])))} (SE ${M(se(per.map(p => p[k])))})`;
  console.log(`== ${label}: ${per.length} gier, mln PLN (roczne sumy i stany)`);
  console.log(['tax', 'tender', 'grant', 'biz', 'don', 'saldo'].map(row).join(' · '));
  console.log(['b5', 'b10', 'b20', 'bEnd', 'bAll'].map(row).join(' · ') + ` · przetargi/rok ${mean(per.map(p => p.tenderN))?.toFixed(2)} · ludność Stolicy ${Math.round(mean(per.map(p => p.pop)))} · otwarte ${mean(per.map(p => p.open))?.toFixed(1) ?? '—'}`);
}
