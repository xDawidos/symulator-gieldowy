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
const CITY_PROJECT_RULES = { buildCap: [0, 3, 2, 1], countryCap: 8, chance: 0.35, perQuarter: 1 }; // chance: szansa na nowy projekt w kraju na kwartał (kalibracja D0)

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
function canStartCityProject(c, t) {
    if (!c?.open || CITY_PROJECTS[t]?.infra) return false;
    return getCityProjectStatus(c, t).st === 'possible' && countCityBuilds(c) < CITY_PROJECT_RULES.buildCap[c.tier] && countCountryBuilds() < CITY_PROJECT_RULES.countryCap;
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
function createCityProject(c, t) {
    if (!canStartCityProject(c, t)) return null;
    const d = CITY_PROJECTS[t], cost = getCityProjectCost(c, t);
    const project = createProject({ id: t, name: `${getCityProjectName(c, t)} — ${c.name}`, icon: d.icon, cost, quarters: d.q, sectors: d.sectors, bonus: d.bonus }, { cityId: c.id, orderer: d.ord, ministry: d.min });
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
    if (Math.random() >= CITY_PROJECT_RULES.chance) return null;
    const pick = pickCityProject();
    return pick ? createCityProject(pick.c, pick.t) : null;
}

// Wpływ obiektów miasta na pokrycie usług komunalnych i powódź (wały: skutki o 70% mniejsze)
const getCityMunicipalObjAdj = c => Number(c?.municipalObj) || 0;
const getCityFloodFactor = c => countCityObjects(c, 'floodwall', 'done') ? 0.3 : 1;
