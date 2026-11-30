// =================================================================================
// city_projects.js — 0.19.2c „Projekty i eventy miejskie”, logika bez DOM.
// D1: katalog projektów miejskich (CITY_PROJECTS) z limitami na miasto i warunkami; projekt pojawia się z potrzeby miasta.
// Megaprojekty krajowe (elektrownia jądrowa, morska farma wiatrowa) zostają w MEGA_PROJECTS (state.js) bez zmian.
// Obiekty gotowe i w budowie: `cityObjects` (zapis v32). Lotniska (D4) buduje plan infrastruktury państwa (infrastructure.js) z miastem.
// =================================================================================

let cityObjects = [];   // [{ id, c, t, lvl, state: 'build' | 'done', q, doneQ, pid }]

const CITY_RIVERS = { // „miasto z rzeką (pole w danych)”: most i wały
    PL: ['waw', 'krk', 'gda', 'wro', 'poz', 'elb', 'kon'], DE: ['ber', 'ham', 'mun', 'kol', 'fra', 'stu', 'lei', 'bon', 'lev', 'off', 'hei', 'hal'],
    US: ['was', 'nyc', 'chi', 'phl', 'det', 'pdx', 'spo', 'buf', 'hfd'], CZ: ['pra', 'brn', 'ost', 'plz', 'olo', 'hra', 'par', 'kvy']
};
const cityHasRiver = c => (CITY_RIVERS[typeof getStartCountry === 'function' ? getStartCountry() : 'PL'] || []).includes(c?.id);
const isSpaceEurekaDone = () => !!(typeof society === 'object' && society?.eurekas?.space); // eureka „Loty kosmiczne” z Nauki 2 (do tego czasu port kosmiczny ukryty)
const cityHasRail = c => typeof cityLinks === 'object' && cityLinks.some(l => (l.a === c.id || l.b === c.id) && l.rail);
const cityLinkCount = c => typeof cityLinks === 'object' ? cityLinks.filter(l => (l.a === c.id || l.b === c.id) && (l.road || l.rail)).length : 0;
function getOfficeReitOccupancy() {
    const list = (typeof stocks === 'object' ? stocks : []).filter(s => s.assetType === 'REIT' && !s.isBankrupt && s.reit?.type === 'office');
    return list.length ? list.reduce((t, s) => t + (Number(s.reit.occupancy) || 0), 0) / list.length : 0;
}

// lim: limit według szczebla [–, Stolica, wojewódzkie, powiatowe]; cost: koszt w Stolicy (wojewódzkie ×0,7, powiatowe ×0,4); q: kwartały budowy
// ord: zamawiający (miasto albo spółka/konsorcjum), min: ministerstwo współfinansujące; bonus jak dawne megaprojekty (wzrost przychodu na kw., wycena, kondycja)
const CITY_PROJECTS = {
    airport:     { name: 'Lotnisko', icon: 'samolot', infra: true, lim: [0, 2, 1, 1], cost: 2_800_000, q: 10, sectors: ['Turystyka', 'Transport i logistyka'], ord: 'state', min: 'infra', bonus: { growth: 0.004, valuation: 0.02, health: 0.2 },
                   cond: c => c.tier <= 2 || getCityInfra(c) >= 60, why: 'infrastruktura 60' },
    station:     { name: 'Dworzec kolejowy', icon: 'magistrala', lim: [0, 4, 4, 4], cost: 8e6, q: 3, sectors: ['Transport i logistyka', 'Budowlany'], ord: 'city', min: 'infra', bonus: { growth: 0.003, valuation: 0.01, health: 0.15 },
                   cond: c => cityHasRail(c) && (!countCityObjects(c, 'station') || (Number(c.share) || 0) >= (Number(c.stationShare) || 0) * 1.03), why: 'połączenie kolejowe' },
    spaceport:   { name: 'Port kosmiczny', icon: 'rakieta', lim: [0, 1, 1, 1], country: 3, cost: 90e6, q: 12, sectors: ['Technologia', 'Obronność', 'Przemysł'], ord: 'state', min: 'defense', national: 0.3, bonus: { growth: 0.008, valuation: 0.05, health: 0.4 },
                   cond: () => isSpaceEurekaDone(), hidden: () => !isSpaceEurekaDone(), why: 'eureka „Loty kosmiczne”' },
    stadium:     { name: 'Stadion', icon: 'medal', lim: [0, 1, 1, 1], cost: 30e6, q: 6, sectors: ['Usługi', 'Turystyka', 'Media'], ord: 'city', min: null, bonus: { growth: 0.006, valuation: 0.03, health: 0.3 }, legacy: 'stadium',
                   cond: () => true, nameOf: c => c.tier === 1 ? 'Stadion Narodowy' : c.tier === 3 ? 'Stadion miejski' : 'Stadion' },
    skyscraper:  { name: 'Wieżowiec', icon: 'blok', lim: [0, 10, 4, 1], cost: 12e6, q: 4, sectors: ['Finanse', 'Nieruchomości'], ord: 'company', min: null, bonus: { growth: 0.003, valuation: 0.02, health: 0.1 }, cap: 2,
                   cond: () => getOfficeReitOccupancy() >= 0.9, why: 'obłożenie biur 90%' },
    ringroad:    { name: 'Obwodnica miejska', icon: 'transport-land', lim: [0, 2, 1, 1], cost: 15e6, q: 5, sectors: ['Transport i logistyka', 'Budowlany'], ord: 'city', min: 'infra', bonus: { growth: 0.004, valuation: 0.02, health: 0.2 }, pol: -3, cap: 3,
                   cond: c => getCityInfra(c) >= 40, why: 'infrastruktura 40' },
    metro:       { name: 'Metro', icon: 'magistrala', lim: [0, 3, 3, 0], cost: 50e6, q: 8, sectors: ['Transport i logistyka', 'Nieruchomości'], ord: 'city', min: 'infra', bonus: { growth: 0.008, valuation: 0.04, health: 0.3 }, pol: -2, legacy: 'metro', stage: true,
                   cond: c => c.tier <= 2 && (Number(c.share) || 0) > 0.04 && getCityInfra(c) >= 65, why: 'infrastruktura 65' },
    bridge:      { name: 'Most', icon: 'szlak', lim: [0, 2, 2, 2], cost: 20e6, q: 5, sectors: ['Transport i logistyka', 'Budowlany'], ord: 'city', min: 'infra', bonus: { growth: 0.004, valuation: 0.02, health: 0.2 }, cap: 2, legacy: 'bridge',
                   cond: c => cityHasRiver(c), why: 'rzeka' },
    research:    { name: 'Centrum badawcze', icon: 'badania', lim: [0, 1, 1, 1], cost: 25e6, q: 5, sectors: ['Badania', 'Medycyna', 'Technologia'], ord: 'state', min: 'science', bonus: { growth: 0.006, valuation: 0.05, health: 0.3 }, legacy: 'research', science: 2,
                   cond: c => !!c.uni || stocks.some(s => s.assetType === 'ResearchInstitute' && !s.isBankrupt && s.hq === c.id), why: 'uczelnia albo instytut' },
    techcampus:  { name: 'Kampus technologiczny', icon: 'serwer', lim: [0, 1, 1, 1], cost: 40e6, q: 6, sectors: ['Technologia', 'Gaming', 'Badania'], ord: 'state', min: 'science', bonus: { growth: 0.009, valuation: 0.05, health: 0.3 }, legacy: 'techcampus',
                   cond: c => (c.tags || []).some(t => t === 'uni' || t === 'tec'), why: 'tag akademicki albo technologiczny' },
    expo:        { name: 'Centrum wystawiennicze', icon: 'firma', lim: [0, 2, 1, 0], cost: 22e6, q: 5, sectors: ['Usługi', 'Media', 'Dobra konsumpcyjne'], ord: 'city', min: null, bonus: { growth: 0.005, valuation: 0.03, health: 0.2 }, legacy: 'expo',
                   cond: c => c.tier <= 2 },
    tram:        { name: 'Tramwaj', icon: 'transport-land', lim: [0, 3, 3, 0], cost: 10e6, q: 4, sectors: ['Usługi', 'Transport i logistyka'], ord: 'city', min: 'infra', bonus: { growth: 0.003, valuation: 0.01, health: 0.1 }, pol: -2, stage: true,
                   cond: c => c.tier <= 2 },
    econzone:    { name: 'Strefa ekonomiczna', icon: 'huta', lim: [0, 1, 1, 1], cost: 10e6, q: 4, sectors: ['Przemysł', 'Chemia'], ord: 'city', min: null, bonus: { growth: 0.004, valuation: 0.02, health: 0.2 }, pol: 3,
                   cond: c => (c.tags || []).includes('ind') || cityLinkCount(c) >= 2, why: 'zagłębie przemysłowe albo 2 połączenia' },
    incinerator: { name: 'Spalarnia odpadów', icon: 'ogien', lim: [0, 1, 1, 0], cost: 8e6, q: 4, sectors: ['Energia', 'Usługi'], ord: 'city', min: null, bonus: { growth: 0.002, valuation: 0.01, health: 0.1 }, municipal: 10, mayor: -3,
                   cond: c => c.tier <= 2 },
    arena:       { name: 'Hala widowiskowo-sportowa', icon: 'gwiazdka', lim: [0, 1, 1, 1], cost: 9e6, q: 3, sectors: ['Media', 'Turystyka'], ord: 'city', min: null, bonus: { growth: 0.003, valuation: 0.015, health: 0.1 },
                   cond: () => true },
    opera:       { name: 'Filharmonia', icon: 'megafon', lim: [0, 1, 1, 0], cost: 9e6, q: 4, sectors: ['Media', 'Turystyka'], ord: 'city', min: null, bonus: { growth: 0.002, valuation: 0.015, health: 0.1 },
                   cond: c => c.tier <= 2 },
    floodwall:   { name: 'Wały przeciwpowodziowe', icon: 'blokada', lim: [0, 1, 1, 1], cost: 5e6, q: 2, sectors: ['Budowlany', 'Nieruchomości'], ord: 'city', min: 'infra', bonus: { growth: 0.002, valuation: 0.01, health: 0.2 }, renewQ: 40,
                   cond: c => cityHasRiver(c), why: 'rzeka' }
};
const CITY_PROJECT_TIER_COST = [0, 1, 0.7, 0.4];
const CITY_PROJECT_RULES = { buildCap: [0, 1, 1, 1], countryCap: 8, // decyzja użytkownika (2026-11-30): w mieście kolejny projekt dopiero po odbiorze poprzedniego (obiekty wielkiej imprezy z pierwszeństwem)
    chance: 0.45, perQuarter: 1 }; // strojenie po serii końcowej (0,35: suma bonusów wzrostu 0,81 bazy) // chance: szansa na nowy projekt w kraju na kwartał (kalibracja D0)

