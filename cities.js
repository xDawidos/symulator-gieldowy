// =================================================================================
// cities.js — miasta kraju startowego (0.19.2a „Miasta”), logika bez DOM. Dane: cities_data.js.
//
// H10: Stolica mieszka w `city` (stary kod i testy działają bez zmian), pozostałe 18 miast w `cities[id]`.
// H4: dwie liczby — `share` (udział w ludności kraju; `residents` = share × ludność kraju: mapa, migracja,
// klasy) i `population` (baza ekonomiczna w skali gry: podatki, festyn). Prowincja = kraj − otwarte miasta.
// =================================================================================

let cities = {};
const CITY_START_BUDGET_TOTAL = 3_000_000;   // H5: suma 11 miast na starcie = 3 × dzisiejszy budżet Miasta
const CITY_CAPITAL_BUDGET_SHARE = 0.35;      // H5: Stolica 35%
const CITY_BASE_EXPENSES = 50_000;           // roczne wydatki stałe Stolicy (pozostałe proporcjonalnie do `population`)
const CITY_OTHER_TENDERS_PER_YEAR = 1;       // przetargi miast spoza Stolicy razem na rok (ryzyko „balans przetargów”)

function getCapitalId() { return city.id || getCityDefs(getStartCountry())[0].id; }
function getCapital() { return city; }
function getCityById(id) { return id === getCapitalId() ? city : (cities[id] || null); }
function getAllCities() { return [city, ...Object.values(cities)]; }
function getOpenCities() { return getAllCities().filter(c => c.open); }
function isCapital(c) { return c === city; }

/** Mieszkańcy miasta (H4): udział × ludność kraju; zamknięte miasto liczy się w prowincji. */
function getCityResidents(c) { return c && c.open ? Math.round((c.share || 0) * (Number(society?.population) || 0)) : 0; }
function getProvinceResidents() { return (Number(society?.population) || 0) - getOpenCities().reduce((t, c) => t + getCityResidents(c), 0); }

/** Nowe miasto ze stanem startowym (budżet według H5, ludność ekonomiczna proporcjonalna do Stolicy). */
function makeCityState(def, budget, used = new Set()) {
    const capShare = getCityDefs(getStartCountry())[0].share, ratio = def.share / capShare;
    const population = Math.max(1000, Math.round((Number(city.population) || 35000) * ratio));
    const policy = getRandomElement(['infrastructure', 'business', 'infrastructure']);
    return { id: def.id, name: def.name, tier: def.tier, region: def.region, share: def.share, tags: [...def.tags], open: def.start, openedQ: def.start ? 0 : null,
        infraStart: def.infra, infrastructureLevel: 1, population, budget: def.start ? Math.round(budget) : 0, baseExpenses: Math.round(CITY_BASE_EXPENSES * ratio),
        mayor: { name: drawCityPersonName(used), party: drawStartMayorParty(), policy, policies: [policy], support: 55, taxModifier: MAYOR_POLICIES[policy].taxModifier },
        playerDonatedAmount: 0, events: [], residents: 0 };
}

/** Partia burmistrza na start: losowo według poparcia krajowego (bez poparcia: partie rdzenia). */
function drawStartMayorParty() {
    const sup = macro?.election?.support || {}, ids = Object.keys(sup).filter(id => sup[id] > 0);
    if (!ids.length) return getRandomElement(typeof CORE_PARTIES !== 'undefined' ? CORE_PARTIES : ['state']);
    let r = Math.random() * ids.reduce((t, id) => t + sup[id], 0);
    return ids.find(id => (r -= sup[id]) <= 0) || ids[0];
}

/** Nowa gra (z initCityModel): Stolica w `city`, pozostałe miasta w `cities`. Drugi raz nic nie robi. */
function initCities() {
    const defs = getCityDefs(getStartCountry()), cap = defs[0];
    if (city.id === cap.id && Object.keys(cities).length === defs.length - 1) return false;
    Object.assign(city, { infrastructureLevel: 1, id: cap.id, name: cap.name, tier: 1, region: null, share: cap.share, tags: [...cap.tags], open: true, openedQ: 0, infraStart: cap.infra, events: [], residents: 0 });
    if (!Number.isFinite(city.baseExpenses)) city.baseExpenses = CITY_BASE_EXPENSES;
    if (city.mayor && !city.mayor.party) city.mayor.party = macro?.election?.ruling || drawStartMayorParty();
    const others = defs.slice(1), openShare = others.filter(d => d.start).reduce((t, d) => t + d.share, 0);
    const pool = CITY_START_BUDGET_TOTAL * (1 - CITY_CAPITAL_BUDGET_SHARE);
    const used = new Set([city.mayor?.name].filter(Boolean));
    cities = Object.fromEntries(others.map(d => [d.id, makeCityState(d, pool * d.share / openShare, used)]));
    updateCityResidents();
    if (typeof society === 'object' && society) {
        initCityLinks();
        for (const c of getAllCities()) if ((c.mayor.policies || []).length < 2) setCityPolicies(c, [c.mayor.policy, pickCityStatePolicy(c, c.mayor.policy)]); // M5: 2 polityki od startu
    }
    if (typeof macro === 'object' && macro?.election) initLocalElection();
    return true;
}

/** Co kwartał: mieszkańcy z udziałów (suma miast + prowincja = kraj). */
function updateCityResidents() {
    for (const c of getAllCities()) c.residents = getCityResidents(c);
}

const CITY_TAX_RATE = 0.01; // 0.19.2a M13 (C1a): podatek miejski od zysku spółek, wcześniej 0,5%
/** Stawka podatku miejskiego: 1% + modyfikatory obu polityk burmistrza (Biznes −0,75 pp, Spółki miejskie +0,5 pp). */
function getCityTaxRate(c = city) {
    const m = c?.mayor || {}, first = Number.isFinite(m.taxModifier) ? m.taxModifier : (MAYOR_POLICIES[m.policy]?.taxModifier || 0); // pierwsza polityka przez mayor.taxModifier (jak dotąd)
    return Math.max(0, CITY_TAX_RATE + first + (m.policies || []).slice(1).reduce((t, p) => t + (MAYOR_POLICIES[p]?.taxModifier || 0), 0) + (c?.capOver > 0 ? CITY_CAPACITY_RULES.overTax : 0)); // 0.19.2b G2: ponad pojemność +0,5 pp
}

/** Infrastruktura miasta 0–100 z mnożnika `infrastructureLevel` (H28: 1 + (infra − start) / 20). */
function getCityInfra(c) { return clampValue((c.infraStart ?? 70) + ((Number(c.infrastructureLevel) || 1) - 1) * 20, 0, 100); }

