// =================================================================================
// buildings_ui.js — 0.19.2d interfejs: karta miasta „Nieruchomości” (58) i „Spółki miejskie” (59), biura w karcie spółki (60).
// =================================================================================
const BLD_KIND_ICONS = { office: 'blok', campus: 'akademia', factory: 'fabryka', warehouse: 'magazyn', mall: 'koszyk', hospital: 'serce' };
const BLD_KIND_NAMES = { office: 'biurowiec · 5 miejsc', campus: 'kampus', factory: 'fabryka', warehouse: 'magazyn', mall: 'galeria', hospital: 'szpital' };
function getPlayerCompanies() { return stocks.filter(s => !s.isBankrupt && hasCityOffice(s) && isPlayerControlled(s)); }
function refreshCityCardNow(c) { if (typeof renderCityCard === 'function') renderCityCard(document.getElementById('city-content-card'), c); if (typeof displayCash === 'function') displayCash(); }
function bldSeat(x) { return x ? `<li><b>${escapeHtml(x.s.name)}</b><small>${x.o.own ? 'własność' : 'najem'} · poz. ${x.o.lv}</small></li>` : '<li class="free"><small>wolne</small></li>'; }

// --- 58: Nieruchomości ---
function renderCityRealEstateTab(c) {
    const cap = getCityCapacity(c), over = cap.used > cap.pool, free = Math.max(0, cap.free), short = getCityHousingShortage(c), q = macro.quarter;
    const home = short > 0 ? [['▼ mieszkań: mało', 'down'], [`▲ czynsze +${formatNumberPl((getCityRentIndex(c) - 1) * 100, 0)}%`, 'down'], ['▼ migracja do miasta', 'down']] : [['mieszkań: wystarczająco', '']];
    const prio = c.prio && c.prio.untilQ > q ? `<dt>Pierwszeństwo do wolnych</dt><dd>${c.prio.syms.map(s => escapeHtml(stocks.find(x => x.symbol === s)?.name || s)).join(', ')}<small>do ${formatQuarterDate(c.prio.untilQ)} · ${escapeHtml(c.prio.nm || '')}</small></dd>` : '';
    const pool = `<article class="card"><h4>${uiIcon('pula', 16)}Punkty infrastruktury</h4><div class="big${over ? ' warn' : ''}"><b>${over ? uiIcon('alert', 14) + ' ' : ''}${cityCapacityWord(cap.used, cap.pool)}</b><span class="n">${formatNumberPl(cap.used, 0)} z ${formatNumberPl(cap.pool, 0)}</span></div>
        <span class="meter${over ? ' warn' : ''}" role="img" aria-label="Punkty: ${formatNumberPl(cap.used, 0)} z ${formatNumberPl(cap.pool, 0)}" style="--v:${Math.min(100, cap.used / cap.pool * 100)}%"><i></i></span>
        <dl class="kv cq-cap">${cap.rows.filter(r => r.pts > 0).map(r => `<dt>${CITY_CAP_NAMES[r.k]}${r.k !== 'housing' && r.k !== 'plot' ? ` <span class="muted small">${formatNumberPl(r.n, 0)}</span>` : ''}</dt><dd>${formatNumberPl(r.pts, 1)}</dd>`).join('')}<dt><b>Wolne</b></dt><dd>${formatNumberPl(free, 1)}</dd>${prio}</dl>
        <div class="efx">${home.map(([t, k]) => `<span class="pill${k ? ' ' + k : ''}">${t}</span>`).join('')}</div></article>`;
    const B = getCityBuildings(c);
    const blds = `<article class="card re-b"><h4>${uiIcon('blok', 16)}Budynki</h4><ul class="list-plain bl">${B.list.map(b => `<li><span>${uiIcon(BLD_KIND_ICONS[b.k] || 'budownictwo', 16)}</span><span><b>${escapeHtml(b.nm)}</b><small>${BLD_KIND_NAMES[b.k] || b.k} · ${escapeHtml(b.owner)}</small></span><span class="n">${formatNumberPl(b.pts, 1)} pkt</span>${b.seats ? `<ul class="list-plain seats" aria-label="Miejsca: zajęte ${b.seats.length} z 5">${[0, 1, 2, 3, 4].map(i => bldSeat(b.seats[i])).join('')}</ul>` : ''}</li>`).join('')}</ul>${B.rest ? `<p class="muted small">i ${B.rest} innych</p>` : ''}</article>`;
    const mine = getPlayerCompanies(), sel = mine.length ? `<select id="re-buyer" aria-label="Spółka kupująca">${mine.map(s => `<option value="${s.symbol}">${escapeHtml(s.name)} · ${formatPLNShort(s.cash)}</option>`).join('')}</select><span class="muted small">kasa spółki</span>` : '';
    const plots = `<article class="card re-p"><h4>${uiIcon('miasto', 16)}Działki</h4>${(c.plots || []).length ? `<ul class="list-plain pl">${c.plots.map(p => { const price = getPlotOfferPrice(p), risk = p.grey ? getPlotRiskWord(getPlotDetectChance(c)) : '';
        return `<li><span><b>${escapeHtml(p.nm)}</b><small>${PLOT_RULES.kinds[p.k].name} · ${p.pts} pkt</small>${p.grey ? `<span class="pill warn">${uiIcon('szara-strefa', 12)}szara strefa · ryzyko ${risk}</span>` : ''}</span><span class="n">${p.grey ? `<s>${formatZl(p.price, 0)}</s> ` : ''}${formatZl(price, 0)}</span>${mine.length ? `<button type="button" class="btn-secondary" aria-label="Kup ${escapeHtml(p.nm)} za ${formatZl(price, 0)}" onclick="playerBuyPlot('${c.id}', '${p.id}')">Kup</button>` : ''}</li>`; }).join('')}</ul>${sel ? `<div class="don">${sel}</div>` : ''}` : '<p class="muted">brak działek w sprzedaży</p>'}</article>`;
    return `<div class="g3c cq-re">${pool}${blds}${plots}${renderCityCofinCard(c)}</div>`;
}
function renderCityCofinCard(c) {
    const f = c.cofin;
    if (!f) return (c.cofinDone || []).length ? `<article class="card"><h4>${uiIcon('budownictwo', 16)}Współfinansowanie</h4><ul class="list-plain obj">${c.cofinDone.map(x => `<li><b>${escapeHtml(x.nm)}</b><small>+${x.pts} punktów · ${formatQuarterDate(x.q)}</small></li>`).join('')}</ul></article>` : '';
    const parts = [['m', f.city, 'Miasto'], ...Object.entries(f.cos).map(([s, a]) => ['k', a, stocks.find(x => x.symbol === s)?.name || s]), ['o', getCofinLeft(f), 'wolne']].filter(x => x[1] > 0);
    const pct = v => Math.round(v / f.cost * 100), mine = getPlayerCompanies().filter(s => getStockOfficeCities(s).includes(c.id)), max = mine[0] ? getCofinMaxFor(f, mine[0]) : 0;
    return `<article class="card"><h4>${uiIcon('budownictwo', 16)}Współfinansowanie</h4><dl class="kv"><dt>Inwestycja</dt><dd>${escapeHtml(f.nm)}</dd><dt>Koszt</dt><dd>${formatZl(f.cost, 0)}<small>+${f.pts} punktów</small></dd><dt>Stan</dt><dd>${f.state === 'build' ? `budowa do ${formatQuarterDate(f.readyQ)}` : `zbiórka do ${formatQuarterDate(f.untilQ)}`}</dd></dl>
        <div class="fin" role="img" aria-label="Finansowanie: ${parts.map(p => `${p[2]} ${pct(p[1])}%`).join(', ')}">${parts.map(p => `<i class="f-${p[0]}" style="width:${pct(p[1])}%"></i>`).join('')}</div>
        <ul class="finl">${parts.map(p => `<li><i class="f-${p[0]}"></i>${escapeHtml(p[2])} ${pct(p[1])}%</li>`).join('')}</ul>
        <dl class="kv"><dt>Wolne</dt><dd>${formatZl(getCofinLeft(f), 0)}</dd><dt>Wpłacający</dt><dd>pierwszeństwo ${COFIN_RULES.prioQ} kw.<small>i opłata z obiektu</small></dd></dl>
        ${f.state === 'raise' && mine.length && max > 0 ? `<div class="don"><select id="cf-co" aria-label="Spółka wpłacająca">${mine.map(s => `<option value="${s.symbol}">${escapeHtml(s.name)}</option>`).join('')}</select><input id="cf-amt" inputmode="numeric" value="${Math.round(max)}" aria-label="Wkład spółki: ${escapeHtml(f.nm)}"><span class="muted small">kasa spółki · do 30%</span><button type="button" class="btn" onclick="playerJoinCofin('${c.id}')">Dołącz</button></div>` : ''}</article>`;
}
function playerBuyPlot(cityId, plotId) {
    const c = getCityById(cityId), s = stocks.find(x => x.symbol === document.getElementById('re-buyer')?.value);
    if (!s || !isPlayerControlled(s)) return false;
    const ok = buyCityPlot(s, c, plotId, 'player'); if (!ok && typeof showToast === 'function') showToast('Za mało gotówki w kasie spółki.', 'error');
    refreshCityCardNow(c); return !!ok;
}
function playerJoinCofin(cityId) {
    const c = getCityById(cityId), s = stocks.find(x => x.symbol === document.getElementById('cf-co')?.value), a = parseFloat(String(document.getElementById('cf-amt')?.value || '').replace(/\s/g, ''));
    if (!s || !isPlayerControlled(s)) return 0;
    const paid = joinCityCofin(s, c, a, 'player'); if (!paid && typeof showToast === 'function') showToast('Wpłata niemożliwa (limit 30% kosztu albo kasa spółki).', 'error');
    refreshCityCardNow(c); return paid;
}

