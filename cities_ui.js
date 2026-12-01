// =================================================================================
// cities_ui.js — okno „Miasta” (0.19.2a C8, makiety 47–50 i 53): mapa kraju, karta miasta, wybory samorządowe.
// Logika i stan w cities.js. Ciemny motyw, ikony SVG, kolor zawsze z ikoną albo słowem.
// =================================================================================

let cityUi = { layer: 'tags', sel: null };
const CITY_LAYERS = { tags: ['Specjalizacje', 'etykieta'], res: ['Ludność', 'klienci'], pol: ['Zanieczyszczenie', 'emisje'], life: ['Poziom życia', 'poziom-zycia'], party: ['Burmistrzowie', 'glosowanie'], mig: ['Migracja', 'osoba'], obj: ['Obiekty', 'budownictwo'] }; // 0.19.2c (54): warstwa „Obiekty”
const CITY_EXTRA_LAYERS = { uni: ['Uczelnie', 'akademia'] }; // 0.19.2c (56): warstwa mapy w Ministerstwie Nauki
const CITY_PARTY_COLORS = { market: '--blue-400', tech: '--teal-400', state: '--violet-400', people: '--green-400', social: '--rose-400', libert: '--yellow-400', green: '--orange-400', commie: '--red-400', anarch: '--ink-400' }; // bursztyn zostaje dla gracza (R4)
const CITY_EVENT_UI_ICONS = { grid: 'blackout', discovery: 'kopalnia', fair: 'firma', flood: 'alert', investment: 'magnes', epidemic: 'kryzys-pandemia', strike: 'piesc', festival: 'gwiazdka' };
const cityWordPollution = v => v < 30 ? 'niskie' : v < 50 ? 'umiarkowane' : v < 65 ? 'wysokie' : 'bardzo wysokie';
const cityWordIndex = v => v >= 70 ? 'wysoki' : v >= 55 ? 'dobry' : v >= 40 ? 'przeciętny' : 'niski';
const cityWordSat = v => v >= 70 ? 'wysokie' : v >= 55 ? 'dobre' : v >= 40 ? 'przeciętne' : 'niskie';
const cityMln = v => `${formatNumberPl((Number(v) || 0) / 1e6, 2)} mln`;

/** Ikona w SVG mapy (bez sprite'a): ścieżka z UI_ICON_PATHS w zagnieżdżonym <svg>. */
function citySvgIcon(name, x, y, size, cls = '') {
    const d = UI_ICON_PATHS[name] || SECTOR_ICON_PATHS[name];
    return d ? `<svg class="ic${cls ? ' ' + cls : ''}" x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>` : '';
}
function cityPartyName(id) { return RULING_PARTIES[id]?.name || '—'; }
function cityPartyChip(id) { return id ? `<span class="pill cq-party" style="--pc:var(${CITY_PARTY_COLORS[id] || '--ink-400'})">${uiIcon(RULING_PARTIES[id]?.icon || 'glosowanie', 12)}${escapeHtml(cityPartyName(id))}</span>` : '—'; }
function cityTagPills(c) { return `<span class="tagl">${c.tags.map(t => `<span class="pill">${uiIcon(CITY_TAGS[t][1], 12)}${CITY_TAGS[t][0]}</span>`).join('')}</span>`; }

/** Stan połączenia zamkniętego miasta: „droga z Poznania 62%”, „kolej w planie …”; bez połączenia: pusto. */
function getClosedCityLinkText(c) {
    let best = null;
    for (const l of cityLinks.filter(x => x.a === c.id || x.b === c.id)) {
        const other = getCityById(l.a === c.id ? l.b : l.a);
        for (const kind of ['road', 'rail']) {
            const st = getCityLinkState(l, kind); if (!st) continue;
            const w = { ok: 4, build: 3, tender: 2, plan: 1 }[st.st], name = kind === 'road' ? 'droga' : 'kolej';
            const text = st.st === 'ok' ? `${name} z: ${other.name}` : st.st === 'build' ? `${name} z: ${other.name} ${formatNumberPl(st.progress * 100, 0)}%` : st.st === 'tender' ? `${name} z: ${other.name}, przetarg` : `${name} w planie ${formatQuarterDate(st.q)}`;
            if (!best || w > best.w || (w === best.w && (st.progress || 0) > best.p)) best = { w, p: st.progress || 0, text };
        }
    }
    return best?.text || '';
}
function getCityLinkClass(st) { return st.st === 'ok' ? 'ok' : st.st === 'build' ? 'bud' : 'plan'; }

function getCityLayerText(c, layer) {
    if (layer === 'res') return cityMln(c.residents);
    if (layer === 'pol') { const v = Math.round(getCityPollution(c)); return `${v} · ${cityWordPollution(v)}`; }
    if (layer === 'life') { const v = Math.round(getCityLife(c)); return `${v} · ${cityWordIndex(v)}`; }
    if (layer === 'party') return cityPartyName(c.mayor?.party);
    if (layer === 'obj' && typeof getCityObjectsLayerText === 'function') return getCityObjectsLayerText(c); // 0.19.2c
    if (layer === 'uni' && typeof getCityUniLayerText === 'function') return getCityUniLayerText(c);
    return '';
}

/** Mapa kraju (makieta 47): kontur, połączenia, 19 miast, warstwa, strzałki migracji (50). */
function renderCityMapSvg(layer = cityUi.layer, sel = cityUi.sel) {
    const country = CITY_DEFS_RAW[getStartCountry()] ? getStartCountry() : 'PL', defs = Object.fromEntries(getCityDefs(country).map(d => [d.id, d])), R = [0, 15, 10.5, 7], FS = [0, 15, 13, 12];
    const P = id => defs[id];
    const seg = (a, b, off) => { const dx = b.x - a.x, dy = b.y - a.y, n = Math.hypot(dx, dy) || 1, ox = -dy / n * off, oy = dx / n * off; return `M${(a.x + ox).toFixed(1)} ${(a.y + oy).toFixed(1)}L${(b.x + ox).toFixed(1)} ${(b.y + oy).toFixed(1)}`; };
    const links = [];
    for (const l of cityLinks) { const r = getCityLinkState(l, 'road'), k = getCityLinkState(l, 'rail'); if (r) links.push([l, 'd', r]); if (k) links.push([l, 'k', k]); }
    const lk = links.map(([l, kind, st]) => { const both = links.some(x => x[0] === l && x[1] !== kind), d = seg(P(l.a), P(l.b), both ? (kind === 'd' ? -3.5 : 3.5) : 0), cls = getCityLinkClass(st);
        return `<path class="lk ${kind} is-${cls}" d="${d}"/>${kind === 'k' && cls === 'ok' ? `<path class="tie" d="${d}"/>` : ''}`; }).join('');
    const nodes = getAllCities().map(c => {
        const d = P(c.id), r = R[c.tier], why = c.open ? '' : getClosedCityLinkText(c), val = c.open ? getCityLayerText(c, layer) : (layer === 'mig' ? '' : why);
        const party = c.open && layer === 'party' ? c.mayor?.party : null, pc = party ? CITY_PARTY_COLORS[party] || '--ink-400' : null;
        const sh = c.open && layer === 'pol' ? [20, 45, 70, 100][Math.min(3, Math.floor(Math.max(0, getCityPollution(c) - 15) / 17))] : c.open && layer === 'life' ? [20, 45, 70, 100][Math.min(3, Math.max(0, Math.floor((getCityLife(c) - 25) / 15)))] : 0;
        const A = { r: [r + 6, 4, 'start'], l: [-r - 6, 4, 'end'], t: [0, -r - 22, 'middle'], b: [0, r + 15, 'middle'] }[d.lab], fs = FS[c.tier], isNew = c.open && c.openedQ > 0 && macro.quarter - c.openedQ < 4;
        const second = c.open && layer === 'tags' ? `<g class="ti" transform="translate(${A[2] === 'start' ? A[0] : A[2] === 'end' ? A[0] - c.tags.length * 17 : -c.tags.length * 8.5},${A[1] + 5})">${c.tags.map((t, i) => citySvgIcon(CITY_TAGS[t][1], i * 17, 0, 14)).join('')}</g>` : layer === 'mig' && c.open ? '' : val ? `<text class="v" x="${A[0]}" y="${A[1] + 14}" text-anchor="${A[2]}">${escapeHtml(val)}</text>` : '';
        const label = `${c.name}, ${CITY_TIER_NAMES[c.tier]}${c.open ? (layer === 'tags' ? ', ' + c.tags.map(t => CITY_TAGS[t][0]).join(', ') : val ? ', ' + (CITY_LAYERS[layer] || CITY_EXTRA_LAYERS[layer])[0].toLowerCase() + ': ' + val : '') : ', zamknięte' + (why ? ', ' + why : '')}`;
        const fill = pc ? ` style="fill:var(${pc})"` : sh ? ` style="fill:color-mix(in srgb, var(--color-text-info) ${sh}%, var(--ink-750))"` : '';
        return `<g class="cty t${c.tier}${c.open ? '' : ' off'}${c.id === sel ? ' sel' : ''}" data-city="${c.id}" tabindex="0" role="button" aria-pressed="${c.id === sel}" aria-label="${escapeHtml(label)}" transform="translate(${d.x},${d.y})">${c.id === sel ? `<circle class="ring" r="${r + 5}"/>` : ''}<circle class="pt" r="${r}"${fill}/>${pc && c.tier < 3 ? citySvgIcon(RULING_PARTIES[party]?.icon || 'glosowanie', -r * 0.62, -r * 0.62, r * 1.24, 'pi') : ''}<text class="nm" x="${A[0]}" y="${A[1]}" text-anchor="${A[2]}" font-size="${fs}">${escapeHtml(c.name)}${isNew ? ' (nowe)' : ''}</text>${second}</g>`;
    }).join('');
    const flows = layer === 'mig' ? (cityMigration.flows || []).filter(f => P(f[0]) && P(f[1])) : [];
    const fl = flows.map(([a, b, n], i) => { const p = P(a), q = P(b), dx = q.x - p.x, dy = q.y - p.y, dd = Math.hypot(dx, dy) || 1, ux = dx / dd, uy = dy / dd, sx = p.x + ux * 16, sy = p.y + uy * 16, ex = q.x - ux * 20, ey = q.y - uy * 20, B = Math.max(44, 80 - dd / 4), cx = (sx + ex) / 2 - uy * B, cy = (sy + ey) / 2 + ux * B, same = flows.slice(0, i).filter(f => f[1] === b).length, mx = (sx + ex) / 4 + cx / 2 - uy * 36, my = (sy + ey) / 4 + cy / 2 + ux * 18 + same * 20;
        return `<g class="fl" style="--w:${5 - i}"><path d="M${sx.toFixed(1)} ${sy.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" marker-end="url(#cq-arrow)"/><g class="lt" transform="translate(${mx.toFixed(1)},${my.toFixed(1)})"><rect x="-38" y="-10" width="76" height="20" rx="4"/><text y="4">${i + 1}. ${formatInt(n)}</text></g></g>`; }).join('');
    const out = (CITY_MAPS[country] || CITY_MAPS.PL).out;
    return `<svg class="map" viewBox="${CITY_MAP_VIEWBOX}" role="group" aria-label="Mapa kraju: miasta i połączenia"><defs><marker id="cq-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" class="mhp"/></marker></defs><path class="out" d="${out}"/><g class="lks${flows.length ? ' dim' : ''}">${lk}</g>${nodes}${fl}</svg>`;
}