// ---------------------------------------------------------------------------------
// C2: połączenia i otwieranie miast
// ---------------------------------------------------------------------------------
let cityLinks = [];   // [{ a, b, road, rail }] — true = gotowe; budowa i plan wynikają z projektów MI (society.infra, plan ministerstwa)
let cityMeta = {};    // { startPop, lastOpenQ, nextLinkQ, nextRailQ }
const CITY_OPEN_RULES = { linkEveryQ: 5, firstLinkQ: 3, railEveryQ: 8, railChance: 0.5, popGrowth: 0.02, voivAgeQ: 8, openGapQ: 4 };

/** Graf połączeń (CITY_LINKS): Stolica z każdym wojewódzkim, wojewódzkie z sąsiednimi, powiatowe ze swoim wojewódzkim, wyjątki H6. */
function buildCityLinkGraph(country = getStartCountry()) {
    const cc = CITY_DEFS_RAW[country] ? country : 'PL', defs = getCityDefs(cc), cap = defs[0].id, seen = new Set(), out = [];
    const add = (a, b) => { const k = [a, b].sort().join('|'); if (a !== b && !seen.has(k)) { seen.add(k); out.push([a, b]); } };
    for (const d of defs) if (d.tier === 2) add(cap, d.id); else if (d.tier === 3) add(d.region, d.id);
    for (const [a, b] of CITY_VOIV_NEIGHBORS[cc] || []) add(a, b);
    for (const [a, b] of CITY_START_LINKS[cc] || []) add(a, b);
    return out;
}

function initCityLinks() {
    const cc = CITY_DEFS_RAW[getStartCountry()] ? getStartCountry() : 'PL', rail = new Set((CITY_START_RAIL[cc] || []).map(p => [...p].sort().join('|')));
    cityLinks = buildCityLinkGraph(cc).map(([a, b]) => { const open = !!(getCityById(a)?.open && getCityById(b)?.open); return { a, b, road: open, rail: open && rail.has([a, b].sort().join('|')) }; });
    cityMeta = { startPop: Number(society?.population) || 0, lastOpenQ: -99, nextLinkQ: CITY_OPEN_RULES.firstLinkQ, nextRailQ: CITY_OPEN_RULES.railEveryQ };
}
function ensureCityLinks() {
    if (!Array.isArray(cityLinks) || !cityLinks.length) initCityLinks();
    if (!(cityMeta.startPop > 0) && society?.population) cityMeta.startPop = society.population;
}

function findCityLink(a, b) { return cityLinks.find(l => (l.a === a && l.b === b) || (l.a === b && l.b === a)) || null; }
function sameLink(x, a, b) { return Array.isArray(x) && ((x[0] === a && x[1] === b) || (x[0] === b && x[1] === a)); }
/** Stan odcinka danego rodzaju: { st: 'ok' | 'build' (progress 0–1) | 'tender' | 'plan' (q) } albo null. */
function getCityLinkState(link, kind) {
    if (link[kind]) return { st: 'ok' };
    const type = kind === 'road' ? 'road_link' : 'rail_link';
    const p = society?.infra ? society.infra.projects.find(x => x.type === type && sameLink(x.link, link.a, link.b) && (x.status === 'tender' || x.status === 'build')) : null;
    if (p) {
        const pr = typeof constructionProjects !== 'undefined' ? constructionProjects.find(c => c.id === p.segs[0]?.projectId) : null;
        return p.status === 'build' ? { st: 'build', progress: Number(pr?.progress) || 0 } : { st: 'tender' };
    }
    const item = society?.ministries?.infra?.plan?.find(x => x.type === type && sameLink(x.link, link.a, link.b));
    return item ? { st: 'plan', q: item.q } : null;
}
function isCityConnected(c) { return cityLinks.some(l => (l.a === c.id || l.b === c.id) && (l.road || l.rail) && getCityById(l.a === c.id ? l.b : l.a)?.open); }

/** Warunek otwarcia (C2): wojewódzkie — ludność kraju +2% od startu; powiatowe — swoje wojewódzkie otwarte ≥ 2 lata; albo odkrycie złoża (C6). */
function isCityReadyToOpen(c) {
    if (c.discovery) return true;
    if (c.tier === 2) return (Number(society?.population) || 0) >= cityMeta.startPop * (1 + CITY_OPEN_RULES.popGrowth);
    const v = getCityById(c.region);
    return !!v?.open && macro.quarter - (Number(v.openedQ) || 0) >= CITY_OPEN_RULES.voivAgeQ;
}

/** Następny odcinek do planu MI: zamknięte miasto bez połączenia i bez projektu; najpierw wojewódzkie, potem gotowe do otwarcia, potem większe. */
function pickCityLinkToPlan() {
    const busy = l => getCityLinkState(l, 'road') || getCityLinkState(l, 'rail');
    const closed = Object.values(cities).filter(c => !c.open && !isCityConnected(c) && !cityLinks.some(l => (l.a === c.id || l.b === c.id) && busy(l)));
    const options = closed.flatMap(c => cityLinks.filter(l => (l.a === c.id || l.b === c.id) && getCityById(l.a === c.id ? l.b : l.a)?.open).map(l => ({ c, l })));
    options.sort((x, y) => x.c.tier - y.c.tier || (isCityReadyToOpen(y.c) - isCityReadyToOpen(x.c)) || y.c.share - x.c.share);
    return options[0]?.l || null;
}

/** Otwarcie miasta: ludność z prowincji, wpis w Gazecie i mail OBSER (w limicie maili politycznych). */
function openCity(c, why = '') {
    if (!c || c.open) return false;
    Object.assign(c, { open: true, openedQ: macro.quarter, budget: Number(c.budget) || 0 });
    cityMeta.lastOpenQ = macro.quarter;
    updateCityResidents();
    const text = `Nowe miasto na mapie: ${c.name} (${CITY_TIER_NAMES[c.tier]}${why ? ', ' + why : ''}). Mieszkańców: ${formatInt(c.residents)}.`;
    if (typeof addMacroLog === 'function') addMacroLog(text);
    if (typeof politicalMail === 'function') politicalMail({ sender: 'OBSER', subject: `Gazeta Ekonomiczna: ${c.name} otwiera się dla inwestorów`, body: text, importance: 2 });
    return true;
}

