// 0.19.2a: udział kwartałów u władzy według partii (sonda politics). node wladza_serie.mjs etykieta=plik1.json,... 
import fs from 'node:fs';
for (const arg of process.argv.slice(2)) {
  const [label, files] = arg.split('='), cnt = {}; let n = 0, games = 0;
  for (const f of files.split(',')) for (const r of JSON.parse(fs.readFileSync(f, 'utf8'))) { if (!r.politics?.q) continue; games++; for (const x of r.politics.q.slice(1)) { cnt[x.r] = (cnt[x.r] || 0) + 1; n++; } }
  console.log(`${label} (${games} gier): ` + Object.entries(cnt).sort((a, b) => b[1] - a[1]).map(([p, v]) => `${p} ${(v / n * 100).toFixed(1)}%`).join(', '));
}
