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
function makeCityState(def, budget) {
    const capShare = getCityDefs(getStartCountry())[0].share, ratio = def.share / capShare;
    const population = Math.max(1000, Math.round((Number(city.population) || 35000) * ratio));
    const policy = getRandomElement(['infrastructure', 'business', 'infrastructure']);
    return { id: def.id, name: def.name, tier: def.tier, region: def.region, share: def.share, tags: [...def.tags], open: def.start, openedQ: def.start ? 0 : null,
        infraStart: def.infra, infrastructureLevel: 1, population, budget: def.start ? Math.round(budget) : 0, baseExpenses: Math.round(CITY_BASE_EXPENSES * ratio),
        mayor: { name: getRandomElement(MAYOR_NAMES), policy, policies: [policy], support: 55, taxModifier: MAYOR_POLICIES[policy].taxModifier },
        playerDonatedAmount: 0, events: [], residents: 0 };
}

/** Nowa gra (z initCityModel): Stolica w `city`, pozostałe miasta w `cities`. Drugi raz nic nie robi. */
function initCities() {
    const defs = getCityDefs(getStartCountry()), cap = defs[0];
    if (city.id === cap.id && Object.keys(cities).length === defs.length - 1) return false;
    Object.assign(city, { id: cap.id, name: cap.name, tier: 1, region: null, share: cap.share, tags: [...cap.tags], open: true, openedQ: 0, infraStart: cap.infra, events: [], residents: 0 });
    if (!Number.isFinite(city.baseExpenses)) city.baseExpenses = CITY_BASE_EXPENSES;
    const others = defs.slice(1), openShare = others.filter(d => d.start).reduce((t, d) => t + d.share, 0);
    const pool = CITY_START_BUDGET_TOTAL * (1 - CITY_CAPITAL_BUDGET_SHARE);
    cities = Object.fromEntries(others.map(d => [d.id, makeCityState(d, pool * d.share / openShare)]));
    updateCityResidents();
    if (typeof society === 'object' && society) initCityLinks();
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
    return Math.max(0, CITY_TAX_RATE + first + (m.policies || []).slice(1).reduce((t, p) => t + (MAYOR_POLICIES[p]?.taxModifier || 0), 0));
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
        if (l) { plan.push({ q: q + 2, type: 'road_link', link: [l.a, l.b] }); plan.sort((x, y) => x.q - y.q); cityMeta.nextLinkQ = q + CITY_OPEN_RULES.linkEveryQ; }
    }
    if (Array.isArray(plan) && q >= cityMeta.nextRailQ) {
        cityMeta.nextRailQ = q + CITY_OPEN_RULES.railEveryQ;
        const l = Math.random() < CITY_OPEN_RULES.railChance && cityLinks.find(x => x.road && !x.rail && !getCityLinkState(x, 'rail') && getCityById(x.a)?.open && getCityById(x.b)?.open);
        if (l) { plan.push({ q: q + 2, type: 'rail_link', link: [l.a, l.b] }); plan.sort((x, y) => x.q - y.q); }
    }
    if (q - cityMeta.lastOpenQ >= CITY_OPEN_RULES.openGapQ) {
        const c = Object.values(cities).filter(x => !x.open && isCityConnected(x) && isCityReadyToOpen(x)).sort((x, y) => x.tier - y.tier || y.share - x.share)[0];
        if (c) openCity(c, c.discovery ? 'odkrycie złoża' : '');
    }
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