/** Co kwartał: odcinki do planu MI (drogi co 5 kw., kolej co 2 lata), otwarcie najwyżej 1 miasta na rok. */
function processCityLinksQuarterly() {
    ensureCityLinks();
    const q = macro.quarter, plan = society?.ministries?.infra?.plan;
    if (Array.isArray(plan) && q >= cityMeta.nextLinkQ) {
        const l = pickCityLinkToPlan();
        if (l && makeRoomInInfraPlan(plan)) { plan.push({ q: q + 2, type: 'road_link', link: [l.a, l.b] }); plan.sort((x, y) => x.q - y.q); cityMeta.nextLinkQ = q + CITY_OPEN_RULES.linkEveryQ; }
    }
    if (Array.isArray(plan) && q >= cityMeta.nextRailQ) {
        cityMeta.nextRailQ = q + CITY_OPEN_RULES.railEveryQ;
        const l = Math.random() < CITY_OPEN_RULES.railChance && cityLinks.find(x => x.road && !x.rail && !getCityLinkState(x, 'rail') && getCityById(x.a)?.open && getCityById(x.b)?.open);
        if (l && makeRoomInInfraPlan(plan)) { plan.push({ q: q + 2, type: 'rail_link', link: [l.a, l.b] }); plan.sort((x, y) => x.q - y.q); }
    }
    if (q - cityMeta.lastOpenQ >= CITY_OPEN_RULES.openGapQ) {
        const c = Object.values(cities).filter(x => !x.open && isCityConnected(x) && isCityReadyToOpen(x)).sort((x, y) => x.tier - y.tier || y.share - x.share)[0];
        if (c) openCity(c, c.discovery ? 'odkrycie złoża' : '');
    }
}

/** Plan MI ma najwyżej 4 pozycje (makieta 53): odcinek wypiera najpóźniejszą pozycję spoza miast; plan pełny odcinków czeka. */
function makeRoomInInfraPlan(plan) {
    const max = typeof MINISTRY_RULES === 'object' ? MINISTRY_RULES.planQuarters : 4;
    if (plan.length < max) return true;
    const i = plan.map(x => !x.link && !x.suggested).lastIndexOf(true);
    if (i < 0) return false;
    plan.splice(i, 1);
    return true;
}

/** Odbiór odcinka MI (z onInfraProjectCompleted). */
function onCityLinkBuilt(p) {
    const l = Array.isArray(p.link) && findCityLink(p.link[0], p.link[1]);
    if (!l) return;
    l[p.type === 'rail_link' ? 'rail' : 'road'] = true;
    logSociety(`Ukończono: ${INFRA_TYPES[p.type].name} ${getCityById(l.a)?.name}–${getCityById(l.b)?.name}.`);
}

// ---------------------------------------------------------------------------------
// C3: tagi specjalizacji — skutki ze średnią zero, Kurort, zmiana tagu
// ---------------------------------------------------------------------------------
/** Skutki tagów: koszty sektorów (marża, od 0.19.2b przez siedziby i oddziały), wzrost, fracht, prąd, zanieczyszczenie miasta (M12). */
const CITY_TAG_EFFECTS = {
    ore:  { cost: { 'Przemysł': -0.03 }, pollution: 10 },
    ind:  { cost: { 'Przemysł': -0.02, 'Chemia': -0.02, 'Motoryzacja': -0.02 }, pollution: 4 },
    rail: { freight: { land: -0.05 } },
    port: { freight: { sea: -0.05 }, pollution: -5 },
    uni:  { growth: { 'Badania': 0.01, 'Technologia': 0.01 } },
    spa:  { banDirty: true },
    fin:  { hqWeight: { 'Finanse': 1.5, 'Bankowość': 1.5 } },
    agr:  { cost: { 'Żywność': -0.02 } },
    tec:  { growth: { 'Technologia': 0.01, 'Gaming': 0.01 } },
    en:   { power: -0.03, pollution: 3 }
};
const CITY_TAG_CHANGE_GAP_Q = 20; // najwyżej 1 zmiana tagu na miasto na 5 lat

function getCityTagRaw(c, kind, key) { return (c?.tags || []).reduce((t, tag) => t + (Number(CITY_TAG_EFFECTS[tag]?.[kind]?.[key]) || 0), 0); }
/** Skutek tagów miasta dla sektora po odjęciu średniej ważonej aktywnością (zasada średniej zero). Waga w 0.19.2a: mieszkańcy; od 0.19.2b aktywność siedzib i oddziałów. */
function getCityTagEffect(c, kind, key, weight = x => x.residents || getCityResidents(x)) {
    const list = getOpenCities(), w = list.map(weight), sum = w.reduce((t, v) => t + v, 0);
    const mean = sum > 0 ? list.reduce((t, x, i) => t + getCityTagRaw(x, kind, key) * w[i], 0) / sum : 0;
    return getCityTagRaw(c, kind, key) - mean;
}
/** Zanieczyszczenie od tagów (M12) po odjęciu średniej ważonej mieszkańcami (kraj = miasta + prowincja bez przesunięcia); c = null: prowincja. */
function getCityTagPollution(c) {
    const raw = x => (x?.tags || []).reduce((t, tag) => t + (Number(CITY_TAG_EFFECTS[tag]?.pollution) || 0), 0);
    const pop = Number(society?.population) || 1, mean = getOpenCities().reduce((t, x) => t + raw(x) * getCityResidents(x), 0) / pop;
    return raw(c) - mean;
}
/** Kurort: brak oddziałów emitentów powyżej średniej (działa od 0.19.2b, G1). */
function cityAllowsEmitter(c, stock) {
    if (!(c?.tags || []).includes('spa')) return true;
    const all = stocks.filter(s => !s.assetType && !s.isBankrupt), em = s => Number(typeof getStockEmissionFactor === 'function' ? getStockEmissionFactor(s) : 0) || 0;
    const avg = all.reduce((t, s) => t + em(s), 0) / Math.max(1, all.length);
    return em(stock) <= avg;
}
/** Nowy tag (odkrycie złoża, elektrownia, uczelnia): limit szczebla, Port nad morzem, Centrum finansowe tylko w Stolicy i wyjątkach, 1 zmiana na 5 lat. */
function canAddCityTag(c, tag) {
    if (!c || !CITY_TAGS[tag] || c.tags.includes(tag) || c.tags.length >= CITY_TIER_MAX_TAGS[c.tier]) return false;
    if (tag === 'port' && !getCityDefs(getStartCountry()).find(d => d.id === c.id)?.coast) return false;
    if (tag === 'fin' && c.tier !== 1 && !['fra', 'nyc'].includes(c.id)) return false;
    return !(Number.isFinite(c.tagQ) && macro.quarter - c.tagQ < CITY_TAG_CHANGE_GAP_Q);
}
function addCityTag(c, tag) {
    if (!canAddCityTag(c, tag)) return false;
    c.tags.push(tag); c.tagQ = macro.quarter;
    return true;
}