function renderCityLegend(layer) {
    const line = (cls, extra = '') => `<svg width="26" height="10" aria-hidden="true"><path class="lk ${cls}" d="M1 5H25"/>${extra}</svg>`;
    return `<div class="lgd"><span><i class="s1"></i>Stolica</span><span><i class="s2"></i>wojewódzkie</span><span><i class="s3"></i>powiatowe</span><span><i class="s2 off"></i>zamknięte</span><span>${line('d is-ok')}droga</span><span>${line('k is-ok', '<path class="tie" d="M1 5H25"/>')}kolej</span><span>${line('d is-bud')}w budowie</span><span>${line('d is-plan')}w planie</span></div>`
        + (layer === 'tags' ? `<div class="lgd">${Object.values(CITY_TAGS).map(([n, i]) => `<span>${uiIcon(i, 14)}${n}</span>`).join('')}</div>` : '');
}

/** Lista miast zamiast mapy do 640 px (H30): wiersze według szczebla, wartość warstwy. */
function renderCityList(layer) {
    return `<ul class="clist">${[1, 2, 3].map(t => `<li><h4>${t === 1 ? 'Stolica' : t === 2 ? 'Wojewódzkie' : 'Powiatowe'}</h4><ul class="list-plain">${getAllCities().filter(c => c.tier === t).sort((a, b) => b.open - a.open || b.share - a.share).map(c => `<li><button type="button" class="ct${c.open ? '' : ' off'}" data-city="${c.id}">${uiIcon(c.open ? 'miasto' : 'klodka', 16)}<b>${escapeHtml(c.name)}</b><span class="n">${c.open ? escapeHtml(layer === 'tags' ? cityMln(c.residents) : getCityLayerText(c, layer) || cityMln(c.residents)) : 'zamknięte'}</span><small>${c.open ? c.tags.map(x => `<span>${uiIcon(CITY_TAGS[x][1], 12)}${CITY_TAGS[x][0]}</span>`).join('') : escapeHtml(getClosedCityLinkText(c) || 'bez połączenia')}</small></button></li>`).join('')}</ul></li>`).join('')}</ul>`;
}

function renderCityStats() {
    const open = getOpenCities(), inCities = open.reduce((t, c) => t + c.residents, 0);
    const next = Object.values(cities).filter(c => !c.open).map(c => ({ c, t: getClosedCityLinkText(c) })).filter(x => x.t).sort((a, b) => (/%/.test(b.t) - /%/.test(a.t)))[0];
    const st = (k, v) => `<div class="bank-ticker-item"><span>${k}</span><strong>${v}</strong></div>`;
    return `<div class="bank-ticker cq-strip">${st('Otwarte miasta', `${open.length} z ${getAllCities().length}`)}${st('W miastach', cityMln(inCities))}${st('Prowincja', cityMln(getProvinceResidents()))}${st('Najbliższe otwarcie', next ? `${escapeHtml(next.c.name)} · ${escapeHtml(next.t)}` : '—')}</div>`;
}

function renderCitySide(c, layer) {
    if (!c) return '';
    if (layer === 'mig') {
        const m = society?.migration || {}, top = getOpenCities().filter(x => x.migIn).sort((a, b) => Math.abs(b.migIn) - Math.abs(a.migIn)).slice(0, 3);
        return `<article class="sec card" aria-live="polite"><h3>Migracja w kwartale</h3><table class="w-full"><thead><tr><th scope="col">Z</th><th scope="col">Do</th><th scope="col">Osoby</th></tr></thead><tbody>${(cityMigration.flows || []).map(([a, b, n]) => `<tr><td>${escapeHtml(getCityById(a)?.name || a)}</td><td>${escapeHtml(getCityById(b)?.name || b)}</td><td class="n">${formatInt(n)}</td></tr>`).join('') || '<tr><td colspan="3" class="text-muted">brak</td></tr>'}</tbody></table>
            <dl class="kv"><dt>Z zagranicy (saldo kraju)</dt><dd>${Number(m.lastPeople) > 0 ? '▲' : Number(m.lastPeople) < 0 ? '▼' : ''} ${formatInt(Math.abs(Number(m.lastPeople) || 0))}</dd>${top.map(x => `<dt>${escapeHtml(x.name)}</dt><dd>${x.migIn > 0 ? '▲' : '▼'} ${formatInt(Math.abs(x.migIn))}</dd>`).join('')}</dl></article>`;
    }
    const head = `<h3>${escapeHtml(c.name)}</h3><span class="muted">${CITY_TIER_NAMES[c.tier]}${c.open ? '' : ' · zamknięte'}</span>${cityTagPills(c)}`;
    if (!c.open) return `<article class="sec card" aria-live="polite">${head}<dl class="kv"><dt>Połączenie</dt><dd>${escapeHtml(getClosedCityLinkText(c) || 'brak')}</dd></dl><p class="muted">Plan Ministerstwa Infrastruktury</p></article>`;
    const life = Math.round(getCityLife(c)), pol = Math.round(getCityPollution(c));
    return `<article class="sec card" aria-live="polite">${head}<dl class="kv"><dt>${uiIcon('klienci', 14)}Mieszkańcy</dt><dd>${cityMln(c.residents)}</dd><dt>${uiIcon('poziom-zycia', 14)}Poziom życia</dt><dd>${life} · ${cityWordIndex(life)}</dd><dt>${uiIcon('emisje', 14)}Zanieczyszczenie</dt><dd>${pol} · ${cityWordPollution(pol)}</dd><dt>${uiIcon('osoba', 14)}Burmistrz</dt><dd>${escapeHtml(c.mayor?.name || '—')}</dd></dl>${cityPartyChip(c.mayor?.party)}
        <button type="button" class="btn-primary" data-card="${c.id}">Karta miasta</button></article>`;
}