function getCityProjectDef(t) { return CITY_PROJECTS[t] || null; }
function getCityProjectName(c, t) { const d = CITY_PROJECTS[t]; return d?.nameOf ? d.nameOf(c) : d?.name || t; }
function getCityProjectCost(c, t) { return Math.round((CITY_PROJECTS[t]?.cost || 0) * CITY_PROJECT_TIER_COST[c?.tier || 3]); }
/** Obiekty typu w mieście (gotowe i w budowie); wały po 10 latach wymagają odnowienia (stare się nie liczą). */
function countCityObjects(c, t, state = null) {
    const renew = CITY_PROJECTS[t]?.renewQ, now = typeof macro === 'object' ? macro.quarter : 0;
    return cityObjects.filter(o => o.c === c.id && o.t === t && (!state || o.state === state) && !(renew && o.state === 'done' && now - o.doneQ >= renew)).length;
}
function countCountryObjects(t) { return cityObjects.filter(o => o.t === t).length; }
function getCityProjectLimit(c, t) { const d = CITY_PROJECTS[t]; return d ? d.lim[c.tier] || 0 : 0; }
function countCityBuilds(c) { return cityObjects.filter(o => o.c === c.id && o.state === 'build').length; }
function countCountryBuilds() { return cityObjects.filter(o => o.state === 'build').length; }

/** Stan typu w mieście dla katalogu (54): { n, lim, st, why } — st: possible, build, full, cond, budget, hidden. */
function getCityProjectStatus(c, t) {
    const d = CITY_PROJECTS[t], lim = getCityProjectLimit(c, t), n = countCityObjects(c, t);
    if (!d || (d.hidden && d.hidden()) || lim <= 0) return { n, lim, st: 'hidden' };
    if (cityObjects.some(o => o.c === c.id && o.t === t && o.state === 'build')) return { n, lim, st: 'build' };
    if (n >= lim || (d.country && countCountryObjects(t) >= d.country)) return { n, lim, st: 'full' };
    if (!d.cond(c)) return { n, lim, st: 'cond', why: d.why || '' };
    if (c.projDeferQ === macro.quarter && c.projDeferT === t) return { n, lim, st: 'budget' };
    return { n, lim, st: 'possible' };
}
function canStartCityProject(c, t, priority = false) {
    if (!c?.open || CITY_PROJECTS[t]?.infra) return false;
    const st = getCityProjectStatus(c, t).st;
    if (priority) return st === 'possible' || st === 'cond' || st === 'budget'; // D6: obiekt wielkiej imprezy ma pierwszeństwo (poza limitem w budowie i warunkiem potrzeby), limit typu zostaje
    return st === 'possible' && countCityBuilds(c) < CITY_PROJECT_RULES.buildCap[c.tier] && countCountryBuilds() < CITY_PROJECT_RULES.countryCap;
}

/** Potrzeba miasta (waga wyboru typu): pojemność, zanieczyszczenie, pokrycie usług, polityka; bez potrzeby — waga 1. */
function getCityProjectNeed(c, t) {
    const d = CITY_PROJECTS[t], pol = typeof getCityPollution === 'function' ? getCityPollution(c) : 40, cap = (Number(c.capUsed) || 0) / Math.max(1, Number(c.capPool) || 1);
    let w = 1;
    if (d.cap) w += 2 * Math.max(0, cap - 0.7) / 0.3;
    if (d.pol < 0) w += Math.max(0, pol - 45) / 15;
    if (d.municipal && typeof getCityCoverage === 'function') w += Math.max(0, 80 - getCityCoverage(c).municipal) / 10;
    if (t === 'floodwall') w += 1;
    if (d.min === 'infra' && hasCityPolicy(c, 'infrastructure')) w *= 1.5;
    if (d.sectors.includes('Turystyka') && hasCityPolicy(c, 'tourism')) w *= 1.5;
    return w;
}

/** Wybór projektu z potrzeby: miasto według mieszkańców (z wolnym miejscem w budowie), potem typ według potrzeby. Zwraca { c, t } albo null. */
function pickCityProject() {
    const open = getOpenCities().map(c => ({ c, types: Object.keys(CITY_PROJECTS).filter(t => canStartCityProject(c, t)) })).filter(x => x.types.length);
    if (!open.length) return null;
    const pick = pickWeighted(open, x => Math.max(1, getCityResidents(x.c)) * x.types.length);
    return { c: pick.c, t: pickWeighted(pick.types, t => getCityProjectNeed(pick.c, t)) };
}

/** Projekt miejski: projekt specjalny z miastem (wpis w `specialProjects.active`) i obiekt w budowie (`cityObjects`). */
function createCityProject(c, t, { priority = false } = {}) {
    if (!canStartCityProject(c, t, priority)) return null;
    const d = CITY_PROJECTS[t], cost = getCityProjectCost(c, t), fin = planCityProjectFunding(c, t, cost);
    if (!fin) { c.projDeferQ = macro.quarter; c.projDeferT = t; return null; } // D2: miasto bez pieniędzy odkłada projekt
    const project = createProject({ id: t, name: `${getCityProjectName(c, t)} — ${c.name}`, icon: d.icon, cost, quarters: d.q, sectors: d.sectors, bonus: d.bonus }, { cityId: c.id, orderer: d.ord, ministry: d.min, fin });
    if (!project) return null;
    cityObjects.push({ id: project.id, c: c.id, t, lvl: countCityObjects(c, t) + 1, state: 'build', q: macro.quarter, doneQ: null, pid: project.id });
    return project;
}

/** Ukończony obiekt: stan „done” i skutki w mieście (zanieczyszczenie, pojemność, usługi, nauka, tag, burmistrz). */
function completeCityObject(project) {
    const o = cityObjects.find(x => x.pid === project.id), c = o && getCityById(o.c), d = o && CITY_PROJECTS[o.t];
    if (!o || !c) return null;
    o.state = 'done'; o.doneQ = macro.quarter;
    if (d.pol) c.pollutionAdj = (Number(c.pollutionAdj) || 0) + d.pol;
    if (d.cap) c.capInv = (Number(c.capInv) || 0) + d.cap;
    if (d.municipal) c.municipalObj = (Number(c.municipalObj) || 0) + d.municipal;
    if (d.mayor && c.mayor) c.mayor.support = clampValue((Number(c.mayor.support) || 50) + d.mayor, 0, 100);
    if (o.t === 'station') c.stationShare = Number(c.share) || 0;
    if (o.t === 'techcampus' && !(c.tags || []).includes('uni') && canAddCityTag(c, 'uni')) addCityTag(c, 'uni');
    if (typeof cityStateCache === 'object') cityStateCache.key = null;
    return o;
}
function dropCityObject(project) { cityObjects = cityObjects.filter(o => o.pid !== project.id || o.state === 'done'); }

/** Co kwartał (z processSpecialProjectsQuarterly): nowy projekt miejski z potrzeby, najwyżej 1 na kwartał. */
function processCityProjectsQuarterly() {
    if (typeof getOpenCities !== 'function' || !city?.id) return null;
    payCityProjectFees(); // D2
    if (Math.random() >= CITY_PROJECT_RULES.chance) return null;
    const pick = pickCityProject();
    return pick ? createCityProject(pick.c, pick.t) : null;
}

// Wpływ obiektów miasta na pokrycie usług komunalnych i powódź (wały: skutki o 70% mniejsze)
const getCityMunicipalObjAdj = c => Number(c?.municipalObj) || 0;
const getCityFloodFactor = c => countCityObjects(c, 'floodwall', 'done') ? 0.3 : 1;

// ---------------------------------------------------------------------------------
// D2: kto zamawia i kto płaci — miasto (budżet, dług do 2 × roczny budżet), państwo (saldo ministerstwa, bez dopłaty skarbu), konsorcjum spółek;
// opłata z obiektu (H16): uczestnik konsorcjum bez bonusu (spoza miasta albo spoza sektorów) dostaje 4–6% wkładu rocznie przez 20 kw. od zamawiającego.
// ---------------------------------------------------------------------------------
const CITY_FUNDING_RULES = { city: { city: 0.25, state: 0.05 }, state: { city: 0.1, state: 0.35 }, cityMin: 0.02, stateBalance: 0.5, debtYears: 2, fee: [0.04, 0.06], feeQ: 20 };
const CITY_ORDERER_NAMES = { city: 'miasto', state: 'państwo', company: 'spółka' };
const MINISTRY_SHORT = { infra: 'MI', health: 'MZ', science: 'MN', defense: 'MOiB' };

/** Roczny budżet miasta (wpływy z ostatniego roku; przed pierwszym rokiem — stan budżetu). */
function getCityAnnualBudget(c) { const y = c?.lastYear, inc = y ? (Number(y.citizen) || 0) + (Number(y.corp) || 0) + (Number(y.grant) || 0) : 0; return inc > 0 ? inc : Math.max(0, Number(c?.budget) || 0); }
function getCityDebtLimit(c) { return CITY_FUNDING_RULES.debtYears * getCityAnnualBudget(c); }
/** Ile miasto może wydać bez przekroczenia limitu długu. */
function getCitySpendRoom(c) { return Math.max(0, (Number(c?.budget) || 0) + getCityDebtLimit(c)); }
function getMinistryRoom(id) { const m = id && typeof getMinistry === 'function' ? getMinistry(id) : null; return m ? Math.max(0, Number(m.budget?.balance) || 0) * CITY_FUNDING_RULES.stateBalance : 0; }