// ---------------------------------------------------------------------------------
// C4: polityki miejskie (2 na miasto), wybory samorządowe z partiami (H9), wsparcie z konta prywatnego (M14, H24)
// ---------------------------------------------------------------------------------
/** Polityki: ikona, skutek liczbą (makieta 48, H28) i partie, które je lubią (pierwsza polityka zwycięzcy pochodzi z tej listy). */
const CITY_POLICY_META = {
    infrastructure: { icon: 'budownictwo', effect: 'infrastruktura +1 na rok', parties: ['state', 'tech'] },
    business:       { icon: 'teczka', effect: 'podatek miejski −0,75 pp', parties: ['market', 'libert'] },
    municipal:      { icon: 'firma', effect: 'spółki miejskie: budżet +10 tys. PLN', parties: ['commie', 'social'] },
    clean_air:      { icon: 'lisc', effect: 'zanieczyszczenie −5 · koszty produkcji +2%', parties: ['green', 'social'] },
    housing:        { icon: 'blok', effect: 'atrakcyjność +3', parties: ['people', 'state'] },
    investors:      { icon: 'magnes', effect: 'oddziały −30% kosztu', parties: ['market', 'tech'] },
    security:       { icon: 'odznaka', effect: 'policja +1 · budżet −5%', parties: ['state', 'people'] },
    tourism:        { icon: 'slonce', effect: 'festyn', parties: ['people', 'green'] } // 0.19.2b W2: „turystyka +” od 0.19.3 (popyt Turystyki), do tego czasu ukryte
};
const LOCAL_ELECTION_RULES = { afterSejmQ: 8, maxCandidates: 3, fundLimit: 0.01, favorBid: 1.05, favorQ: 16, sejmBonus: 1, incumbent: 5 };
let localElection = { nextQ: null, campaign: null, last: null, bonus: null };

function hasCityPolicy(c, id) { return (c?.mayor?.policies || [c?.mayor?.policy]).includes(id); }
function setCityPolicies(c, list) {
    const ok = [...new Set(list.filter(p => MAYOR_POLICIES[p]))].slice(0, 2);
    c.mayor.policies = ok; c.mayor.policy = ok[0]; c.mayor.taxModifier = MAYOR_POLICIES[ok[0]].taxModifier;
    if (typeof cityStateCache === 'object') cityStateCache.key = null;
}
/** Druga polityka według stanu miasta: zanieczyszczenie > 60 → czyste powietrze, słabe bezpieczeństwo → bezpieczeństwo, słaba infrastruktura → infrastruktura, Kurort → turystyka. */
function pickCityStatePolicy(c, first) {
    const order = [[getCityPollution(c) > 60, 'clean_air'], [getCitySecurity(c) < 40, 'security'], [getCityInfra(c) < 50, 'infrastructure'], [c.tags.includes('spa'), 'tourism'], [c.budget < 0, 'business'], [true, 'housing'], [true, 'infrastructure']];
    return order.find(([ok, p]) => ok && p !== first)[1];
}
function getPartyCityPolicy(party) {
    const liked = Object.keys(CITY_POLICY_META).filter(p => CITY_POLICY_META[p].parties.includes(party));
    return getRandomElement(liked.length ? liked : Object.keys(CITY_POLICY_META));
}

/** H29: imię i nazwisko z puli prezesów, bez powtórzeń wśród urzędujących burmistrzów i kandydatów. */
function drawCityPersonName(used = getCityPeopleNames()) {
    for (let i = 0; i < 50; i++) { const n = drawPersonName().name; if (!used.has(n)) { used.add(n); return n; } }
    const n = `${drawPersonName().name} ${used.size}`; used.add(n); return n;
}
function getCityPeopleNames() {
    const s = new Set(getAllCities().map(c => c.mayor?.name).filter(Boolean));
    for (const list of Object.values(localElection.campaign?.cities || {})) for (const x of list) s.add(x.name);
    return s;
}

/** Poparcie w mieście = krajowe ± odchylenie miasta (szczebel, tagi, zanieczyszczenie dla Zielonych, poziom życia); suma 100. */
function getCityPartySupport(c, base = macro.election?.support || (typeof computePartySupport === 'function' ? computePartySupport(false) : {})) {
    const out = {}, ids = (typeof PARTY_IDS !== 'undefined' ? PARTY_IDS : Object.keys(base)).filter(id => base[id] > 0);
    const pol = getCityPollution(c) - getCountryPollution(), life = getCityLife(c) - getCountryLife(), urban = c.tier === 1 ? 1 : c.tier === 2 ? 0.5 : -0.5, heavy = c.tags.some(t => ['ind', 'ore', 'en'].includes(t));
    const cls = typeof getCityClassShares === 'function' ? getCityClassShares(c) : null, k = typeof getCountryClassShares === 'function' ? getCountryClassShares() : null; // W1: klasy miasta wobec kraju (pp)
    const low = cls ? (cls[0] + cls[1] - k[0] - k[1]) * 100 : 0, high = cls ? (cls[3] + cls[4] + cls[5] - k[3] - k[4] - k[5]) * 100 : 0;
    for (const id of ids) {
        let v = base[id];
        if (['market', 'libert', 'tech'].includes(id)) v += 3 * urban;
        if (id === 'people') v -= 3 * urban;
        if (id === 'state' && heavy) v += 2;
        if (id === 'green') v += 0.3 * pol;
        if (['social', 'commie'].includes(id)) v -= 0.2 * life;
        if (['social', 'commie', 'people'].includes(id)) v += 0.2 * low;
        if (['market', 'libert'].includes(id)) v += 0.2 * high;
        out[id] = Math.max(1, v);
    }
    const t = Object.values(out).reduce((a, b) => a + b, 0) || 1;
    for (const id of ids) out[id] = out[id] / t * 100;
    return out;
}

function initLocalElection() {
    const left = Number(macro.election?.quartersLeft) || 16, gap = LOCAL_ELECTION_RULES.afterSejmQ;
    localElection = { nextQ: macro.quarter + (left > gap ? left - gap : left + gap), campaign: null, last: null, bonus: null };
}
/** Po wyborach do Sejmu (core.js): wybory samorządowe 8 kw. później (H9), premia sondażu się zużywa. */
function onSejmElection() { if (!localElection) localElection = {}; localElection.nextQ = macro.quarter + LOCAL_ELECTION_RULES.afterSejmQ; localElection.bonus = null; }
function getLocalElectionBonus() { return localElection?.bonus || null; }

function startLocalCampaign() {
    const used = getCityPeopleNames(), base = macro.election?.support || computePartySupport(false), cand = {};
    for (const c of getOpenCities()) {
        const sup = getCityPartySupport(c, base), pool = Object.keys(sup), list = [];
        const add = (party, incumbent) => {
            pool.splice(pool.indexOf(party), 1);
            const first = getPartyCityPolicy(party);
            list.push({ id: `${c.id}_${party}`, party, name: incumbent ? c.mayor.name : drawCityPersonName(used), policies: [first, pickCityStatePolicy(c, first)], base: sup[party] + (incumbent ? LOCAL_ELECTION_RULES.incumbent : 0), donations: 0, playerDonations: 0, incumbent: !!incumbent });
        };
        if (c.mayor.party && pool.includes(c.mayor.party)) add(c.mayor.party, true);
        while (list.length < LOCAL_ELECTION_RULES.maxCandidates && pool.length) {
            let r = Math.random() * pool.reduce((t, id) => t + sup[id], 0);
            add(pool.find(id => (r -= sup[id]) <= 0) || pool[pool.length - 1], false);
        }
        cand[c.id] = list;
    }
    const assets = typeof getFundAssets === 'function' ? Number(getFundAssets()) || 0 : 0;
    localElection.campaign = { q: macro.quarter, electQ: localElection.nextQ, limit: Math.max(0, Math.round(assets * LOCAL_ELECTION_RULES.fundLimit)), spent: 0, cities: cand };
    const text = `Rusza kampania przed wyborami samorządowymi w ${Object.keys(cand).length} miastach.`;
    if (typeof unlockAcademyEntry === 'function') unlockAcademyEntry('wyboryLokalne');
    if (typeof addMacroLog === 'function') addMacroLog(text);
    if (typeof politicalMail === 'function') politicalMail({ sender: 'OBSER', subject: 'Kampania przed wyborami samorządowymi', body: text, importance: 2 });
}