/** Zakładka „Mapa” (47, 50). Przerysowanie tylko po zmianie stanu; fokus wraca na to samo miasto. */
function renderCityMapTab(el) {
    if (!el) return;
    const layer = cityUi.layer, c = getCityById(cityUi.sel) || city, sig = [macro.quarter, layer, c.id, getOpenCities().length, cityLinks.filter(l => l.road || l.rail).length].join('|');
    if (el.dataset.sig === sig) return;
    const focus = document.activeElement?.closest?.('#city-content-main [data-city], #city-content-main [data-layer]');
    const fKey = focus ? (focus.dataset.city ? 'city:' + focus.dataset.city : 'layer:' + focus.dataset.layer) : null;
    el.dataset.sig = sig;
    el.innerHTML = `${renderCityStats()}<div class="lay" role="group" aria-label="Warstwa mapy">${Object.entries(CITY_LAYERS).map(([id, [n, i]]) => `<button type="button" data-layer="${id}" aria-pressed="${id === layer}">${uiIcon(i, 14)}${n}</button>`).join('')}</div>
        <div class="mgrid"><div><div class="mapbox">${renderCityMapSvg(layer, c.id)}</div>${renderCityList(layer)}${renderCityLegend(layer)}</div><aside class="side">${renderCitySide(c, layer)}</aside></div>`;
    if (fKey) el.querySelector(fKey.startsWith('city:') ? `.map [data-city="${fKey.slice(5)}"]` : `[data-layer="${fKey.slice(6)}"]`)?.focus();
}

function selectCity(id, openCard = false) {
    cityUi.sel = id;
    if (openCard) { switchCityTab('card'); return; }
    renderCityMapTab(document.getElementById('city-content-main'));
}
function bindCityWindow(el) {
    if (!el || el.dataset.bound) return;
    el.dataset.bound = '1';
    el.addEventListener('click', e => {
        const card = e.target.closest('[data-card]'); if (card) { selectCity(card.dataset.card, true); return; }
        const lay = e.target.closest('[data-layer]'); if (lay) { cityUi.layer = lay.dataset.layer; renderCityMapTab(el); return; }
        const c = e.target.closest('[data-city]'); if (c) selectCity(c.dataset.city, c.classList.contains('ct'));
    });
    el.addEventListener('keydown', e => { const c = e.target.closest?.('g[data-city]'); if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); selectCity(c.dataset.city); } });
}