// --- 59: Spółki miejskie ---
function getCityMunicipalList(c) {
    const own = municipalCompanies.filter(m => getMunicipalCityId(m) === c.id).map(m => ({ name: m.name, scope: m.scope || 'usługi komunalne', cov: Number(m.cov) || 0, rev: Number(m.budget) || 0, inc: Number(m.baseIncome) || 0,
        st: m.debutQ != null ? `debiut ${formatQuarterDate(m.debutQ)} · Giełda Brązowa` : m.bonds ? `obligacje ${formatNumberPl(m.bonds * 100, 1)}%` : 'miejska', icon: m.debutQ != null ? 'wykres' : m.bonds ? 'bank' : 'miasto' }));
    const listed = stocks.filter(s => s.isMunicipal && !s.isBankrupt && s.hq === c.id).map(s => ({ name: s.name, scope: 'usługi komunalne', cov: 2, rev: getAnnualRevenue(s), inc: 0, st: `notowana · ${exchanges[s.exchange]?.name || s.exchange} · miasto ${Math.round((Number(s.stateOwnershipPct) || 0) * 100)}%`, icon: 'wykres' }));
    return [...own, ...listed];
}
function renderCityMunicipalTab(c) {
    const list = getCityMunicipalList(c), cov = getCityCoverage(c), inc = list.reduce((t, x) => t + x.inc, 0), bonds = list.filter(x => x.st.startsWith('obligacje'));
    return `<div class="cq-mc"><div class="sum"><span>Spółki<b>${list.length}</b></span><span>Komunalne<b>${cov.municipal}%</b></span><span>Wpływ do budżetu<b>${formatZl(inc, 0)}<small>na rok</small></b></span><span>Obligacje komunalne<b>${bonds.length ? `${bonds.length}` : 'brak'}</b></span></div>
        <ul class="list-plain mc">${list.map(x => `<li>${uiIcon('budownictwo', 16)}<span><b>${escapeHtml(x.name)}</b><small>${escapeHtml(x.scope)}</small></span><span class="muted small">Komunalne +${x.cov} pp</span><span class="n">${formatZl(x.rev, 0)}<small>na rok</small></span><span class="pill">${uiIcon(x.icon, 12)}${escapeHtml(x.st)}</span></li>`).join('') || '<li class="muted">brak</li>'}</ul></div>`;
}