/** Wsparcie kandydata z konta prywatnego; jeden limit: 1% aktywów funduszu z dnia startu kampanii, suma po miastach (H24). */
function getLocalCampaignRoom() { const k = localElection.campaign; return k ? Math.max(0, k.limit - k.spent) : 0; }
function donateToLocalCandidate(cityId, candId, amount) {
    const k = localElection.campaign, cand = k?.cities?.[cityId]?.find(x => x.id === candId);
    amount = Math.round(Number(amount) || 0);
    if (!cand || !(amount > 0)) return false;
    if (amount > getLocalCampaignRoom()) { if (typeof showToast === 'function') showToast('Limit wsparcia w wyborach samorządowych: 1% aktywów funduszu.', 'error'); return false; }
    if (!(playerWallet.cash >= amount)) { if (typeof showToast === 'function') showToast('Za mało środków na koncie prywatnym.', 'error'); return false; }
    playerWallet.cash -= amount; cand.donations += amount; cand.playerDonations += amount; k.spent += amount;
    recordPayment('player-wallet', 'external:kampania', amount, `Wybory samorządowe: ${cand.name}`);
    if (amount >= PLAYER_DONATION_COMPLIANCE_LIMIT) playerWallet.complianceRisk = (playerWallet.complianceRisk || 0) + 1;
    return true;
}

/** Wybory we wszystkich otwartych miastach naraz: zwycięzca bierze pierwszą politykę z programu, drugą według stanu miasta. */
function resolveLocalElections() {
    if (!localElection.campaign) startLocalCampaign();
    const k = localElection.campaign, results = {}, wins = {};
    const dec = typeof decadeState === 'object' && decadeState?.cur ? (decadeState.cur.city = decadeState.cur.city || { gifts: {}, backed: 0, won: 0 }) : null; // H25
    for (const [id, list] of Object.entries(k.cities)) {
        const c = getCityById(id); if (!c || !list.length) continue;
        for (const ai of aiCompetitors) if (['whale', 'banker', 'pro_investor', 'calm'].includes(ai.personality) && ai.cash > 5000 && Math.random() < 0.1) { const x = getRandomElement(list), a = Math.min(ai.cash * 0.005, 5000); ai.cash -= a; x.donations += a; }
        const scored = list.map(x => ({ x, s: getCandidateScore(x) + getRandomInRange(-8, 8) })).sort((a, b) => b.s - a.s), w = scored[0].x, tot = scored.reduce((t, y) => t + Math.max(1, y.s), 0);
        Object.assign(c.mayor, { name: w.name, party: w.party, support: clampValue(w.base + 30, 40, 80) });
        setCityPolicies(c, w.policies);
        results[id] = { party: w.party, name: w.name, shares: scored.map(y => [y.x.party, Math.round(Math.max(1, y.s) / tot * 100)]) };
        wins[w.party] = (wins[w.party] || 0) + 1;
        if (list.some(x => x.playerDonations > 0)) {
            if (dec) dec.backed++;
            if (w.playerDonations > 0) { c.favorUntilQ = macro.quarter + LOCAL_ELECTION_RULES.favorQ; if (dec) dec.won++; }
        }
    }
    const n = Object.keys(results).length, top = Object.entries(wins).sort((a, b) => b[1] - a[1])[0];
    localElection.bonus = top && top[1] >= n / 2 ? top[0] : null;
    localElection.last = { q: macro.quarter, results, wins };
    localElection.campaign = null;
    const names = Object.entries(wins).sort((a, b) => b[1] - a[1]).map(([p, v]) => `${RULING_PARTIES[p]?.name || p} ${v}`).join(', ');
    const text = `Wybory samorządowe w ${n} miastach: ${names}.${localElection.bonus ? ` ${RULING_PARTIES[localElection.bonus]?.name} wygrywa w co najmniej połowie miast.` : ''}`;
    if (typeof addMacroLog === 'function') addMacroLog(text);
    if (typeof politicalMail === 'function') politicalMail({ sender: 'OBSER', subject: 'Wyniki wyborów samorządowych', body: text, importance: 2 }, true);
    return localElection.last;
}

function processLocalElectionQuarterly() {
    if (!Number.isFinite(localElection?.nextQ)) initLocalElection();
    const q = macro.quarter;
    if (!localElection.campaign && q >= localElection.nextQ - 1) startLocalCampaign();
    if (q >= localElection.nextQ) { resolveLocalElections(); localElection.nextQ = q + ELECTION_INTERVAL_QUARTERS; }
}

/** Przychylność miasta: przetargi miejskie +5% oceny oferty spółek funduszu przez kadencję. */
function getCityFavorBidFactor(bid, tender) {
    const c = tender?.cityId && getCityById(tender.cityId);
    if (!c || !(Number(c.favorUntilQ) > macro.quarter)) return 1;
    const b = bid?.bidder;
    return b && (b.isPlayer || (typeof getFundStakePct === 'function' && getFundStakePct(b) > 0.5)) ? LOCAL_ELECTION_RULES.favorBid : 1;
}


// ---------------------------------------------------------------------------------
// C5: migracja wewnętrzna i rozkład migracji kraju
// ---------------------------------------------------------------------------------
const CITY_MIGRATION_RULES = { maxShare: 0.01, perPoint: 0.0008, provinceAttr: 50, tierWage: [0, 0.15, 0.05, -0.05], tagWage: { fin: 0.05, tec: 0.05 }, housing: 20, logMin: 1000 };
let cityMigration = { q: null, flows: [] };

/** Atrakcyjność miasta 0–100: 0,3 × płace (indeks kraju × szczebel i tag) + 0,25 × poziom życia + 0,2 × (100 − zanieczyszczenie) + 0,15 × mieszkania + 0,1 × bezpieczeństwo. */
function getCityAttractiveness(c) {
    const R = CITY_MIGRATION_RULES, wageIdx = typeof getAverageWageIndex === 'function' ? Number(getAverageWageIndex()) || 1 : 1;
    const wage = clampValue(50 * wageIdx * (1 + R.tierWage[c.tier] + (c.tags || []).reduce((t, x) => t + (R.tagWage[x] || 0), 0)), 0, 100);
    const housing = 50 + (hasCityPolicy(c, 'housing') ? R.housing : 0);
    return clampValue(0.3 * wage + 0.25 * getCityLife(c) + 0.2 * (100 - getCityPollution(c)) + 0.15 * housing + 0.1 * getCitySecurity(c), 0, 100);
}