// --- Karta miasta (48, 50) ---
function renderCityFactorRows(c) {
    const f = getCityLifeFactors(c), k = getCityLifeTable().country?.f || {}, names = { consumption: 'Konsumpcja', health: 'Zdrowie', safety: 'Bezpieczeństwo', education: 'Edukacja', information: 'Informacja' };
    return `<ul class="list-plain cq-fx">${LIFE_FACTOR_IDS.map(id => { const v = clampValue(Number(f?.[id]) || 0, 0, 100), m = clampValue(Number(k[id]) || 0, 0, 100); return `<li><span>${names[id]}</span><span class="meter" role="img" aria-label="${names[id]}: ${Math.round(v)}, kraj ${Math.round(m)}" style="--v:${v}%;--mark:${m}%"><i></i><b></b></span><span class="n">${Math.round(v)}</span></li>`; }).join('')}</ul>`;
}
/** W1: 6 klas miasta z kreską kraju (makieta 48). */
function renderCityClassRows(c) {
    const v = getCityClassShares(c), k = getCountryClassShares(), ks = k.reduce((a, b) => a + b, 0) || 1;
    return `<ul class="list-plain cq-fx cq-cls">${SOCIETY_CLASSES.map((x, i) => { const p = v[i] * 100, m = k[i] / ks * 100; return `<li><span>${x.name}</span><span class="meter" role="img" aria-label="${x.name}: ${formatNumberPl(p, 1)}%, kraj ${formatNumberPl(m, 1)}%" style="--v:${Math.min(100, p / 40 * 100)}%;--mark:${Math.min(100, m / 40 * 100)}%"><i></i><b></b></span><span class="n">${formatNumberPl(p, 1)}%</span></li>`; }).join('')}</ul>`;
}
function renderCityEventsList(c) {
    const now = macro.quarter, list = [...(c.events || [])].reverse().slice(0, 3).sort((a, b) => (b.q === c.lastEventQ && c.eventAdj?.untilQ > now) - (a.q === c.lastEventQ && c.eventAdj?.untilQ > now));
    if (!list.length) return '<p class="muted">brak</p>';
    return `<ul class="list-plain evc">${list.map(x => { const e = CITY_EVENTS[x.id] || {}, good = (e.sat || 0) > 0, live = x.q === c.lastEventQ && c.eventAdj?.untilQ > now;
        const fx = [e.budget ? `${e.budget > 0 ? '▲' : '▼'} budżet ${formatNumberPl(Math.abs(e.budget) * 100, 0)}%` : '', e.sat ? `${e.sat > 0 ? '▲' : '▼'} zadowolenie ${Math.abs(e.sat)}` : '', e.residents ? `▼ mieszkańcy ${formatNumberPl(Math.abs(e.residents) * 100, 1)}%` : '', e.tag ? `▲ ${CITY_TAGS[e.tag][0]}` : ''].filter(Boolean);
        return `<li class="${good ? 'good' : 'bad'}">${uiIcon(CITY_EVENT_UI_ICONS[x.id] || e.icon || 'alert', 16)}<b>${escapeHtml(e.name || x.id)}</b><span class="muted">${formatQuarterDate(x.q)}${live ? ` · do ${formatQuarterDate(c.eventAdj.untilQ)}` : ''}</span><span class="fx">${fx.map(t => `<span class="pill">${t}</span>`).join('')}</span></li>`; }).join('')}</ul>`;
}
function getCityProjects(c) {
    const id = c.id, list = [];
    for (const t of activeTenders.filter(t => t.cityId === id && t.status === 'open')) list.push({ name: t.buildingType?.name || 'inwestycja', who: 'przetarg', p: null });
    for (const p of (typeof constructionProjects !== 'undefined' ? constructionProjects : []).filter(p => p.tender?.cityId === id && p.status !== 'completed' && p.status !== 'cancelled')) list.push({ name: p.tender?.buildingType?.name || 'budowa', who: p.builder?.name || '—', p: Number(p.progress) || 0 });
    return list;
}
function renderCityCard(el, c) {
    if (!el) return;
    if (!c.open) { el.innerHTML = `<header class="cq-ch"><button type="button" class="btn-ghost" onclick="switchCityTab('main')">${uiIcon('cofnij', 14)}Mapa</button><h3>${escapeHtml(c.name)}</h3><span class="muted">${CITY_TIER_NAMES[c.tier]} · zamknięte</span>${cityTagPills(c)}</header><section class="sec"><dl class="kv"><dt>Połączenie</dt><dd>${escapeHtml(getClosedCityLinkText(c) || 'brak')}</dd></dl></section>`; return; }
    const sub = `<div class="cq-sub" role="tablist" aria-label="Karta miasta">${[['overview', 'Przegląd'], ['economy', 'Gospodarka'], ['projects', 'Projekty'], ['estate', 'Nieruchomości'], ['municipal', 'Spółki miejskie']].map(([k, n]) => `<button type="button" role="tab" aria-selected="${(cityUi.sub || 'overview') === k}" onclick="cityUi.sub='${k}'; renderCityCard(document.getElementById('city-content-card'), getCityById('${c.id}'))">${n}</button>`).join('')}</div>`; // 0.19.2b: makieta 52
    const head = `<header class="cq-ch"><button type="button" class="btn-ghost" onclick="switchCityTab('main')">${uiIcon('cofnij', 14)}Mapa</button><h3>${escapeHtml(c.name)}</h3><span class="muted">${CITY_TIER_NAMES[c.tier]}</span>${cityTagPills(c)}</header>`;
    if (cityUi.sub === 'economy') { el.innerHTML = head + sub + renderCityEconomy(c); return; }
    if (cityUi.sub === 'projects' && typeof renderCityProjectsTab === 'function') { el.innerHTML = head + sub + renderCityProjectsTab(c); return; } // 0.19.2c (54)
    if (cityUi.sub === 'estate' && typeof renderCityRealEstateTab === 'function') { el.innerHTML = head + sub + renderCityRealEstateTab(c); return; } // 0.19.2d (58)
    if (cityUi.sub === 'municipal' && typeof renderCityMunicipalTab === 'function') { el.innerHTML = head + sub + renderCityMunicipalTab(c); return; } // 0.19.2d (59)
    const sat = Math.round(getCitySatisfaction(c)), life = Math.round(getCityLife(c)), pol = Math.round(getCityPollution(c)), sec = Math.round(getCitySecurity(c)), infra = Math.round(getCityInfra(c)), y = c.lastYear || {};
    const favor = Number(c.favorUntilQ) > macro.quarter ? `przychylne do ${formatQuarterDate(c.favorUntilQ)}` : 'neutralne', capital = c === city;
    const st = (k, v, cls = '') => `<div class="bank-ticker-item${cls}"><span>${k}</span><strong>${v}</strong></div>`;
    const pol2 = (c.mayor.policies || []).map(p => `<li>${uiIcon(CITY_POLICY_META[p]?.icon || 'miasto', 14)}<b>${escapeHtml(MAYOR_POLICIES[p]?.label || p)}</b><span class="muted">${escapeHtml(p === 'municipal' && !getCityMunicipalCount(c) ? '—' : CITY_POLICY_META[p]?.effect || '')}</span></li>`).join(''); // 0.19.2b W2: miasto bez spółek miejskich — bez skutku
    const proj = getCityProjects(c);
    const income = (Number(y.citizen) || 0) + (Number(y.corp) || 0) + (Number(y.grant) || 0);
    el.innerHTML = `${head}${sub}
        <div class="bank-ticker cq-strip">${st('Mieszkańcy', cityMln(c.residents))}${st('Zadowolenie', `${sat} · ${cityWordSat(sat)}`)}${st('Budżet', formatPLNShort(c.budget))}${st('Podatek miejski', `${formatNumberPl(getCityTaxRate(c) * 100, 2)}%`)}${st('Twój wkład', formatZl(c.playerDonatedAmount || 0, 0), ' cq-mine')}${st('Przychylność', favor)}</div>
        <div class="g2c">
        <section class="sec"><h4>${uiIcon('poziom-zycia', 14)}Poziom życia: ${life} · ${cityWordIndex(life)}</h4>${renderCityFactorRows(c)}</section>
        <section class="sec"><h4>${uiIcon('klienci', 14)}Mieszkańcy<span class="muted">w kwartale ${(c.moveQ || 0) >= 0 ? '▲ +' : '▼ −'}${formatInt(Math.abs(c.moveQ || 0))}</span></h4>${renderCityClassRows(c)}</section>
        <section class="sec"><h4>${uiIcon('panstwo', 14)}Ratusz</h4><dl class="kv"><dt>Burmistrz</dt><dd>${escapeHtml(c.mayor.name)}</dd><dt>Partia</dt><dd>${cityPartyChip(c.mayor.party)}</dd><dt>Poparcie</dt><dd>${formatNumberPl(c.mayor.support || 0, 0)}%</dd><dt>Wybory samorządowe</dt><dd>${Number.isFinite(localElection?.nextQ) ? formatQuarterDate(localElection.nextQ) : '—'}</dd></dl><ul class="list-plain po" aria-label="Polityki miasta">${pol2}</ul></section>
        <section class="sec"><h4>${uiIcon('budownictwo', 14)}Infrastruktura: ${infra} · ${cityWordIndex(infra)}</h4><span class="meter" role="img" aria-label="Infrastruktura ${infra} ze 100" style="--v:${infra}%"><i></i></span><dl class="kv"><dt>Budżet MI w mieście (kwartał)</dt><dd>${formatZl(c.miAlloc || 0, 0)}</dd></dl></section>
        <section class="sec"><h4>${uiIcon('emisje', 14)}Środowisko i bezpieczeństwo</h4><dl class="kv"><dt>Zanieczyszczenie</dt><dd>${pol} · ${cityWordPollution(pol)}</dd><dt>Bezpieczeństwo</dt><dd>${sec} · ${cityWordIndex(sec)}</dd><dt>Policja w mieście</dt><dd>poziom ${getCityPoliceLevel(c)}</dd>${c.tags.filter(t => t !== 'uni' || c.uni).map(t => `<dt>${uiIcon(CITY_TAGS[t][1], 14)}${CITY_TAGS[t][2][0]}</dt><dd>${CITY_TAGS[t][2][1]}</dd>`).join('')}</dl></section>
        <section class="sec"><h4>${uiIcon('moneta', 14)}Budżet miasta (ostatni rok)</h4><dl class="kv"><dt>Podatki mieszkańców</dt><dd>${formatPLNShort(y.citizen || 0)}</dd><dt>Podatek od spółek</dt><dd>${formatPLNShort(y.corp || 0)}</dd><dt>Dotacje</dt><dd>${formatPLNShort(y.grant || 0)}</dd><dt>Wydatki</dt><dd>${formatPLNShort(y.exp || 0)}</dd><dt>Saldo</dt><dd>${formatPLNShort(income - (Number(y.exp) || 0))}</dd></dl></section>
        <section class="sec"><h4>${uiIcon('budownictwo', 14)}Projekty w mieście</h4>${proj.length ? `<ul class="list-plain prj">${proj.map(p => `<li><b>${escapeHtml(p.name)}</b><span class="muted">${escapeHtml(p.who)}</span>${p.p == null ? '' : `<span class="meter" role="img" aria-label="Postęp ${Math.round(p.p * 100)}%" style="--v:${p.p * 100}%"><i></i></span>`}</li>`).join('')}</ul>` : '<p class="muted">brak</p>'}</section>
        <section class="sec cq-mine"><h4>${uiIcon('serce', 14)}Twój wkład</h4><dl class="kv"><dt>Darowizny</dt><dd>${formatZl(c.playerDonatedAmount || 0, 0)}</dd><dt>Przychylność</dt><dd>${favor}</dd></dl>
            <div class="bank-card-form"><input type="text" inputmode="numeric" id="cq-donate-${c.id}" value="1000" aria-label="Kwota darowizny dla miasta ${escapeHtml(c.name)} z konta prywatnego"><button type="button" class="btn-primary" onclick="donateToCity(parseFloat(document.getElementById('cq-donate-${c.id}').value), '${c.id}')">Przekaż</button><span class="muted">konto prywatne</span></div></section>
        ${capital ? `<section class="sec"><h4>${uiIcon('miasto', 14)}Stolica</h4><div class="acts"><button type="button" class="btn-secondary" onclick="switchCityTab('ppp')">Projekty PPP i obligacje komunalne</button><button type="button" class="btn-secondary" onclick="switchCityTab('municipal')">Spółki miejskie</button><button type="button" class="btn-secondary" onclick="switchCityTab('private')">Firmy prywatne</button><button type="button" class="btn-secondary" onclick="switchCityTab('airport')">Lotnisko</button></div><dl class="kv"><dt>Festyn</dt><dd>${festival?.isActive ? 'trwa' : nextFestivalCountdown > 0 ? 'za ' + Math.ceil(nextFestivalCountdown / 60000) + ' min' : 'wkrótce'}</dd><dt>Obligacje komunalne i wydarzenia</dt><dd>${city.playerHasUnlocked ? 'odblokowane' : `od ${formatZl(CITY_UNLOCK_DONATION, 0)} wkładu`}</dd></dl></section>` : ''}
        <section class="sec"><h4>${uiIcon('news', 14)}Wydarzenia</h4>${renderCityEventsList(c)}</section>
        </div>`;
}

