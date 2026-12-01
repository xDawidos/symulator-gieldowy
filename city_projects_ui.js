// =================================================================================
// city_projects_ui.js — 0.19.2c D9: widoki projektów i imprez miejskich (makiety 54–57). Logika w city_projects.js.
// =================================================================================

const cpMln = v => `${formatNumberPl((Number(v) || 0) / 1e6, 2)} mln PLN`;
const cpHd = (icon, title, sub = '') => `<header class="hd"><span>${uiIcon(icon, 18)}</span><div><h3>${title}</h3>${sub ? `<small>${sub}</small>` : ''}</div></header>`;
const CP_FIN = { city: ['Miasto', 'f-m'], state: ['Państwo', 'f-p'], cons: ['Konsorcjum', 'f-k'], bonds: ['Obligacje', 'f-o'] };

/** Pasek finansowania (54): udziały w procentach sumują się do 100; opis pełny w aria-label. */
function renderCityProjectFin(p) {
    const f = p.fin || { city: 0, state: 0, cons: p.cost, bonds: 0 }, bonds = typeof getProjectBondTotal === 'function' ? getProjectBondTotal(p) : 0;
    const raw = { city: f.city, state: f.state, cons: Math.max(0, f.cons - bonds), bonds }, tot = Object.values(raw).reduce((a, b) => a + b, 0) || 1;
    const parts = Object.entries(raw).filter(([, v]) => v > 0).map(([k, v]) => [k, Math.round(v / tot * 100)]);
    if (parts.length) parts[0][1] += 100 - parts.reduce((t, x) => t + x[1], 0);
    const who = k => k === 'state' && p.ministry ? MINISTRY_SHORT[p.ministry] : '';
    return `<div class="fin" role="img" aria-label="Finansowanie: ${parts.map(([k, v]) => `${CP_FIN[k][0]}${who(k) ? ' (' + who(k) + ')' : ''} ${v}%`).join(', ')}">${parts.map(([k, v]) => `<i class="${CP_FIN[k][1]}" style="width:${v}%"></i>`).join('')}</div>
        <ul class="finl">${parts.map(([k, v]) => `<li><i class="${CP_FIN[k][1]}"></i>${CP_FIN[k][0]}${who(k) ? ` <span class="muted">${who(k)}</span>` : ''} <span class="n">${v}%</span></li>`).join('')}</ul>`;
}
const cpWeightWord = w => w >= 1 ? 'siedziba 100%' : w >= 0.5 ? 'oddział 50%' : `kraj ${Math.round(w * 100)}%`;
/** Spółki z bonusem projektu: po odbiorze z listy, w budowie według stanu siedzib i oddziałów. */
function getCityProjectBonusRows(p) {
    if (p.bonusList) return p.bonusList.map(x => [x.name, x.w]);
    return stocks.map(s => [s, getCityBonusWeight(s, p.cityId, p.sectors)]).filter(([, w]) => w > 0).sort((a, b) => b[1] - a[1]).map(([s, w]) => [s.name, w]);
}
function getPlayerControlledStocks() { return stocks.filter(s => !s.assetType && !s.isBankrupt && typeof getFundStakePct === 'function' && getFundStakePct(s) > 0.5); }
function renderCityProjectCard(p) {
    const c = getCityById(p.cityId), d = CITY_PROJECTS[cityObjects.find(o => o.pid === p.id)?.t] || {}, ord = `zamawia ${CITY_ORDERER_NAMES[p.orderer] || 'miasto'}${p.ministry ? ` i ${MINISTRY_SHORT[p.ministry]}` : ''}`;
    const prog = p.status === 'building' ? Math.round(p.progress * 100) : null, end = p.status === 'building' ? formatQuarterDate(macro.quarter + Math.ceil((1 - p.progress) * p.quarters)) : '';
    const bon = getCityProjectBonusRows(p), mine = p.participants.filter(m => m.player), sectors = (p.sectors || []).join(', ');
    const own = getPlayerControlledStocks().filter(s => !p.participants.some(m => m.symbol === s.symbol));
    return `<article class="card pj"><header><span>${uiIcon(d.icon || p.icon || 'budownictwo', 18)}</span><div><h3>${escapeHtml(p.name)}</h3><small>${ord}</small></div></header>
        <dl class="kv"><dt>Koszt</dt><dd>${cpMln(p.cost)}</dd><dt>Wykonawca</dt><dd>${p.builder ? escapeHtml(p.builder.name) : 'w przetargu'}</dd></dl>
        ${prog != null ? `<div><dl class="kv"><dt>Postęp</dt><dd>${prog}% · odbiór ${end}</dd></dl><span class="meter" role="img" aria-label="Postęp ${prog}%" style="--v:${prog}%"><i></i></span></div>` : `<dl class="kv"><dt>Stan</dt><dd>szuka konsorcjum</dd></dl>`}
        ${renderCityProjectFin(p)}
        <h4>Bonus · ${escapeHtml(sectors)}</h4>${bon.length ? `<ul class="bon">${bon.slice(0, 6).map(([n, w]) => `<li><span><b>${escapeHtml(n)}</b></span><span class="n">${cpWeightWord(w)}</span></li>`).join('')}</ul>` : '<p class="muted small">brak spółek z miasta</p>'}
        ${mine.map(m => `<dl class="kv"><dt>Twoja spółka ${escapeHtml(m.name)}</dt><dd class="mine">${formatZl(m.amount, 0)}<small>${getCityBonusWeight(stocks.find(s => s.symbol === m.symbol), p.cityId, p.sectors) > 0 ? 'bonus' : `opłata ${formatNumberPl((m.fee || 0.05) * 100, 0)}% rocznie przez 20 kw.`}</small></dd></dl>`).join('')}
        ${p.status === 'signup' && own.length ? `<div class="don"><select id="cp-who-${p.id}" aria-label="Spółka do konsorcjum: ${escapeHtml(p.name)}">${own.map(s => `<option value="${s.symbol}">${escapeHtml(s.name)}</option>`).join('')}</select><input id="cp-amt-${p.id}" inputmode="numeric" value="${Math.round(p.cost * 0.1)}" aria-label="Wkład spółki w konsorcjum: ${escapeHtml(p.name)}"><span class="muted small">kasa spółki</span><button type="button" class="btn" onclick="joinConsortium('${p.id}', document.getElementById('cp-who-${p.id}').value, parseFloat(document.getElementById('cp-amt-${p.id}').value)); refreshCityCardProjects()">Dołącz do konsorcjum</button></div>` : ''}</article>`;
}
const CP_STATE_WORD = { possible: 'możliwy', build: 'w budowie', full: 'pełny', cond: 'brak', budget: 'odłożony: budżet miasta' };
function renderCityProjectStateWord(s) {
    if (s.st === 'cond') return `<span class="st no">${uiIcon('blokada', 12)}brak: ${escapeHtml(s.why || 'warunek')}</span>`;
    if (s.st === 'budget') return `<span class="st no">${uiIcon('alert', 12)}${CP_STATE_WORD.budget}</span>`;
    return `<span class="st${s.st === 'full' ? ' full' : ''}">${CP_STATE_WORD[s.st]}</span>`;
}
/** Katalog (54): typy z „N z L”, stan słowem, koszt, czas, sektory; port kosmiczny bez wiersza do eureki. */
function renderCityProjectCatalog(c) {
    const rows = Object.keys(CITY_PROJECTS).map(t => [t, getCityProjectStatus(c, t)]).filter(([, s]) => s.st !== 'hidden');
    return `<ul class="cat" aria-label="Katalog projektów"><li class="hdr" aria-hidden="true"><span></span><span>Projekt</span><span class="n">W mieście</span><span>Stan</span><span class="n">Koszt</span><span class="n">Czas</span><span>Bonus dla</span></li>${rows.map(([t, s]) => { const d = CITY_PROJECTS[t];
        return `<li data-type="${t}">${uiIcon(d.icon, 16)}<b>${escapeHtml(getCityProjectName(c, t))}</b><span class="n">${s.n} z ${s.lim}</span><span class="cond">${renderCityProjectStateWord(s)}</span><span class="n cost">${s.st === 'full' ? '' : cpMln(getCityProjectCost(c, t) * (t === 'airport' ? 1 / CITY_PROJECT_TIER_COST[c.tier] : 1))}</span><span class="n time">${s.st === 'full' ? '' : d.q + ' kw.'}</span><span class="sec">${escapeHtml(d.sectors.join(', '))}</span></li>`; }).join('')}</ul>`;
}
function renderCityProjectsTab(c) {
    const act = specialProjects.active.filter(p => p.cityId === c.id), done = cityObjects.filter(o => o.c === c.id && o.state === 'done').length, debt = Math.max(0, -(Number(c.budget) || 0));
    return `<div class="lim"><span>W budowie w mieście<b>${countCityBuilds(c)} z ${CITY_PROJECT_RULES.buildCap[c.tier]}</b></span><span>W kraju<b>${countCountryBuilds()} z ${CITY_PROJECT_RULES.countryCap}</b></span><span>Obiekty w mieście<b>${done}</b></span><span>Dług miasta<b>${formatNumberPl(debt / 1e6, 2)} z ${formatNumberPl(getCityDebtLimit(c) / 1e6, 2)} mln PLN</b></span></div>
        ${act.length ? `<div class="g3c">${act.map(renderCityProjectCard).join('')}</div>` : ''}
        <article class="card" style="margin-top:12px">${cpHd('budownictwo', 'Katalog projektów')}${renderCityProjectCatalog(c)}</article>`;
}
function refreshCityCardProjects() { const el = document.getElementById('city-content-card'); if (el) { el.dataset.sig = ''; renderCityCard(el, getCityById(cityUi.sel) || city); } if (typeof displayCash === 'function') displayCash(); }