/** Migracja kraju (advanceMigration) na miasta i prowincję: imigranci według atrakcyjności, odpływ najpierw z najmniej atrakcyjnych. Suma przydziałów = zmiana kraju. */
function distributeCountryMigration(pop0, pop1) {
    const d = pop1 - pop0, open = getOpenCities();
    if (!d || !(pop0 > 0) || !(pop1 > 0) || !open.length) return null;
    const res = open.map(c => (c.share || 0) * pop0), prov = Math.max(0, pop0 - res.reduce((t, v) => t + v, 0));
    const attr = open.map(getCityAttractiveness), pa = CITY_MIGRATION_RULES.provinceAttr;
    const w = attr.map((a, i) => res[i] * (d > 0 ? a * a : (100 - a) ** 2)), wp = prov * (d > 0 ? pa * pa : (100 - pa) ** 2), tot = w.reduce((t, v) => t + v, 0) + wp || 1;
    const parts = {};
    open.forEach((c, i) => { const x = d * w[i] / tot; parts[c.id] = x; c.share = Math.max(0, (res[i] + x) / pop1); c.migIn = Math.round(x); });
    parts.province = d * wp / tot;
    return parts;
}

/** Raz na kwartał: z miast poniżej średniej atrakcyjności (ważonej mieszkańcami) do miast powyżej; ≤ 1% mieszkańców miasta. */
function processInternalMigration() {
    const R = CITY_MIGRATION_RULES, open = getOpenCities(), pop = Number(society?.population) || 0;
    if (open.length < 2 || !(pop > 0)) return [];
    const res = open.map(c => (c.share || 0) * pop), attr = open.map(getCityAttractiveness), totRes = res.reduce((t, v) => t + v, 0) || 1;
    const mean = open.reduce((t, c, i) => t + attr[i] * res[i], 0) / totRes;
    const out = open.map((c, i) => res[i] * Math.min(R.maxShare, R.perPoint * Math.max(0, mean - attr[i])));
    const pull = open.map((c, i) => Math.max(0, attr[i] - mean) * res[i] * (typeof getCityHousingFactor === 'function' ? getCityHousingFactor(c) : 1)), pullSum = pull.reduce((t, v) => t + v, 0), outSum = out.reduce((t, v) => t + v, 0); // 0.19.2d BD1: brak mieszkań hamuje napływ
    if (!(pullSum > 0) || !(outSum > 0)) { cityMigration = { q: macro.quarter, flows: [] }; return []; }
    const flows = [];
    open.forEach((from, i) => { if (out[i] > 0) open.forEach((to, j) => { if (pull[j] > 0) flows.push([from.id, to.id, out[i] * pull[j] / pullSum]); }); });
    const delta = Object.fromEntries(open.map(c => [c.id, 0]));
    for (const [a, b, n] of flows) { delta[a] -= n; delta[b] += n; }
    for (const c of open) c.share = Math.max(0, c.share + delta[c.id] / pop);
    flows.sort((x, y) => y[2] - x[2]);
    cityMigration = { q: macro.quarter, flows: flows.slice(0, 3).map(([a, b, n]) => [a, b, Math.round(n)]) };
    updateCityResidents();
    const top = cityMigration.flows.filter(f => f[2] >= R.logMin);
    if (top.length && macro.quarter % 4 === 0 && typeof addMacroLog === 'function') addMacroLog(`Migracja w kraju: ${top.map(([a, b, n]) => `${getCityById(a).name} → ${getCityById(b).name} ${formatInt(n)}`).join(', ')}.`);
    return flows;
}

// ---------------------------------------------------------------------------------
// C6: zdarzenia lokalne (≤ 1 na miasto na rok, ≤ 2 na kwartał w kraju)
// ---------------------------------------------------------------------------------
/** Zdarzenia: ikona, nazwa, budżet (część budżetu), zadowolenie (na 2 kw.), mieszkańcy, infrastruktura, kurs spółek sektorów miasta (±). */
const CITY_EVENTS = {
    grid:       { icon: 'prad', name: 'Awaria sieci przesyłowej', budget: -0.02, sat: -5, price: -0.01 },
    discovery:  { icon: 'kopalnia', name: 'Odkrycie złoża', budget: 0.02, sat: 2, price: 0.01, tag: 'ore' },
    fair:       { icon: 'umowa', name: 'Targi branżowe', budget: 0.01, sat: 2, price: 0.01 },
    flood:      { icon: 'alert', name: 'Powódź', budget: -0.05, sat: -5, infra: -0.05, price: -0.01 },
    investment: { icon: 'kraj', name: 'Nowa inwestycja zagraniczna', budget: 0.03, sat: 3, price: 0.01 },
    epidemic:   { icon: 'serce', name: 'Epidemia lokalna', budget: -0.01, sat: -4, residents: -0.002, price: -0.01 },
    strike:     { icon: 'piesc', name: 'Strajk w zakładzie miejskim', budget: -0.01, sat: -3, price: -0.01 },
    festival:   { icon: 'gwiazdka', name: 'Festiwal', budget: -0.01, sat: 3, price: 0.01 }
};
const CITY_EVENT_RULES = { chance: 0.03, perQuarter: 2, cityGapQ: 4, satQ: 2, stocks: 2 };
const CITY_TAG_SECTORS = { ore: ['Przemysł'], ind: ['Przemysł', 'Chemia'], rail: ['Transport i logistyka'], port: ['Transport i logistyka'], uni: ['Badania'], spa: ['Turystyka'], fin: ['Finanse'], agr: ['Żywność'], tec: ['Technologia'], en: ['Energia'] };

function canCityHaveEvent(c, id) {
    if (Number.isFinite(c.lastEventQ) && macro.quarter - c.lastEventQ < CITY_EVENT_RULES.cityGapQ) return false;
    if (id === 'discovery') return !c.tags.includes('ore') && (c.open ? canAddCityTag(c, 'ore') : true);
    return c.open;
}