/** Plan finansowania: { city, state, cons, bonds } w PLN (suma = koszt); null = miasto odkłada projekt (brak pieniędzy w budżecie). */
function planCityProjectFunding(c, t, cost) {
    const d = CITY_PROJECTS[t], R = CITY_FUNDING_RULES, sh = d.ord === 'company' ? { city: 0, state: 0 } : R[d.ord] || R.city;
    const cityPay = Math.min(sh.city * cost, getCitySpendRoom(c) * 0.5);
    if (d.ord === 'city' && cityPay < R.cityMin * cost) return null;
    const statePay = d.min ? Math.min(sh.state * cost, getMinistryRoom(d.min)) : 0;
    return { city: Math.round(cityPay), state: Math.round(statePay), cons: Math.max(0, Math.round(cost - cityPay - statePay)), bonds: 0 };
}
/** Udział spółki w bonusie projektu w mieście: siedziba 100%, oddział 50%, inne 0 — przy pasującym sektorze (D3, M7). */
function getCityBonusWeight(stock, cityId, sectors) {
    if (!stock || stock.assetType || stock.isBankrupt || !cityId) return 0;
    const own = new Set([...(stock.sector || []), ...(typeof getStockSegments === 'function' ? getStockSegments(stock).map(s => s.sector) : [])]);
    if (!(sectors || []).some(n => own.has(canonicalSectorName(n)))) return 0;
    return stock.hq === cityId ? 1 : (stock.branches || []).some(b => b.c === cityId) ? 0.5 : 0;
}
/** Start budowy projektu miejskiego: miasto i ministerstwo wpłacają swoje części (wypływ do wykonawcy i dostawców). */
function payCityProjectShares(project) {
    const f = project.fin, c = getCityById(project.cityId);
    if (!f || !c) return true;
    if (f.city > getCitySpendRoom(c)) return false;
    c.budget -= f.city;
    if (f.city > 0) recordPayment('external:miasto', 'external:projekt', f.city, `${project.name}: wkład miasta`);
    if (f.state > 0) {
        const b = getMinistry(project.ministry)?.budget, pay = Math.min(f.state, Math.max(0, Number(b?.balance) || 0));
        if (b) { b.balance -= pay; b.spent = (Number(b.spent) || 0) + pay; }
        f.state = Math.round(pay); // brak salda: projekt idzie z mniejszym wkładem państwa (skarb nie dopłaca)
        if (pay > 0) recordPayment('external:skarb-panstwa', 'external:projekt', pay, `${project.name}: wkład państwa`);
    }
    return true;
}
/** Opłaty z obiektu (H16) przyznane przy odbiorze: uczestnicy bez bonusu. */
function grantCityProjectFees(project) {
    for (const m of project.participants) {
        const s = stocks.find(x => x.symbol === m.symbol);
        if (getCityBonusWeight(s, project.cityId, project.sectors) > 0) continue;
        m.fee = +getRandomInRange(...CITY_FUNDING_RULES.fee).toFixed(3); m.feeUntil = macro.quarter + CITY_FUNDING_RULES.feeQ;
    }
}
/** Co kwartał: zamawiający (miasto w limicie długu, ministerstwo z salda) płaci opłaty z obiektów. */
function payCityProjectFees() {
    let paid = 0;
    for (const p of specialProjects.completed) {
        if (!p.cityId) continue;
        const c = getCityById(p.cityId);
        for (const m of p.participants) {
            if (!(m.fee > 0) || !(m.feeUntil > macro.quarter)) continue;
            const s = stocks.find(x => x.symbol === (m.heldBy || m.symbol) && !x.isBankrupt); if (!s) continue;
            const state = p.orderer === 'state', a = Math.min(m.amount * m.fee / 4, state ? getMinistryRoom(p.ministry) : getCitySpendRoom(c));
            if (!(a > 0)) continue;
            if (state) getMinistry(p.ministry).budget.balance -= a; else c.budget -= a;
            adjustCompanyCash(s, a); adjustBalanceSheet(s, { assets: a, retainedEarnings: a });
            recordPayment(state ? 'external:skarb-panstwa' : 'external:miasto', s, a, `Opłata z obiektu: ${p.name}`);
            m.feePaid = (Number(m.feePaid) || 0) + a; paid += a;
        }
    }
    return paid;
}

// ---------------------------------------------------------------------------------
// D3: bonusy tylko dla spółek z miasta (M7): siedziba 100%, oddział 50%, inne 0; trwają 20 kw. (H13); kolejny obiekt tego typu w mieście daje 60% poprzedniego;
// wyjątki: port kosmiczny i Stadion Narodowy (Stolica) — 30% bonusu dla pasujących spółek z całego kraju. Granice sumy na spółkę: SPECIAL_BONUS_CAP (state.js).
// ---------------------------------------------------------------------------------
const CITY_BONUS_RULES = { quarters: 20, repeat: 0.6, national: 0.3, scale: 1.35, scaleV: 0.75 }; // kalibracja sumy bonusów rynkowych do bazy D0 (±10%): seria k1 (D1–D5) dała wzrost 0,82 i wycenę 1,09 bazy przy scale 1

/** Lista { stock, w } spółek z bonusem projektu w mieście (wagi przed skalą i maleniem). */
function getCityProjectBonusTargets(project) {
    const o = cityObjects.find(x => x.pid === project.id), d = o ? CITY_PROJECTS[o.t] : null, c = getCityById(project.cityId);
    const national = d && (d.national || (o.t === 'stadium' && c?.tier === 1)) ? CITY_BONUS_RULES.national : 0;
    const out = [];
    for (const s of stocks) {
        const w = getCityBonusWeight(s, project.cityId, project.sectors) || (national && getCityBonusWeight({ ...s, hq: project.cityId, branches: [] }, project.cityId, project.sectors) ? national : 0);
        if (w > 0) out.push({ stock: s, w });
    }
    return out;
}
function getCityProjectBonusFactor(project) {
    const o = cityObjects.find(x => x.pid === project.id);
    return CITY_BONUS_RULES.scale * Math.pow(CITY_BONUS_RULES.repeat, Math.max(0, (o?.lvl || 1) - 1));
}
function grantCityProjectBonuses(project) {
    const until = macro.quarter + CITY_BONUS_RULES.quarters, k = getCityProjectBonusFactor(project), list = getCityProjectBonusTargets(project);
    for (const { stock, w } of list) {
        if (!Array.isArray(stock.specialBonuses)) stock.specialBonuses = [];
        stock.specialBonuses.push({ projectId: project.id, name: project.name, icon: project.icon, growth: project.bonus.growth * w * k, valuation: project.bonus.valuation * w * k / CITY_BONUS_RULES.scale * CITY_BONUS_RULES.scaleV, until, city: project.cityId, w });
        stock.financialHealth = Math.min(5, (Number(stock.financialHealth) || 0) + project.bonus.health * w * k);
    }
    project.bonusList = list.map(({ stock, w }) => ({ symbol: stock.symbol, name: stock.name, w }));
    return list.length;
}

// ---------------------------------------------------------------------------------
// D4: lotniska w miastach — buduje je plan infrastruktury państwa (przetarg S5) z miastem; przyrost przepustowości lotniczej kraju łącznie 0,30:
// pierwsze lotnisko w kraju 0,10, pozostałe dzielą 0,20 według szczebla i ludności (20 miejsc: 1 na miasto, Stolica 2). Bilety: wystarcza pierwsze.
// ---------------------------------------------------------------------------------
const AIRPORT_RULES = { first: 0.10, rest: 0.20, tierW: [0, 1, 0.8, 0.5] };
function getAirportSlotWeight(def) { return AIRPORT_RULES.tierW[def.tier] * def.share; }
function getAirportWeightTotal() { return getCityDefs(getStartCountry()).reduce((t, d) => t + getAirportSlotWeight(d) * (d.tier === 1 ? 2 : 1), 0); }
/** Przyrost przepustowości z lotniska (liczony przy odbiorze, przed oznaczeniem go jako gotowego). */
function getAirportGain(p) {
    if (Number.isFinite(p.gain)) return p.gain;
    const first = typeof countInfraDone === 'function' && countInfraDone('airport') === 0, def = getCityDefs(getStartCountry()).find(d => d.id === p.cityId);
    p.gain = first ? AIRPORT_RULES.first : def ? AIRPORT_RULES.rest * getAirportSlotWeight(def) / Math.max(1e-9, getAirportWeightTotal()) : AIRPORT_RULES.rest / 19; // bez miasta (stary model): średnia
    return p.gain;
}
/** Pozostały przyrost (0–1 z 0,30): waga lotnisk w wyborze typu projektu MI. */
function getAirportPickFactor() {
    const used = typeof society === 'object' && society?.infra ? society.infra.projects.filter(p => p.type === 'airport' && p.status !== 'cancelled').reduce((t, p) => t + (Number.isFinite(p.gain) ? p.gain : 0.02), 0) : 0;
    return clampValue(1 - used / (AIRPORT_RULES.first + AIRPORT_RULES.rest), 0, 1);
}
/** Miasto dla nowego lotniska: otwarte, z wolnym limitem i warunkiem (wojewódzkie i Stolica od razu, powiatowe od infrastruktury 60); kolejno Stolica i największe. */
function pickAirportCity(only = null) {
    const ok = getOpenCities().filter(c => (!only || c.id === only) && countCityObjects(c, 'airport') < getCityProjectLimit(c, 'airport') && (only || CITY_PROJECTS.airport.cond(c))); // only: lotnisko wielkiej imprezy (bez warunku infrastruktury)
    return ok.sort((a, b) => countCityObjects(a, 'airport') - countCityObjects(b, 'airport') || a.tier - b.tier || b.share - a.share)[0] || null;
}
function completeAirportObject(p) {
    const o = cityObjects.find(x => x.pid === p.id);
    if (!o) return null;
    o.state = 'done'; o.doneQ = macro.quarter;
    const d = CITY_PROJECTS.airport;
    grantCityProjectBonuses({ id: p.id, name: `Lotnisko — ${getCityById(p.cityId)?.name || ''}`, icon: d.icon, cityId: p.cityId, sectors: d.sectors, bonus: d.bonus });
    return o;
}

// ---------------------------------------------------------------------------------
// D5: imprezy miejskie (zastępują projekty czasowe): miasto z wymaganym obiektem albo tagiem, najwyżej 1 na miasto na 2 lata i 2 na kwartał w kraju
// razem ze zdarzeniami lokalnymi C6; skutek: Turystyka, Usługi (i sektory imprezy) w mieście przez 2 kw., budżet miasta ± przez spółki (bez pieniędzy z niczego).
// ---------------------------------------------------------------------------------
const CITY_FESTS = {
    techfest: { name: 'Festiwal technologii', icon: 'serwer', sectors: ['Technologia', 'Gaming'], req: c => countCityObjects(c, 'expo', 'done') + countCityObjects(c, 'arena', 'done') > 0, reqName: 'centrum wystawiennicze albo hala' },
    climate:  { name: 'Szczyt klimatyczny', icon: 'lisc', sectors: ['Energia', 'Usługi'], req: c => countCityObjects(c, 'expo', 'done') > 0, reqName: 'centrum wystawiennicze' },
    culture:  { name: 'Stolica Kultury', icon: 'megafon', sectors: ['Media', 'Turystyka'], req: c => countCityObjects(c, 'opera', 'done') > 0, reqName: 'filharmonia' },
    games:    { name: 'Igrzyska akademickie', icon: 'medal', sectors: ['Usługi', 'Media'], req: c => !!c.uni && countCityObjects(c, 'stadium', 'done') + countCityObjects(c, 'arena', 'done') > 0, reqName: 'uczelnia i stadion albo hala' },
    fair:     { name: 'Targi branżowe', icon: 'firma', sectors: ['Usługi', 'Dobra konsumpcyjne'], req: c => countCityObjects(c, 'expo', 'done') > 0, reqName: 'centrum wystawiennicze' },
    marathon: { name: 'Maraton', icon: 'osoba', sectors: ['Turystyka', 'Usługi'], req: c => countCityObjects(c, 'stadium', 'done') > 0, reqName: 'stadion' },
    regatta:  { name: 'Regaty', icon: 'transport-sea', sectors: ['Turystyka', 'Usługi'], req: c => (c.tags || []).includes('port'), reqName: 'port' },
    skijump:  { name: 'Konkurs skoków', icon: 'gwiazdka', sectors: ['Turystyka', 'Media'], req: c => (c.tags || []).includes('spa'), reqName: 'kurort' }
};
const CITY_FEST_RULES = { chance: 0.04, cityGapQ: 8, perQuarter: 2, quarters: 2, growth: 0.002, budget: [-0.01, 0.02], log: 12 };
let cityFests = [];   // [{ id, c, q, until }] — ostatnie imprezy miejskie (zapis v32)
let cityLocalCount = { q: null, n: 0 }; // zdarzenia lokalne C6 w bieżącym kwartale (wspólny limit 2)