// --- warstwy mapy: Obiekty (54) i Uczelnie (56) ---
function getCityObjectsLayerText(c) {
    const list = cityObjects.filter(o => o.c === c.id && o.state === 'done' && CITY_PROJECTS[o.t]), by = {};
    for (const o of list) by[o.t] = (by[o.t] || 0) + 1;
    const top = Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([t, n]) => `${CITY_PROJECTS[t].name}${n > 1 ? ' ×' + n : ''}`);
    return top.join(', ');
}
function getCityUniLayerText(c) { const u = universities.find(x => x.c === c.id); return !u ? '' : u.state === 'done' ? 'uczelnia' : `w budowie ${Math.round(getUniversityProgress(u) * 100)}%`; }

// --- Imprezy (55): zakładka okna „Miasta” ---
const BIG_PHASES = [['bid', 'Kandydatura'], ['pick', 'Wybór'], ['build', 'Budowa'], ['event', 'Impreza'], ['legacy', 'Dziedzictwo']];
function getBigEventPhaseIndex(ev) { return ev.phase === 'bid' ? (macro.quarter >= ev.pickQ - 1 ? 1 : 0) : ev.phase === 'build' ? 2 : ev.phase === 'event' ? 3 : ev.phase === 'legacy' ? 4 : 2; }
/** Ryzyko obiektu: gotowy, niskie, średnie, wysokie (zostało kwartałów do terminu wobec czasu budowy). */
function getBigEventReqRisk(ev, r) {
    if (isBigEventReqDone(r)) return 'gotowe';
    const c = getCityById(r.c), o = cityObjects.find(x => x.c === r.c && x.t === r.t && x.state === 'build'), p = o && specialProjects.active.find(x => x.id === o.pid), left = (ev.eventQ ?? ev.pickQ + 14) - macro.quarter;
    const need = p ? Math.ceil((1 - (p.progress || 0)) * p.quarters) + (p.status === 'signup' ? 1 : 0) : (CITY_PROJECTS[r.t]?.q || 4) + 1;
    return need > left ? 'wysokie' : need > left - 2 ? 'średnie' : c ? 'niskie' : 'wysokie';
}
function renderBigEventReq(ev) {
    return `<ul class="req">${getBigEventReq(ev).map(r => { const c = getCityById(r.c), done = isBigEventReqDone(r), risk = getBigEventReqRisk(ev, r);
        return `<li>${uiIcon(CITY_PROJECTS[r.t]?.icon || 'budownictwo', 16)}<span><b>${escapeHtml(CITY_PROJECTS[r.t]?.name || r.t)}${r.n > 1 ? ' ×' + r.n : ''}</b> <span class="muted">${escapeHtml(c?.name || r.c)}</span></span><span>${done ? 'jest' : `do budowy · ${ev.eventQ ? formatQuarterDate(ev.eventQ) : 'po wyborze'}`}</span><span class="risk${risk === 'wysokie' ? ' warn' : ''}">${risk === 'wysokie' ? uiIcon('alert', 12) : ''}ryzyko: ${risk}</span></li>`; }).join('')}</ul>`;
}
function renderBigEventCard(ev) {
    const d = BIG_EVENTS[ev.type], main = getCityById(ev.main), ph = getBigEventPhaseIndex(ev), failed = ev.phase === 'failed', score = getBigEventScore(ev);
    const steps = `<ol class="ph">${BIG_PHASES.map(([k, n], i) => `<li class="${i < ph ? 'on' : ''}"${i === ph && !failed ? ' aria-current="step"' : ''}><b class="ph-n" aria-hidden="true">${i + 1}</b><span class="ph-t">${n}</span></li>`).join('')}</ol>`;
    const hosts = `<ul class="obj">${ev.hosts.map(id => `<li><b>${escapeHtml(getCityById(id)?.name || id)}</b><span class="muted">${id === ev.main ? 'miasto główne' : 'współgospodarz'}</span></li>`).join('')}</ul>`;
    const rivals = ev.phase === 'bid' ? `<h4>Konkurenci</h4><ul class="obj">${ev.rivals.map(r => `<li><b>${escapeHtml(r.name)}</b><span class="muted">${escapeHtml(r.country)}</span></li>`).join('')}</ul><dl class="kv"><dt>Szansa kandydatury</dt><dd>${getBigEventChanceWord(score)}</dd><dt>Wybór</dt><dd>${formatQuarterDate(ev.pickQ)}</dd></dl>` : '';
    const risky = getBigEventReq(ev).filter(r => getBigEventReqRisk(ev, r) === 'wysokie').length, lobby = ev.lobbyPaid || 0, bonds = ev.bonds.reduce((t, b) => t + b.amount, 0);
    const support = ['bid', 'build'].includes(ev.phase) ? `<h4>Twoje wsparcie</h4><dl class="kv"><dt>Lobbing</dt><dd class="mine">${formatZl(lobby, 0)}<small>konto prywatne</small></dd><dt>Obligacje imprezy</dt><dd class="mine">${formatZl(bonds, 0)}<small>${formatNumberPl(getBigEventBondRate() * 100, 1)}% rocznie</small></dd></dl>
        <div class="don">${ev.phase === 'bid' ? `<button type="button" class="btn"${ev.lobbyOn ? ' disabled' : ''} onclick="startBigEventLobby(); refreshCityEventsTab()">Lobbing</button>` : ''}<input id="be-bond" inputmode="numeric" value="10000" aria-label="Kwota obligacji imprezy z konta prywatnego"><button type="button" class="btn" onclick="buyBigEventBond(parseFloat(document.getElementById('be-bond').value)); refreshCityEventsTab()">Obligacje imprezy</button><button type="button" class="btn" onclick="cityUi.sel='${ev.main}'; cityUi.sub='projects'; switchCityTab('card')">Konsorcjum</button><span class="muted small">konto prywatne</span></div>` : '';
    const head = `<header class="hd"><span>${uiIcon(d.icon, 18)}</span><div><h3>${d.name} · ${escapeHtml(main?.name || '')}</h3><small>${ev.eventQ ? `impreza ${formatQuarterDate(ev.eventQ)}` : `wybór ${formatQuarterDate(ev.pickQ)}`}</small></div>${failed ? `<span class="pill down">${uiIcon('alert', 12)}odebrane</span>` : risky && ev.phase === 'build' ? `<span class="pill warn">${uiIcon('alert', 12)}${risky} ${risky === 1 ? 'obiekt zagrożony' : 'obiekty zagrożone'}</span>` : ''}</header>`;
    const legacy = ev.phase === 'event' || ev.phase === 'legacy' ? `<h4>Skutek imprezy</h4><div class="efx"><span class="pill up">▲ Turystyka</span><span class="pill up">▲ Media</span><span class="pill up">▲ Usługi</span><span class="pill up">▲ hotele</span><span class="pill up">▲ kraj</span></div>` : '';
    const fail = failed ? `<p class="note down">${uiIcon('alert', 14)}<span>Brak obiektów w terminie: ${getBigEventReq(ev).filter(r => !isBigEventReqDone(r)).map(r => escapeHtml(CITY_PROJECTS[r.t]?.name || r.t)).join(', ')}. ▼ poparcie rządu i burmistrzów −5.</span></p>` : '';
    return `<article class="card big-ev">${head}${steps}<div class="g2c"><div><h4>Gospodarze</h4>${hosts}${rivals}</div><div><h4>Wymagane obiekty</h4>${renderBigEventReq(ev)}${support}</div></div>${legacy}${fail}</article>`;
}
function renderCityEventsTab(el) {
    if (!el) return;
    const ev = bigEvent, next = Number.isFinite(macro.bigEventNextQ) ? formatQuarterDate(macro.bigEventNextQ) : '—';
    const legacyObjs = cityObjects.filter(o => o.ev && o.state === 'done');
    const small = cityFests.slice(0, 6).map(f => { const d = CITY_FESTS[f.id], c = getCityById(f.c); return `<li>${uiIcon(d.icon, 16)}<b>${escapeHtml(d.name)}</b><span class="muted">${escapeHtml(c?.name || f.c)}</span><span class="n">${formatQuarterDate(f.q)}</span><span class="muted small">${escapeHtml(d.sectors.join(', '))}</span><span>${f.until > macro.quarter ? 'trwa' : 'zakończona'}</span></li>`; }).join('');
    el.innerHTML = `${ev ? renderBigEventCard(ev) : `<article class="card">${cpHd('medal', 'Wielkie imprezy')}<dl class="kv"><dt>Następna wielka impreza</dt><dd>od ${next}</dd></dl></article>`}
        ${legacyObjs.length ? `<article class="card">${cpHd('budownictwo', 'Obiekty po imprezie')}<ul class="obj">${legacyObjs.map(o => `<li><b>${escapeHtml(CITY_PROJECTS[o.t]?.name || o.t)}</b><span class="muted">${escapeHtml(getCityById(o.c)?.name || o.c)} · utrzymanie ${cpMln(getCityProjectCost(getCityById(o.c), o.t) * BIG_EVENT_RULES.upkeep * 4)} rocznie</span></li>`).join('')}</ul>${ev ? '' : ''}</article>` : ''}
        ${ev && ev.phase !== 'bid' ? `<p class="muted small">Następna wielka impreza od ${next}</p>` : ''}
        <article class="card">${cpHd('gwiazdka', 'Imprezy miejskie')}${small ? `<ul class="sm">${small}</ul>` : '<p class="muted">brak</p>'}</article>`;
}
function refreshCityEventsTab() { renderCityEventsTab(document.getElementById('city-content-events')); if (typeof displayCash === 'function') displayCash(); }