// --- Wybory samorządowe (49) ---
function isLocalElectionTabVisible() { return !!(localElection?.campaign || (localElection?.last && macro.quarter - localElection.last.q <= 1)); }
function getCandidateShares(list) { const s = list.map(x => Math.max(1, getCandidateScore(x))), t = s.reduce((a, b) => a + b, 0) || 1; return s.map(v => v / t * 100); }
function renderLocalElectionTab(el) {
    if (!el) return;
    const k = localElection?.campaign, last = localElection?.last;
    if (k) {
        const room = getLocalCampaignRoom(), used = k.limit > 0 ? k.spent / k.limit * 100 : 100, blocked = room <= 0;
        const rows = getOpenCities().filter(c => k.cities[c.id]).sort((a, b) => a.tier - b.tier || b.share - a.share).map(c => {
            const list = k.cities[c.id], sh = getCandidateShares(list), order = list.map((x, i) => [x, sh[i]]).sort((a, b) => b[1] - a[1]), mine = list.reduce((t, x) => t + x.playerDonations, 0);
            return `<details class="sec el-row"><summary><b>${escapeHtml(c.name)}</b> <span class="muted">${CITY_TIER_NAMES[c.tier]}</span> ${order.slice(0, 2).map(([x, v]) => `${cityPartyChip(x.party)} ${formatNumberPl(v, 0)}%`).join(' ')}${mine ? ` <span class="pill cq-mine">${uiIcon('serce', 12)}${formatZl(mine, 0)}</span>` : ''}</summary>
                ${order.map(([x, v]) => `<article class="cq-cand"><b>${escapeHtml(x.name)}</b>${cityPartyChip(x.party)}${x.incumbent ? '<span class="pill">urzędujący</span>' : ''}<span class="meter" role="img" aria-label="Poparcie ${formatNumberPl(v, 0)}%" style="--v:${v}%"><i></i></span><span class="n">${formatNumberPl(v, 0)}%</span>
                    <span class="muted">${x.policies.map(p => escapeHtml(MAYOR_POLICIES[p]?.label || p)).join(' · ')}</span><span class="cq-mine">${formatZl(x.playerDonations, 0)}</span>
                    <span class="bank-card-form"><input type="text" inputmode="numeric" id="cq-el-${x.id}" value="${Math.min(1000, room)}" aria-label="Wsparcie dla: ${escapeHtml(x.name)}, konto prywatne"${blocked ? ' disabled aria-describedby="cq-el-limit"' : ''}><button type="button" onclick="donateToLocalCandidate('${c.id}', '${x.id}', parseFloat(document.getElementById('cq-el-${x.id}').value)); document.getElementById('city-content-election').dataset.sig = ''; renderLocalElectionTab(document.getElementById('city-content-election'));"${blocked ? ' disabled aria-describedby="cq-el-limit"' : ''}>Wesprzyj</button></span></article>`).join('')}</details>`;
        }).join('');
        el.innerHTML = `<div class="sec camp"><dl class="kv"><dt>Głosowanie</dt><dd>${formatQuarterDate(k.electQ)}</dd><dt>Twoje wsparcie, konto prywatne</dt><dd>${formatZl(k.spent, 0)} z ${formatZl(k.limit, 0)}</dd></dl><span class="meter cq-amber" role="img" aria-label="Wykorzystany limit ${formatNumberPl(used, 0)}%" style="--v:${clampValue(used, 0, 100)}%"><i></i></span>${blocked ? '<p class="note warn" id="cq-el-limit">' + uiIcon('alert', 14) + 'Limit wyczerpany</p>' : ''}</div>${rows}`;
        return;
    }
    if (!last) { el.innerHTML = '<p class="muted">brak</p>'; return; }
    const wins = Object.entries(last.wins).sort((a, b) => b[1] - a[1]), n = Object.keys(last.results).length, fav = getAllCities().filter(c => Number(c.favorUntilQ) > macro.quarter);
    el.innerHTML = `<div class="g2c"><section class="sec"><h4>${uiIcon('glosowanie', 14)}Wyniki: miasta według partii</h4><ul class="list-plain sum">${wins.map(([p, v]) => `<li>${cityPartyChip(p)}<span class="meter" role="img" aria-label="${v} z ${n} miast" style="--v:${v / n * 100}%"><i></i></span><span class="n">${v}</span></li>`).join('')}</ul></section>
        <section class="sec"><h4>${uiIcon('panstwo', 14)}Sondaż przed Sejmem</h4><dl class="kv"><dt>Najwięcej miast</dt><dd>${escapeHtml(cityPartyName(wins[0]?.[0]))}</dd><dt>Premia</dt><dd>${localElection.bonus ? `+${LOCAL_ELECTION_RULES.sejmBonus} pp: ${escapeHtml(cityPartyName(localElection.bonus))}` : 'brak'}</dd><dt>Przychylne miasta</dt><dd>${fav.length ? fav.map(c => escapeHtml(c.name)).join(', ') : 'brak'}</dd></dl></section></div>
        <div class="mapbox">${renderCityMapSvg('party', null)}</div>
        <table class="w-full cq-res"><thead><tr><th scope="col">Miasto</th><th scope="col">Burmistrz</th><th scope="col">Partia</th><th scope="col">Polityki</th><th scope="col">Wynik</th></tr></thead><tbody>${Object.entries(last.results).map(([id, r]) => { const c = getCityById(id); return `<tr><th scope="row">${escapeHtml(c?.name || id)}</th><td>${escapeHtml(r.name)}</td><td>${cityPartyChip(r.party)}</td><td>${(c?.mayor?.policies || []).map(p => escapeHtml(MAYOR_POLICIES[p]?.label || p)).join(', ')}</td><td class="n">${r.shares[0]?.[1] ?? '—'}%</td></tr>`; }).join('')}</tbody></table>`;
}

/** Okno „Miasta”: zakładki Mapa, Karta miasta i (w kampanii i kwartał po wyborach) Wybory samorządowe (H30). */
function renderCitiesWindow() {
    const main = document.getElementById('city-content-main'), card = document.getElementById('city-content-card'), elect = document.getElementById('city-content-election'), btn = document.getElementById('tab-btn-city-election'), evs = document.getElementById('city-content-events');
    if (evs && evs.style.display !== 'none' && !evs.contains(document.activeElement) && typeof renderCityEventsTab === 'function') { const s = [macro.quarter, bigEvent?.phase, bigEvent?.bonds?.length, bigEvent?.lobbyQ, cityFests.length].join('|'); if (evs.dataset.sig !== s) { evs.dataset.sig = s; renderCityEventsTab(evs); } } // 0.19.2c (55)
    bindCityWindow(main); bindCityWindow(card);
    if (btn) btn.style.display = isLocalElectionTabVisible() ? '' : 'none';
    if (main && main.style.display !== 'none') renderCityMapTab(main);
    const c = getCityById(cityUi.sel) || city, sigC = [macro.quarter, c.id, c.open, Math.round(c.budget), c.playerDonatedAmount, c.lastEventQ].join('|'), sigE = [macro.quarter, localElection?.campaign?.spent, localElection?.last?.q].join('|');
    if (card && card.style.display !== 'none' && !card.contains(document.activeElement) && card.dataset.sig !== sigC) { card.dataset.sig = sigC; renderCityCard(card, c); } // przerysowanie tylko po zmianie
    if (elect && elect.style.display !== 'none' && !elect.contains(document.activeElement) && elect.dataset.sig !== sigE) { elect.dataset.sig = sigE; renderLocalElectionTab(elect); }
}

// --- Mapa szlaków (16 → 53): tabela miast kraju startowego ---
function renderHomeCityTable() {
    if (typeof getAllCities !== 'function' || !city.id) return '';
    const list = getAllCities().sort((a, b) => b.open - a.open || a.tier - b.tier || b.share - a.share);
    return `<div class="cq-home"><div class="cq-home-hd"><b>${getOpenCities().length} z ${list.length} miast</b><button type="button" class="btn-secondary btn-sm" onclick="openCityInvestmentModal()">${uiIcon('kraj', 14)}Mapa kraju</button></div>
        <table class="w-full"><thead><tr><th scope="col">Miasto</th><th scope="col">Specjalizacje</th><th scope="col">Mieszkańcy</th></tr></thead><tbody>${list.map(c => `<tr class="${c.open ? '' : 'off'}" onclick="openCityInvestmentModal(); selectCity('${c.id}', true)"><th scope="row">${escapeHtml(c.name)}</th><td>${c.tags.map(t => `<span class="pill">${uiIcon(CITY_TAGS[t][1], 12)}${CITY_TAGS[t][0]}</span>`).join(' ')}</td><td class="n">${c.open ? cityMln(c.residents) : 'zamknięte'}</td></tr>`).join('')}</tbody></table></div>`;
}