function canCityHostFest(c, id) {
    const f = CITY_FESTS[id];
    if (!f || !c?.open || !f.req(c)) return false;
    return !cityFests.some(x => x.c === c.id && macro.quarter - x.q < CITY_FEST_RULES.cityGapQ);
}
function getCityFestRoom() { return CITY_FEST_RULES.perQuarter - (cityLocalCount.q === macro.quarter ? cityLocalCount.n : 0); }
function hostCityFest(c, id) {
    if (!canCityHostFest(c, id) || getCityFestRoom() <= 0) return false;
    const f = CITY_FESTS[id], R = CITY_FEST_RULES, until = macro.quarter + R.quarters, sectors = [...new Set(['Turystyka', 'Usługi', ...f.sectors])];
    for (const s of stocks) {
        const w = getCityBonusWeight(s, c.id, sectors);
        if (!(w > 0)) continue;
        if (!Array.isArray(s.specialBonuses)) s.specialBonuses = [];
        s.specialBonuses.push({ projectId: 'fest:' + id, name: `${f.name} — ${c.name}`, icon: f.icon, growth: R.growth * w, valuation: 0, until, city: c.id, w });
    }
    if (typeof applyCityEventMoney === 'function') applyCityEventMoney(c, 'festival', Math.abs(Number(c.budget) || 0) * getRandomInRange(...R.budget));
    cityFests = [{ id, c: c.id, q: macro.quarter, until }, ...cityFests].slice(0, R.log);
    cityLocalCount = { q: macro.quarter, n: (cityLocalCount.q === macro.quarter ? cityLocalCount.n : 0) + 1 };
    if (typeof addMacroLog === 'function') addMacroLog(`${c.name}: ${f.name.toLowerCase()}.`);
    return true;
}
function processCityFestsQuarterly() {
    let n = 0;
    for (const c of getOpenCities().sort(() => Math.random() - 0.5)) {
        if (getCityFestRoom() <= 0) break;
        if (Math.random() >= CITY_FEST_RULES.chance) continue;
        const ids = Object.keys(CITY_FESTS).filter(id => canCityHostFest(c, id));
        if (ids.length && hostCityFest(c, getRandomElement(ids))) n++;
    }
    return n;
}

// ---------------------------------------------------------------------------------
// D6: wielkie imprezy łączone — 1 naraz, ≥ 6 lat przerwy. Fazy: kandydatura (4 kw.) → wybór (z konkurentami z krajów obcych) → budowa brakujących obiektów
// (12–16 kw., pierwszeństwo w limicie projektów) → impreza (2 kw.) → dziedzictwo (utrzymanie obiektów z budżetu miast). Niepowodzenie: brak obiektu w terminie.
// D6a: szansa = 0,4 × koniunktura + 0,3 × obiekty gotowe / wymagane + 0,2 × nastawienie konkurentów (wrogie podnoszą naszą) + 0,1 × wsparcie (lobbing gracza).
// ---------------------------------------------------------------------------------
const BIG_EVENTS = {
    summer:    { name: 'Igrzyska letnie', icon: 'medal', hosts: [1, 3], mainTier: [1, 2], req: [['stadium', 1], ['arena', 1], ['airport', 1], ['station', 2], ['skyscraper', 2]], coReq: [['arena', 1], ['station', 1]] },
    winter:    { name: 'Igrzyska zimowe', icon: 'gwiazdka', hosts: [2, 2], spa: true, req: [['arena', 1], ['station', 1]], coReq: [['airport', 1]] },
    football:  { name: 'Mistrzostwa kontynentu w piłce', icon: 'medal', hosts: [4, 6], mainTier: [1, 2], req: [['stadium', 1], ['airport', 1], ['ringroad', 1]], coReq: [['stadium', 1]] },
    worldexpo: { name: 'Wystawa światowa', icon: 'firma', hosts: [1, 1], mainTier: [1, 2], req: [['expo', 1], ['airport', 1], ['tram', 1], ['skyscraper', 1]], coReq: [] }
};
const BIG_EVENT_RULES = { firstQ: [6, 12], gapQ: 24, bidQ: 4, buildQ: [12, 16], eventQ: 2, rivals: [2, 4], rivalScore: [0.35, 0.65], lose: { base: 0.12, pivot: 0.3, slope: 0.6, min: 0.05, max: 0.6 }, lobbyMax: 0.1, lobbyQ: 4, fail: { gov: 5, mayor: 5, debt: 0.25, govQ: 4 },
    boom: { host: 0.004, country: 0.001 }, upkeep: 0.0025, bondSpread: 0.01, bondRate: 0.06, bondAfterQ: 8, bondDefault: 0.05 };
let bigEvent = null;          // bieżąca wielka impreza (zapis v32)
let bigEventHistory = [];     // [{ type, main, hosts, q, won, failed, eventQ }]

const getBigEventDef = ev => BIG_EVENTS[ev?.type] || null;
/** Wymagane obiekty: lista { c, t, n } (miasto główne według req, współgospodarze według coReq). */
function getBigEventReq(ev) {
    const d = getBigEventDef(ev);
    return [...d.req.map(([t, n]) => ({ c: ev.main, t, n })), ...ev.hosts.filter(id => id !== ev.main).flatMap(id => d.coReq.map(([t, n]) => ({ c: id, t, n })))];
}
const isBigEventReqDone = r => { const c = getCityById(r.c); return c ? countCityObjects(c, r.t, 'done') >= r.n : false; };
function getBigEventReadiness(ev) { const req = getBigEventReq(ev); return req.length ? req.filter(isBigEventReqDone).length / req.length : 1; }
/** Wynik kandydatury 0–1 (gracz widzi tylko słowo: < 0,4 niska, 0,4–0,6 średnia, > 0,6 wysoka). */
function getBigEventScore(ev) {
    const econ = clampValue((Number(economyCycle?.index) || 50) / 100, 0, 1);
    const st = ev.rivals.map(r => typeof getCountryStance === 'function' ? Number(getCountryStance(r.country)) || 0 : 0);
    const stance = st.length ? clampValue(0.5 - st.reduce((a, b) => a + b, 0) / st.length / 200, 0, 1) : 0.5;
    const support = clampValue((Number(ev.lobbyQ) || 0) / BIG_EVENT_RULES.lobbyQ, 0, 1);
    return 0.4 * econ + 0.3 * getBigEventReadiness(ev) + 0.2 * stance + BIG_EVENT_RULES.lobbyMax * support;
}
/** Szansa przegranej kandydatury: 12% przy wyniku 0,3 (średnia w seriach), −6 pp na każde +0,1 wyniku (5–60%); serie: 25% przy 0,5 → 43%, 25% przy 0,3 → 47% niepowodzeń razem z nieukończonymi budowami. */
function getBigEventLoseChance(score) { const L = BIG_EVENT_RULES.lose; return clampValue(L.base - L.slope * (score - (L.pivot ?? 0.5)), L.min, L.max); }
const getBigEventChanceWord = v => v < 0.4 ? 'niska' : v <= 0.6 ? 'średnia' : 'wysoka';