// --- Szpitale (57): karta w Gospodarce ---
const careWord = v => typeof cityCoverageWord === 'function' ? cityCoverageWord(v) : '';
function renderCityHospitalsCard(c) {
    const need = Math.round(getCityBedNeed(c)), beds = getCityBeds(c), cov = Math.round(getCityCareCoverage(c) * 100), ref = Math.round(getCountryCareCoverage() * 100), hs = getCityHospitals(c);
    const lims = Object.entries(HOSPITAL_TYPES).map(([t, d]) => { const lim = getCityHospitalLimit(c, t); return `<span>${d.short[0].toUpperCase() + d.short.slice(1)}<b>${lim ? `${hs.filter(o => o.t === t).length} z ${lim}` : '—'}</b></span>`; }).join('');
    const finWho = t => Object.keys(HOSPITAL_TYPES[t].fin).map(k => k === 'city' ? 'miasto' : MINISTRY_SHORT[k]).join(', ');
    const row = o => { const d = HOSPITAL_TYPES[o.t], op = stocks.find(s => s.symbol === o.op), reit = stocks.find(s => s.symbol === o.reit);
        return `<li><span class="pill">${d.short}</span><b>${escapeHtml(d.name)} ${o.lvl > 1 ? o.lvl : ''}</b><small>${op ? `prowadzi ${escapeHtml(op.name)} (kontrakt MZ)` : 'publiczny'}${reit ? ` · budynek ${escapeHtml(reit.name)}` : ''}</small><span class="n">${formatInt(o.beds || 0)}</span><span class="muted small">${finWho(o.t)}</span></li>`; };
    const build = hs.filter(o => o.state === 'build').map(o => { const d = HOSPITAL_TYPES[o.t], p = clampValue((macro.quarter - o.q) / Math.max(1, o.readyQ - o.q), 0, 1);
        return `<li><b>${escapeHtml(d.name)}</b><span class="n">${Math.round(p * 100)}%</span><span class="meter" role="img" aria-label="Postęp ${Math.round(p * 100)}%" style="--v:${p * 100}%"><i></i></span><small>zamawia MZ · wykonawca ${escapeHtml(stocks.find(s => s.symbol === o.by)?.name || '—')} · odbiór ${formatQuarterDate(o.readyQ)} · ▲ pokrycie po odbiorze +${Math.round(d.add * 100)} pp</small></li>`; }).join('');
    const free = Object.keys(HOSPITAL_TYPES).some(t => hs.filter(o => o.t === t).length < getCityHospitalLimit(c, t));
    return `<article class="card cq-hs">${cpHd('blok', 'Szpitale')}<div class="big${cov < 80 ? ' warn' : ''}"><b>Opieka: ${careWord(cov)}</b><span class="n">${cov}%</span></div>
        <span class="meter${cov < 80 ? ' warn' : ''}" role="img" aria-label="Pokrycie opieki ${cov}%, kraj ${ref}%" style="--v:${Math.min(100, cov)}%;--mark:${Math.min(100, ref)}%"><i></i><b></b></span>
        <dl class="kv"><dt>Łóżka</dt><dd>${formatInt(beds)}</dd><dt>Potrzeba</dt><dd>${formatInt(need)}</dd></dl><div class="lims">${lims}</div>
        <h4>W mieście</h4>${hs.filter(o => o.state === 'done').length ? `<ul class="hs">${hs.filter(o => o.state === 'done').map(row).join('')}</ul>` : '<p class="muted">brak</p>'}
        <h4>Plan budowy</h4>${build ? `<ul class="hs">${build}</ul>` : `<p class="muted">${free ? 'brak' : 'brak: limit pełny'}</p>`}</article>`;
}