/** Plan i projekty MI: „Droga Warszawa – Łódź, otwiera Łódź” (makieta 53). */
function getInfraItemLabel(p) {
    const t = INFRA_TYPES[p.type]; if (!t) return p.type;
    if (!t.link || !Array.isArray(p.link)) return t.name;
    const [a, b] = p.link.map(getCityById), closed = [a, b].find(x => x && !x.open);
    return `${t.link && p.type === 'rail_link' ? 'Kolej' : 'Droga'} ${a?.name || p.link[0]} – ${b?.name || p.link[1]}${closed ? `, otwiera ${closed.name}` : ''}`;
}
/** Karta MI: utrzymanie w miastach (30% utrzymania, H8): 3 największe, pozostałe, razem. */
function renderCityUpkeepKv() {
    if (typeof getOpenCities !== 'function' || !city.id) return '';
    const list = getOpenCities().map(c => [c.name, Number(c.miAlloc) || 0]).sort((a, b) => b[1] - a[1]), rest = list.slice(3).reduce((t, x) => t + x[1], 0), total = list.reduce((t, x) => t + x[1], 0);
    return `<h4>Utrzymanie w miastach</h4><dl class="kv">${list.slice(0, 3).map(([n, v]) => `<dt>${escapeHtml(n)}</dt><dd>${formatZl(v, 0)}</dd>`).join('')}<dt>Pozostałe miasta</dt><dd>${formatZl(rest, 0)}</dd><dt>Razem w miastach</dt><dd>${formatZl(total, 0)}</dd></dl>`;
}
/** Komórka dekady „Wkład w Miasto”: suma darowizn (bursztyn), liczba miast, największy wkład, wygrani burmistrzowie (H25). */
function renderDecadeCityCell(d) {
    return `<b class="n cq-mine">${formatZl(d.sum, 0)}</b> w ${d.n} ${d.n === 1 ? 'mieście' : 'miastach'}; najwięcej: ${escapeHtml(d.top || '—')}${d.backed ? `; wsparci burmistrzowie: ${d.won} z ${d.backed}` : ''}`;
}

// =================================================================================
// 0.19.2b G8: siedziba i oddziały w karcie spółki (makieta 51), Gospodarka w karcie miasta (makieta 52)
// =================================================================================
function cityCapacityWord(used, pool) { return used > pool ? 'ponad pojemność' : used / pool >= 0.85 ? 'mało miejsca' : used / pool >= 0.6 ? 'średnio' : 'dużo miejsca'; }
function cityCoverageWord(v) { return v >= 95 ? 'pełne' : v >= 80 ? 'dobre' : v >= 60 ? 'braki' : 'duże braki'; }
function renderCityCapCell(c) {
    const used = Number(c.capUsed) || 0, pool = Number(c.capPool) || 1, over = used > pool, w = cityCapacityWord(used, pool), n = `${formatNumberPl(used, 0)} z ${formatNumberPl(pool, 0)}`;
    return `<div class="cap${over ? ' over' : ''}"><span><span>${over ? uiIcon('alert', 12) + ' ' : ''}${w}</span><span class="n">${n}</span></span><span class="meter${over ? ' warn' : ''}" role="img" aria-label="Pojemność ${escapeHtml(c.name)}: zajęte ${n} punktów, ${w}" style="--v:${Math.min(100, used / pool * 100)}%"><i></i></span></div>`;
}
/** Skutki tagów miasta dla sektora spółki: [tag, tekst, liczba] (makieta 51: tylko tagi dotyczące sektora). */
function getCityTagEffectsForStock(stock, c) {
    const sec = stock.sector || [], out = [];
    for (const t of c.tags || []) {
        const e = CITY_TAG_EFFECTS[t] || {}, label = CITY_TAGS[t]?.[2] || ['', ''];
        const hit = sec.some(s => e.cost?.[s] || e.growth?.[s] || e.hqWeight?.[s] || (e.freight && (typeof FREIGHT_SECTOR_COST === 'object' && FREIGHT_SECTOR_COST[s])) || (e.power && (typeof POWER_INPUTS === 'object' && POWER_INPUTS[s])));
        if (t === 'uni' && !c.uni) continue;
        if (t === 'spa' && !cityAllowsEmitter(c, stock)) out.push([t, 'Kurort: brudny przemysł', 'zakaz']);
        else if (hit) out.push([t, label[0], label[1]]);
    }
    return out;
}
function renderCityEffectPills(list) { return list.length ? list.map(([t, txt, v]) => `<span class="pill${v === 'zakaz' ? ' warn' : ' up'}">${uiIcon(CITY_TAGS[t][1], 12)}${escapeHtml(txt)} ${escapeHtml(v)}</span>`).join('') : '<span class="muted">—</span>'; }
/** Przychody i utrzymanie oddziałów: przy dobrych relacjach z prezesem albo z umiejętnością Analityka finansowego (poziom 2); w Zarządzaniu (kontrola funduszu) zawsze. */
function canSeeBranchMoney(stock, manage = false) {
    if (manage) return true;
    const rep = Number(stock.reputation?.player);
    return (Number.isFinite(rep) && rep >= REPUTATION_LEVELS.POSITIVE) || getSkillLevel('financialAnalyst') >= 2;
}
function renderStockHqKicker(stock) { const c = getStockHqCity(stock); return c ? ` · <span class="cc-hq">${uiIcon('miasto', 14)}${escapeHtml(c.name)}</span>` : ''; }
const CITY_INV_ICONS = { factory: 'fabryka', warehouse: 'magazyn', mall: 'koszyk', hospital: 'sektor-medycyna' };
const CITY_OFFICE_INV_IDS = ['office_building', 'new_branch']; // 0.19.2b (poprawka 51 (4)): w oddziale „Dodatkowe biuro”; w 0.19.2d podniesienie poziomu biura (BD1)
function cityInvName(x, cityId, stock) { return CITY_OFFICE_INV_IDS.includes(x.id) && cityId !== stock.hq ? 'Dodatkowe biuro' : x.name; }
function getStockCityInvestments(stock, cityId) {
    const list = [];
    for (const x of stock.operatingInvestments || []) if ((x.city || stock.hq) === cityId) list.push([CITY_OFFICE_INV_IDS.includes(x.id) ? 'blok' : CITY_INV_ICONS[CITY_BUILDING_OF[x.id]] || 'wzrost', cityInvName(x, cityId, stock), x.lifeQuarters ? `do ${formatQuarterDate(macro.quarter + Math.max(0, x.lifeQuarters - x.quarters))}` : '']);
    for (const x of stock.activeInvestments || []) if ((x.city || stock.hq) === cityId) list.push([CITY_OFFICE_INV_IDS.includes(x.id) ? 'blok' : CITY_INV_ICONS[CITY_BUILDING_OF[x.id]] || 'budownictwo', cityInvName(x, cityId, stock), 'w budowie']);
    return list;
}