/** Gospodarze: miasto główne (szczebel z mainTier albo Kurort) i współgospodarze według wielkości. */
function pickBigEventHosts(type) {
    const d = BIG_EVENTS[type], open = getOpenCities(), n = getRandomIntInRange(...d.hosts);
    const main = d.spa ? open.find(c => (c.tags || []).includes('spa')) : pickWeighted(open.filter(c => d.mainTier.includes(c.tier)), c => getCityResidents(c));
    if (!main) return null;
    const co = d.spa ? open.filter(c => c.tier === 2 && (c.id === main.region || !main.region)).slice(0, 1) : open.filter(c => c !== main && c.tier <= 2).sort((a, b) => b.share - a.share).slice(0, n - 1);
    if (d.spa && !co.length) return null;
    return { main: main.id, hosts: [main.id, ...co.map(c => c.id)] };
}
function pickBigEventRivals() {
    const home = getStartCountry(), pool = ['DE', 'US', 'CZ', 'PL'].filter(cc => cc !== home).flatMap(cc => getCityDefs(cc).filter(d => d.tier <= 2).map(d => ({ name: d.name, country: cc })));
    return pool.sort(() => Math.random() - 0.5).slice(0, getRandomIntInRange(...BIG_EVENT_RULES.rivals)).map(r => ({ ...r, score: +getRandomInRange(...BIG_EVENT_RULES.rivalScore).toFixed(3) }));
}
function startBigEventBid(type = getRandomElement(Object.keys(BIG_EVENTS))) {
    if (bigEvent) return null;
    const h = pickBigEventHosts(type);
    if (!h) return null;
    const q = macro.quarter;
    bigEvent = { type, ...h, phase: 'bid', q, pickQ: q + BIG_EVENT_RULES.bidQ, eventQ: null, rivals: pickBigEventRivals(), lobbyQ: 0, lobbyOn: false, bonds: [], spent: 0, pids: [] };
    bigEventHistory = [{ type, main: h.main, hosts: h.hosts, q, won: null, failed: false, eventQ: null }, ...bigEventHistory].slice(0, 8);
    if (typeof addMacroLog === 'function') addMacroLog(`${getCityById(h.main).name}: kandydatura — ${BIG_EVENTS[type].name}.`);
    return bigEvent;
}
/** Wybór: wygrywa najwyższy wynik; przy wygranej start budowy brakujących obiektów. */
function resolveBigEventPick(ev) {
    const score = getBigEventScore(ev), won = Math.random() >= getBigEventLoseChance(score), hist = bigEventHistory[0]; // decyzja dyrygenta: przegrana z innym krajem z szansą zależną od siły kandydatury (D6a)
    ev.score = +score.toFixed(3);
    if (hist) { hist.won = won; if (!won) hist.lost = true; }
    if (!won) { bigEvent = null; if (typeof addMacroLog === 'function') addMacroLog(`${BIG_EVENTS[ev.type].name}: kandydatura przegrana.`); notifyBigEvent(ev, 'przegrana kandydatura'); return false; }
    ev.phase = 'build'; ev.eventQ = macro.quarter + getRandomIntInRange(...BIG_EVENT_RULES.buildQ);
    if (hist) hist.eventQ = ev.eventQ;
    if (typeof addMacroLog === 'function') addMacroLog(`${BIG_EVENTS[ev.type].name}: wybór — ${getCityById(ev.main).name}, ${formatQuarterDate(ev.eventQ)}.`);
    notifyBigEvent(ev, 'wygrana kandydatura');
    return true;
}
/** Budowa: brakujące obiekty jako projekty miejskie z pierwszeństwem (poza limitem w budowie); lotniska przez plan MI w tym mieście. */
function processBigEventBuild(ev) {
    for (const r of getBigEventReq(ev)) {
        const c = getCityById(r.c);
        if (!c?.open || countCityObjects(c, r.t) >= r.n) continue;
        if (r.t === 'airport') { const p = typeof announceInfraProject === 'function' ? announceInfraProject('airport', 'wielka impreza', null, c.id) : null; if (p) ev.pids.push(p.id); continue; }
        if (macro.quarter + (CITY_PROJECTS[r.t]?.q || 4) + 1 > ev.eventQ) continue; // nie zdąży — zostaje brak
        const p = createCityProject(c, r.t, { priority: true });
        if (p) { p.bigEvent = true; ev.pids.push(p.id); ev.spent += p.cost; }
    }
}
function failBigEvent(ev) {
    const R = BIG_EVENT_RULES.fail, hist = bigEventHistory[0];
    if (hist) hist.failed = true;
    for (const id of ev.hosts) {
        const c = getCityById(id); if (!c) continue;
        c.mayor.support = clampValue((Number(c.mayor.support) || 50) - R.mayor, 0, 100);
        const pen = Math.round(getCityAnnualBudget(c) * R.debt);
        if (pen > 0) { c.budget -= pen; recordPayment('external:miasto', 'external:kary', pen, `${BIG_EVENTS[ev.type].name}: kary umowne`); }
    }
    macro.bigEventPenalty = { v: R.gov, untilQ: macro.quarter + R.govQ };
    for (const b of ev.bonds) b.risk = 2;
    ev.phase = 'failed'; ev.failQ = macro.quarter;
    if (typeof addMacroLog === 'function') addMacroLog(`${BIG_EVENTS[ev.type].name}: impreza odebrana — obiekty nie są gotowe.`);
    notifyBigEvent(ev, 'impreza odebrana');
}
function getBigEventGovPenalty() { const p = typeof macro === 'object' ? macro?.bigEventPenalty : null; return p && p.untilQ > macro.quarter ? p.v : 0; }
/** Impreza (2 kw.): Turystyka, Media, Usługi i nieruchomości (hotele) w miastach gospodarzach, mniejszy impuls w kraju. */
function runBigEvent(ev) {
    const R = BIG_EVENT_RULES.boom, until = macro.quarter + BIG_EVENT_RULES.eventQ, sectors = ['Turystyka', 'Media', 'Usługi', 'Nieruchomości'];
    for (const s of stocks) {
        const w = Math.max(0, ...ev.hosts.map(id => getCityBonusWeight(s, id, sectors))), any = w > 0 || getCityBonusWeight({ ...s, hq: ev.main, branches: [] }, ev.main, sectors) > 0;
        const g = w > 0 ? R.host * w : any ? R.country : 0;
        if (!(g > 0)) continue;
        if (!Array.isArray(s.specialBonuses)) s.specialBonuses = [];
        s.specialBonuses.push({ projectId: 'big:' + ev.type, name: BIG_EVENTS[ev.type].name, icon: BIG_EVENTS[ev.type].icon, growth: g, valuation: 0, until, w });
    }
    ev.phase = 'event';
    for (const o of cityObjects) if (ev.pids.includes(o.pid)) o.ev = true; // dziedzictwo: utrzymanie
}
function notifyBigEvent(ev, what) {
    if (!(ev.lobbyQ > 0 || ev.bonds.length) || typeof politicalMail !== 'function') return;
    politicalMail({ sender: 'OBSER', subject: `${BIG_EVENTS[ev.type].name}: ${what}`, body: `${getCityById(ev.main)?.name || ''}: ${what}.`, importance: 1 });
}
function processBigEventQuarterly() {
    if (typeof getOpenCities !== 'function' || !city?.id) return;
    const q = macro.quarter, R = BIG_EVENT_RULES;
    payBigEventBonds();
    payEventObjectUpkeep();
    const ev = bigEvent;
    if (!ev) {
        if (!Number.isFinite(macro.bigEventNextQ)) macro.bigEventNextQ = q + getRandomIntInRange(...R.firstQ);
        if (q >= macro.bigEventNextQ && startBigEventBid()) macro.bigEventNextQ = q + R.gapQ + getRandomIntInRange(0, 8);
        return;
    }
    if (ev.phase === 'bid') { if (ev.lobbyOn && !payBigEventLobby(ev)) ev.lobbyOn = false; if (q >= ev.pickQ) resolveBigEventPick(ev); return; }
    if (ev.phase === 'build') { if (q >= ev.eventQ) { if (getBigEventReq(ev).every(isBigEventReqDone)) runBigEvent(ev); else failBigEvent(ev); } else processBigEventBuild(ev); return; }
    if (ev.phase === 'event' && q >= ev.eventQ + R.eventQ) { ev.phase = 'legacy'; ev.legacyQ = q; }
    if ((ev.phase === 'legacy' || ev.phase === 'failed') && !ev.bonds.some(b => !b.done)) bigEvent = null;
}

// --- wsparcie gracza (D6a, makieta 55): lobbing i obligacje z konta prywatnego; konsorcjum przez spółkę pod kontrolą funduszu (joinConsortium) ---
function startBigEventLobby() {
    const ev = bigEvent;
    if (!ev || ev.phase !== 'bid' || ev.lobbyOn) return false;
    if (!payBigEventLobby(ev)) return false;
    ev.lobbyOn = true;
    return true;
}
function payBigEventLobby(ev) {
    const cost = typeof getLobbyCost === 'function' ? getLobbyCost() : 5000;
    if (!(playerWallet.cash >= cost) || ev.lobbyQ >= BIG_EVENT_RULES.lobbyQ) return false;
    playerWallet.cash -= cost; ev.lobbyQ++; ev.lobbyPaid = (Number(ev.lobbyPaid) || 0) + cost;
    recordPayment('player-wallet', 'external:lobbing', cost, `Lobbing: ${BIG_EVENTS[ev.type].name}`);
    if (typeof getRecord === 'function') getRecord('player').suspicion += LOBBY_RULES.suspicion;
    return true;
}
function getBigEventBondRate() { return BIG_EVENT_RULES.bondRate + BIG_EVENT_RULES.bondSpread; }
function buyBigEventBond(amount) {
    const ev = bigEvent; amount = Math.floor(Number(amount));
    if (!ev || !['bid', 'build'].includes(ev.phase) || !(amount >= 100) || !(playerWallet.cash >= amount)) return false;
    const c = getCityById(ev.main), dueQ = (ev.eventQ || ev.pickQ + BIG_EVENT_RULES.buildQ[1]) + BIG_EVENT_RULES.eventQ + BIG_EVENT_RULES.bondAfterQ;
    playerWallet.cash -= amount; c.budget += amount;
    recordPayment('player-wallet', 'external:miasto', amount, `Obligacje imprezy: ${c.name}`);
    ev.bonds.push({ amount, rate: getBigEventBondRate(), dueQ, risk: 1, paid: 0, done: false, c: c.id });
    return true;
}
/** Kupony co kwartał i wykup w terminie — z budżetu miasta głównego (w limicie długu); przy wykupie ryzyko niewypłacalności (×2 po niepowodzeniu). */
function payBigEventBonds() {
    for (const b of bigEvent?.bonds || []) {
        if (b.done) continue;
        const c = getCityById(b.c), cpn = Math.min(b.amount * b.rate / 4, getCitySpendRoom(c));
        if (cpn > 0) { c.budget -= cpn; playerWallet.cash += cpn; b.paid += cpn; recordPayment('external:miasto', 'player-wallet', cpn, `Kupon obligacji imprezy: ${c.name}`); }
        if (macro.quarter < b.dueQ) continue;
        const def = Math.random() < BIG_EVENT_RULES.bondDefault * b.risk, back = Math.min(b.amount * (def ? 0.5 : 1), getCitySpendRoom(c));
        c.budget -= back; playerWallet.cash += back; b.back = back; b.done = true;
        recordPayment('external:miasto', 'player-wallet', back, `Wykup obligacji imprezy: ${c.name}`);
    }
}
/** Dziedzictwo: obiekty zbudowane na imprezę mają utrzymanie z budżetu miasta (kontrakt dla spółki z miasta: Usługi albo Budowlany). */
function payEventObjectUpkeep() {
    for (const o of cityObjects) {
        if (!o.ev || o.state !== 'done') continue;
        const c = getCityById(o.c), due = Math.min(getCityProjectCost(c, o.t) * BIG_EVENT_RULES.upkeep, getCitySpendRoom(c));
        if (!(due > 0)) continue;
        const pool = stocks.filter(s => !s.assetType && !s.isBankrupt && (s.sector || []).some(x => x === 'Usługi' || x === 'Budowlany')), local = pool.filter(s => s.hq === c.id), s = getRandomElement(local.length ? local : pool);
        if (!s) continue;
        c.budget -= due; adjustCompanyCash(s, due); adjustBalanceSheet(s, { assets: due, retainedEarnings: due });
        recordPayment('external:miasto', s, due, `Utrzymanie obiektu: ${c.name}`);
        o.upkeepPaid = (Number(o.upkeepPaid) || 0) + due;
    }
}

// ---------------------------------------------------------------------------------
// D7: szpitale (3 poziomy) i uczelnie jako obiekty miast. Szpital: łóżka według potrzeby miasta przy budowie; budynek finansuje REIT zdrowia
// (portfel rośnie o koszt, w limicie LTV), a finansujący z tabeli (miasto i MZ; MZ; MZ i MN) płacą najem z budżetu/salda (bez dopłaty skarbu).
// Pokrycie opieki = łóżka / potrzeba (wyższa przy zanieczyszczeniu > 60); start 70–90%. Uczelnie: nową powołuje MN (koszt i utrzymanie z salda MN),
// 8–12 kw., najwyżej 1 na 2 lata; miasto dokłada do 30%; wydziały sponsorowane (D7a): 4 miejsca × 20 kw., nauka miasta +1 za wydział (najwyżej +3).
// ---------------------------------------------------------------------------------
const HOSPITAL_TYPES = {
    hosp_p: { name: 'Szpital powiatowy', short: 'powiatowy', lim: [0, 2, 2, 1], add: 0.2, cost: 4e6, q: 6, fin: { city: 0.5, health: 0.5 } },
    hosp_w: { name: 'Szpital wojewódzki', short: 'wojewódzki', lim: [0, 2, 1, 0], add: 0.3, cost: 10e6, q: 8, fin: { health: 1 }, infra: 50 },
    hosp_k: { name: 'Szpital kliniczny', short: 'kliniczny', lim: [0, 1, 1, 1], add: 0.25, cost: 12e6, q: 8, fin: { health: 0.5, science: 0.5 }, uni: true }
};
const HOSPITAL_RULES = { bedsPerM: 4000, pollutionFrom: 60, pollutionNeed: 0.15, start: [0.7, 0.9], startSplit: { hosp_p: 0.45, hosp_w: 0.55 }, orderBelow: 0.85, chance: 0.15, lease: 0.02, healthDev: 20 };
const UNI_RULES = { cost: 30e6, upkeep: 0.08, q: [8, 12], gapQ: 8, minShare: 0.009, cityShare: [0, 0.3], chance: { tech: 0.5, social: 0.4, state: 0.3, green: 0.3, market: 0.1, libert: 0.05 }, base: 0.15, unfundedQ: 8,
    faculty: { slots: 4, quarters: 20, cost: 0.02, science: 1, scienceMax: 3, botChance: 0.05, botSectors: ['Badania', 'Technologia', 'Medycyna'], research: 0.05 } };