// --- Uczelnie i Grupa Naukowa (56): sekcja Ministerstwa Nauki i karta Grupy w karcie spółki ---
function renderUniversitiesSection() {
    ensureUniversities();
    const done = universities.filter(u => u.state === 'done'), build = universities.filter(u => u.state === 'build'), cand = getUniversityCandidates(), lastQ = universitiesMeta.lastQ;
    const nextQ = Number.isFinite(lastQ) ? lastQ + UNI_RULES.gapQ : macro.quarter, all = getAllCities().length;
    const list = done.map(u => { const g = getUniversityGroup(u.c); return `<li><b>${escapeHtml(u.name)}</b><span class="muted">${escapeHtml(getCityById(u.c)?.name || u.c)} · ${g ? escapeHtml(g.name) : 'bez Grupy'}</span></li>`; }).join('');
    const bl = build.map(u => { const p = Math.round(getUniversityProgress(u) * 100); return `<li><b>${escapeHtml(u.name)}</b><span class="n">${p}%</span><span class="meter" role="img" aria-label="Postęp ${p}%" style="--v:${p}%"><i></i></span><small>odbiór ${formatQuarterDate(u.readyQ)} · ministerstwo ${cpMln(u.cost - u.cityPay)}, miasto ${cpMln(u.cityPay)} · utrzymanie ${cpMln(getUniversityUpkeep(u))} rocznie</small></li>`; }).join('');
    const spons = done.map(u => { const f = (u.faculties || []).filter(x => x.until > macro.quarter), mine = f.find(x => x.player);
        return `<li><b>${escapeHtml(u.name)}</b><span class="muted">${f.length} z ${UNI_RULES.faculty.slots} wydziałów</span>${mine ? `<span class="mine">${escapeHtml(mine.name)} · do ${formatQuarterDate(mine.until)}</span>` : canSponsorFaculty(u) ? `<span class="don"><span class="n">${formatZl(getFacultyCost(u), 0)}</span><span class="muted small">konto prywatne</span><button type="button" class="btn" onclick="sponsorFacultyByPlayer('${u.c}'); if (typeof renderStateWindow === 'function') renderStateWindow()">Sponsoruj</button></span>` : '<span class="muted">pełne</span>'}</li>`; }).join('');
    return `<div class="sec full cq-uni"><h4>${uiIcon('akademia', 14)}Uczelnie</h4><div class="mapbox">${typeof renderCityMapSvg === 'function' ? renderCityMapSvg('uni', null) : ''}</div>
        <div class="two"><div><h4>Uczelnie <span class="n">${done.length} z ${all} miast</span></h4><ul class="obj">${list}</ul>${bl ? `<h4>W budowie</h4><ul class="obj">${bl}</ul>` : ''}</div>
        <div><h4>Kolejka ministerstwa</h4><dl class="kv"><dt>Następna uczelnia</dt><dd>od ${formatQuarterDate(Math.max(macro.quarter, nextQ))}</dd><dt>Kandydaci</dt><dd>${cand.slice(0, 3).map(c => escapeHtml(c.name)).join(', ') || 'brak'}</dd></dl>
        <h4>Sponsoring wydziału</h4><ul class="obj">${spons}</ul>${getSciGroups().map(g => `<p class="small"><b>${escapeHtml(g.name)}</b> · ${g.sciGroup.members.length} z ${SCI_GROUP_RULES.size[1]} instytucji</p>`).join('')}</div></div></div>`;
}
/** Karta Grupy (Przegląd spółki): własność, instytucje, przychód, skutki, oferta akcji. */
function renderSciGroupBlock(stock) {
    const sg = stock?.sciGroup;
    if (!sg) return '';
    const inc = getInstituteQuarterlyIncome(), n = sg.members.length, state = Math.round((stock.stateOwnershipPct ?? 1) * 100), mine = typeof playerPortfolio === 'object' ? (playerPortfolio[stock.symbol]?.shares || 0) / Math.max(1, stock.totalShares) * 100 : 0;
    const own = [['Skarb Państwa', state, 'f-p'], ...(sg.floatQ != null ? [['giełda', 100 - state - mine, 'f-k'], ['Twój udział', mine, 'f-o']] : [])].filter(x => x[1] > 0);
    return `<section class="card cq-sg">${cpHd('akademia', 'Grupa Naukowa', `${n} z ${SCI_GROUP_RULES.size[1]} instytucji`)}<div class="efx"><span class="pill">Skarb Państwa ${state}%</span><span class="pill">${sg.floatQ != null ? 'notowana' : 'nienotowana'}</span></div>
        <ul class="obj">${sg.members.map(m => `<li><b>${escapeHtml(m.inst ? m.name : universities.find(u => u.c === m.c)?.name || m.c)}</b><span class="muted">${escapeHtml(getCityById(m.c || m.ic)?.name || '—')} · ${m.inst ? `instytut · wymiana akcji ${formatQuarterDate(m.q)}` : 'uczelnia'} · ${formatZl(inc, 0)} na kw.</span></li>`).join('')}</ul>
        <dl class="kv"><dt>Synergia</dt><dd>${formatZl(inc * n * SCI_GROUP_RULES.synergy, 0)}</dd><dt>Przychód na kw.</dt><dd>${formatZl(getSciGroupIncome(stock), 0)}</dd></dl>
        <h4>Skutki</h4><div class="efx"><span class="pill up">▲ nauka miast +${SCI_GROUP_RULES.science}</span><span class="pill up">▲ spin-offy ×1,5</span><span class="pill up">▼ koszty uczelni −5%</span></div>
        <div class="own" role="img" aria-label="Własność: ${own.map(([k, v]) => `${k} ${Math.round(v)}%`).join(', ')}">${own.map(([, v, cls]) => `<i class="${cls}" style="width:${v}%"></i>`).join('')}</div>
        <p class="note">${uiIcon(sg.floatQ != null ? 'klodka' : 'zegar', 14)}<span>${sg.floatQ != null ? `Kupno: Nepotyzm 1` : sg.offerQ != null ? `Oferta akcji: zapowiedziana ${formatQuarterDate(sg.offerQ)} · do ${Math.round(SCI_GROUP_RULES.floatMax * 100)}%` : 'Oferta akcji: brak zapowiedzi'}</span></p></section>`;
}