/** Blok „Siedziba i oddziały” (Przegląd: manage = false; Zarządzanie spółki pod kontrolą funduszu: manage = true). */
function renderCompanyHqBlock(stock, manage = false) {
    if (!stock?.hq || stock.kind || stock.assetType) return '';
    const hq = getStockHqCity(stock); if (!hq) return '';
    const br = stock.branches || [], lim = getBranchLimit(stock), money = canSeeBranchMoney(stock, manage), lock = `<span class="n">${uiIcon('klodka', 12)}<span class="sr-only">ukryte</span></span>`;
    const fx = getCityTagEffectsForStock(stock, hq).filter(x => x[2] !== 'zakaz');
    const daughters = stocks.filter(s => s.isSubsidiaryOf === stock.symbol && !s.isBankrupt);
    const rows = br.map(b => { const c = getCityById(b.c); if (!c) return ''; const d = daughters.find(s => s.hq === b.c), inv = manage ? getStockCityInvestments(stock, b.c) : null;
        return `<li><span class="cty-n"><b>${escapeHtml(c.name)}</b>${d ? `<small>także siedziba córki: ${escapeHtml(d.name)}</small>` : ''}</span><span class="eff">${renderCityEffectPills(getCityTagEffectsForStock(stock, c).filter(x => x[2] !== 'zakaz'))}</span>${money ? `<span class="n">+${formatZl(getBranchRevenue(stock, b), 0)}<small>na kw.</small></span><span class="n">${formatZl(getBranchUpkeepOne(stock, b), 0)}<small>na kw. · od ${formatQuarterDate(b.q)}</small></span>` : lock + lock}${inv ? `<ul class="inv" aria-label="Inwestycje w oddziale ${escapeHtml(c.name)}">${inv.length ? inv.map(([i, n, st]) => `<li>${uiIcon(i, 12)}${escapeHtml(n)}${st ? `<small>${st}</small>` : ''}</li>`).join('') : '<li class="muted">brak inwestycji</li>'}</ul>` : ''}</li>`; }).join('');
    const cons = (stock.consolid || []).map(k => { const c = getCityById(k.c); const pend = manage && k.pending; return `<p class="note">${uiIcon('grupa', 14)}<span>Konsolidacja biur: ${escapeHtml(c?.name || k.c)}, do ${formatQuarterDate(k.untilQ)}, utrzymanie 120%.</span>${pend ? `<span class="acts"><button type="button" class="btn-secondary" onclick="playerChooseConsolidation('${stock.symbol}', '${k.c}', 'bigger')">Większe biuro ${formatZl(getConsolidationCost(stock, k.c, 'bigger'), 0)}</button><button type="button" class="btn-secondary" onclick="playerChooseConsolidation('${stock.symbol}', '${k.c}', 'reduce')">Redukcja etatów ${formatZl(getConsolidationCost(stock, k.c, 'reduce'), 0)}</button></span>` : ''}</p>`; }).join('');
    let out = `<section class="hq" aria-labelledby="hq-${stock.symbol}"><h4 id="hq-${stock.symbol}">${uiIcon('miasto', 14)}Siedziba i oddziały<span class="n">${br.length} z ${lim}</span></h4>
        <div class="seat"><span><b>${escapeHtml(hq.name)}</b></span><span class="muted small">siedziba od ${formatQuarterDate(stock.hqSinceQ || 0)}</span>${cityTagPills(hq)}</div>${fx.length ? `<ul class="list-plain fxl">${fx.map(([t, txt, v]) => `<li>${uiIcon(CITY_TAGS[t][1], 14)}${escapeHtml(txt)}<span class="n">${escapeHtml(v)}</span></li>`).join('')}</ul>` : ''}
        ${br.length ? `<ul class="list-plain br" aria-label="Oddziały"><li class="hdr" aria-hidden="true"><span>Miasto</span><span>Skutek</span><span class="n">Przychody</span><span class="n">Utrzymanie</span></li>${rows}</ul>` : '<p class="muted small">brak oddziałów</p>'}${cons}`;
    if (manage) out += renderNewBranchList(stock) + renderHqMove(stock);
    return out + '</section>' + (manage && typeof renderCompanyOfficesBlock === 'function' ? renderCompanyOfficesBlock(stock, true) : ''); // 0.19.2d (60): blok Biura pod siedzibą i oddziałami z 51
}
function renderNewBranchList(stock) {
    const br = stock.branches || [], lim = getBranchLimit(stock), full = br.length >= lim, id = `lim-${stock.symbol}`, ex = exchanges[stock.exchange]?.name || '';
    const used = new Set(getStockOfficeCities(stock)), list = getOpenCities().filter(c => !used.has(c.id)).map(c => ({ c, fx: getCityTagEffectsForStock(stock, c) })).sort((a, b) => b.fx.length - a.fx.length || (a.c.capOver || 0) - (b.c.capOver || 0));
    const warn = full ? `<p class="note warn" id="${id}">${uiIcon('blokada', 14)}<span>Limit oddziałów: ${lim} na ${escapeHtml(ex)}${stock.branchOverMa ? ' (po przejęciu)' : ''}. Nowe zablokowane.</span></p>` : '';
    const rows = list.map(({ c, fx }) => {
        if (!cityAllowsEmitter(c, stock)) return `<li><span class="cty-n"><b>${escapeHtml(c.name)}</b></span><span class="eff">${renderCityEffectPills(fx)}</span></li>`;
        const cost = getBranchOpenCost(stock, c), act = CITY_BRANCH_RULES.actPct[c.tier] * getStockRevenue(stock), pol = hasCityPolicy(c, 'investors') ? `<span class="pill">${uiIcon('magnes', 12)}Przyciąganie inwestorów −30%</span>` : '';
        const dis = full ? ` disabled aria-describedby="${id}"` : !(stock.cash >= cost) ? ' disabled' : '';
        return `<li><span class="cty-n"><b>${escapeHtml(c.name)}</b></span><span class="eff">${renderCityEffectPills(fx)}${pol}</span>${renderCityCapCell(c)}<span class="n">+${formatZl(act, 0)}<small>na kw.</small></span><span class="n">${formatZl(cost, 0)}<small>+${formatZl(act * CITY_BRANCH_RULES.upkeepOfAct, 0)} na kw.</small></span><span class="go"><button type="button" class="btn-secondary"${dis} aria-label="Otwórz oddział: ${escapeHtml(c.name)}, ${formatZl(cost, 0)}" onclick="playerOpenBranch('${stock.symbol}', '${c.id}')">Otwórz</button></span></li>`; }).join('');
    return `<h4>${uiIcon('dodaj-znajomego', 14)}Nowy oddział</h4><div class="cash"><span>Kasa spółki<b>${formatPLNShort(stock.cash)}</b></span><span>Przychód roczny<b>${formatPLNShort(getAnnualRevenue(stock))}</b></span><span>Wolne miejsca<b>${Math.max(0, lim - br.length)}</b></span></div>${warn}
        <ul class="list-plain br new" aria-label="Miasta na nowy oddział"><li class="hdr" aria-hidden="true"><span>Miasto</span><span>Skutek</span><span>Pojemność</span><span class="n">Przychody</span><span class="n">Koszt</span><span></span></li>${rows}</ul>`;
}
function renderHqMove(stock) {
    const opts = getOpenCities().filter(c => c.id !== stock.hq && cityAllowsEmitter(c, stock)), wait = macro.quarter - (Number(stock.hqSinceQ) || 0) < CITY_BRANCH_RULES.moveGapQ;
    return `<h4>${uiIcon('cofnij', 14)}Przeniesienie siedziby</h4><div class="mv"><select id="hq-mv-${stock.symbol}" aria-label="Nowa siedziba"${wait ? ' disabled' : ''}>${opts.map(c => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('')}</select><span class="muted small">${formatZl(getHqMoveCost(stock), 0)}${wait ? ` · od ${formatQuarterDate((Number(stock.hqSinceQ) || 0) + CITY_BRANCH_RULES.moveGapQ)}` : ''}</span><button type="button" class="btn-secondary"${wait ? ' disabled' : ''} onclick="playerMoveHq('${stock.symbol}')">Przenieś</button></div>`;
}
function refreshCompanyCardAfterCity() { if (typeof renderCompanyCard === 'function') renderCompanyCard(); if (typeof displayCash === 'function') displayCash(); }
function playerOpenBranch(symbol, cityId) {
    const s = stocks.find(x => x.symbol === symbol), c = getCityById(cityId);
    if (!s || !isPlayerControlled(s)) return false;
    const r = canOpenBranch(s, c);
    if (!r.ok) { if (typeof showToast === 'function') showToast(r.why === 'cash' ? 'Za mało gotówki w kasie spółki.' : 'Nie można otworzyć oddziału w tym mieście.', 'error'); return false; }
    const ok = openBranch(s, c, 'player'); refreshCompanyCardAfterCity(); return ok;
}
function playerMoveHq(symbol) {
    const s = stocks.find(x => x.symbol === symbol), sel = document.getElementById(`hq-mv-${symbol}`), c = sel && getCityById(sel.value);
    if (!s || !isPlayerControlled(s) || !c) return false;
    const ok = moveStockHq(s, c); if (!ok && typeof showToast === 'function') showToast('Przeniesienie siedziby niemożliwe.', 'error'); refreshCompanyCardAfterCity(); return ok;
}
function playerChooseConsolidation(symbol, cityId, kind) {
    const s = stocks.find(x => x.symbol === symbol);
    if (!s || !isPlayerControlled(s)) return false;
    const ok = chooseConsolidation(s, cityId, kind); refreshCompanyCardAfterCity(); return ok;
}

