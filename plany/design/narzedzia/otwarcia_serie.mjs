// 0.19.2a C2: otwieranie miast i migracja z sondy cities. node otwarcia_serie.mjs etykieta=plik1.json,...
import fs from 'node:fs';
for (const arg of process.argv.slice(2)) {
  const [label, files] = arg.split('='); const games = files.split(',').flatMap(f => JSON.parse(fs.readFileSync(f, 'utf8'))).filter(r => r.cities?.q);
  const rows = games.map(r => {
    const q = r.cities.q, q0 = q[0].q, full = q.find(x => x.open >= 19), years = q.map(x => x.open), perYear = [];
    for (let i = 4; i < q.length; i += 4) perYear.push((q[i].open || 0) - (q[i - 4].open || 0));
    const sv0 = q.find(x => x.sv != null)?.sv, sv1 = q.at(-1).sv;
    return { full: full ? (full.q - q0) / 4 : null, last: q.at(-1).open, maxYear: Math.max(0, ...perYear), dsv: sv0 != null ? (sv1 - sv0) * 100 : null, lc: q.at(-1).lc, mi: Math.min(...q.map(x => x.mi ?? 0)) };
  });
  const inWin = rows.filter(x => x.full != null && x.full >= 10 && x.full <= 15).length;
  console.log(`${label} (${rows.length} gier): 19 otwartych w latach 10–15: ${inWin}/${rows.length}; lata: ${rows.map(x => x.full == null ? `—(${x.last})` : x.full.toFixed(2)).join(' ')}; najwięcej otwarć w roku: ${Math.max(...rows.map(x => x.maxYear))}; koszt odcinków mln: ${rows.map(x => (x.lc / 1e6).toFixed(1)).join(' ')}; min saldo MI: ${Math.min(...rows.map(x => x.mi))}; Δ udziału Stolicy i wojewódzkich pp: ${rows.map(x => x.dsv?.toFixed(2)).join(' ')}`);
}