// --- 60: Biura w karcie spółki ---
function renderOfficeLevels(o) { return `<ol class="lv" aria-label="Poziom ${o.lv} z 5">${[1, 2, 3, 4, 5].map(i => `<li class="${i <= o.lv ? 'on' : ''}"></li>`).join('')}</ol>`; }
function renderCompanyOfficesBlock(stock, manage = false) {
    if (!stock?.offices?.length) return '';
    if (typeof unlockAcademyEntry === 'function') unlockAcademyEntry('biura');
    const cf = getStockComfort(stock), low = cf < 40, sym = stock.symbol, q = macro.quarter;
    const sc = (stock.offSc || []).filter(x => q - x.q < 8);
    const offs = stock.offices.map((o, i) => {
        const c = getCityById(o.c), L = getOfficeLevel(o), staff = Math.round(getOfficeStaff(stock, o)), seats = getOfficeSeats(o), crowd = staff > seats, bld = c && o.b ? getCityOfficeBuildings(c).find(b => b.id === o.b) : null;
        const money = o.own ? `<dt>Wartość w bilansie</dt><dd>${formatZl(o.book || 0, 0)}<small>koszty ${formatZl(getOfficeCostQ(stock, o), 0)} na kw.</small></dd>` : `<dt>Czynsz</dt><dd>${formatZl(getOfficeRentQ(stock, o), 0)} na kw.<small>${o.notice ? `wypowiedziany do ${formatQuarterDate(o.notice)}` : `wypowiedzenie ${OFFICE_RULES.noticeQ.join('–')} kw.`}</small></dd>`;
        const slots = L.slots ? `<ul class="list-plain slots" aria-label="Sloty ${(o.up || []).length} z ${L.slots}">${Array.from({ length: L.slots }, (_, k) => { const u = OFFICE_UPGRADES[(o.up || [])[k]]; return u ? `<li><b>${u.name}</b><small>${u.fx || (u.comfort ? `komfort ${u.comfort > 0 ? '+' : '−'}${Math.abs(u.comfort)}` : '')}</small></li>` : '<li class="free"><small>wolny slot</small></li>'; }).join('')}</ul>` : '';
        let acts = '';
        if (manage) {
            const ups = Object.entries(OFFICE_UPGRADES).filter(([id]) => canAddOfficeUpgrade({ ...stock, cash: Infinity }, o, id).ok);
            const r = o.lv < 5 ? canRaiseOffice(stock, o) : null;
            acts = `<div class="don">${ups.length ? `<select id="of-up-${sym}-${i}" aria-label="Ulepszenie biura">${ups.map(([id, u]) => `<option value="${id}">${u.name} · ${formatZl(getOfficeUpgradeCost(stock, o, id), 0)}</option>`).join('')}</select><button type="button" class="btn-secondary" onclick="playerOfficeAct('${sym}', ${i}, 'up')">Dodaj</button>` : ''}
                ${o.lv < 5 ? `<button type="button" class="btn-secondary"${r.ok ? '' : ' disabled'} onclick="playerOfficeAct('${sym}', ${i}, 'raise')">Podnieś do ${o.lv + 1} · ${formatZl(getOfficeRaiseCost(stock, o), 0)}</button>${r.ok ? '' : `<span class="muted small">${r.why === 'points' ? 'brak punktów w mieście' : 'za mało gotówki'}</span>`}` : ''}
                ${!o.own && o.lv >= 2 ? `<button type="button" class="btn-secondary" onclick="playerOfficeAct('${sym}', ${i}, 'buy')">Kup biuro · ${formatZl(getOfficeValue(stock, o), 0)}</button>` : ''}
                ${!o.own && !o.notice && getOfficeRole(stock, o) === 'branch' ? `<button type="button" class="btn-secondary" onclick="playerOfficeAct('${sym}', ${i}, 'notice')">Wypowiedz najem</button>` : ''}
                ${o.own && o.lv >= 2 && !o.sale ? `<button type="button" class="btn-secondary" onclick="playerOfficeAct('${sym}', ${i}, 'quick')">Sprzedaj od ręki · ${formatZl(getOfficeQuickPrice(stock, o), 0)}</button><button type="button" class="btn-secondary" onclick="playerOfficeAct('${sym}', ${i}, 'b2b')">Innej spółce · ${OFFICE_RULES.b2bQ.join('–')} kw.</button>` : o.sale ? `<span class="muted small">sprzedaż do ${formatQuarterDate(o.sale)}</span>` : ''}</div>`;
        }
        return `<section class="of" aria-labelledby="of-${sym}-${i}"><h5 id="of-${sym}-${i}">${uiIcon(o.lv >= 5 ? 'akademia' : 'blok', 14)}${escapeHtml(c?.name || o.c)} · ${getOfficeRole(stock, o) === 'hq' ? 'siedziba' : 'oddział'}${o.extra ? ` <span class="pill warn">${uiIcon('alert', 12)}zbędne po przejęciu</span>` : ''}</h5>
            <div class="lvl"><b>${L.name}</b><span class="muted small">poziom ${o.lv} z 5</span>${renderOfficeLevels(o)}</div>
            <dl class="kv"><dt>Budynek</dt><dd>${bld ? escapeHtml(bld.nm) : o.lv === 1 ? 'garaż' : 'lokal'}<small>${o.own ? 'własność' : 'najem'}</small></dd><dt>Miejsca</dt><dd class="${crowd ? 'warn' : ''}">${crowd ? uiIcon('alert', 12) + ' ' : ''}${formatNumberPl(staff, 0)} z ${Number.isFinite(seats) ? formatNumberPl(seats, 0) : '1000+'}${crowd ? '<small>zatłoczenie</small>' : ''}</dd><dt>Komfort biura</dt><dd>${getOfficeComfort(stock, o)}</dd>${money}</dl>${slots}${acts}</section>`;
    }).join('');
    const scs = sc.length ? `<h5>${uiIcon('alert', 14)}Afery biurowe<span class="n">${sc.length} w 8 kw.</span></h5><ul class="list-plain obj">${sc.map(x => `<li><b>${escapeHtml(x.t)}</b><small>${escapeHtml(getCityById(x.c)?.name || '')} · ${formatQuarterDate(x.q)} · ▼ komfort, ▼ opinia o firmie, ▼ filar S w ESG</small></li>`).join('')}</ul>` : '';
    return `<section class="hq offs" aria-labelledby="offs-${sym}"><h4 id="offs-${sym}">${uiIcon('blok', 14)}Biura</h4>
        <div class="big${low ? ' warn' : ''}"><b>Komfort pracy: ${comfortWord(cf)} ${cf}</b>${low && stock.workforce ? `<span class="muted small">polityka kadrowa: ${escapeHtml(LABOR_POLICIES[stock.workforce.policy]?.name || '')}</span>` : ''}</div>
        <span class="meter${low ? ' warn' : ''}" role="img" aria-label="Komfort pracy ${cf} z 100" style="--v:${cf}%"><i></i></span>${offs}${scs}</section>`;
}
function comfortWord(v) { return v >= 70 ? 'wysoki' : v >= 55 ? 'dobry' : v >= 40 ? 'przeciętny' : 'niski'; }
function playerOfficeAct(sym, i, act) {
    const s = stocks.find(x => x.symbol === sym), o = s?.offices?.[i];
    if (!s || !o || !isPlayerControlled(s)) return false;
    let ok = false;
    if (act === 'up') ok = addOfficeUpgrade(s, o, document.getElementById(`of-up-${sym}-${i}`)?.value);
    else if (act === 'raise') ok = raiseOfficeLevel(s, o, o.lv + 1, 'player');
    else if (act === 'buy') ok = buyOffice(s, o);
    else if (act === 'notice') ok = terminateOfficeLease(s, o);
    else if (act === 'quick') ok = sellOfficeToMarket(s, o) > 0;
    else if (act === 'b2b') ok = listOfficeForSale(s, o);
    if (!ok && typeof showToast === 'function') showToast('Nie można wykonać tej decyzji (gotówka, punkty miasta albo sloty).', 'error');
    if (typeof refreshCompanyCardAfterCity === 'function') refreshCompanyCardAfterCity();
    return ok;
}
/** M&A (60): aktywa stałe przejmowanej w cenie (wartość godziwa). */
function renderTakeoverFixedAssets(target) {
    const offs = (target?.offices || []).filter(o => o.own && o.lv >= 2), plots = target?.plots || [];
    if (!offs.length && !plots.length) return '';
    const sum = getStockFixedAssetsFair(target);
    return `<div class="fa-box"><p class="muted small">w cenie: aktywa stałe ${formatZl(sum, 0)}</p><ul class="list-plain fa">${offs.map(o => `<li><span>${uiIcon('blok', 14)}${escapeHtml(OFFICE_LEVELS[o.lv].name)}</span><span>${escapeHtml(getCityById(o.c)?.name || '')}</span><span class="n">${formatZl(getOfficeValue(target, o), 0)}</span></li>`).join('')}${plots.map(p => `<li><span>${uiIcon('miasto', 14)}${escapeHtml(p.nm)}</span><span>${escapeHtml(getCityById(p.c)?.name || '')}</span><span class="n">${formatZl(getPlotValue(p), 0)}</span></li>`).join('')}</ul></div>`;
}