/** Skutek zdarzenia w mieście (i dla sektorów miasta według tagów); mail tylko, gdy gracz darował miastu pieniądze. */
function applyCityEvent(c, id) {
    const e = CITY_EVENTS[id];
    if (!e || !canCityHaveEvent(c, id)) return false;
    c.lastEventQ = macro.quarter; cityStateCache.key = null;
    const k = id === 'flood' && typeof getCityFloodFactor === 'function' ? getCityFloodFactor(c) : 1; // 0.19.2c: wały przeciwpowodziowe — skutki powodzi o 70% mniejsze
    if (e.budget && c.open) applyCityEventMoney(c, id, Math.abs(Number(c.budget) || 0) * e.budget * k); // 0.19.2b: druga strona to spółki (naprawy, opłaty)
    if (e.sat) c.eventAdj = { v: e.sat * k, untilQ: macro.quarter + CITY_EVENT_RULES.satQ };
    if (e.residents) c.share = Math.max(0, c.share * (1 + e.residents));
    if (e.infra) c.infrastructureLevel = Math.max(0.2, (Number(c.infrastructureLevel) || 1) + e.infra * k);
    if (e.tag) { if (c.open) addCityTag(c, e.tag); else { c.discovery = true; c.tags = c.tags.includes(e.tag) ? c.tags : [...c.tags.slice(0, CITY_TIER_MAX_TAGS[c.tier] - 1), e.tag]; } }
    if (e.price && c.open) {
        const sectors = new Set(c.tags.flatMap(t => CITY_TAG_SECTORS[t] || []));
        const pool = stocks.filter(s => !s.assetType && !s.isBankrupt && (s.sector || []).some(x => sectors.has(x)));
        for (let i = 0; i < CITY_EVENT_RULES.stocks && pool.length; i++) { const s = pool.splice(Math.floor(Math.random() * pool.length), 1)[0]; applyPriceEffect(s.symbol, e.price, e.price > 0 ? 'positive' : 'negative', 'company'); }
    }
    c.events = [...(c.events || []), { q: macro.quarter, id }].slice(-8);
    const text = `${c.name}: ${e.name.toLowerCase()}.`;
    if (typeof addMacroLog === 'function') addMacroLog(text);
    if ((Number(c.playerDonatedAmount) || 0) > 0 && typeof politicalMail === 'function') politicalMail({ sender: 'OBSER', subject: `${c.name}: ${e.name.toLowerCase()}`, body: text, importance: 1 });
    return true;
}

/** Pieniądze zdarzenia (0.19.2b, drobne 2): koszt miasta płaci spółce (naprawa, usługa), wpływ pochodzi od spółki (licencja, opłata, inwestor); bez spółki — bez przepływu. */
const CITY_EVENT_PAYEES = { grid: ['Energia'], flood: ['Budowlany'], epidemic: ['Medycyna'], strike: ['Usługi'], festival: ['Media', 'Turystyka', 'Usługi'], discovery: ['Przemysł'], fair: ['Usługi', 'Media'], investment: null };
function applyCityEventMoney(c, id, amount) {
    const want = CITY_EVENT_PAYEES[id], pool = stocks.filter(s => !s.assetType && !s.isBankrupt && (!want || (s.sector || []).some(x => want.includes(x)))), local = pool.filter(s => s.hq === c.id);
    const s = getRandomElement(local.length ? local : pool);
    if (!s || !(Math.abs(amount) > 0)) return 0;
    const a = amount > 0 ? Math.min(amount, Math.max(0, s.cash) * 0.05) : Math.min(-amount, Math.max(0, c.budget));
    if (!(a > 0)) return 0;
    const sign = amount > 0 ? 1 : -1;
    c.budget += sign * a; adjustCompanyCash(s, -sign * a); adjustBalanceSheet(s, { assets: -sign * a, retainedEarnings: -sign * a });
    recordPayment(sign > 0 ? s : 'external:miasto', sign > 0 ? 'external:miasto' : s, a, `${c.name}: ${CITY_EVENTS[id].name.toLowerCase()}`);
    return sign * a;
}
function processCityEventsQuarterly() {
    let n = 0;
    for (const c of getAllCities().sort(() => Math.random() - 0.5)) {
        if (n >= CITY_EVENT_RULES.perQuarter) break;
        if (Math.random() >= CITY_EVENT_RULES.chance * (c.open ? 1 : 0.25)) continue;
        const ids = Object.keys(CITY_EVENTS).filter(id => c.open || id === 'discovery'), id = getRandomElement(ids);
        if (applyCityEvent(c, id)) n++;
    }
    if (typeof cityLocalCount === 'object') cityLocalCount = { q: macro.quarter, n }; // 0.19.2c D5: imprezy miejskie w tym samym limicie
    return n;
}

// ---------------------------------------------------------------------------------
// C7: infrastruktura 0–100 (budżet MI na miasta), policja, bezpieczeństwo, zadowolenie i poziom życia miasta
// ---------------------------------------------------------------------------------
const CITY_STATE_RULES = { miShare: 0.3, pointCost: 150_000, wearPoints: 40, securityPolicy: 8, cleanAir: -5, tierSecurity: [0, -3, 0, 2], uniEdu: 6 };
const LIFE_FACTOR_IDS = ['consumption', 'health', 'safety', 'education', 'information'];
let cityStateCache = { key: null, map: null };

/** Odchylenie zanieczyszczenia miasta: tagi (M12) + polityka i zdarzenia, po odjęciu średniej ważonej (kraj bez przesunięcia). */
function getCityPollution(c) {
    const own = x => (hasCityPolicy(x, 'clean_air') ? CITY_STATE_RULES.cleanAir : 0) + (Number(x.pollutionAdj) || 0) + (x.capOver > 0 ? CITY_CAPACITY_RULES.overPollution : 0) + (Number(x.emDev) || 0); // 0.19.2b G2 (pojemność), G2a (emisje biur)
    const pop = Number(society?.population) || 1, mean = getOpenCities().reduce((t, x) => t + own(x) * getCityResidents(x), 0) / pop;
    return clampValue(getCountryPollution() + getCityTagPollution(c) + (c ? own(c) : 0) - mean, 0, 100); // c = null: prowincja (średnia ważona miast i prowincji = kraj)
}
/** Bezpieczeństwo miasta = kraj ± polityka „Bezpieczeństwo” (policja +1 poziom) ± szczebel. */
function getCitySecurity(c) {
    const base = typeof getHomeSecurityLevel === 'function' ? Number(getHomeSecurityLevel()) || 50 : 50;
    return c ? clampValue(base + (hasCityPolicy(c, 'security') ? CITY_STATE_RULES.securityPolicy : 0) + CITY_STATE_RULES.tierSecurity[c.tier], 0, 100) : base;
}
function getCityPoliceLevel(c) { return (Number(oversight?.police?.level) || 0) + (hasCityPolicy(c, 'security') ? 1 : 0); }
/** Budżet policji MOiB dzielony według mieszkańców i korupcji lokalnej (w 0.19.2a równa); prowincja dostaje resztę, suma = budżet policji (H8). */
function getCityPoliceBudget(c) {
    const total = Number(oversight?.police?.budget) || 0, pop = Number(society?.population) || 1;
    const w = x => getCityResidents(x) * (hasCityPolicy(x, 'security') ? 1.2 : 1), sum = getOpenCities().reduce((t, x) => t + w(x), 0) + getProvinceResidents();
    return c ? total * w(c) / (sum || pop) : total * getProvinceResidents() / (sum || pop);
}