let universities = [];   // [{ c, name, state: 'build' | 'done', q, doneQ, cost, cityPay, faculties: [{ by, name, player, until, q }], unfunded }]

const getHospitalDef = t => HOSPITAL_TYPES[t] || null;
function getCityHospitals(c) { return cityObjects.filter(o => o.c === c.id && HOSPITAL_TYPES[o.t]); }
function getCityHospitalLimit(c, t) { const d = HOSPITAL_TYPES[t]; if (!d) return 0; if (d.uni && !c.uni) return 0; return d.lim[c.tier] || 0; }
/** Potrzeba łóżek miasta (mieszkańcy, +15% przy zanieczyszczeniu > 60). */
function getCityBedNeed(c) {
    const R = HOSPITAL_RULES, pol = typeof getCityPollution === 'function' ? getCityPollution(c) : 40;
    return Math.max(1, getCityResidents(c) / 1e6 * R.bedsPerM * (pol > R.pollutionFrom ? 1 + R.pollutionNeed : 1));
}
function getCityBeds(c) { return getCityHospitals(c).filter(o => o.state === 'done').reduce((t, o) => t + (Number(o.beds) || 0), 0); }
function getCityCareCoverage(c) { return c?.open ? getCityBeds(c) / getCityBedNeed(c) : 0; }
function getCountryCareCoverage() {
    const open = getOpenCities(), pop = open.reduce((t, c) => t + getCityResidents(c), 0);
    return pop > 0 ? open.reduce((t, c) => t + Math.min(1.5, getCityCareCoverage(c)) * getCityResidents(c), 0) / pop : 0;
}
const getHospitalOperator = c => { const list = stocks.filter(s => !s.assetType && !s.isBankrupt && (s.sector || []).includes('Medycyna')); return list.find(s => s.hq === c.id) || list.find(s => (s.branches || []).some(b => b.c === c.id)) || null; };
const getHealthReit = () => stocks.filter(s => s.assetType === 'REIT' && !s.isBankrupt && s.reit?.type === 'health').sort((a, b) => (b.reit.portfolioValue || 0) - (a.reit.portfolioValue || 0))[0] || null;

/** Szpitale na start miasta (nowa gra albo otwarcie miasta): powiatowy (i wojewódzki tam, gdzie wolno) z pokryciem 70–90%. */
function initCityHospitals(c) {
    if (!c?.open || getCityHospitals(c).length) return;
    const R = HOSPITAL_RULES, need = getCityBedNeed(c), cov = getRandomInRange(...R.start), types = getCityHospitalLimit(c, 'hosp_w') && getCityInfra(c) >= HOSPITAL_TYPES.hosp_w.infra ? ['hosp_p', 'hosp_w'] : ['hosp_p'];
    const w = types.reduce((t, x) => t + R.startSplit[x], 0), reit = getHealthReit(), op = getHospitalOperator(c);
    for (const t of types) cityObjects.push({ id: `h_${c.id}_${t}`, c: c.id, t, lvl: 1, state: 'done', q: 0, doneQ: 0, pid: null, beds: Math.round(need * cov * R.startSplit[t] / w), reit: reit?.symbol || null, op: op?.symbol || null, start: true });
}
/** Finansujący płacą udziały (miasto: budżet w limicie długu; ministerstwa: saldo). Zwraca false, gdy któryś nie ma pieniędzy. */
function canFundHospital(c, t, amount) {
    const f = HOSPITAL_TYPES[t].fin;
    return Object.entries(f).every(([who, sh]) => who === 'city' ? getCitySpendRoom(c) >= amount * sh : getMinistryRoom(who) >= amount * sh);
}
function payHospitalShares(c, t, amount, why) {
    let paid = 0;
    for (const [who, sh] of Object.entries(HOSPITAL_TYPES[t].fin)) {
        const a = amount * sh;
        if (who === 'city') c.budget -= a; else { const b = getMinistry(who).budget; b.balance -= a; b.spent = (Number(b.spent) || 0) + a; }
        paid += a;
    }
    return paid;
}
/** MZ zamawia szpital, gdy pokrycie < 85%, jest wolny limit i pieniądze na pierwszy rok najmu; budynek finansuje REIT zdrowia. */
function orderCityHospital(c) {
    if (getCityCareCoverage(c) >= HOSPITAL_RULES.orderBelow || getCityHospitals(c).some(o => o.state === 'build')) return null;
    const t = ['hosp_p', 'hosp_w', 'hosp_k'].find(x => getCityHospitals(c).filter(o => o.t === x).length < getCityHospitalLimit(c, x) && (!HOSPITAL_TYPES[x].infra || getCityInfra(c) >= HOSPITAL_TYPES[x].infra));
    if (!t) return null;
    const d = HOSPITAL_TYPES[t], price = Number(society?.priceLevel) || 1, cost = Math.round(d.cost * price), reit = getHealthReit();
    if (!reit || !canFundHospital(c, t, cost * HOSPITAL_RULES.lease * 4)) return null;
    // REIT finansuje budowę: gotówka, reszta długiem (LTV po zamówieniu ≤ 50%)
    if ((getReitDebt(reit) + Math.max(0, cost - Math.max(0, reit.cash))) / (reit.reit.portfolioValue + cost) > REIT_RULES.ltvBuild) return null;
    const fromCash = Math.min(cost, Math.max(0, reit.cash)), debt = cost - fromCash;
    adjustCompanyCash(reit, -fromCash); if (debt > 0) adjustBalanceSheet(reit, { liabilities: debt, assets: debt });
    reit.reit.portfolioValue += cost; reit.reit.buildings = (Number(reit.reit.buildings) || 0) + 1;
    const builders = stocks.filter(s => !s.assetType && !s.isBankrupt && (s.sector || []).includes('Budowlany')), b = builders.length ? pickWeighted(builders, s => Math.sqrt(Math.max(1, s.cash))) : null;
    if (b) { const m = cost * 0.08; adjustCompanyCash(b, m); adjustBalanceSheet(b, { assets: m, retainedEarnings: m }); recordPayment(reit, b, m, `${d.name}: budowa (${c.name})`); }
    recordPayment(reit, 'external:budowa', cost - (b ? cost * 0.08 : 0), `${d.name}: budowa (${c.name})`);
    const o = { id: `h_${c.id}_${t}_${macro.quarter}`, c: c.id, t, lvl: getCityHospitals(c).filter(x => x.t === t).length + 1, state: 'build', q: macro.quarter, doneQ: null, pid: null, beds: 0, cost, reit: reit.symbol, op: getHospitalOperator(c)?.symbol || null, by: b?.symbol || null, readyQ: macro.quarter + d.q };
    cityObjects.push(o);
    if (typeof addMacroLog === 'function') addMacroLog(`${c.name}: ${d.name.toLowerCase()} w budowie (MZ, budynek ${reit.name}).`);
    return o;
}
/** Co kwartał: odbiory szpitali, najem nowych szpitali od finansujących do REIT-u zdrowia, zamówienia MZ. */
function processHospitalsQuarterly() {
    for (const c of getOpenCities()) initCityHospitals(c);
    for (const o of cityObjects) {
        const d = HOSPITAL_TYPES[o.t]; if (!d) continue;
        const c = getCityById(o.c);
        if (o.state === 'build' && macro.quarter >= o.readyQ) { o.state = 'done'; o.doneQ = macro.quarter; o.beds = Math.round(getCityBedNeed(c) * d.add); if (o.t === 'hosp_k' && typeof createSuperprojectCompany === 'function') createSuperprojectCompany({ id: o.id, templateId: 'hospital', timed: false, cityId: c.id, cost: o.cost }); } // pierwszy kliniczny tworzy SZK, kolejne ją powiększają
        if (o.state !== 'done' || o.start || !o.cost) continue;
        const reit = stocks.find(s => s.symbol === o.reit && !s.isBankrupt), due = o.cost * HOSPITAL_RULES.lease;
        if (!reit?.reit || !canFundHospital(c, o.t, due)) { o.leaseMiss = (Number(o.leaseMiss) || 0) + 1; continue; }
        const paid = payHospitalShares(c, o.t, due);
        reit.reit.cityRent = (Number(reit.reit.cityRent) || 0) + paid;
        recordPayment('external:skarb-panstwa', reit, paid, `Najem: ${d.name} (${c.name})`);
        o.leasePaid = (Number(o.leasePaid) || 0) + paid;
    }
    if (Math.random() < HOSPITAL_RULES.chance) { const list = getOpenCities().filter(c => getCityCareCoverage(c) < HOSPITAL_RULES.orderBelow); const c = list.length ? pickWeighted(list, x => getCityResidents(x) * (1 - getCityCareCoverage(x))) : null; if (c) orderCityHospital(c); }
}

