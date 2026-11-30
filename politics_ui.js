// =================================================================================
// 0.19.1a/b: UI POLITYKI I SPOŁECZEŃSTWA (klasy, zdrowie, nauka, poziom życia: makieta 43; Ministerstwa Zdrowia i Nauki: 44) — ustawy (makieta 31), ministerstwa (32, 42, 46), scena polityczna (37), sponsoring i lobbing (38),
// handel emisjami (41), szara strefa (45), wpływy w spółce państwowej (39). Style: .p19 w style.css. Logika: core.js, ministries.js, energy.js, ma.js.
// =================================================================================
const p19Ui = { laws: new Set(), lobby: { anchor: null, tab: 'lb', kind: 'law', law: 'benefits', lawDir: 1, ministry: 'infra', decision: 'level', policy: 'rndRelief', polDir: 1, quarters: 2 }, tender: null, sale: {} };
const p19Meter = (pct, label, { mark = null, mark2 = null, cls = '' } = {}) => `<span class="meter${cls ? ' ' + cls : ''}" role="img" aria-label="${escapeHtml(label)}"><i style="--v:${Math.max(0, Math.min(100, pct)).toFixed(1)}%"></i>${[mark, mark2].filter(m => m !== null).map(m => `<b style="--mark:${m}%"></b>`).join('')}</span>`;
const p19Steps = (n, now, label, next = -1) => `<div class="steps" role="img" aria-label="${escapeHtml(label)}">${Array.from({ length: n }, (_, i) => `<i class="${i === now ? 'now' : i < now ? 'on' : ''}${i === next ? ' next' : ''}"></i>`).join('')}</div>`;
const p19Sign = (v, d = 1) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${formatNumberPl(Math.abs(v), d)}`;
const p19Pct = (v, d = 1) => `${formatNumberPl(v * 100, d)}%`;
function p19Refresh(focusId = null) {
    updateStateModalContent();
    if (focusId) document.getElementById(focusId)?.focus();
}

// ---------------------------------------------------------------------------------
// Ustawy (makieta 31): jedna funkcja wiersza w skrócie (Kraj) i w pełnej liście (Prawo → Ustawy)
// ---------------------------------------------------------------------------------
const LAW_SHORT = ['minWage', 'benefits', 'climatePolicy', 'ministry:infra'];
/** Wspólny opis ustawy albo polityki ministerstwa. */
function getLawDescriptor(id) {
    if (id.startsWith('ministry:')) {
        const key = id.slice(9), def = MINISTRIES[key], m = getMinistry(key);
        const last = m.lastChange && m.lastChange.key !== 'police' ? m.lastChange : null, boost = m.boostUntil != null ? `do ${formatQuarterDate(m.boostUntil)}` : null;
        if (def.service) return { id, name: def.policy, icon: def.icon, levels: def.levels, level: m.level, next: null, effects: def.shares.map(s => `${formatNumberPl(s * 100, 1)}% wpływów`), changes: null, by: def, group: 'ministry', last, program: getMinistryProgramWord(key), rule: boost ? `${key === 'health' ? 'zdrowie' : 'niedobór specjalistów'}: wyższy poziom ${boost}` : null }; // 0.19.1b B3
        const infra = key === 'infra', effects = infra ? INFRA_LEVELS.map(l => l.spend ? `${formatNumberPl(l.spend * 100, 1)}% wpływów, zużycie ${formatNumberPl(l.wear * 100, 1)}% na rok` : 'brak wydatków, szybkie zużycie') : def.shares.map(s => `${formatNumberPl(s * 100, 1)}% wpływów${s > DEFENSE_RULES.neutralShare ? ', zamówienia obronne' : ''}`);
        return { id, name: def.policy, icon: infra ? 'budownictwo' : 'tarcza', levels: def.levels, level: infra ? m.level : getDefenseLevel(), next: null, effects, changes: null, by: def, group: 'ministry', last,
            program: infra ? getMinistryProgramWord('infra') : `${def.levels[getDefenseProgramLevel()]} (${p19Pct(def.shares[getDefenseProgramLevel()])})`,
            rule: infra ? (m.boostUntil != null ? `przepustowość: wyższy poziom do ${formatQuarterDate(m.boostUntil)}` : null) : (isDefenseBoosted() ? `szok geopolityczny do ${formatQuarterDate(society.defense.boostUntil)}` : null) };
    }
    const law = SOCIAL_LAWS[id], pending = society.pendingLaw?.law === id ? society.pendingLaw : null;
    return { id, name: law.name, icon: law.uiIcon, levels: law.levels, level: Number(society.laws[id]) || 0, next: pending ? pending.to : null, effects: law.effects || [], changes: society.lawChanges[id] || 0, nominal: law.nominal, binary: law.sectorPolicy, group: law.group, last: society.lawLast?.[id] || null };
}
function getAllLawIds() { return LAW_GROUPS.flatMap(([g]) => g === 'ministry' ? MINISTRY_IDS.map(m => `ministry:${m}`) : Object.keys(SOCIAL_LAWS).filter(id => SOCIAL_LAWS[id].group === g)); }
/** Partie na scenie, które w programie chcą zmiany: wyżej / niżej (warianty: opcja słowem). */
function getLawSupporters(id) {
    const up = [], down = [], law = SOCIAL_LAWS[id], level = Number(society.laws[id]) || 0;
    for (const p of PARTY_IDS) {
        const move = PARTY_PROGRAMS[p].moves.find(([l]) => l === id);
        if (!move) continue;
        if (move[2] === 'set') { if (move[1] !== level) up.push(`${RULING_PARTIES[p].name}: ${law.levels[move[1]]}`); }
        else if (move[1] > 0 && level < law.levels.length - 1) up.push(RULING_PARTIES[p].name);
        else if (move[1] < 0 && level > 0) down.push(RULING_PARTIES[p].name);
    }
    return { up, down };
}
function renderLawWho(d) {
    const lastText = d.last ? `${formatQuarterDate(d.last.q)}: z „${d.levels[d.last.from]}” na „${d.levels[d.last.to]}”` : 'bez zmian od startu';
    if (d.by) return `<dl class="lw-who"><dt>Program</dt><dd>${escapeHtml(d.program)}</dd>${d.rule ? `<dt>Teraz</dt><dd>${escapeHtml(d.rule)}</dd>` : ''}<dt>Ostatnia zmiana</dt><dd>${escapeHtml(lastText)}</dd><dt>Gdzie</dt><dd><button type="button" class="lk" onclick="switchStateTab('overview')">Gospodarka → Przegląd → ${escapeHtml(d.by.name)}</button></dd></dl>`;
    const { up, down } = getLawSupporters(d.id), bots = getBotLobbyists(d.id);
    const bot = dir => bots.filter(b => b.dir === dir).map(b => `${b.name} (lobbing)`);
    return `<dl class="lw-who"><dt>Chcą zmiany</dt><dd>${escapeHtml([...up, ...bot(1)].join(', ') || 'nikt')}</dd><dt>Przeciw</dt><dd>${escapeHtml([...down, ...bot(-1)].join(', ') || 'nikt')}</dd><dt>Ostatnia zmiana</dt><dd>${escapeHtml(lastText)}</dd>${d.id === 'emissionTrading' && hasEnergyState() ? `<dt>Presja ekologiczna</dt><dd>${formatNumberPl(getEcoPressure(), 0)}</dd>` : ''}${d.id === 'tenderThreshold' ? `<dt>Limit KNF</dt><dd>${escapeHtml(describeLawLevel('tenderThreshold', getTenderThresholdKnfCap()))}</dd>` : ''}</dl>`;
}
function renderLawCard(id, prefix = 'd') {
    const d = getLawDescriptor(id), key = `${prefix}-${id.replace(':', '-')}`, open = p19Ui.laws.has(key), n = d.levels.length;
    const scale = d.binary ? `<i class="${d.level ? 'now' : ''}${d.next ? ' next' : ''}"></i>` : d.levels.map((_, i) => `<i class="${i === d.level ? 'now' : !d.nominal && i < d.level ? 'on' : ''}${i === d.next ? ' next' : ''}"></i>`).join('');
    return `<li><button type="button" class="lw-row" id="b-${key}" aria-expanded="${open}" aria-controls="${key}" data-law="${id}" onclick="toggleLawCard('${key}')">${uiIcon(d.icon, 18)}
        <span class="lw-name"><b>${escapeHtml(d.name)}</b>${d.by ? `<span class="lw-by">${uiIcon(d.by.icon, 12)}decyduje: ${escapeHtml(d.by.name)}</span>` : ''}<small>${d.changes === null ? (d.last ? `ostatnia zmiana ${formatQuarterDate(d.last.q)}` : 'bez zmian od startu') : d.changes ? `zmiany: ${d.changes}` : 'bez zmian od startu'}</small></span>
        <span class="lw-now">${escapeHtml(d.levels[d.level])}${d.next !== null ? `<br><span class="lw-pending">${uiIcon('zegar', 12)}zapowiedź: ${escapeHtml(d.levels[d.next])} od przyszłego kwartału</span>` : ''}</span>
        <span class="lw-scale" role="img" aria-label="${d.binary ? escapeHtml(d.levels[d.level]) : `${d.nominal ? 'wariant' : 'poziom'} ${d.level + 1} z ${n}`}">${scale}</span>
        <span class="lw-chev">${uiIcon('chevron-down', 16)}</span></button>
        <div class="lw-detail" id="${key}"${open ? '' : ' hidden'}>${open ? `<ol class="lw-levels" aria-label="${d.nominal ? 'Warianty' : 'Poziomy'}: ${escapeHtml(d.name)}">${d.levels.map((l, i) => `<li${i === d.level ? ' aria-current="true"' : ''}${i === d.next ? ' class="is-next"' : ''}><b>${escapeHtml(l)}${i === d.level ? ' (teraz)' : i === d.next ? ' (zapowiedź)' : ''}</b>${escapeHtml(d.effects[i] || '')}</li>`).join('')}</ol>${id === 'emissionTrading' ? renderEtsBlock() : ''}${renderLawWho(d)}` : ''}</div></li>`;
}
function toggleLawCard(key) { if (p19Ui.laws.has(key)) p19Ui.laws.delete(key); else p19Ui.laws.add(key); p19Refresh(`b-${key}`); }
function renderLawsFull() {
    return `<div class="p19"><p class="muted small">Rząd zmienia najwyżej 1 ustawę na rok i zapowiada ją kwartał wcześniej.</p>${LAW_GROUPS.map(([g, name]) => `<section class="lw-grp" aria-label="${name}"><h3>${name}</h3><ul class="lw">${getAllLawIds().filter(id => getLawDescriptor(id).group === g).map(id => renderLawCard(id)).join('')}</ul></section>`).join('')}
        ${society.housingProgram > 0 ? `<p class="note">${uiIcon('budownictwo', 14)}<span>Program mieszkań socjalnych: jeszcze ${society.housingProgram} kw.</span></p>` : ''}</div>`;
}
function renderLawsShort() {
    return `<div class="p19"><p class="muted small">${LAW_SHORT.length} z ${getAllLawIds().length}. Pełna lista: <button type="button" class="lk" onclick="switchStateTab('laws')">Prawo → Ustawy</button>.</p><ul class="lw">${LAW_SHORT.map(id => renderLawCard(id, 'ds')).join('')}</ul></div>`;
}

// ---------------------------------------------------------------------------------
// Handel emisjami (makieta 41) i obieg uprawnień (45). Emisje jako indeks (limit = 100), cena w PLN za uprawnienie (P0 = 50 PLN).
// ---------------------------------------------------------------------------------
const ETS_PRICE_UNIT = 50;
function renderEtsBlock() {
    if (!isEtsActive()) return '';
    const x = society.ets, e = society.energy, em = (e.emHist || [e.emissions]).reduce((a, b) => a + b, 0) / Math.max(1, (e.emHist || [1]).length) * 4, idx = em / x.cap * 100, over = idx - 100;
    const hist = x.priceHist.map(v => v * ETS_PRICE_UNIT), price = getEtsPrice() / ETS_RULES.p0 * ETS_PRICE_UNIT, prev = hist[Math.max(0, hist.length - 5)] || price, ch = prev > 0 ? price / prev - 1 : 0;
    const trend = ch > 0.02 ? ['▲', 'rośnie'] : ch < -0.02 ? ['▼', 'spada'] : ['■', 'bez zmian'], max = Math.max(...hist, ETS_PRICE_UNIT) * 1.1, w = 240, h = 44, px = i => hist.length > 1 ? i * w / (hist.length - 1) : w, py = v => h - 4 - v / max * (h - 8);
    const payers = stocks.filter(s => !s.isBankrupt && getEtsCostRate(s) > 0).sort((a, b) => getEtsCostRate(b) - getEtsCostRate(a)).slice(0, 3), nextCap = 100 * (1 - ETS_RULES.decline[getEtsLevel()]);
    const audit = x.audit && macro.quarter - x.audit.q <= 4 ? x.audit : null;
    return `<div class="ets"><div><h4>Limit i emisje (ostatnie 4 kw., limit = 100)</h4>
        <div class="lead"><span class="big">${formatNumberPl(idx, 0)}</span><span>przy limicie <b class="n">100</b></span><span class="pill${over > 0 ? ' warn' : ''}">${uiIcon(over > 0 ? 'alert' : 'ok', 12)}${over > 0 ? 'powyżej' : 'poniżej'} limitu o ${formatNumberPl(Math.abs(over), 0)}%</span></div>
        ${p19Meter(idx / 1.5, `Emisje ${formatNumberPl(idx, 0)}, limit 100, ${over > 0 ? 'powyżej' : 'poniżej'} limitu o ${formatNumberPl(Math.abs(over), 0)}%`, { mark: 66.7, cls: over > 0 ? 'warn' : '' })}
        <div class="scale"><span>0</span><span>limit</span><span>150</span></div><small>Za rok limit ${formatNumberPl(nextCap, 0)}</small>
        <h4>Obieg uprawnień</h4>${renderEtsCirculation(x, audit)}
        <h4>Wpływy do funduszu energii</h4><dl class="kv"><dt>W tym kwartale</dt><dd>${formatZl(x.income || 0, 0)}</dd><dt>Od wejścia ustawy</dt><dd>${formatZl(x.incomeTotal || 0, 0)}</dd></dl></div>
        <div><h4>Cena uprawnienia</h4><div class="lead"><span class="big">${formatZl(price, 0)}</span><span>${trend[0]} ${trend[1]}</span><span class="n muted">${p19Sign(ch * 100, 0)}% w 4 kw.</span></div>
        ${hist.length > 1 ? `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="Cena uprawnienia w ${hist.length} kwartałach: od ${formatNumberPl(hist[0], 0)} do ${formatNumberPl(hist.at(-1), 0)} PLN, ${trend[1]}"><line x1="0" x2="${w}" y1="${py(ETS_PRICE_UNIT).toFixed(1)}" y2="${py(ETS_PRICE_UNIT).toFixed(1)}"/><polyline points="${hist.map((v, i) => `${px(i).toFixed(1)},${py(v).toFixed(1)}`).join(' ')}"/></svg>` : ''}
        ${ETS_RULES.free[getEtsLevel()] ? `<dl class="kv"><dt>Część darmowa</dt><dd>${p19Pct(ETS_RULES.free[getEtsLevel()], 0)}</dd></dl>` : ''}
        <h4>Najwięcej płacą (udział przychodu)</h4><ul class="payers">${payers.map(s => `<li>${sectorIcon(getMainSector(s), 14)}<span>${escapeHtml(s.name)}</span><b class="n">${p19Pct(getEtsCostRate(s))}</b></li>`).join('') || '<li><span></span><span class="muted">nikt</span></li>'}</ul></div></div>`;
}
function renderEtsCirculation(x, audit) {
    if (!audit) return `<div class="circ" role="img" aria-label="Obieg uprawnień, podział nieznany"><i class="real" style="width:100%"></i></div><div class="legend"><span><i class="real"></i>w obiegu</span><span>lewe: <b>nieznane</b></span></div>`;
    const fake = audit.share * 100, cut = (1 - Math.pow(1 - audit.share, ETS_RULES.exp)) * 100;
    return `<div class="circ" role="img" aria-label="Obieg uprawnień: prawdziwe ${formatNumberPl(100 - fake, 1)}%, lewe ${formatNumberPl(fake, 1)}%"><i class="real" style="width:${(100 - fake).toFixed(1)}%"></i><i class="fake" style="width:${fake.toFixed(1)}%"></i></div><div class="legend"><span><i class="real"></i>prawdziwe ${formatNumberPl(100 - fake, 1)}%</span><span><i class="fake"></i>lewe ${formatNumberPl(fake, 1)}% obiegu</span></div>${x.auditUntil > macro.quarter ? `<p class="note warn">${uiIcon('alert', 14)}<span>Audyt UEiE (${formatQuarterDate(audit.q)}): kontrola ogólna do ${formatQuarterDate(x.auditUntil)}. Cena niższa o ok. ${formatNumberPl(cut, 0)}%.</span></p>` : ''}`;
}
function renderConversionsCard() {
    const running = stocks.filter(s => !s.isBankrupt && s.power?.conversion);
    if (!isEtsActive() && !running.length) return '';
    const coal = stocks.filter(s => !s.isBankrupt && s.power?.type === 'coal'), wait = coal.filter(s => !s.power.conversion && (s.power.convWait || s.power.etsQ > 0)), q = macro.quarter, R = ETS_RULES.conv;
    return `<article class="card p19 full" aria-labelledby="conv-t"><header class="hd"><span>${uiIcon('emisje', 18)}</span><div><h3 id="conv-t">Konwersje bloków węglowych</h3><small>Handel emisjami: ${escapeHtml(SOCIAL_LAWS.emissionTrading.levels[getEtsLevel()])}. Spółki z blokami węglowymi: ${coal.length}, w konwersji: ${running.length}.</small></div><span></span></header>
        <div class="two"><div class="sec"><h4>W toku</h4>${running.length ? `<ul class="conv">${running.map(s => { const c = s.power.conversion, v = (q - c.start) / c.quarters * 100; return `<li><b>${escapeHtml(s.name)}</b><span class="n">${formatZl(c.cost, 0)}</span><span class="ft">${uiIcon('surowiec-coal', 14)}węgiel → ${uiIcon(c.to === 'oze' ? 'slonce' : 'surowiec-gas', 14)}<b>${c.to === 'oze' ? 'OZE' : 'gaz'}</b></span><small>${formatQuarterDate(c.due)} (za ${Math.max(0, c.due - q)} kw.)</small>${p19Meter(v, `Postęp ${formatNumberPl(v, 0)}%`)}</li>`; }).join('')}</ul>` : '<p class="muted">Brak konwersji w toku.</p>'}</div>
        <div class="sec"><h4>Blisko progu albo odłożone</h4>${wait.length ? `<ul class="conv">${wait.map(s => `<li class="is-wait"><b>${escapeHtml(s.name)}</b><span class="pill${s.power.convWait ? ' warn' : ''}">${s.power.convWait ? `${uiIcon('alert', 12)}odłożona` : 'blisko'}</span><small class="full2">${s.power.convWait ? 'brak gotówki' : `${s.power.etsQ} z ${R.quarters} kw. ponad progiem`} · płaci ${p19Pct(getEtsCostRate(s))} przychodu</small></li>`).join('')}</ul>` : '<p class="muted">Brak.</p>'}</div></div></article>`;
}

// ---------------------------------------------------------------------------------
// Scena polityczna (makieta 37)
// ---------------------------------------------------------------------------------
const supportWord = v => v >= 25 ? 'silne' : v >= 15 ? 'średnie' : v >= 5 ? 'słabe' : 'margines';
function renderPartyScene() {
    const e = macro.election, camp = e.campaign, support = camp && e.support ? e.support : computePartySupport(false), result = e.lastResult || null;
    const role = id => e.ruling === id ? 'gov' : e.coalition?.partner === id ? 'coal' : 'opp', ROLE = { gov: ['korona', 'rząd', 'acc'], coal: ['umowa', 'koalicja', 'acc'], opp: ['glosowanie', 'opozycja', ''] }, order = { gov: 0, coal: 1, opp: 2 };
    const list = [...PARTY_IDS].sort((a, b) => order[role(a)] - order[role(b)] || (support[b] || 0) - (support[a] || 0)), pool = Object.keys(RULING_PARTIES).filter(id => !PARTY_IDS.includes(id)), gov = RULING_PARTIES[e.ruling], coal = RULING_PARTIES[e.coalition?.partner], termQ = ELECTION_INTERVAL_QUARTERS - e.quartersLeft + 1, max = 40, last = macro.partyEvents?.last;
    const li = id => {
        const p = RULING_PARTIES[id], v = support[id] || 0, [ri, rl, rc] = ROLE[role(id)], risk = e.dropWatch?.[id] >= 1 && !CORE_PARTIES.includes(id), packs = getSponsorPackages(id);
        return `<li class="${role(id) !== 'opp' ? 'is-gov' : ''}${risk ? ' is-risk' : ''}">${uiIcon(p.icon, 18)}<span class="nm"><b>${escapeHtml(p.name)}</b><small>${escapeHtml(p.type)}</small></span><span class="pill ${rc}">${uiIcon(ri, 12)}${rl}</span><span class="sup"><b>${formatNumberPl(v, 1)}%</b><small>${supportWord(v)}</small></span>
            ${p19Meter(v / max * 100, `${p.name}: poparcie ${formatNumberPl(v, 1)}%, ${supportWord(v)}${v < 5 ? ', poniżej progu 5%' : ''}`, { mark: 5 / max * 100, cls: v < 5 ? 'warn' : '' })}
            ${camp ? `<span class="poll"><span>sondaż (±2 pp)</span>${result ? `<span class="muted">poprzednie wybory ${formatNumberPl(result[id] || 0, 1)}%</span>` : ''}${packs ? `<span class="mine">${uiIcon('megafon', 12)} Twoje pakiety: ${packs} z ${SPONSOR_RULES.max}</span>` : ''}</span>` : ''}
            ${risk ? `<span class="risk">${uiIcon('alert', 14)}Zagrożona: raz poniżej progu</span>` : ''}</li>`;
    };
    const chips = (arr, up) => arr.length ? arr.map(s => `<span class="pill ${up ? 'up' : 'down'}">${sectorIcon(s, 12)}${up ? '▲' : '▼'} ${escapeHtml(s)} ${up ? '+' : '−'}${formatNumberPl(PARTY_SECTOR_PREMIUM * 100, 1)}%</span>`).join('') : '<span class="muted small">brak</span>';
    const change = e.lastChange && macro.quarter - e.lastChange.q < 8 ? e.lastChange : null, anchor = 'scene', sum = (support[e.ruling] || 0) + (coal ? support[e.coalition.partner] || 0 : 0);
    return `<article class="card p19 ps full" aria-labelledby="ps-t"><header class="hd"><span>${uiIcon('glosowanie', 18)}</span><div><h3 id="ps-t">Scena polityczna</h3><small>Rząd: ${escapeHtml(gov.name)}${coal ? ` z koalicjantem ${escapeHtml(coal.name)}` : ''} (${formatNumberPl(sum, 1)}% poparcia). Kadencja: kwartał ${Math.max(1, Math.min(ELECTION_INTERVAL_QUARTERS, termQ))} z ${ELECTION_INTERVAL_QUARTERS}, wybory ${formatQuarterDate(macro.quarter + e.quartersLeft)}.</small></div>${camp ? '' : renderLobbyButton(anchor)}</header>
        ${camp ? `<div class="ps-camp">${uiIcon('zegar', 16)}<span><b>Kampania wyborcza</b>: wybory ${e.quartersLeft <= 1 ? 'w przyszłym kwartale' : `za ${e.quartersLeft} kw.`}</span>${renderLobbyButton(anchor, 'Sponsoring i lobbing', 'sp')}</div>` : ''}
        ${change ? `<p class="note">${uiIcon('odswiez', 14)}<span><b>Zmiana sceny (${formatQuarterDate(change.q)}):</b> ${[change.out ? `wypada ${RULING_PARTIES[change.out].name} (${formatNumberPl(change.outSupport, 1)}%)` : '', change.in ? `wchodzi ${RULING_PARTIES[change.in].name}` : ''].filter(Boolean).map(escapeHtml).join(', ')}.</span></p>` : ''}
        <div class="two"><div class="sec"><h4>Partie na scenie (${PARTY_IDS.length} z ${Object.keys(RULING_PARTIES).length} typów)</h4><ol class="ps-parties" aria-label="Partie na scenie, według roli i poparcia">${list.map(li).join('')}</ol><p class="small muted">Próg wyborczy 5%</p></div>
        <div class="sec"><h4>Program ekonomiczny: ${escapeHtml(gov.name)}</h4><div class="ps-prog">
            <div class="row"><span>Sektory lubiane</span><span class="chips">${chips(gov.econ.like, true)}</span></div><div class="row"><span>Nielubiane</span><span class="chips">${chips(gov.econ.dislike, false)}</span></div>
            <div class="row"><span>Bank centralny</span><span>${BANK_STANCE_LABELS[gov.econ.bank]}${gov.econ.bank ? `, cel stopy ${p19Sign(gov.econ.bank * PARTY_BANK_SHIFT * 100, 2)} pp` : ''}</span></div><div class="row"><span>Handel</span><span>${TRADE_LABELS[gov.econ.trade]}</span></div>
            ${coal ? `<div class="row"><span>Koalicjant</span><span>${escapeHtml(PARTY_PROGRAMS[e.coalition.partner].moves.slice(0, 3).map(([l]) => SOCIAL_LAWS[l]?.name.toLowerCase()).filter(Boolean).join(', ') || 'blokuje zmiany ustaw')}</span></div>` : ''}</div>
            <h4>Poza sceną</h4><ul class="lst ps-pool" aria-label="Partie poza sceną">${pool.map(id => `<li>${uiIcon(RULING_PARTIES[id].icon, 16)}<span><b>${escapeHtml(RULING_PARTIES[id].name)}</b> <span class="muted small">${escapeHtml(RULING_PARTIES[id].type)}</span></span><span class="pill">bez poparcia</span></li>`).join('')}</ul>
            <h4>Ostatnie wydarzenie partii</h4>${last ? `<ul class="lst"><li class="evt">${uiIcon(RULING_PARTIES[last.party]?.icon || 'glosowanie', 16)}<span>${escapeHtml(RULING_PARTIES[last.party]?.name || '')}: ${escapeHtml(last.name)}</span><span class="small muted n">${formatQuarterDate(last.q)}</span>${last.effect ? `<small>${escapeHtml(last.effect)}</small>` : ''}</li></ul>` : '<p class="muted small">brak</p>'}</div></div>
        ${renderLobbyPanel(anchor)}</article>`;
}

// ---------------------------------------------------------------------------------
// Sponsoring i lobbing (makieta 38): panel pod kartą, z której go otwarto
// ---------------------------------------------------------------------------------
function renderLobbyButton(anchor, label = 'Lobbing', tab = 'lb') {
    const open = p19Ui.lobby.anchor === anchor;
    return `<button type="button" class="btn${tab === 'sp' ? ' pri' : ''}" id="lob-b-${anchor}" aria-expanded="${open}" aria-controls="lob-${anchor}" onclick="toggleLobbyPanel('${anchor}', '${tab}')">${uiIcon('megafon', 14)}${label}</button>`;
}
function toggleLobbyPanel(anchor, tab = 'lb') {
    const u = p19Ui.lobby;
    u.anchor = u.anchor === anchor ? null : anchor;
    u.tab = tab === 'sp' && macro.election.campaign ? 'sp' : 'lb';
    if (MINISTRIES[u.anchor]) { u.kind = 'ministry'; u.ministry = u.anchor; u.decision = 'level'; }
    p19Refresh(`lob-b-${anchor}`);
}
function setLobby(patch, focusId = null) { Object.assign(p19Ui.lobby, patch); p19Refresh(focusId); }
const lobbyChanceWord = v => v <= 0.10 ? 'bardzo niska' : v <= 0.20 ? 'niska' : v <= 0.30 ? 'umiarkowana' : v <= 0.40 ? 'dobra' : 'wysoka';
function getLobbyTargetFromUi(u = p19Ui.lobby) {
    if (u.kind === 'law') return { kind: 'law', law: u.law, dir: u.lawDir };
    if (u.kind === 'policy') return { kind: 'law', law: u.policy, dir: u.polDir };
    if (u.decision.startsWith('plan:')) return { kind: 'plan', type: u.decision.slice(5) };
    return u.ministry === 'defense' && u.decision === 'police' ? { kind: 'ministry', ministry: 'defense', key: 'police' } : { kind: 'ministry', ministry: u.ministry };
}
function renderLobbyPanel(anchor) {
    if (p19Ui.lobby.anchor !== anchor) return '';
    const u = p19Ui.lobby, camp = macro.election.campaign, sus = getRecord('player').suspicion, susText = `${getSuspicionLabel(sus).label} (${formatNumberPl(sus, 0)})`;
    const tabs = `<div class="lb-tabs" role="tablist" aria-label="Wpływ na politykę"><button type="button" role="tab" id="lob-t-sp" aria-selected="${u.tab === 'sp'}"${camp ? '' : ' aria-disabled="true"'} onclick="${camp ? `setLobby({ tab: 'sp' }, 'lob-t-sp')` : ''}">${uiIcon('flaga', 14)}Sponsoring</button><button type="button" role="tab" id="lob-t-lb" aria-selected="${u.tab === 'lb'}" onclick="setLobby({ tab: 'lb' }, 'lob-t-lb')">${uiIcon('megafon', 14)}Lobbing</button>${camp ? '' : `<span class="why">Sponsoring: w kampanii (${formatQuarterDate(macro.quarter + Math.max(0, macro.election.quartersLeft - 1))})</span>`}</div>`;
    return `<section class="lb full" id="lob-${anchor}" aria-label="Sponsoring i lobbing">${tabs}${u.tab === 'sp' && camp ? renderSponsorTab(susText) : renderLobbyTab(u, susText)}</section>`;
}
function renderSponsorTab(susText) {
    const support = macro.election.support || computePartySupport(false), price = getSponsorPackagePrice(), spent = Object.values(macro.election.donations || {}).reduce((t, v) => t + (Number(v) || 0), 0), limit = getFundAssets() * ELECTION_DONATION_LIMIT, share = price / Math.max(1, getFundAssets()), reasons = PARTY_IDS.map(id => canBuySponsorPackage(id)), block = reasons.every(r => !r.ok) ? reasons[0].reason : null;
    return `<div role="tabpanel" aria-labelledby="lob-t-sp" class="two"><div class="sec"><h4>Pakiety dla partii</h4><ul class="sp">${PARTY_IDS.map((id, i) => { const k = getSponsorPackages(id), p = RULING_PARTIES[id]; return `<li>${uiIcon(p.icon, 18)}<span><b>${escapeHtml(p.name)}</b><small>sondaż ${formatNumberPl(support[id] || 0, 0)}%</small></span><span class="pk" role="img" aria-label="Twoje pakiety: ${k} z ${SPONSOR_RULES.max}">${[0, 1, 2].map(j => `<i class="${j < k ? 'on' : ''}"></i>`).join('')}</span><button type="button" class="btn" id="sp-b-${id}" ${reasons[i].ok ? '' : 'disabled'} aria-label="Kup pakiet dla: ${escapeHtml(p.name)}, ${formatZl(price, 0)}" onclick="buySponsorPackage('${id}'); p19Refresh('sp-b-${id}')">Kup pakiet</button></li>`; }).join('')}</ul>${block ? `<p class="note warn">${uiIcon('blokada', 14)}<span>${escapeHtml(block)}</span></p>` : ''}</div>
        <div class="sec"><h4>Koszt i limit</h4><dl class="kv"><dt>Pakiet</dt><dd>${formatZl(price, 0)}</dd><dt>Skutek</dt><dd>+${p19Pct(SPONSOR_RULES.boost, 0)} poparcia</dd><dt>Na partię</dt><dd>najwyżej ${SPONSOR_RULES.max}</dd><dt>Podejrzenia wobec funduszu</dt><dd>${susText}, pakiet +${formatNumberPl(5 + share * 1000, 1)}</dd>${share > 0.005 ? `<dt>Zaufanie klientów</dt><dd>−${formatNumberPl(share * 300, 1)}</dd>` : ''}</dl>
        <div class="lim"><span>Wydane w kampanii: <b class="n">${formatZl(spent, 0)}</b></span><span class="n muted">limit ${formatZl(limit, 0)}</span>${p19Meter(limit > 0 ? spent / limit * 100 : 0, `Wydane ${formatZl(spent, 0)} z limitu ${formatZl(limit, 0)}`)}</div></div></div>`;
}
function renderLobbyTab(u, susText) {
    const target = getLobbyTargetFromUi(u), ch = getLobbyChance(target), check = canStartLobby(target, u.quarters), cost = getLobbyCost(), st = getLobbyState(), limit = getLobbyLimit();
    const opt = (v, label, sel) => `<option value="${v}"${sel ? ' selected' : ''}>${escapeHtml(label)}</option>`, seg = (items, cur, fn) => `<span class="seg">${items.map(([v, l]) => `<button type="button" aria-pressed="${v === cur}" onclick="${fn(v)}">${l}</button>`).join('')}</span>`;
    const radio = (kind, icon, title, sub, small = '') => `<label><input type="radio" name="lob-kind" id="lob-k-${kind}" ${u.kind === kind ? 'checked' : ''} onchange="setLobby({ kind: '${kind}' }, 'lob-k-${kind}')">${uiIcon(icon, 16)}<b>${title}</b><span class="sub">${sub}</span>${small ? `<small>${escapeHtml(small)}</small>` : ''}</label>`;
    const laws = Object.keys(SOCIAL_LAWS).filter(id => !SOCIAL_LAWS[id].sectorPolicy), plan = [...new Set(getMinistry('infra').plan.map(p => p.type))];
    const decisions = u.ministry === 'infra' ? [['level', 'poziom +1'], ...plan.map(t => [`plan:${t}`, `pozycja planu: ${INFRA_TYPES[t].name}`])] : u.ministry === 'defense' ? [['level', 'obrona: poziom +1'], ['police', 'policja: poziom +1']] : [['level', 'poziom +1']];
    const bots = u.kind === 'policy' ? getBotLobbyists(u.policy) : u.kind === 'law' ? getBotLobbyists(u.law) : [];
    const rows = [['Baza', `${formatNumberPl(ch.base * 100, 0)}%`], ['Program partii rządzącej', `${p19Sign(ch.program * 100, 0)} pp`], ['Przychylność rządu', `${p19Sign(ch.favor * 100, 0)} pp`], ['Razem', `${formatNumberPl(ch.total * 100, 0)}%`]];
    return `<div role="tabpanel" aria-labelledby="lob-t-lb" class="two"><div class="sec"><fieldset><legend>Cel kampanii</legend><div class="tg">
        ${radio('law', 'waga', 'Ustawa', `<select id="lob-law" aria-label="Ustawa" onchange="setLobby({ kind: 'law', law: this.value }, 'lob-law')">${laws.map(id => opt(id, SOCIAL_LAWS[id].name, id === u.law)).join('')}</select>${seg([[1, 'w górę'], [-1, 'w dół']], u.lawDir, v => `setLobby({ kind: 'law', lawDir: ${v} })`)}`, u.kind === 'law' && bots.length ? `Lobbuje też: ${bots.map(b => b.name).join(', ')}` : '')}
        ${radio('ministry', MINISTRIES[u.ministry].icon, 'Ministerstwo', `<select id="lob-min" aria-label="Ministerstwo" onchange="setLobby({ kind: 'ministry', ministry: this.value, decision: 'level' }, 'lob-min')">${MINISTRY_IDS.map(id => opt(id, MINISTRIES[id].name.replace('Ministerstwo ', ''), id === u.ministry)).join('')}</select><select id="lob-dec" aria-label="Decyzja" onchange="setLobby({ kind: 'ministry', decision: this.value }, 'lob-dec')">${decisions.map(([v, l]) => opt(v, l, v === u.decision)).join('')}</select>`)}
        ${radio('policy', 'etykieta', 'Polityka sektorowa', `<select id="lob-pol" aria-label="Polityka sektorowa" onchange="setLobby({ kind: 'policy', policy: this.value, polDir: Number(society.laws[this.value]) ? -1 : 1 }, 'lob-pol')">${SECTOR_POLICY_IDS.map(id => opt(id, SOCIAL_LAWS[id].name, id === u.policy)).join('')}</select>${seg([[1, 'włączyć'], [-1, 'wyłączyć']], u.polDir, v => `setLobby({ kind: 'policy', polDir: ${v} })`)}`, u.kind === 'policy' && bots.length ? `Lobbuje też: ${bots.map(b => b.name).join(', ')}` : '')}</div></fieldset>
        <fieldset><legend>Długość</legend>${seg([1, 2, 3, 4].map(n => [n, `${n} kw.`]), u.quarters, v => `setLobby({ quarters: ${v} })`)}</fieldset>
        <div class="ch"><span>Szansa w kwartale: <b>${lobbyChanceWord(ch.total)}</b></span><span class="big">${formatNumberPl(ch.total * 100, 0)}%</span>${p19Meter((ch.total - LOBBY_RULES.min) / (LOBBY_RULES.max - LOBBY_RULES.min) * 100, `Szansa ${formatNumberPl(ch.total * 100, 0)}% w skali 5–45%`)}<ul>${rows.map(([a, b], i) => `<li><span class="${i === 3 ? 'sum' : ''}">${a}</span><b class="${i === 3 ? 'sum' : ''}">${b}</b></li>`).join('')}</ul></div></div>
        <div class="sec"><h4>Koszt</h4><dl class="kv"><dt>Na kwartał</dt><dd>${formatZl(cost, 0)}</dd><dt>Razem (${u.quarters} kw.)</dt><dd>${formatZl(cost * u.quarters, 0)}</dd><dt>Podejrzenia wobec funduszu</dt><dd>${susText}, +${LOBBY_RULES.suspicion} na kw.</dd></dl>
        <div class="acts"><span>Kampanie lobbingu: <b class="n">${st.campaigns.length} z ${limit}</b></span><span><button type="button" class="btn pri" id="lob-start" ${check.ok ? '' : 'disabled aria-describedby="lob-why"'} onclick="startLobby(getLobbyTargetFromUi(), p19Ui.lobby.quarters); p19Refresh('lob-start')">${uiIcon('megafon', 14)}Rozpocznij kampanię</button></span></div>${check.ok ? '' : `<p class="note warn" id="lob-why">${uiIcon('blokada', 14)}<span>${escapeHtml(check.reason)}</span></p>`}
        <h4>Trwające kampanie</h4><ul class="run">${st.campaigns.map(c => { const n = c.quarters - c.left + 1, t = getLobbyChance(c.target).total; return `<li>${uiIcon('waga', 16)}<span><b>${escapeHtml(describeLobbyTarget(c.target))}</b></span><button type="button" class="btn" onclick="stopLobby(${c.id}); p19Refresh()">Zakończ</button><small>kwartał ${Math.min(n, c.quarters)} z ${c.quarters}, szansa ${formatNumberPl(t * 100, 0)}% (${lobbyChanceWord(t)})${c.log.length ? `, ${c.log.map((ok, i) => `kw. ${i + 1}: ${ok ? 'sukces' : 'bez skutku'}`).join(', ')}` : ''}</small>${p19Meter(Math.min(n, c.quarters) / c.quarters * 100, `Kwartał ${Math.min(n, c.quarters)} z ${c.quarters}`)}</li>`; }).join('') || '<li class="muted">Brak trwających kampanii.</li>'}</ul></div></div>`;
}

// ---------------------------------------------------------------------------------
// Ministerstwa (makiety 32 i 42) z budżetem, upaństwowieniem i programem (46)
// ---------------------------------------------------------------------------------
const capWord = v => v >= 1.1 ? 'dobra' : v >= 0.95 ? 'w normie' : v >= 0.85 ? 'słaba' : 'krytyczna';
function renderMinistryBudget(id) {
    const b = getMinistry(id).budget;
    if (!b || !(b.alloc > 0)) return '';
    const limit = MINISTRY_BUDGET.maxAllocs * b.alloc;
    return `<div class="blk"><h4>${uiIcon('moneta', 16)}Budżet ministerstwa${b.cut ? `<span class="pill warn">${uiIcon('alert', 12)}przydział −10%: deficyt skarbu 2 kw.</span>` : ''}</h4><dl class="kv"><dt>Przydział kwartału</dt><dd>${formatZl(b.alloc, 0)}</dd><dt>Wydane</dt><dd>${formatZl(Math.max(0, b.spent), 0)}</dd>${b.spent < 0 ? `<dt>Zwrot z programu</dt><dd>${formatZl(-b.spent, 0)}</dd>` : ''}<dt>Przeniesione z poprzednich kw.</dt><dd>${formatZl(b.carried || 0, 0)}</dd></dl>
        <div class="bal"><span>Saldo na przyszły kwartał</span><span class="n">${formatZl(b.balance, 0)}</span>${p19Meter(b.balance / limit * 100, `Saldo ${formatZl(b.balance, 0)} z limitu ${formatZl(limit, 0)} (4 przydziały)`)}<span class="scale"><span>0</span><span>limit: 4 przydziały = ${formatZl(limit, 0)}</span></span></div></div>`;
}
function renderMinistryNationalization(id) {
    const stock = stocks.find(s => s.tender?.ministry === id && !s.isBankrupt);
    if (!stock) return '';
    const t = stock.tender, held = (playerPortfolio[stock.symbol]?.shares || 0) + (playerWallet?.portfolio?.[stock.symbol]?.shares || 0), cost = t.left * t.price, own = Math.min(cost, Number(getMinistry(id).budget?.balance) || 0), open = p19Ui.tender === stock.symbol;
    return `<div class="blk full"><h4>${uiIcon('panstwo', 16)}Upaństwowienie<span class="pill acc">${uiIcon('zegar', 12)}wezwanie do końca ${formatQuarterDate(t.until)}</span></h4><p class="why">${uiIcon('alert', 14)}<span><b>${escapeHtml(stock.name)} (${escapeHtml(stock.symbol)}), ${escapeHtml(getMainSector(stock))}.</b> Powód: ${escapeHtml(t.reason)}.</span></p>
        <div class="tf"><dl class="kv"><dt>Kurs</dt><dd>${formatZl(stock.price)}</dd><dt>Premia</dt><dd>+${p19Pct(t.premium, 0)}</dd><dt>Cena w wezwaniu</dt><dd>${formatZl(t.price)}</dd><dt>Cel Skarbu Państwa</dt><dd>51%<small>dziś ${p19Pct(Number(stock.stateOwnershipPct) || 0, 0)}</small></dd></dl><dl class="kv"><dt>Koszt wezwania</dt><dd>${formatZl(cost, 0)}<small>${formatInt(t.left)} akcji</small></dd><dt>Płaci ministerstwo</dt><dd>${formatZl(own, 0)}</dd><dt>Płaci skarb</dt><dd>${formatZl(cost - own, 0)}</dd>${held ? `<dt class="mine">Twoje akcje</dt><dd class="mine">${formatInt(held)} (${p19Pct(held / stock.totalShares)})<small>w wezwaniu do ${formatZl(Math.min(held, t.left) * t.price, 0)}</small></dd>` : ''}</dl></div>
        ${held && t.left > 0 ? `<div class="acts"><span></span><span><button type="button" class="btn pri" id="nat-b-${id}" aria-expanded="${open}" aria-controls="nat-r-${id}" onclick="p19Ui.tender = ${open ? 'null' : `'${stock.symbol}'`}; p19Refresh('nat-b-${id}')">${uiIcon('umowa', 14)}Odpowiedz na wezwanie</button></span></div>${open ? `<div class="resp" id="nat-r-${id}"><span>Sprzedać ${formatInt(Math.min(held, t.left))} akcji po ${formatZl(t.price)}? Dostaniesz <b class="n">${formatZl(Math.min(held, t.left) * t.price, 0)}</b>.</span><span class="rb"><button type="button" class="btn pri" onclick="playerTenderDecision('${stock.symbol}', 'sell'); p19Ui.tender = null; p19Refresh()">Sprzedaj w wezwaniu</button><button type="button" class="btn" onclick="playerTenderDecision('${stock.symbol}', 'keep'); p19Ui.tender = null; p19Refresh()">Zostaw akcje</button></span></div>` : ''}` : `<p class="muted small">${held ? 'Wezwanie nie przyjmuje już akcji.' : 'Nie masz akcji tej spółki.'}</p>`}</div>`;
}
function renderMinistryProgram(id) {
    const p = getMinistry(id).program;
    if (!p) return '';
    const n = Math.min(MINISTRY_BUDGET.programQuarters, macro.quarter - p.start + 1);
    return `<div class="blk"><h4>${uiIcon('rakieta', 16)}Program finansowania sektora<span class="pill acc">aktywny: kwartał ${n} z ${MINISTRY_BUDGET.programQuarters}</span></h4><p class="why">${sectorIcon(p.sector, 14)}<span><b>Nowe spółki: ${escapeHtml(p.sector)}.</b></span></p><dl class="kv"><dt>Budżet programu</dt><dd>${formatZl(p.cost || 0, 0)} na kw.</dd><dt>Koniec</dt><dd>${formatQuarterDate(p.until)}</dd></dl><h4 class="sub4">Startupy sektora</h4><ul class="eff"><li>${uiIcon('ok', 14)}szansa sukcesu w Inkubatorze +10 pp</li><li>${uiIcon('moneta', 14)}dotacja 10–20% rundy</li><li>${uiIcon('debiut', 14)}debiut z sektora 1,5 × częściej</li></ul></div>`;
}
function renderMinistryExtras(id) {
    const blocks = [renderMinistryBudget(id), renderMinistryProgram(id)].filter(Boolean);
    return `${blocks.length ? `<div class="two full">${blocks.join('')}</div>` : ''}${renderMinistryNationalization(id)}${id === 'science' && typeof renderUniversitiesSection === 'function' && city?.id ? renderUniversitiesSection() : ''}`; // 0.19.2c (56)
}
function renderInfraMinistryCard() {
    const m = getMinistry('infra'), def = MINISTRIES.infra, lvl = INFRA_LEVELS[m.level], inf = ensureInfra(), upkeep = inf.lastUpkeep || 0, inst = inf.lastInstallments || 0, MODES = { sea: ['Morska', 'transport-sea'], air: ['Lotnicza', 'transport-air'], land: ['Lądowa', 'transport-land'] }, TYPE_ICON = { port: 'transport-sea', airport: 'transport-air', rail: 'magistrala', highway: 'transport-land' };
    const cap = mode => { const v = getInfraCapacity(mode), max = getInfraCapUpper(mode), pct = x => (x - 0.7) / (max - 0.7) * 100, weak = v < 0.95; return `<li>${uiIcon(MODES[mode][1], 16)}<span>${MODES[mode][0]}: <b class="${weak ? 'warn' : ''}">${capWord(v)}</b></span><span class="n${weak ? ' warn' : ''}">${formatNumberPl(v, 2)}</span>${p19Meter(pct(v), `${MODES[mode][0]}: ${formatNumberPl(v, 2)}, start 1,00, najwyżej ${formatNumberPl(max, 2)}`, { mark: pct(1).toFixed(1) })}</li>`; };
    const running = inf.projects.filter(p => (p.status === 'tender' || p.status === 'build') && INFRA_TYPES[p.type]);
    const proj = p => { const t = INFRA_TYPES[p.type], done = p.segs.filter(s => s.status === 'done').length, builds = p.segs.map(s => constructionProjects.find(c => c.id === s.projectId)).filter(Boolean), v = Math.round((done + builds.reduce((a, c) => a + Math.min(1, Number(c.progress) || 0), 0)) / p.segs.length * 100), builder = builds[0]?.builder?.name; return `<li><b>${escapeHtml(typeof getInfraItemLabel === 'function' ? getInfraItemLabel(p) : t.name)}${p.segs.length > 1 ? `, odcinki ${done} z ${p.segs.length}` : ''}</b><span class="gain">${t.mode ? `+${formatNumberPl(t.gain, 2)} ${{ sea: 'morskiej', air: 'lotniczej', land: 'lądowej' }[t.mode]}` : ''}</span><small>${builder ? escapeHtml(builder) : 'przetarg'}, od ${formatQuarterDate(p.q)}</small><span></span>${p19Meter(v, `Postęp ${v}%`)}${p.ppp > 0 ? `<span class="ppp">${uiIcon('umowa', 14)}PPP: Twój fundusz <span class="mine">${formatZl(p.ppp, 0)}</span></span>` : ''}</li>`; };
    return `<article class="card p19 mi full" aria-labelledby="mi-t"><header class="hd"><span>${uiIcon('budownictwo', 18)}</span><div><h3 id="mi-t">${def.name}</h3><small>Minister ${escapeHtml(m.minister.name)} (${escapeHtml(RULING_PARTIES[m.minister.party].name)}).</small></div>${renderLobbyButton('infra')}</header>
        <div class="two full"><div class="sec"><h4>Polityka ministerstwa: finansowanie</h4><div class="lvl"><b>${def.levels[m.level]}</b><span class="muted">poziom ${m.level + 1} z ${def.levels.length}</span>${m.boostUntil != null ? `<span class="pill warn">${uiIcon('zegar', 12)}tymczasowo do ${formatQuarterDate(m.boostUntil)}</span>` : ''}</div>${p19Steps(5, m.level, `Poziom ${m.level + 1} z 5: ${def.levels[m.level]}`, m.boostUntil != null ? m.level - 1 : -1)}
        <dl class="kv"><dt>Utrzymanie w kwartale</dt><dd>${formatZl(upkeep, 0)}<small>${p19Pct(lvl.spend)} wpływów budżetu</small></dd><dt>Raty za budowy</dt><dd>${formatZl(inst, 0)}</dd><dt>Zużycie przepustowości</dt><dd>${p19Pct(lvl.wear)} na rok</dd><dt>Budżet kwartału razem</dt><dd>${formatZl(upkeep + inst, 0)}</dd></dl>
        <p class="note">${uiIcon('info', 14)}<span>Program partii: <b>${def.program[m.minister.party] > 0 ? 'w górę' : def.program[m.minister.party] < 0 ? 'w dół' : def.levels[def.start]}</b></span></p><h4>Przepustowość kraju</h4><ul class="cap">${INFRA_MODES.map(cap).join('')}</ul></div>
        <div class="sec"><h4>Plan inwestycji na 4 kwartały</h4><ol class="prio">${m.plan.map((p, i) => `<li>${uiIcon(TYPE_ICON[p.type] || 'budownictwo', 16)}<span>${escapeHtml(typeof getInfraItemLabel === 'function' ? getInfraItemLabel(p) : INFRA_TYPES[p.type].name)}${p.suggested ? '<small class="slots">Twoja sugestia</small>' : ''}${i === m.plan.length - 1 && (Number(society.budget?.deficitQuarters) || 0) === MINISTRY_RULES.deficitCut - 1 ? '<small class="slots warn">zagrożony cięciem przy deficycie</small>' : ''}</span><span class="share n">${formatZl(INFRA_TYPES[p.type].cost, 0)}</span><span class="slots n">${formatQuarterDate(p.q)}</span></li>`).join('') || '<li><span></span><span class="muted">Brak inwestycji w planie</span></li>'}<li class="is-ext">${uiIcon('prad', 16)}<span>Energia: bloki i farmy</span><span></span><button type="button" class="lk" onclick="switchStateTab('energy')">Gospodarka → Energia</button></li></ol>
        <h4>Projekty w toku</h4>${running.length ? `<ul class="pj" tabindex="0" aria-label="Projekty w toku, przewijana lista">${running.map(proj).join('')}</ul>` : '<p class="muted">Brak projektów w toku</p>'}${typeof renderCityUpkeepKv === 'function' ? renderCityUpkeepKv() : ''}</div></div>
        <div class="acts full"><span></span><span><button type="button" class="btn" onclick="openRouteMap()">Mapa szlaków</button> <button type="button" class="btn" onclick="openCityInvestmentModal()">Mapa kraju</button> <button type="button" class="btn" onclick="openConstructionSectorModal()">Przetargi: Budownictwo</button></span></div>
        ${renderMinistryExtras('infra')}${renderLobbyPanel('infra')}</article>`;
}
function renderDefenseMinistryCard() {
    const m = getMinistry('defense'), def = MINISTRIES.defense, lvl = getDefenseLevel(), boosted = isDefenseBoosted() && m.level < 4, share = getDefenseShare(), spend = Number(society.budget?.defense) || 0, police = Number(m.policeSpent) || 0, sec = getHomeSecurityLevel(), pe = getInstitutionEffectiveness(oversight.police), secWord = sec >= 70 ? 'wysokie' : sec >= 45 ? 'umiarkowane' : 'niskie', shocks = getGeopoliticalShockSum(), dPart = Math.round(600 * (share - DEFENSE_RULES.neutralShare)), pPart = Math.round(10 * pe), orders = getDefenseOrderPlan(), cos = getHomeDefenseCompanies(), total = cos.reduce((t, s) => t + getMarketCapValue(s), 0) || 1, pt = getPoliceProgramLevel();
    const corr = isPoliceReinforced();
    return `<article class="card p19 mo full" aria-labelledby="mo-t"><header class="hd"><span>${uiIcon('tarcza', 18)}</span><div><h3 id="mo-t">${def.name}</h3><small>Minister ${escapeHtml(m.minister.name)} (${escapeHtml(RULING_PARTIES[m.minister.party].name)}).</small></div>${renderLobbyButton('defense')}</header>
        <div class="two full"><div class="sec"><h4>Polityki ministerstwa</h4>
        <div class="pol"><h5>${uiIcon('tarcza', 16)}Obrona: udział wpływów</h5><div class="lvl"><b>${def.levels[lvl]}, ${p19Pct(def.shares[lvl])} wpływów</b><span class="muted">poziom ${lvl + 1} z 5</span>${boosted ? `<span class="pill warn">${uiIcon('zegar', 12)}tymczasowo do ${formatQuarterDate(society.defense.boostUntil)}</span>` : ''}</div>${p19Steps(5, lvl, `Obrona: poziom ${lvl + 1} z 5, ${p19Pct(def.shares[lvl])} wpływów`, boosted && m.level < lvl ? m.level : -1)}<small>${boosted ? 'Szok geopolityczny' : `Program partii: ${def.levels[getDefenseProgramLevel()]}`}</small></div>
        <div class="pol"><h5>${uiIcon('odznaka', 16)}Policja: finansowanie</h5><div class="lvl"><b>${POLICE_LEVELS[m.police]}</b><span class="muted">poziom ${m.police + 1} z 5</span>${corr ? `<span class="pill warn">${uiIcon('alert', 12)}${getPoliceReason()}</span>` : ''}</div>${p19Steps(5, m.police, `Policja: poziom ${m.police + 1} z 5, ${POLICE_LEVELS[m.police]}`)}<small>Program partii: ${pt > 2 ? 'w górę' : pt < 2 ? 'w dół' : 'bez zmian'}</small></div>
        <h4>Budżet kwartału</h4><dl class="kv"><dt>Obrona</dt><dd>${formatZl(spend, 0)}<small>${p19Pct(share)} wpływów budżetu</small></dd><dt>Policja</dt><dd>${formatZl(police, 0)}</dd><dt>Razem</dt><dd>${formatZl(spend + police, 0)}</dd></dl></div>
        <div class="sec"><h4>Bezpieczeństwo kraju</h4><div class="sec-big"><b>${secWord}</b><span class="n">${Math.round(sec)}</span><span class="muted small">na 100</span></div>${p19Meter(sec, `Bezpieczeństwo kraju ${Math.round(sec)} na 100, ${secWord}. Progi słów: 45 i 70`, { mark: 45, mark2: 70 })}<dl class="kv" aria-label="Z czego wynika bezpieczeństwo"><dt>Poziom bazowy</dt><dd>50</dd><dt>${uiIcon('tarcza', 14)} Obrona (udział ${p19Pct(share)})</dt><dd>${p19Sign(dPart, 0) || '0'}</dd><dt>${uiIcon('odznaka', 14)} Policja (skuteczność)</dt><dd>${p19Sign(pPart, 0)}</dd><dt>${uiIcon('szok', 14)} Szoki geopolityczne</dt><dd>${shocks ? p19Sign(-shocks, 0) : '0'}</dd></dl>
        <h4>Plan zamówień: 3 największe w kwartale</h4>${orders.length ? `<ol class="orders">${orders.map(o => { const s = stocks.find(x => x.symbol === o.symbol), mine = s && (playerPortfolio[o.symbol]?.shares || 0) > s.totalShares * 0.5; return `<li>${sectorIcon('Obronność', 16)}<span class="${mine ? 'mine' : ''}">${escapeHtml(s?.name || o.symbol)}${mine ? ' (Twoja spółka)' : ''}</span><span class="n">${formatZl(o.amount, 0)}</span><small>${s ? p19Pct(getMarketCapValue(s) / total, 0) : '—'} kapitalizacji spółek obronnych</small></li>`; }).join('')}</ol>` : '<p class="muted">Brak zamówień w tym kwartale</p>'}</div></div>
        ${renderMinistryExtras('defense')}${renderLobbyPanel('defense')}</article>`;
}
/** 0.19.1b B5 (makieta 44): wspólna karta Ministerstw Zdrowia i Nauki. */
function renderServiceMinistryCard(id) {
    const m = getMinistry(id), def = MINISTRIES[id], health = id === 'health', b = m.budget, x = society[id], lvl = m.level, p = `m${health ? 'z' : 'n'}`, rule = m.boostUntil != null, label = health ? 'Indeks zdrowia' : 'Indeks nauki';
    const rec = (m.recipients || []).map(r => { const s = r.symbol && stocks.find(y => y.symbol === r.symbol); return `<li>${uiIcon(health ? 'blok' : 'akademia', 16)}<span>${s ? `${escapeHtml(s.name)} (${escapeHtml(s.symbol)})` : health ? `Szpitale publiczne (${INDEX_RULES.health.hospitals})` : 'Uczelnie publiczne'}</span><span class="n">${formatZl(r.amount, 0)}</span>${s ? `<small>${s.isStateOwned ? 'spółka państwowa' : s.assetType === 'REIT' ? 'najem szpitali' : health ? 'szpital' : 'uczelnia'}</small>` : ''}</li>`; }).join('');
    return `<article class="card p19 mo full" id="${p}" aria-labelledby="${p}-t"><header class="hd"><span>${uiIcon(def.icon, 18)}</span><div><h3 id="${p}-t">${def.name}</h3><small>Minister ${escapeHtml(m.minister.name)} (${escapeHtml(RULING_PARTIES[m.minister.party].name)}).</small></div>${renderLobbyButton(id)}</header>
        <div class="two full"><div class="sec"><h4>Polityka ministerstwa</h4><div class="pol"><h5>${uiIcon(def.icon, 16)}Finansowanie: udział wpływów</h5><div class="lvl"><b>${def.levels[lvl]}, ${p19Pct(def.shares[lvl])} wpływów</b><span class="muted">poziom ${lvl + 1} z 5</span>${rule ? `<span class="pill warn">${uiIcon('alert', 12)}${escapeHtml(m.boostWhy || '')}</span>` : ''}</div>${p19Steps(5, lvl, `Finansowanie: poziom ${lvl + 1} z 5, ${def.levels[lvl]}`)}<small>${rule ? `Podniesione w ${formatQuarterDate(m.lastStateQ)}` : `Program partii: ${getMinistryProgramWord(id)}`}</small></div></div>
        <div class="sec"><h4>${label}</h4>${renderIndexHead(label, x, id)}<dl class="kv"><dt>w tym ministerstwo</dt><dd>${p19Sign(x?.parts.ministry || 0)}</dd></dl>
        <h4>${health ? 'Szpitale' : 'Uczelnie'}</h4><ul class="rec" aria-label="${health ? 'Szpitale' : 'Uczelnie'}">${rec || '<li><span></span><span class="muted">Brak wydatków w tym kwartale</span></li>'}</ul></div></div>
        ${renderMinistryExtras(id)}
        <div class="acts full"><span></span><span><button type="button" class="btn" onclick="closeModalFrom(this); setSectorFilter({ sector: '${def.sectors[0]}' })">Sektor ${def.sectors[0]}</button> <button type="button" class="btn" onclick="switchStateTab('country')">Budżet państwa</button></span></div>
        ${renderLobbyPanel(id)}</article>`;
}
function renderMinistryCards() { ensureMinistries(); ensurePublicIndices(); return renderInfraMinistryCard() + renderDefenseMinistryCard() + SERVICE_IDS.map(renderServiceMinistryCard).join(''); }

// ---------------------------------------------------------------------------------
// 0.19.1b B5 (makieta 43): struktura społeczna, zdrowie, nauka, poziom życia
// ---------------------------------------------------------------------------------
const indexWord = v => v >= 70 ? 'wysoki' : v >= 55 ? 'dobry' : v >= 40 ? 'przeciętny' : 'niski';
const giniWord = v => v > GINI_RULES.high ? 'wysokie' : v >= GINI_RULES.low ? 'umiarkowane' : 'niskie';
const p19Trend = (v, d = 1) => { const r = +Number(v || 0).toFixed(d); return `${r > 0 ? '▲ +' : r < 0 ? '▼ −' : '■ '}${formatNumberPl(Math.abs(r), d)}`; };
/** Zmiana w 4 kwartałach z historii kwartałów (0, gdy historia jest krótsza). */
function getSocietyTrend(now, pick) {
    const old = society.history.length >= 5 ? pick(society.history[society.history.length - 5]) : null;
    return Number.isFinite(old) ? now - old : 0;
}
function renderIndexHead(title, x, key) {
    const v = x?.index || 0;
    return `<div class="sec-big"><b>${indexWord(v)}</b><span class="n">${Math.round(v)}</span><span class="muted small">na 100</span><span class="d">${p19Trend(getSocietyTrend(v, h => h[key]))} w 4 kw.</span></div>${p19Meter(v, `${title}: ${Math.round(v)} na 100, ${indexWord(v)}`, { cls: v < 40 ? 'warn' : '' })}`;
}
function renderIndexCard(id) {
    const x = society[id], health = id === 'health', title = health ? 'Zdrowie' : 'Nauka', p = x.parts, hidden = health && typeof canSeeCountryEmissions === 'function' && !canSeeCountryEmissions();
    const src = health ? [['panstwo', 'Ministerstwo Zdrowia', p.ministry], ['sektor-medycyna', 'Leki i sprzęt', p.goods], ['blok', `Szpitale (${getHospitalCount()})`, p.hospitals], ['emisje', 'Zanieczyszczenie', hidden ? null : p.pollution]]
        : [['panstwo', 'Ministerstwo Nauki', p.ministry], ['akademia', `Uczelnie (${getUniversities().length})`, p.universities], ['raport', 'Edukacja', p.education], ['firma', 'Technologie spółek', p.tech]];
    const eff = health ? [['Przyrost populacji', `${p19Sign((getHealthPopulationAdj() + 0.0002 * Math.min(1, getServiceFunding('health'))) * 100, 3)}% na kw.`], ['Wydajność pracy', `${p19Sign(getHealthProductivity() * 100)}%`], ['Popyt: Medycyna', `${p19Sign(getHealthDemandAdj() * 100)}%`]]
        : [['Tempo badań', `${p19Sign((getScienceResearchFactor() - 1) * 100)}%`], ['Szansa startupów', `${p19Sign(getScienceStartupBonus() * 100)} pp`]];
    const spin = health ? '' : `<h4>Spin-offy uczelni</h4><ul class="lst">${(society.spinoffs || []).slice(0, 4).map(s => `<li class="evt">${uiIcon('rakieta', 16)}<span>${escapeHtml(s.name)} <span class="pill">z uczelni</span></span><span class="small muted n">${formatQuarterDate(s.q)}</span><small>${escapeHtml(s.uniName)} · ${escapeHtml(s.sector)}</small></li>`).join('') || '<li class="muted small">brak</li>'}</ul>`;
    return `<article class="card p19" aria-labelledby="so-${id}"><header class="hd"><span>${uiIcon(health ? 'sektor-medycyna' : 'badania', 18)}</span><div><h3 id="so-${id}">${title}</h3></div></header>${renderIndexHead(title, x, id)}
        <div class="sec"><h4>Źródła</h4><dl class="kv">${src.map(([i, n, v]) => `<dt>${uiIcon(i, 14)} ${n}</dt><dd>${v === null ? 'brak pomiaru' : p19Sign(v)}</dd>`).join('')}</dl><h4>Skutki</h4><dl class="kv">${eff.map(([n, v]) => `<dt>${n}</dt><dd>${v}</dd>`).join('')}</dl>${spin}</div></article>`;
}
function renderClassCard() {
    const max = Math.max(32, ...SOCIETY_CLASSES.map(c => Math.max(society.classes[c.id], c.start, society.classTarget[c.id]) * 100)), gini = getGini();
    const rows = SOCIETY_CLASSES.map(c => { const now = society.classes[c.id] * 100, goal = society.classTarget[c.id] * 100, start = c.start * 100, f = v => formatNumberPl(v, 1);
        return `<li><span>${c.name}</span><span class="meter" role="img" aria-label="${c.name}: dziś ${f(now)}%, start ${f(start)}%, cel ${f(goal)}%"><i style="--v:${(now / max * 100).toFixed(1)}%"></i><b style="--mark:${(start / max * 100).toFixed(1)}%"></b><u style="--goal:${(goal / max * 100).toFixed(1)}%"></u></span><span class="n">${f(now)}%</span><span class="tr">${p19Trend(getSocietyTrend(now, h => (h.classes?.[c.id] ?? NaN) * 100))} pp</span></li>`; }).join('');
    return `<article class="card p19 full" aria-labelledby="so-c"><header class="hd"><span>${uiIcon('klienci', 18)}</span><div><h3 id="so-c">Struktura społeczna</h3><small>6 klas zamożności</small></div></header><ul class="cls" aria-label="Udziały klas">${rows}</ul>
        <p class="leg"><span><i></i>dziś</span><span><b></b>start</span><span><u></u>cel</span><span>trend: 4 kw.</span></p>
        <div class="gini"><span>Nierówności (Gini)</span><span><b>${giniWord(gini)}</b> <span class="n">${formatNumberPl(gini, 2)}</span> <span class="n muted small">${p19Trend(getSocietyTrend(gini, h => h.gini), 2)} w 4 kw.</span></span>${p19Meter(gini / 0.6 * 100, `Nierówności ${formatNumberPl(gini, 2)}, ${giniWord(gini)}`, { cls: gini > GINI_RULES.high ? 'warn' : '' })}</div></article>`;
}
function renderLifeCard(e = society.energy) {
    if (!e) return '';
    const f = getLifeFactors(e), life = Number(e.life) || getLifeQuality(e), hist = e.lifeHist || [], change = hist.length >= 5 ? hist[hist.length - 1] - hist[0] : 0, pen = getInfraNeglectPenalty();
    const src = { consumption: ['koszyk', `klasy średnie i wyższe ${p19Pct(getMiddleUpperShare())}`], health: ['sektor-medycyna', `indeks zdrowia ${Math.round(f.health)}`], safety: ['odznaka', 'MOiB, policja'], education: ['badania', `indeks nauki ${Math.round(f.education)}`], information: ['news', 'media, łącza'] };
    return `<article class="card p19 full" aria-labelledby="so-l"><header class="hd"><span>${uiIcon('poziom-zycia', 18)}</span><div><h3 id="so-l">Poziom życia</h3></div></header><div class="sec-big"><b>${indexWord(life)}</b><span class="n">${Math.round(life)}</span><span class="muted small">na 100</span><span class="d">${p19Trend(change)} w 4 kw.</span></div>
        <ul class="fx" aria-label="Czynniki poziomu życia">${LIFE_RULES.factors.map(id => `<li>${uiIcon(src[id][0], 16)}<span>${LIFE_NAMES[id]}</span><span class="n">${Math.round(f[id])}</span>${p19Meter(f[id], `${LIFE_NAMES[id]}: ${Math.round(f[id])} na 100`, { cls: f[id] < 40 ? 'warn' : '' })}<small>${src[id][1]}</small></li>`).join('')}${pen ? `<li>${uiIcon('alert', 16)}<span>Zaniedbana infrastruktura</span><span class="n">−${pen}</span></li>` : ''}</ul></article>`;
}
function renderSocietyCards() {
    ensurePublicIndices();
    return `<div class="p19 so mt-3">${renderClassCard()}${renderIndexCard('health')}${renderIndexCard('science')}${renderLifeCard()}</div>`;
}
/** Budżet państwa: jedna linia na ministerstwo. */
function renderMinistryBudgetLines() {
    const b = society.budget;
    return `<div><dt>${MINISTRIES.infra.name}</dt><dd>${formatZl(b.infrastructureSpending || 0, 0)}</dd></div><div><dt>${MINISTRIES.defense.name}</dt><dd>${formatZl((b.defense || 0) + (Number(getMinistry('defense').policeSpent) || 0), 0)}<small class="d-block text-xs text-muted">obrona ${p19Pct(getDefenseShare())} wpływów</small></dd></div>${SERVICE_IDS.map(id => `<div><dt>${MINISTRIES[id].name}</dt><dd>${formatZl(b[`${id}Spending`] || 0, 0)}</dd></div>`).join('')}${SOCIAL_PROGRAMS.map(p => `<div><dt>${p.name}</dt><dd>${formatZl((b.programs || {})[p.id] || 0, 0)}</dd></div>`).join('')}`;
}
/** Karuzela kadrowa w karcie Spółki Skarbu Państwa (8 kw.). */
function renderCarousel() {
    const c = society.carousel;
    if (!c || macro.quarter - c.q >= 8 || !c.list.length) return '';
    return `<div class="p19"><p class="small muted"><span class="pill">${uiIcon('odswiez', 12)}karuzela kadrowa ${formatQuarterDate(c.q)}</span> ${escapeHtml(RULING_PARTIES[c.party].name)}: ${c.list.length} z ${c.total} spółek ma nowych prezesów.</p><ul class="ssp">${c.list.slice(0, 6).map(x => { const s = stocks.find(y => y.symbol === x.symbol), v = x.price * 100; return `<li>${uiIcon('zarzad', 16)}<span><b>${escapeHtml(s?.name || x.symbol)}</b>: ${escapeHtml(x.ceo)}</span><span class="n ${v > 0.05 ? 'up' : v < -0.05 ? 'down' : 'muted'}">${v > 0.05 ? '▲' : v < -0.05 ? '▼' : '■'} ${p19Sign(v, 1)}%</span><small>z nadania: ${escapeHtml(RULING_PARTIES[x.party].name)} · ${x.trait ? `cecha: ${escapeHtml((ceoTraits[x.trait]?.name || x.trait).toLowerCase())}` : 'bez cechy'}</small></li>`; }).join('')}</ul></div>`;
}
/** Znaczniki startupu w Inkubatorze (program, dotacja). */
function renderStartupProgramTags(startup) {
    const p = getSectorProgram(getMainSector(startup)), tags = [];
    if (p) tags.push(`<span class="pill acc">${uiIcon('rakieta', 12)}program ${MINISTRIES[p.id].short}: +10 pp</span>`);
    if (startup.spinoffOf) tags.push(`<span class="pill">${uiIcon('akademia', 12)}z uczelni</span>`); // 0.19.1b B2
    if (startup.grant) tags.push(`<span class="pill">${uiIcon('moneta', 12)}dotacja ${formatNumberPl(startup.grant.pct * 100, 0)}% rundy</span>`, `<span class="pill">${uiIcon('klodka', 12)}blokada przejęcia ${MINISTRY_BUDGET.takeoverLock} kw.</span>`);
    return tags.length ? `<span class="p19 tags">${tags.join('')}</span>` : '';
}

// ---------------------------------------------------------------------------------
// Szara strefa w oknie ładu (makieta 45) i afera w karcie spółki
// ---------------------------------------------------------------------------------
const shadyWord = v => v < 25 ? 'niskie' : v < 50 ? 'umiarkowane' : v < 75 ? 'wysokie' : 'bardzo wysokie';
function renderShadySection(stock) {
    if (!stock || isForeignShare(stock) || stock.assetType || !canFundControlAgm(stock)) return '';
    const shady = Number(stock.shady) || 0, filed = getShadyProposals(stock), used = getShadyActsThisYear(stock), det = shady > 0 ? getShadyDetectionChance(stock) : 0, sus = getRecord('player').suspicion, full = used + filed.length >= SHADY_RULES.perYear;
    const li = ([id, d]) => {
        const check = canTakeShadyAct(stock, id), mine = filed.includes(id), off = !mine && (!check.ok || full), after = Math.min(100, shady + d.shady), reason = check.ok ? 'Limit dwóch decyzji na rok.' : check.reason;
        return `<li class="${off ? 'is-off' : ''}">${uiIcon(d.icon, 18)}<b>${escapeHtml(d.name)}</b><span class="plus">ryzyko +${d.shady}</span><dl><dt>Skutek</dt><dd>${escapeHtml(d.effect)}</dd><dt>Kto może wykryć</dt><dd>${d.by.map(w => `<span class="pill">${escapeHtml(w)}</span>`).join('')}</dd><dt>Kara po ujawnieniu</dt><dd>${escapeHtml(d.penalty)}</dd></dl>
            <span class="act">${mine ? `<span class="pill acc">${uiIcon('ok', 12)}zgłoszona: głosowanie na najbliższym walnym</span><button type="button" class="btn" aria-label="Wycofaj: ${escapeHtml(d.name)}" onclick="withdrawShadyProposal('${stock.symbol}', '${id}')">Wycofaj</button>` : off ? `<span>${uiIcon('blokada', 12)} ${escapeHtml(reason)}</span><button type="button" class="btn" disabled>Zgłoś na walne</button>` : `<span>Po decyzji: ryzyko ${formatNumberPl(shady, 0)} → ${formatNumberPl(after, 0)} (${shadyWord(after)}).</span><button type="button" class="btn" aria-label="Zgłoś na walne: ${escapeHtml(d.name)}, ryzyko +${d.shady}" onclick="submitShadyProposal('${stock.symbol}', '${id}')">${uiIcon('glosowanie', 14)}Zgłoś na walne</button>`}</span></li>`;
    };
    return `<section class="gs p19" aria-labelledby="gs-t"><header><h3 id="gs-t">${uiIcon('szara-strefa', 18)}Szara strefa</h3><span class="pill">${uiIcon('klodka', 12)}tajne</span><span class="pill">decyzje w tym roku: ${used} z ${SHADY_RULES.perYear}</span></header>
        <div class="rsk"><span>Ryzyko spółki: <b>${shadyWord(shady)}</b></span><span class="n">${formatNumberPl(shady, 0)}<span class="small muted"> / 100</span></span>${p19Meter(shady, `Ryzyko ${formatNumberPl(shady, 0)} na 100, ${shadyWord(shady)}`, { cls: 'warn' })}<span class="scale"><span>niskie</span><span>umiarkowane</span><span>wysokie</span><span>bardzo wysokie</span></span><small>Szansa wykrycia w kwartale: ok. <b class="n">${formatNumberPl(det * 100, 1)}%</b></small></div>
        <p class="note warn">${uiIcon('alert', 14)}<span>Podejrzenia wobec Ciebie: <b>${getSuspicionLabel(sus).label} (${formatNumberPl(sus, 0)})</b>.</span></p><ul class="gsd">${Object.entries(SHADY_ACTS).map(li).join('')}</ul></section>`;
}
function renderAffairPill(stock) {
    const a = stock?.affair;
    return a && a.until > macro.quarter ? `<span class="p19"><span class="pill down">${uiIcon('szara-strefa', 12)}afera: ${escapeHtml(SHADY_ACTS[a.id].name.toLowerCase())}</span> <span class="small muted">do ${formatQuarterDate(a.until)}</span></span>` : '';
}

function renderAffairHistory(stock) {
    if (!stock?.affairLog?.length) return '';
    const row = a => {
        const parts = [a.fine > 0 ? `kara ${formatZl(a.fine, 0)}` : '', a.drop > 0 ? `kurs −${p19Pct(a.drop, 0)}` : '', a.trust ? `zaufanie klientów −${a.trust}` : '', a.suspicion ? `podejrzenia wobec Ciebie +${a.suspicion}` : ''].filter(Boolean).join(', ');
        return `<li>${uiIcon(SHADY_ACTS[a.id].icon, 18)}<b>Ujawniono: ${escapeHtml(SHADY_ACTS[a.id].name.toLowerCase())} (${escapeHtml(a.by)})</b><span class="small muted n">${formatQuarterDate(a.q)}</span>${parts ? `<span class="small muted">${parts.charAt(0).toUpperCase() + parts.slice(1)}</span>` : ''}</li>`;
    };
    return `<section class="p19"><h4>Afery</h4><ul class="afl">${stock.affairLog.map(row).join('')}</ul></section>`;
}

// ---------------------------------------------------------------------------------
// Wpływy w karcie spółki państwowej (makieta 39) i mail „Szwagier w ministerstwie”
// ---------------------------------------------------------------------------------
const riskWord = r => r < 0.03 ? 'bardzo niskie' : r < 0.05 ? 'niskie' : 'średnie';
function renderInfluenceCard(stock) {
    if (!stock?.isStateOwned || stock.assetType || getSkillLevel('nepotism') < 2) return '';
    const st = getNepotismState(), limit = getStateSaleLimit(stock), maxPct = limit / stock.totalShares * 100, pct = Math.min(maxPct, p19Ui.sale[stock.symbol] ?? Math.min(2, maxPct)), n = Math.min(limit, Math.floor(stock.totalShares * pct / 100 + 1e-6)), check = canSuggestStateSale(stock, n), consent = getNepotismConsent(), risk = getNepotismRisk(NEPOTISM_RULES.saleRisk), lvl = getSkillLevel('nepotism'), favor = getPoliticalFavor();
    const invest = canSuggestInvestment(), opts = [...getInfraOpenTypes().filter(t => INFRA_TYPES[t].mode).map(t => [`type:${t}`, `plan MI: ${INFRA_TYPES[t].name}`]), ...getInvestmentCatalogForCompany(stock).filter(i => i.minDevLevel <= (stock.departments?.development?.level || 0)).slice(0, 8).map(i => [`inv:${i.id}`, i.name])];
    return `<section class="p19 nx" aria-labelledby="nx-t"><header class="hd"><span>${uiIcon('znajomy', 18)}</span><div><h3 id="nx-t">Wpływy</h3><small>Nepotyzm: poziom ${lvl} z 4. Skarb Państwa ma ${p19Pct(Number(stock.stateOwnershipPct) || 0, 0)} akcji.</small></div><span></span></header>
        <div class="nx-act"><h4>${uiIcon('podzial', 16)}Sugestia sprzedaży</h4>${st.lastSale != null ? `<p class="muted small">Ostatnio: ${formatQuarterDate(st.lastSale)}</p>` : ''}<div class="rng"><label for="nx-r">Ile akcji: do ${formatNumberPl(maxPct, 1)}% spółki</label><output for="nx-r">${formatNumberPl(pct, 1)}%</output><input id="nx-r" type="range" min="0.1" max="${Math.max(0.1, maxPct).toFixed(1)}" step="0.1" value="${pct.toFixed(1)}" aria-valuetext="${formatNumberPl(pct, 1)}% spółki, ${formatInt(n)} akcji" onchange="p19Ui.sale['${stock.symbol}'] = Number(this.value); renderCompanyCard(); document.getElementById('nx-r')?.focus()"></div>
        <dl class="kv"><dt>Akcje</dt><dd>${formatInt(n)}</dd><dt>Cena</dt><dd>${formatZl(check.price)}<small>kurs ${formatZl(stock.price)} −2%</small></dd><dt>Razem</dt><dd>${formatZl(check.cost, 0)}</dd><dt>Szansa zgody</dt><dd>${formatNumberPl(consent * 100, 0)}%, ${lobbyChanceWord(consent)}${favor ? `<small>${favor > 0 ? 'przychylność' : 'niechęć'} rządu</small>` : ''}</dd><dt>Ryzyko afery</dt><dd>${formatNumberPl(risk * 100, 1)}%, ${riskWord(risk)}</dd></dl>
        <div class="acts"><span>${check.ok ? '' : escapeHtml(check.reason)}</span><span><button type="button" class="btn pri" ${check.ok ? '' : 'disabled'} onclick="suggestStateSale('${stock.symbol}', ${n}); renderCompanyCard()">${uiIcon('umowa', 14)}Poproś o sprzedaż</button></span></div></div>
        <div class="nx-act${lvl < 4 ? ' is-locked' : ''}"><h4>${uiIcon(lvl < 4 ? 'klodka' : 'cel', 16)}Sugestia inwestycji</h4>${lvl < 4 ? '<p class="small">Nepotyzm 4</p>' : `<select id="nx-inv" aria-label="Projekt albo pozycja planu">${opts.map(([v, l]) => `<option value="${v}">${escapeHtml(l)}</option>`).join('')}</select><dl class="kv"><dt>Twoja spółka w przetargu</dt><dd>+10% oceny oferty</dd><dt>Ryzyko afery</dt><dd>${formatNumberPl(getNepotismRisk(NEPOTISM_INVEST_RISK) * 100, 1)}%, średnie</dd></dl><div class="acts"><span>${invest.ok ? '' : escapeHtml(invest.reason)}</span><span><button type="button" class="btn pri" ${invest.ok ? '' : 'disabled'} onclick="submitInvestmentSuggestion('${stock.symbol}')">${uiIcon('cel', 14)}Zasugeruj inwestycję</button></span></div>`}</div></section>`;
}
function submitInvestmentSuggestion(symbol) {
    const [kind, id] = (document.getElementById('nx-inv')?.value || '').split(':');
    if (kind === 'type') suggestInvestment({ type: id }); else if (kind === 'inv') suggestInvestment({ symbol, investment: id });
    renderCompanyCard();
}
/** Treść maila „Szwagier w ministerstwie”: trzy sekcje i ostrzeżenie, gdy gracz ma akcje spółki z maila. */
function renderInsiderMail(message) {
    const info = playerProfile?.nepotism?.info, body = message.body.split('\n\n'), icons = ['waga', 'budownictwo', 'fabryka'];
    const held = info ? Object.keys(playerPortfolio).map(sym => stocks.find(s => s.symbol === sym)).filter(s => s && (playerPortfolio[s.symbol]?.shares || 0) > 0 && isNepotismInfoAbout(info, s)) : [];
    return `<div class="p19 insider"><span class="pill">${uiIcon('klodka', 12)}poufne</span>${body.map((part, i) => { const [head, ...rest] = part.split(': '); return `<section><h4>${uiIcon(icons[i] || 'info', 14)}${escapeHtml(head)}</h4><p>${escapeHtml(rest.join(': ') || head)}</p></section>`; }).join('')}${held.slice(0, 3).map(s => `<p class="note warn">${uiIcon('alert', 14)}<span>${escapeHtml(s.name)}: masz ${p19Pct((playerPortfolio[s.symbol].shares || 0) / s.totalShares)}. Ryzyko afery przy handlu <b>${formatNumberPl(getNepotismRisk(NEPOTISM_INFO_RISK) * 100, 1)}%</b>.</span></p>`).join('')}</div>`;
}

// ---------------------------------------------------------------------------------
// Polityka kraju obcego (makieta 40): sekcja karty kraju
// ---------------------------------------------------------------------------------
const econWord = v => v < -0.5 ? 'recesja' : v < -0.15 ? 'słaba' : v <= 0.15 ? 'przeciętna' : v <= 0.5 ? 'dobra' : 'boom';
const budgetWord = v => v >= 0 ? 'nadwyżka' : v > -3 ? 'deficyt umiarkowany' : v > -5 ? 'deficyt wysoki' : 'deficyt bardzo wysoki';
const stanceWord = v => v <= -50 ? 'wrogie' : v < -15 ? 'chłodne' : v <= 15 ? 'neutralne' : v < 50 ? 'przychylne' : 'przyjazne';
function renderCountryPolitics(id) {
    const p = getCountryPolitics(id);
    if (!p) return '';
    const fixed = p.termLeft === null, term = COUNTRY_POLITICS[id].term, prog = RULING_PARTIES[p.ruling], ticket = getCountryTicketFactor(id) - 1, consent = getCountryConsentChance(id), prem = getCountryProgramPremium(id) * 100;
    return `<section class="p19 cp" aria-labelledby="cp-${id}"><h4 id="cp-${id}">${uiIcon('glosowanie', 14)}Polityka</h4><div class="cp-parties" role="list" aria-label="Partie w kraju">${p.parties.map(x => `<span role="listitem" class="pill${x === p.ruling ? ' acc' : ''}">${uiIcon(x === p.ruling ? 'korona' : RULING_PARTIES[x].icon, 12)}${COUNTRY_PARTY_LABELS[x]}${x === p.ruling ? (fixed ? ': rządzi stale' : ': rząd') : ''}</span>`).join('')}</div>
        <p class="cp-term">${fixed ? `${uiIcon('blokada', 12)} Bez wyborów` : `Kadencja: kwartał ${term - p.termLeft + 1} z ${term}, wybory za ${p.termLeft} kw.`}</p>
        <ul class="cp-ind"><li><span>Koniunktura</span><span><b>${econWord(p.econ)}</b> <span class="n">${p19Sign(p.econ, 2) || '0'}</span></span>${p19Meter((p.econ + 1) * 50, `Koniunktura ${p19Sign(p.econ, 2)} w skali od −1 do +1, ${econWord(p.econ)}`, { cls: 'mid' })}</li>
        <li><span>Saldo budżetu</span><span><b>${budgetWord(p.budget)}</b> <span class="n">${p19Sign(p.budget, 1)}% PKB</span></span></li>
        <li><span>Nastawienie do Polski</span><span><b>${stanceWord(p.stance)}</b> <span class="n">${p19Sign(p.stance, 0) || '0'}</span></span>${p19Meter((p.stance + 100) / 2, `Nastawienie ${p19Sign(p.stance, 0)} w skali od −100 do +100, ${stanceWord(p.stance)}`, { cls: 'mid' })}<ul class="cp-why" aria-label="Powody">${p.why.map(w => `<li class="pill">${p19Sign(w.v, 0)} ${escapeHtml(w.t)}</li>`).join('')}</ul><small>Bilet na giełdę ${Math.abs(ticket) < 0.005 ? 'bez zmian' : `o ${formatNumberPl(Math.abs(ticket) * 100, 0)}% ${ticket < 0 ? 'tańszy' : 'droższy'}`} · zgoda na wezwanie ${consent < 1 ? 'trudniejsza' : 'bez zmian'}</small></li></ul>
        <div class="sec"><h4>Program partii rządzącej: wpływ na rynek</h4><dl class="kv"><dt>Premia rynku</dt><dd>${p19Sign(prem, 1) || '0'} pp na rok</dd><dt>Stopa w kraju</dt><dd>${prog.econ.bank ? `${p19Sign(prog.econ.bank * COUNTRY_POL_RULES.rate * 100, 2)} pp` : 'bez zmian'}<small>bank ${BANK_STANCE_LABELS[prog.econ.bank]}</small></dd><dt>Wydatki na obronę</dt><dd>${p19Pct(getCountryDefenseShare(id))}</dd><dt>Handel</dt><dd>${TRADE_LABELS[prog.econ.trade]}</dd></dl></div>
        <div class="sec"><h4>Ostatnie wydarzenia</h4><ul class="lst">${p.events.length ? p.events.map(e => `<li class="evt">${uiIcon(e.icon, 16)}<span>${escapeHtml(e.name)}</span><span class="small muted n">${formatQuarterDate(e.q)}</span>${e.effect ? `<small>${escapeHtml(e.effect)}</small>` : ''}</li>`).join('') : '<li class="muted small">brak</li>'}</ul></div></section>`;
}

// ---------------------------------------------------------------------------------
// Szkolenia (makieta 39): rozwijana lista wszystkich umiejętności, poziomy z ceną w PLN z konta prywatnego
// ---------------------------------------------------------------------------------
const SKILL_LEVEL_NAMES = {
    financialAnalyst: ['Skaner spółek', 'Wycena', 'Konsensus'], accountant: ['Rachunek zysków i strat', 'Bilans', 'Przepływy', 'Czerwone flagi', 'Audytor'],
    startupInvestor: ['Inkubator', 'Wsparcie', 'Intuicja', 'Ubezpieczenie', 'Prywatyzacja', 'Detektyw'], sixthSense: ['Przeczucie', 'Znak'], indexAnalystLvl1: ['Indeksy', 'Jednostki indeksów', 'Niestabilność rynku', 'Nastroje rynku', 'Strateg rynku'],
    optionsMaster: ['Kontrakty długie', 'Kontrakty krótkie'], insiderAccess: ['Oferty prywatne'], sanEscobar: ['Ulga podatkowa']
};
let trainingOpen = null;
function toggleTraining(id) { trainingOpen = trainingOpen === id ? null : id; renderCvPanel(); document.getElementById(`tr-b-${id}`)?.focus(); }
const skillIcon = id => uiIcon(skills[id].icon || 'akademia', 18) || uiIcon('akademia', 18);
function renderTrainingRow(id) {
    const skill = skills[id], own = getSkillLevel(id), n = skill.levels.length, next = getNextSkillLevelInfo(id), open = trainingOpen === id, medal = getTrainingMedal(own), name = escapeHtml(stripEmoji(skill.name)), lost = id === 'nepotism' && playerProfile?.nepotism?.lost?.level === own + 1 ? playerProfile.nepotism.lost : null;
    const reqMet = !next?.requires || getSkillLevel(next.requires.skillId) >= next.requires.level;
    const level = (l, i) => {
        const cost = Math.round(l.cost * TRAINING_COST_FACTOR), st = i < own ? 'own' : i === own ? (lost ? 'lost' : 'next') : 'locked', lname = l.name || SKILL_LEVEL_NAMES[id]?.[i] || `Poziom ${i + 1}`;
        const buy = `<button type="button" class="btn${playerWallet.cash >= cost && reqMet ? ' pri' : ''} st" ${playerWallet.cash >= cost && reqMet ? '' : 'disabled'} aria-label="Kup poziom ${i + 1}: ${escapeHtml(lname)}, ${formatZl(cost, 0)}" onclick="buyTraining('${id}')">${reqMet ? `Kup: ${formatZl(cost, 0)}` : 'Najpierw wcześniejsze szkolenie'}</button>`;
        const badge = { own: `<span class="pill acc st">${uiIcon('ok', 12)}masz</span>`, lost: buy, next: buy, locked: `<span class="pill st">${uiIcon('klodka', 12)}poziom ${i}</span>` }[st];
        return `<li class="is-${st}"><span>${i + 1}</span><div><b>${escapeHtml(lname)}</b><p>${escapeHtml(stripEmoji(l.description || ''))}</p></div>${badge}<span class="meta"><span>${formatZl(cost, 0)}</span>${l.risk ? `<span class="risk">${uiIcon('alert', 12)} afera ${l.risk}%, ${riskWord(l.risk / 100)}</span>` : ''}${st === 'lost' ? `<span class="pill down">${uiIcon('blokada', 12)}utracony ${formatQuarterDate(lost.q)}</span>` : ''}</span></li>`;
    };
    const info = id === 'nepotism' && own >= 3 && playerProfile?.nepotism?.info?.q === macro.quarter ? playerProfile.nepotism.info : null;
    const preview = info ? `<div class="unlock-preview"><span class="label">Szwagier w ministerstwie, ${formatQuarterDate(info.q)}</span>${renderInsiderMail({ body: getNepotismMailBody(info) })}</div>` : id !== 'indexAnalystLvl1' ? '' : own === 3 ? `<div class="unlock-preview"><span class="label">Odblokuje</span><div class="mood-kpi"><span class="topbar-kpi-label">Nastrój rynku</span><span class="mood-kpi-row"><span class="market-phase phase--bull">${uiIcon('faza-hossa', 16)}<span class="phase-name">Hossa</span></span><span class="mood-value sentiment--greed">62</span><span class="sentiment-word sentiment--greed">chciwość</span></span><span class="mood-meter" style="--mood:62" aria-hidden="true"><i></i></span></div></div>` : own === 4 ? `<div class="unlock-preview"><span class="label">Odblokuje</span><span class="small">${uiIcon('rynek', 14)} okno „Rynek” · ${uiIcon('szukaj', 14)} premia sektora w skanerze i karcie spółki</span></div>` : '';
    return `<li><button type="button" class="tr-row" id="tr-b-${id}" aria-expanded="${open}" aria-controls="tr-${id}" onclick="toggleTraining('${id}')">${skillIcon(id)}<b>${name}${medal ? ` <span class="cv-medal cv-medal-${medal.id}" title="${medal.label}">${uiIcon('medal', 14)}<span class="sr-only">${medal.label}</span></span>` : ''}</b>${p19Steps(n, own - 1, `poziom ${own} z ${n}`)}<span class="lv">poziom ${own} z ${n}</span><span class="next">${next ? formatZl(getTrainingCost(id), 0) : 'ukończone'}</span><span class="chev">${uiIcon('chevron-down', 16)}</span></button>
        <div class="tr-body" id="tr-${id}"${open ? '' : ' hidden'}><ol class="np" aria-label="Poziomy: ${name}">${skill.levels.map(level).join('')}</ol>${preview}</div></li>`;
}
function renderTrainingList(ids = getAvailableTrainings()) {
    return `<div class="p19"><p class="wallet"><span>Konto prywatne</span><span class="n">${formatZl(playerWallet.cash, 0)}</span></p><ul class="tr" aria-label="Umiejętności">${ids.map(renderTrainingRow).join('')}</ul></div>`;
}