/** Pięć czynników poziomu życia miasta (jak kraj, getLifeFactors) jako odchylenie od kraju; średnia ważona miast i prowincji = kraj (C7). */
function getCityLifeTable() {
    const key = `${macro?.quarter}|${getOpenCities().length}`;
    if (cityStateCache.key === key && cityStateCache.map) return cityStateCache.map;
    const base = typeof getLifeFactors === 'function' && society?.energy ? getLifeFactors() : Object.fromEntries(LIFE_FACTOR_IDS.map(k => [k, 60]));
    const open = getOpenCities(), pop = Number(society?.population) || 1, P = getCountryPollution(), S = getCitySecurity(null), wage = typeof getAverageWageIndex === 'function' ? Number(getAverageWageIndex()) || 1 : 1;
    const resSum = open.reduce((t, c) => t + getCityResidents(c), 0) || 1, infraMean = open.reduce((t, c) => t + getCityInfra(c) * getCityResidents(c), 0) / resSum;
    const R = CITY_MIGRATION_RULES, dev = c => ({
        consumption: 20 * wage * (R.tierWage[c.tier] + (c.tags || []).reduce((t, x) => t + (R.tagWage[x] || 0), 0)),
        health: -0.2 * (getCityPollution(c) - P),
        safety: 0.8 * (getCitySecurity(c) - S),
        education: (c.tags || []).includes('uni') ? CITY_STATE_RULES.uniEdu : 0,
        information: 0.1 * (getCityInfra(c) - infraMean) + (typeof getCityBroadbandLife === 'function' ? getCityBroadbandLife(c) : 0), // 0.19.2b G7: łącza
        ...(typeof getCityCoverageMean === 'function' ? { consumption: 20 * wage * (R.tierWage[c.tier] + (c.tags || []).reduce((t, x) => t + (R.tagWage[x] || 0), 0)) + 0.1 * getCityCoverageMean(c) } : {}) // 0.19.2b G3: usługi lokalne (średnia zero przez D)
    });
    const devs = Object.fromEntries(open.map(c => [c.id, dev(c)])), D = {};
    for (const k of LIFE_FACTOR_IDS) D[k] = open.reduce((t, c) => t + devs[c.id][k] * getCityResidents(c), 0) / pop;
    const neglect = typeof getInfraNeglectPenalty === 'function' && society?.ministries ? getInfraNeglectPenalty() : 0;
    const row = d => { const f = Object.fromEntries(LIFE_FACTOR_IDS.map(k => [k, (Number(base[k]) || 0) + (d ? d[k] : 0) - D[k]])); return { f, life: LIFE_FACTOR_IDS.reduce((t, k) => t + f[k], 0) / LIFE_FACTOR_IDS.length - neglect }; };
    const map = Object.fromEntries(open.map(c => [c.id, row(devs[c.id])]));
    map.province = row(null);
    map.country = { f: { ...base }, life: LIFE_FACTOR_IDS.reduce((t, k) => t + (Number(base[k]) || 0), 0) / LIFE_FACTOR_IDS.length - neglect }; // kraj w tym samym kwartale (getLifeQuality)
    cityStateCache = { key, map };
    return map;
}
function getCityLifeFactors(c) { return getCityLifeTable()[c ? c.id : 'province']?.f || null; }
function getCityLife(c) { const r = getCityLifeTable()[c ? c.id : 'province']; return r ? r.life : getCountryLife(); }
function getCountryLife() { return Number(society?.energy?.life) || 60; }
function getCountryPollution() { return Number(society?.energy?.pollution) || 40; }

/** Zadowolenie 0–100 (H23): 0,4 × poziom życia + 0,3 × (100 − zanieczyszczenie) + 0,15 × infrastruktura + 0,15 × bezpieczeństwo + skutki zdarzeń. */
function getCitySatisfaction(c) {
    const ev = c?.eventAdj && c.eventAdj.untilQ > macro.quarter ? Number(c.eventAdj.v) || 0 : 0;
    return clampValue(0.4 * getCityLife(c) + 0.3 * (100 - getCityPollution(c)) + 0.15 * getCityInfra(c) + 0.15 * getCitySecurity(c) + ev + (c?.capOver > 0 ? CITY_CAPACITY_RULES.overSatisfaction : 0), 0, 100); // 0.19.2b G2: ponad pojemność −5
}
function getOpenCitiesSatisfactionMean() {
    const open = getOpenCities(), w = open.map(getCityResidents), s = w.reduce((t, v) => t + v, 0) || 1;
    return open.reduce((t, c, i) => t + getCitySatisfaction(c) * w[i], 0) / s;
}

/** Co kwartał: 30% utrzymania MI na infrastrukturę miast według mieszkańców i potrzeb (H8), zużycie jak przepustowość kraju; zapis zadowolenia. */
function processCityStateQuarterly() {
    const R = CITY_STATE_RULES, open = getOpenCities(), upkeep = Math.max(0, Number(society?.infra?.lastUpkeep) || 0), price = Number(society?.priceLevel) || 1;
    const wear = R.wearPoints * (typeof getInfraLevel === 'function' ? Number(getInfraLevel().wear) || 0.02 : 0.02) / 4;
    const w = open.map(c => getCityResidents(c) * clampValue(1 + (60 - getCityInfra(c)) / 50, 0.2, 2)), prov = getProvinceResidents(), sum = w.reduce((t, v) => t + v, 0) + prov || 1;
    const alloc = {};
    open.forEach((c, i) => {
        const money = upkeep * R.miShare * w[i] / sum, res = Math.max(1, getCityResidents(c));
        alloc[c.id] = money; c.miAlloc = Math.round(money);
        const points = money / (R.pointCost * res / 1e6 * price) - wear;
        c.infrastructureLevel = Math.max(0.2, (Number(c.infrastructureLevel) || 1) + points / 20);
        if (getCityInfra(c) >= 100) c.infrastructureLevel = 1 + (100 - (c.infraStart ?? 70)) / 20;
    });
    alloc.province = upkeep * R.miShare * prov / sum;
    cityStateCache.key = null;
    for (const c of open) c.satisfaction = Math.round(getCitySatisfaction(c));
    return alloc;
}

/** H25: podsumowanie licznika dekady (darowizny na miasta, wsparci i wygrani kandydaci). */
function summarizeDecadeCity(d) {
    if (!d) return null;
    const e = Object.entries(d.gifts || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
    return { sum: Math.round(e.reduce((t, [, v]) => t + v, 0)), n: e.length, top: e[0] ? (getCityById(e[0][0])?.name || e[0][0]) : null, backed: Number(d.backed) || 0, won: Number(d.won) || 0 };
}