// --- karta miasta: Gospodarka (52) ---
function getCityTransit(c) {
    const coastRail = (c.tags || []).includes('port') || (c.tags || []).includes('rail');
    return [c.tier === 1 ? ['magistrala', 'Metro', '2 linie'] : null, ['transport-land', 'Tramwaje', c.tier <= 2 ? 'są' : 'brak'], ['transport-land', 'Autobusy', 'są'], ['magistrala', c.tier === 1 || coastRail ? 'Kolej podmiejska' : 'Kolej regionalna', 'jest']].filter(Boolean);
}
function cityEcoRow(icon, name, v, ref, note, pct = true) {
    const lo = pct ? v < 80 : v < 50;
    return `<li>${uiIcon(icon, 16)}<span>${name}${pct ? `: <span class="w${lo ? ' warn' : ''}">${cityCoverageWord(v)}</span>` : ''}</span><span class="n">${Math.round(v)}${pct ? '%' : ''}</span><span class="meter${lo ? ' warn' : ''}" role="img" aria-label="${name}: ${Math.round(v)}${pct ? '%' : ''}, kraj ${Math.round(ref)}" style="--v:${Math.min(100, v)}%;--mark:${Math.min(100, ref)}%"><i></i><b></b></span>${note ? `<small>${note}</small>` : ''}</li>`;
}
function cityGw(v) { return `${formatNumberPl((Number(v) || 0) / 1000, 2)} GW`; }
const CITY_CAP_NAMES = { office: 'Biurowce', campus: 'Kampusy', factory: 'Zakłady', warehouse: 'Magazyny', mall: 'Galerie', hospital: 'Szpitale', uni: 'Uczelnia', workshop: 'Warsztaty komunalne', plot: 'Działki', housing: 'Osiedla' };
const CITY_PLANT_NAMES = { coal: 'Węglowa', gas: 'Gazowa', nuclear: 'Jądrowa', oze: 'Odnawialna' };
function renderCityEconomy(c) {
    const cap = getCityCapacity(c), over = cap.used > cap.pool, cov = getCityCoverage(c), ref = { security: clampValue(getCitySecurity(null) + 30, 0, 100), care: clampValue((Number(society?.health?.index) || 50) + 30, 0, 100) }; // kreska: kraj
    const nHq = stocks.filter(s => hasCityOffice(s) && s.hq === c.id).length, nBr = stocks.reduce((t, s) => t + (hasCityOffice(s) ? (s.branches || []).filter(b => b.c === c.id).length : 0), 0);
    const sci = getCityIndex(c, 'science'), hlt = getCityIndex(c, 'health'), retail = Math.round(getCityRetailCoverage(c) * 100), split = getCityRetailSplit(c), cut = getCityRetailDemandCut(c);
    const mix = [split.malls, split.chains, split.ecom].map(v => Math.round(v * 100)); mix[1] = 100 - mix[0] - mix[2];
    const pw = getCityPowerDemand(c), plants = getCityPowerPlants(c), prod = Object.entries(plants), prodSum = prod.reduce((t, [, v]) => t + v, 0);
    const inst = stocks.filter(s => !s.isBankrupt && s.hq === c.id && s.assetType === 'ResearchInstitute'); // 0.19.2c (57): szpitale w osobnej karcie
    const bbP = getCityBroadbandProgress(c), bb = c.bbBuild ? `w budowie ${Math.round(bbP * 100)}%` : c.broadband >= 70 ? 'są' : c.broadband >= 40 ? 'częściowo' : 'słabe';
    const trans = [...getCityTransit(c), ['serwer', 'Łącza', bb, c.bbBuild ? bbP * 100 : null]];
    const fxOver = over ? `<div class="efx"><span class="pill down">▲ płace +${formatNumberPl(cap.over * 10 * 2, 0)}%</span><span class="pill down">▲ podatek miejski +0,5 pp</span><span class="pill down">▲ zanieczyszczenie +3</span><span class="pill down">▼ zadowolenie −5</span></div>` : '';
    const tender = activeTenders.find(t => t.cityId === c.id && t.status === 'open');
    const kraj = (k, fb) => Math.round(Number(k) || fb);
    return `<div class="g3c cq-eco">
        <article class="card"><h4>${uiIcon('pula', 16)}Pojemność<span class="muted">punkty infrastruktury</span></h4><div class="big${over ? ' warn' : ''}"><b>${over ? uiIcon('alert', 14) + ' ' : ''}${cityCapacityWord(cap.used, cap.pool)}</b><span class="n">${formatNumberPl(cap.used, 0)} z ${formatNumberPl(cap.pool, 0)}</span></div><span class="meter${over ? ' warn' : ''}" role="img" aria-label="Zajęte ${formatNumberPl(cap.used, 0)} z ${formatNumberPl(cap.pool, 0)} punktów" style="--v:${Math.min(100, cap.used / cap.pool * 100)}%"><i></i></span>
            <dl class="kv cq-cap">${cap.rows.map(r => `<dt>${CITY_CAP_NAMES[r.k]}${r.k !== 'housing' ? ` <span class="muted small">${formatNumberPl(r.n, 0)}</span>` : ''}</dt><dd>${formatNumberPl(r.pts, 1)}</dd>`).join('')}</dl>${fxOver}<p class="muted small">${nHq} siedzib · ${nBr} oddziałów</p></article>
        <article class="card"><h4>${uiIcon('miasto', 16)}Usługi lokalne</h4><ul class="list-plain fx">${cityEcoRow('odznaka', 'Bezpieczeństwo', cov.security, ref.security, `policja ${formatPLNShort(getCityPoliceBudget(c))} na kw.`)}${cityEcoRow('budownictwo', 'Komunalne', cov.municipal, 80, cov.municipalSrc === 'companies' ? `spółki miejskie: ${getCityMunicipalCount(c)}` : 'budżet miasta')}${cityEcoRow('sektor-medycyna', 'Opieka', cov.care, ref.care, `szpitale: ${c.hospitals || 0}`)}</ul>
            <h4>Infrastruktura miejska</h4><dl class="kv">${trans.map(([i, n, v, p]) => `<dt>${uiIcon(i, 14)} ${n}</dt><dd>${v}${p != null ? `<span class="meter" role="img" aria-label="${n}: postęp ${Math.round(p)}%" style="--v:${p}%"><i></i></span>` : ''}</dd>`).join('')}</dl></article>
        <article class="card"><h4>${uiIcon('akademia', 16)}Nauka i zdrowie</h4><ul class="list-plain fx">${cityEcoRow('badania', 'Indeks nauki', sci, kraj(society?.science?.index, 50), '', false)}${cityEcoRow('sektor-medycyna', 'Indeks zdrowia', hlt, kraj(society?.health?.index, 50), '', false)}</ul>
            <dl class="kv"><dt>Uczelnia</dt><dd>${c.uni ? 'jest' : 'brak'}</dd><dt>Zaawansowana produkcja</dt><dd>${cityHasAdvancedProduction(c) ? 'dostępna' : 'niedostępna'}</dd></dl>
            <h4>Instytuty</h4>${inst.length ? `<ul class="list-plain obj">${inst.map(s => `<li><b>${escapeHtml(s.name)}</b><small>${escapeHtml(s.symbol)} · ${s.sciGroup ? 'Grupa Naukowa' : 'instytut badawczy'}</small></li>`).join('')}</ul>` : '<p class="muted">brak</p>'}</article>
        ${typeof renderCityHospitalsCard === 'function' ? renderCityHospitalsCard(c) : ''}
        <article class="card"><h4>${uiIcon('koszyk', 16)}Handel</h4><div class="big${retail < 80 ? ' warn' : ''}"><b>${cityCoverageWord(retail)}</b><span class="n">${retail}%</span></div><span class="meter${retail < 80 ? ' warn' : ''}" role="img" aria-label="Powierzchnia handlowa ${retail}%, ${cityCoverageWord(retail)}" style="--v:${retail}%"><i></i></span>
            <div class="stack" role="img" aria-label="Sprzedaż przez: galerie ${mix[0]}%, sieci handlowe ${mix[1]}%, e-commerce ${mix[2]}%">${mix.map((v, i) => `<i class="s${i}" style="width:${v}%"></i>`).join('')}</div>
            <ul class="list-plain sl">${['Galerie', 'Sieci handlowe', 'E-commerce'].map((n, i) => `<li><i class="s${i}"></i><span>${n}</span><span class="n">${mix[i]}%</span></li>`).join('')}</ul>
            ${retail < 80 && cut > 0 ? `<div class="efx"><span class="pill down">▼ ${formatNumberPl(cut * 100, 0)}% popytu na dobra codzienne</span></div>` : ''}${tender && /galer/i.test(tender.buildingType?.name || '') ? `<p class="muted small">Przetarg: ${escapeHtml(tender.buildingType.name)}</p>` : ''}</article>
        <article class="card"><h4>${uiIcon('prad', 16)}Prąd</h4><h4>Zużycie</h4><dl class="kv"><dt>Domy</dt><dd>${cityGw(pw.home)}</dd><dt>Spółki</dt><dd>${cityGw(pw.firms)}</dd><dt><b>Razem</b></dt><dd>${cityGw(pw.total)}</dd></dl>
            <h4>Produkcja</h4><dl class="kv">${prod.map(([t, v]) => `<dt>${CITY_PLANT_NAMES[t] || t}</dt><dd>${cityGw(v)}</dd>`).join('')}<dt><b>Razem</b></dt><dd>${cityGw(prodSum)}</dd></dl></article>
    </div>`;
}