// --- uczelnie ---
function ensureUniversities() {
    for (const c of getOpenCities()) if (c.uni && !universities.some(u => u.c === c.id)) universities.push({ c: c.id, name: getUniversityName(c), state: 'done', q: 0, doneQ: 0, cost: Math.round(UNI_RULES.cost), cityPay: 0, faculties: [], unfunded: 0 });
    return universities;
}
function getUniversityName(c) { return c.uniName || `Uniwersytet ${c.name}`; }
function getUniversityUpkeep(u) { return (Number(u.cost) || UNI_RULES.cost) * UNI_RULES.upkeep * (Number(society?.priceLevel) || 1); }
function canFoundUniversity(c) {
    const m = typeof getMinistry === 'function' ? getMinistry('science') : null;
    return !!(c?.open && !c.uni && !universities.some(u => u.c === c.id) && (Number(c.share) || 0) >= UNI_RULES.minShare && (m?.level ?? 2) >= 2);
}
/** MN powołuje uczelnię: koszt z salda MN (miasto dokłada 0–30%), 8–12 kw.; najwyżej 1 nowa na 2 lata; chęć według programu partii rządzącej. */
function foundUniversity(c) {
    if (!canFoundUniversity(c) || universities.some(u => u.state === 'build') || macro.quarter - (Number(universitiesMeta.lastQ) || -99) < UNI_RULES.gapQ) return null;
    const cost = Math.round(UNI_RULES.cost * (Number(society?.priceLevel) || 1)), cityPay = Math.min(cost * getRandomInRange(...UNI_RULES.cityShare), getCitySpendRoom(c) * 0.5), state = cost - cityPay;
    if (getMinistryRoom('science') < state) return null;
    const b = getMinistry('science').budget; b.balance -= state; b.spent = (Number(b.spent) || 0) + state; c.budget -= cityPay;
    recordPayment('external:skarb-panstwa', 'external:budowa', state, `Ministerstwo Nauki: uczelnia (${c.name})`);
    const u = { c: c.id, name: getUniversityName(c), state: 'build', q: macro.quarter, readyQ: macro.quarter + getRandomIntInRange(...UNI_RULES.q), doneQ: null, cost, cityPay: Math.round(cityPay), faculties: [], unfunded: 0 };
    universities.push(u); universitiesMeta.lastQ = macro.quarter;
    if (typeof addMacroLog === 'function') addMacroLog(`Ministerstwo Nauki powołuje uczelnię: ${c.name}.`);
    return u;
}
let universitiesMeta = { lastQ: null };
function getUniversityPartyChance() { const r = macro?.election?.ruling; return UNI_RULES.chance[r] ?? UNI_RULES.base; }
function getUniversityProgress(u) { return u.state === 'done' ? 1 : clampValue((macro.quarter - u.q) / Math.max(1, u.readyQ - u.q), 0, 1); }
/** Kandydaci MN do nowej uczelni: miasta bez uczelni z warunkiem ludności, według mieszkańców. */
function getUniversityCandidates() { return getOpenCities().filter(canFoundUniversity).sort((a, b) => b.share - a.share); }
function processUniversitiesQuarterly() {
    ensureUniversities();
    const m = getMinistry('science');
    for (const u of universities) {
        const c = getCityById(u.c);
        if (u.state === 'build' && macro.quarter >= u.readyQ) { u.state = 'done'; u.doneQ = macro.quarter; if (c) c.uni = true; if (typeof cityStateCache === 'object') cityStateCache.key = null; if (typeof addMacroLog === 'function') addMacroLog(`${u.name}: uczelnia otwarta.`); }
        if (u.state !== 'done' || !m?.budget) continue;
        const due = getUniversityUpkeep(u) / 4 * (typeof getUniversityGroup === 'function' && getUniversityGroup(u.c) ? 1 - SCI_GROUP_RULES.costCut : 1) - getUniversityFacultyRelief(u), a = Math.min(Math.max(0, due), Math.max(0, Number(m.budget.balance) || 0));
        m.budget.balance -= a; m.budget.spent = (Number(m.budget.spent) || 0) + a;
        u.unfunded = a < due * 0.999 || (m.level ?? 2) === 0 ? (Number(u.unfunded) || 0) + 1 : 0;
        u.faculties = (u.faculties || []).filter(f => f.until > macro.quarter);
    }
    if (macro.quarter % 4 === 0 && Math.random() < getUniversityPartyChance()) { const c = getUniversityCandidates()[0]; if (c) foundUniversity(c); }
    processFacultyBots();
}
/** Uczelnia bez finansowania (poziom 0 albo brak salda przez 8 kw.) traci połowę skutku. */
function getUniversityEffect(u) { return (Number(u?.unfunded) || 0) >= UNI_RULES.unfundedQ ? 0.5 : 1; }
function getUniversityOf(c) { return universities.find(u => u.c === c?.id && u.state === 'done') || null; }

// --- D7a: sponsoring wydziału ---
function getFacultyCost(u) { return Math.round(getUniversityUpkeep(u) * UNI_RULES.faculty.cost); }
/** Połowa kosztu wydziału obniża koszt ministerstwa (rozłożona na 20 kw.). */
function getUniversityFacultyRelief(u) { return (u.faculties || []).filter(f => f.until > macro.quarter).reduce((t, f) => t + (Number(f.cost) || 0) * 0.5 / UNI_RULES.faculty.quarters, 0); }
function getCityFacultyScience(c) { const u = getUniversityOf(c); return u ? Math.min(UNI_RULES.faculty.scienceMax, (u.faculties || []).filter(f => f.until > macro.quarter).length * UNI_RULES.faculty.science) * getUniversityEffect(u) : 0; }
function canSponsorFaculty(u) { return !!u && u.state === 'done' && (u.faculties || []).filter(f => f.until > macro.quarter).length < UNI_RULES.faculty.slots; }
function addFaculty(u, by, name, player = false) {
    if (!canSponsorFaculty(u)) return null;
    const f = { by, name, player, cost: getFacultyCost(u), q: macro.quarter, until: macro.quarter + UNI_RULES.faculty.quarters };
    u.faculties = [...(u.faculties || []), f];
    if (typeof cityStateCache === 'object') cityStateCache.key = null;
    return f;
}
/** Gracz sponsoruje wydział z konta prywatnego: wydział z jego nazwiskiem, przychylność miasta jak przy darowiźnie, kwota w „Wkładzie w Miasto”. */
function sponsorFacultyByPlayer(cityId) {
    const c = getCityById(cityId), u = getUniversityOf(c);
    if (!u || !canSponsorFaculty(u)) return false;
    const cost = getFacultyCost(u);
    if (!(playerWallet.cash >= cost)) { if (typeof showToast === 'function') showToast('Za mało środków na koncie prywatnym.', 'error'); return false; }
    playerWallet.cash -= cost;
    recordPayment('player-wallet', 'external:uczelnia', cost, `Wydział: ${u.name}`);
    const name = `Wydział im. ${playerProfile?.name || 'gracza'}`;
    addFaculty(u, 'player', name, true);
    c.playerDonatedAmount = (Number(c.playerDonatedAmount) || 0) + cost;
    c.mayor.support = Math.min(100, (Number(c.mayor.support) || 50) + cost / 1000);
    if (typeof decadeState === 'object' && decadeState?.cur) { const d = decadeState.cur.city = decadeState.cur.city || { gifts: {}, backed: 0, won: 0 }; d.gifts[c.id] = (d.gifts[c.id] || 0) + cost; } // H25
    return true;
}
/** Spółki (boty): Badania, Technologia i Medycyna z siedzibą albo oddziałem w mieście, gotówka ≥ 2 × koszt, 5% szans na kwartał; +5% tempa badań na 20 kw. */
function processFacultyBots() {
    const R = UNI_RULES.faculty;
    for (const u of universities) {
        if (!canSponsorFaculty(u) || Math.random() >= R.botChance) continue;
        const cost = getFacultyCost(u), list = stocks.filter(s => getCityBonusWeight(s, u.c, R.botSectors) > 0 && s.cash >= 2 * cost);
        if (!list.length) continue;
        const s = getRandomElement(list), w = getCityBonusWeight(s, u.c, R.botSectors);
        adjustCompanyCash(s, -cost); adjustBalanceSheet(s, { assets: -cost, retainedEarnings: -cost });
        recordPayment(s, 'external:uczelnia', cost, `Wydział: ${u.name}`);
        addFaculty(u, s.symbol, `Wydział ${s.name}`);
        s.facultyBoost = { until: macro.quarter + R.quarters, v: R.research * w, uni: u.c };
    }
}
/** Mnożnik tempa badań spółki ze sponsorowanego wydziału (siedziba 100%, oddział 50%). */
function getFacultyResearchFactor(stock) { const f = stock?.facultyBoost; return f && f.until > macro.quarter ? 1 + f.v : 1; }


// ---------------------------------------------------------------------------------
// D8: Grupy Naukowe — spółka Skarbu Państwa zarządzająca 2–4 uczelniami (także z różnych miast); uczelnie zostają publiczne, Grupa zarządza komercją.
// Powstanie: MN, gdy ≥ 3 wolne instytucje i poziom finansowania ≥ 2; najwyżej 4 Grupy; instytucja w jednej Grupie. H17: Grupa to `assetType: 'ResearchInstitute'`
// z listą `sciGroup`. Przychód = suma instytucji (wzór instytutu) + 10% synergii. Skutki: nauka miast Grupy +3, spin-offy ×1,5, koszty uczelni −5%.
// Oferta akcji: po ≥ 8 kw. i 4 kw. zysku z rzędu rząd może sprzedać na giełdzie do 49% (zapowiedź 2 kw. wcześniej); państwo zachowuje większość.
// Instytut giełdowy wchodzi tylko przez wymianę akcji — w 0.19.2c Grupy tworzą uczelnie (instytuty giełdowe zostają osobno).
// ---------------------------------------------------------------------------------
const SCI_GROUP_RULES = { max: 4, minFree: 3, size: [2, 4], chance: 0.3, synergy: 0.1, science: 3, spinoff: 1.5, costCut: 0.05, floatAfterQ: 8, profitQ: 4, floatMax: 0.49, floatMin: 0.25, announceQ: 2,
    floatChance: { market: 0.2, tech: 0.2, libert: 0.15, green: 0.05, people: 0.02, state: 0.02, social: 0.02, commie: 0.01, anarch: 0.01 }, shares: 100000, pe: 14 };
const SCI_GROUP_NAMES = { PL: ['Wisła', 'Odra', 'Warta', 'Bug', 'Narew', 'San'], DE: ['Rhein', 'Elbe', 'Donau', 'Main', 'Weser', 'Mosel'], US: ['Hudson', 'Potomac', 'Columbia', 'Mississippi', 'Ohio', 'Colorado'], CZ: ['Vltava', 'Labe', 'Morava', 'Odra', 'Ohře', 'Sázava'] };

function getSciGroups() { return stocks.filter(s => s.sciGroup && !s.isBankrupt); }
function getUniversityGroup(cityId) { return getSciGroups().find(g => g.sciGroup.members.some(m => m.c === cityId)) || null; }
/** Wolne instytucje: gotowe uczelnie poza Grupami. */
function getFreeInstitutions() { return universities.filter(u => u.state === 'done' && !getUniversityGroup(u.c)); }
function canCreateSciGroup() { const m = getMinistry('science'); return getSciGroups().length < SCI_GROUP_RULES.max && getFreeInstitutions().length + (typeof getFreeListedInstitutes === 'function' ? getFreeListedInstitutes().length : 0) >= SCI_GROUP_RULES.minFree && getFreeInstitutions().length >= SCI_GROUP_RULES.size[0] && (m?.level ?? 2) >= 2; } // ≥ 3 wolne instytucje (uczelnie i instytuty giełdowe), Grupa zaczyna od ≥ 2 uczelni
function drawSciGroupName() {
    const used = new Set(getSciGroups().map(g => g.sciGroup.label)), list = (SCI_GROUP_NAMES[getStartCountry()] || SCI_GROUP_NAMES.PL).filter(n => !used.has(n));
    return list.length ? getRandomElement(list) : `Region ${getSciGroups().length + 1}`;
}
function createSciGroup(members = null) {
    if (!members && !canCreateSciGroup()) return null;
    const free = members || getFreeInstitutions().sort(() => Math.random() - 0.5).slice(0, getRandomIntInRange(...SCI_GROUP_RULES.size));
    if (free.length < SCI_GROUP_RULES.size[0] || free.some(u => getUniversityGroup(u.c))) return null;
    const label = drawSciGroupName(), n = getSciGroups().length + 1;
    let symbol = `GN${n}`; while (stocks.some(s => s.symbol === symbol)) symbol += 'X';
    const income = getSciGroupIncome({ sciGroup: { members: free.map(u => ({ c: u.c })) } }), price = Math.max(1, income * 4 * SCI_GROUP_RULES.pe / SCI_GROUP_RULES.shares);
    const stock = {
        name: `Grupa Naukowa ${label}`, symbol, exchange: 'SILVER', price, volatilityFactor: 0.5, totalShares: SCI_GROUP_RULES.shares, maxShares: SCI_GROUP_RULES.shares, sharesHeld: 0, insiderShares: 0,
        sector: ['Badania'], financialHealth: 2, lastReport: 'brak', isTradeLocked: true, dividendCooldownUntil: 0, isStateOwned: true, stateOwnershipPct: 1, eventResistance: 0.7, stateOfferCooldownUntil: 0,
        assetType: 'ResearchInstitute', research: { isResearching: false, unlockedTechs: [] }, researchUnlocks: {},
        dividendPolicy: 'Balanced', dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000), lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null,
        balanceSheet: { assets: 0, liabilities: 0, shareCapital: 0, retainedEarnings: 0 }, quarterlyEarnings: 0, cash: 0,
        priceHistory: [], candlestickHistory: [], lineHistory: [], playerTransactions: [], priceAlerts: { buy: null, sell: null },
        hq: free[0].c, sciGroup: { label, members: free.map(u => ({ c: u.c, q: macro.quarter })), q: macro.quarter, profitQ: 0, offerQ: null, floatQ: null, floatPct: 0 }
    };
    initializeBalanceSheetForStock(stock); initializeDescriptionParts(stock); generateCEO(stock); initializeDepartments(stock); assignBankToCompany(stock);
    stocks.push(stock);
    initializeFundamentals(stock, true);
    if (typeof addMacroLog === 'function') addMacroLog(`Ministerstwo Nauki tworzy ${stock.name}: ${free.map(u => u.name).join(', ')}.`);
    return stock;
}
/** Przychód Grupy na kwartał: suma instytucji (wzór instytutu) + 10% synergii. */
function getSciGroupIncome(stock) { const n = stock?.sciGroup?.members?.length || 0; /* instytut z wymiany akcji liczy się jak instytucja */ return n * getInstituteQuarterlyIncome() * (1 + SCI_GROUP_RULES.synergy); }
function getSciGroupIncomeMult(stock) { const n = stock?.sciGroup?.members?.length || 0; return n ? n * (1 + SCI_GROUP_RULES.synergy) : 1; }
function getCitySciGroupScience(c) { return c && getUniversityGroup(c.id) ? SCI_GROUP_RULES.science : 0; }
function getSciGroupSpinoffFactor(uni) { return uni?.sciGroup ? SCI_GROUP_RULES.spinoff : 1; }
/** Oferta akcji: zapowiedź (2 kw.), potem sprzedaż 25–49% na giełdzie; Skarb Państwa zachowuje ≥ 51%. */
function processSciGroupsQuarterly() {
    if (macro.quarter % 4 === 0 && canCreateSciGroup() && Math.random() < SCI_GROUP_RULES.chance) createSciGroup();
    processSciGroupInstitutes(); // decyzja użytkownika: wymiana akcji instytutów
    const R = SCI_GROUP_RULES, ruling = macro?.election?.ruling;
    for (const g of getSciGroups()) {
        const sg = g.sciGroup;
        sg.profitQ = (Number(g.quarterlyEarnings) || 0) > 0 ? (Number(sg.profitQ) || 0) + 1 : 0;
        if (sg.floatQ != null) continue;
        if (sg.offerQ != null) { if (macro.quarter >= sg.offerQ) floatSciGroup(g); continue; }
        if (macro.quarter - sg.q >= R.floatAfterQ && sg.profitQ >= R.profitQ && Math.random() < (R.floatChance[ruling] ?? 0.02)) { sg.offerQ = macro.quarter + R.announceQ; if (typeof addMacroLog === 'function') addMacroLog(`${g.name}: zapowiedź oferty akcji (do ${Math.round(R.floatMax * 100)}%).`); }
    }
}
function floatSciGroup(g) {
    const sg = g.sciGroup, pct = +getRandomInRange(SCI_GROUP_RULES.floatMin, SCI_GROUP_RULES.floatMax).toFixed(2);
    g.stateOwnershipPct = +(1 - pct).toFixed(2); g.isTradeLocked = false; sg.floatQ = macro.quarter; sg.floatPct = pct;
    if (typeof addMacroLog === 'function') addMacroLog(`${g.name}: oferta akcji — ${Math.round(pct * 100)}% na giełdzie, Skarb Państwa ${Math.round(g.stateOwnershipPct * 100)}%.`);
    return pct;
}

// --- D8 (decyzja użytkownika 2026-11-30): instytut giełdowy wchodzi do Grupy przez wymianę akcji za zgodą akcjonariuszy ---
// Posiadacze dostają akcje Grupy według kursów (wartość zachowana, ułamki w dół), instytut schodzi z giełdy, jego bilans i przychód przechodzą do Grupy.
// Państwo zachowuje ≥ 51% Grupy (inaczej wymiany nie ma). Członek-instytut: { inst, name, ic } (ic: miasto siedziby; nie oznacza uczelni miasta).
const SCI_GROUP_INST_RULES = { consent: 0.6, chance: 0.3, stateMin: 0.51 };
function getFreeListedInstitutes() { return stocks.filter(s => s.assetType === 'ResearchInstitute' && !s.sciGroup && !s.isBankrupt && !s.delisted && !s.spinoffOf && s.price > 0); }
/** Akcje do wydania przy wymianie (bez stanu Skarbu Państwa instytutu, który też dostaje akcje Grupy). */
function getInstituteExchangeRatio(inst, g) { return Math.max(0, Number(inst.price) || 0) / Math.max(1e-9, Number(g.price) || 1); }
function canExchangeInstitute(inst, g) {
    if (!inst || !g?.sciGroup || g.sciGroup.members.length >= SCI_GROUP_RULES.size[1]) return false;
    const issued = Math.floor(inst.totalShares * getInstituteExchangeRatio(inst, g)), stateNow = (g.stateOwnershipPct ?? 1) * g.totalShares + (Number(inst.stateOwnershipPct) || 0) * issued;
    return stateNow / (g.totalShares + issued) >= SCI_GROUP_INST_RULES.stateMin;
}
function exchangeInstituteIntoGroup(inst, g, consent = Math.random() < SCI_GROUP_INST_RULES.consent) {
    if (!canExchangeInstitute(inst, g) || !consent) return null;
    const k = getInstituteExchangeRatio(inst, g), sym = inst.symbol, to = g.symbol, conv = n => Math.floor((Number(n) || 0) * k);
    let issued = 0;
    const movePos = pf => { const h = pf?.[sym]; if (!h) return; const n = conv(h.shares); delete pf[sym]; if (n < 1) return; const old = pf[to] || { shares: 0, avgPrice: 0 }; const cost = (Number(old.avgPrice) || 0) * old.shares + (Number(h.avgPrice) || 0) * h.shares; pf[to] = { ...old, shares: old.shares + n, avgPrice: cost / (old.shares + n) }; issued += n; };
    movePos(playerPortfolio); if (playerWallet?.portfolio) movePos(playerWallet.portfolio);
    for (const ai of aiCompetitors) movePos(ai.portfolio);
    for (const m of corporation?.managers || []) movePos(m.fund?.portfolio);
    for (const b of commercialBanks) movePos(b.stockPortfolio);
    for (const o of stocks) {
        const hp = o.holdingPortfolio?.[sym]; if (hp) { const n = conv(hp.quantity); delete o.holdingPortfolio[sym]; if (n >= 1) { o.holdingPortfolio[to] = { ...(o.holdingPortfolio[to] || {}), quantity: (o.holdingPortfolio[to]?.quantity || 0) + n }; issued += n; } }
        const st = o.equityStakes?.[sym]; if (st) { const n = conv(st); delete o.equityStakes[sym]; if (n >= 1) { o.equityStakes[to] = (o.equityStakes[to] || 0) + n; issued += n; } }
    }
    for (const e of etfs) { const n = conv(e.holdings?.[sym]); if (e.holdings?.[sym] != null) { delete e.holdings[sym]; if (n >= 1) { e.holdings[to] = (e.holdings[to] || 0) + n; issued += n; } } }
    const ins = conv(inst.insiderShares), stIns = conv((Number(inst.stateOwnershipPct) || 0) * inst.totalShares);
    g.insiderShares = (Number(g.insiderShares) || 0) + ins; issued += ins + stIns;
    const stateShares = (g.stateOwnershipPct ?? 1) * g.totalShares + stIns;
    g.totalShares += issued; g.maxShares = Math.max(Number(g.maxShares) || 0, g.totalShares); g.stateOwnershipPct = +(stateShares / g.totalShares).toFixed(4);
    if ((Number(inst.cash) || 0) > 0) transferCompanyCash(inst, g, inst.cash, `Wymiana akcji: ${inst.name} w ${g.name}`);
    const b = inst.balanceSheet || {};
    adjustBalanceSheet(g, { assets: Math.max(0, (Number(b.assets) || 0) - (Number(b.cash) || 0)), liabilities: Number(b.liabilities) || 0, shareCapital: Math.max(0, (Number(b.assets) || 0) - (Number(b.liabilities) || 0)) });
    g.sciGroup.members.push({ inst: sym, name: inst.name, ic: inst.hq || null, q: macro.quarter });
    inst.cash = 0; removeStockFromGame(sym); inst.isBankrupt = true; inst.delisted = 'sciGroup'; inst.absorbedBy = to;
    if (typeof addMacroLog === 'function') addMacroLog(`${inst.name} wchodzi do ${g.name}: wymiana akcji ${formatNumberPl(k, 3)} akcji Grupy za 1 akcję.`);
    return { ratio: k, issued };
}
/** Raz w roku Grupa z wolnym miejscem proponuje wymianę akcji wolnemu instytutowi giełdowemu. */
function processSciGroupInstitutes() {
    if (macro.quarter % 4 !== 2) return;
    for (const g of getSciGroups()) {
        if (g.sciGroup.members.length >= SCI_GROUP_RULES.size[1] || Math.random() >= SCI_GROUP_INST_RULES.chance) continue;
        const inst = getFreeListedInstitutes().find(x => canExchangeInstitute(x, g));
        if (inst) exchangeInstituteIntoGroup(inst, g);
    }
}
