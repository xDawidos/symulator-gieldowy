// =================================================================================
// cities_economy.js — gospodarka miast (0.19.2b), logika bez DOM. Korzysta z cities.js.
//
// G1: siedziby (`stock.hq`) i oddziały (`stock.branches[]`), limit 1 / 3 / 6 według giełdy, decyzje botów,
// przejęcia (konsolidacja biur), skutki tagów przez biura ze średnią zero (ważoną przychodem w sektorze).
// =================================================================================

const CITY_BRANCH_RULES = {
    limits: [1, 1, 3, 3, 6],              // według poziomu giełdy (0 Śmieciowa … 4 Platynowa, elitarne 6)
    actPct: [0, 0.06, 0.045, 0.03],       // przychód oddziału: część kwartalnego przychodu spółki (Stolica, wojewódzkie, powiatowe)
    openPct: [0, 0.05, 0.04, 0.03],       // koszt otwarcia: część rocznego przychodu (makieta 51)
    upkeepOfAct: 0.1,                     // utrzymanie: 10% przychodu oddziału na kwartał (0,3–0,6% przychodu spółki)
    investors: 0.7,                       // polityka „Przyciąganie inwestorów”: −30% kosztu otwarcia
    botChance: 0.008,                     // szansa decyzji bota na kwartał
    moveCostPct: 0.02, moveGapQ: 20,      // przeniesienie siedziby: 2% rocznego przychodu, raz na 5 lat
    consolidQ: [4, 6], consolidUpkeep: 0.2, // konsolidacja: 120% zamiast 200% jednego biura (dopłata 20%)
    biggerPct: 0.02,                      // wybór (a): większe biuro, 2% rocznego przychodu
    hqWeight: 1, branchWeight: 0.5,       // waga biura w skutkach tagów
    costToMargin: 0.85                    // −1% kosztów ≈ +0,85 pp marży
};
const CITY_PRODUCTION_SECTORS = ['Przemysł', 'Chemia', 'Energia']; // producenci dóbr kat. 1–2 (M, P)
const CITY_CLEAN_AIR_COST = 0.02 * 0.5; // Strefa czystego powietrza: +2% kosztów produkcji, produkcja to ok. połowa kosztów spółki
let cityEco = { q: null, tagMean: {}, rev: {} };

function hasCityOffice(stock) { return !!(stock && !stock.assetType && !stock.isBankrupt && !stock.kind); }
function getStockHqCity(stock) { return stock?.hq ? getCityById(stock.hq) : null; }
function getStockOfficeCities(stock) { return [stock?.hq, ...(stock?.branches || []).map(b => b.c)].filter(Boolean); }

/** Limit oddziałów w kraju: Śmieciowa i Brązowa (oraz giełdy wejścia) 1, Srebrna i Złota 3, Platynowa i elitarne 6. */
function getBranchLimit(stock) {
    if (typeof isEntryMarketStock === 'function' && isEntryMarketStock(stock)) return 1;
    const lv = typeof getExchangeLevel === 'function' ? getExchangeLevel(stock) : 0;
    return CITY_BRANCH_RULES.limits[Math.min(4, lv)];
}

/** Waga wyboru siedziby: mieszkańcy × dopasowanie tagu do sektora (×4), Centrum finansowe ×1,5 dla Finansów i Bankowości (H22). */
function getHqWeight(stock, c) {
    const sectors = stock.sector || [], tags = c.tags || [];
    let w = Math.max(1, getCityResidents(c));
    if (tags.some(t => (CITY_TAG_SECTORS[t] || []).some(s => sectors.includes(s)))) w *= 4;
    if (stock.power && tags.includes('en')) w *= 6;
    for (const t of tags) for (const s of sectors) if (CITY_TAG_EFFECTS[t]?.hqWeight?.[s]) w *= CITY_TAG_EFFECTS[t].hqWeight[s];
    return w;
}
function pickWeighted(list, weight) {
    const w = list.map(weight), sum = w.reduce((t, v) => t + v, 0);
    let r = Math.random() * sum;
    return list.find((x, i) => (r -= w[i]) <= 0) || list[list.length - 1];
}

/** Siedziba nowej spółki: spółki miejskie w swoim mieście, córki w wojewódzkich, reszta według wag; Kurort bez brudnego przemysłu. */
function assignStockHq(stock) {
    if (!hasCityOffice(stock)) return null;
    const open = getOpenCities().filter(c => cityAllowsEmitter(c, stock));
    if (!open.length) return null;
    let pool = open;
    if (typeof isAdvancedProducer === 'function' && isAdvancedProducer(stock) && open.some(cityHasAdvancedProduction)) pool = open.filter(cityHasAdvancedProduction); // G3: zaawansowana produkcja w miastach z nauką ≥ 50
    if (stock.isMunicipal) pool = [open.find(c => c !== city && String(stock.name).includes(c.name)) || city]; // H7: spółki miejskie w Stolicy, „EkoGdańsk” w Gdańsku
    else if (stock.isSubsidiaryOf) pool = open.filter(c => c.tier === 2).length ? open.filter(c => c.tier === 2) : open;
    stock.hq = pickWeighted(pool, c => getHqWeight(stock, c)).id;
    stock.hqSinceQ = Number(macro?.quarter) || 0;
    if (!Array.isArray(stock.branches)) stock.branches = [];
    return stock.hq;
}
function ensureStockOffices() {
    for (const s of stocks) if (hasCityOffice(s) && (!s.hq || !getCityById(s.hq))) assignStockHq(s);
}

function getBranchOpenCost(stock, c) {
    const cost = getAnnualRevenue(stock) * CITY_BRANCH_RULES.openPct[c.tier];
    return Math.round(cost * (hasCityPolicy(c, 'investors') ? CITY_BRANCH_RULES.investors : 1));
}
/** Przychód oddziału na kwartał (PLN): udział z dnia otwarcia × bieżący kwartalny przychód spółki. */
function getBranchRevenue(stock, b) { return (Number(b.pct) || 0) * getStockRevenue(stock); }
function getBranchUpkeepOne(stock, b) { return getBranchRevenue(stock, b) * CITY_BRANCH_RULES.upkeepOfAct; }
/** Utrzymanie oddziałów i dopłata konsolidacji na kwartał (koszt stały w wyniku). */
function getBranchUpkeep(stock) {
    if (!stock?.branches?.length && !stock?.consolid?.length) return 0;
    const base = (stock.branches || []).reduce((t, b) => t + getBranchUpkeepOne(stock, b), 0);
    const extra = (stock.consolid || []).reduce((t, k) => t + CITY_BRANCH_RULES.consolidUpkeep * CITY_BRANCH_RULES.actPct[getCityById(k.c)?.tier || 3] * CITY_BRANCH_RULES.upkeepOfAct * getStockRevenue(stock), 0);
    return base + extra;
}

/** Czy spółka może otworzyć oddział w mieście: { ok, why } (why: limit, after-ma, city, spa, cash). */
function canOpenBranch(stock, c) {
    if (!hasCityOffice(stock) || !c?.open) return { ok: false, why: 'city' };
    if (getStockOfficeCities(stock).includes(c.id)) return { ok: false, why: 'city' };
    if ((stock.branches || []).length >= getBranchLimit(stock)) return { ok: false, why: stock.branchOverMa ? 'after-ma' : 'limit' };
    if (!cityAllowsEmitter(c, stock)) return { ok: false, why: 'spa' };
    if (!(stock.cash >= getBranchOpenCost(stock, c))) return { ok: false, why: 'cash' };
    return { ok: true };
}

function openBranch(stock, c, who = 'bot') {
    if (!canOpenBranch(stock, c).ok) return false;
    const cost = getBranchOpenCost(stock, c), pct = CITY_BRANCH_RULES.actPct[c.tier];
    adjustCompanyCash(stock, -cost);
    adjustBalanceSheet(stock, { assets: -cost, retainedEarnings: -cost });
    recordPayment(stock, 'external:oddzial', cost, `Oddział: ${c.name}`);
    if (stock.fundamentals) stock.fundamentals.revenue *= 1 + pct * (1 - CITY_BRANCH_RULES.upkeepOfAct); // aktywność podsektora +3–6% przychodu; 0.19.2c D0a: utrzymanie (10%) odjęte od dopłaty zamiast kosztu stałego
    stock.branches = [...(stock.branches || []), { c: c.id, q: macro.quarter, pct }];
    if (typeof syncStockOffices === 'function') syncStockOffices(stock); // 0.19.2d BD1: biuro oddziału
    if (who === 'player' && typeof logEvent === 'function') logEvent(`${stock.name} otwiera oddział: ${c.name} (${formatZl(cost, 0)}).`, 'company');
    return true;
}

/** Przeniesienie siedziby (decyzja zarządu): 2% rocznego przychodu, raz na 5 lat. */
function canMoveHq(stock, c) {
    if (!hasCityOffice(stock) || !c?.open || c.id === stock.hq || !cityAllowsEmitter(c, stock)) return false;
    if (macro.quarter - (Number(stock.hqSinceQ) || 0) < CITY_BRANCH_RULES.moveGapQ) return false;
    return stock.cash >= getHqMoveCost(stock);
}
function getHqMoveCost(stock) { return Math.round(getAnnualRevenue(stock) * CITY_BRANCH_RULES.moveCostPct); }
function moveStockHq(stock, c) {
    if (!canMoveHq(stock, c)) return false;
    const cost = getHqMoveCost(stock);
    adjustCompanyCash(stock, -cost);
    adjustBalanceSheet(stock, { assets: -cost, retainedEarnings: -cost });
    recordPayment(stock, 'external:oddzial', cost, `Przeniesienie siedziby: ${c.name}`);
    stock.branches = (stock.branches || []).filter(b => b.c !== c.id); // oddział w nowym mieście staje się siedzibą
    stock.hq = c.id; stock.hqSinceQ = macro.quarter;
    if (typeof syncStockOffices === 'function') syncStockOffices(stock); // 0.19.2d BD1
    return true;
}

/** Ocena miasta dla bota: zysk z tagów i z przychodu oddziału / koszt; pełne miasto obniża ocenę. */
function scoreBranchCity(stock, c) {
    const rev = getStockRevenue(stock), cost = Math.max(1, getBranchOpenCost(stock, c));
    const margin = clampValue((Number(stock.quarterlyEarnings) || 0) / Math.max(1, rev), 0, 0.5);
    const tag = (stock.sector || []).reduce((t, s) => Math.max(t, getCityOfficeRaw(c, s).margin), 0);
    const gain = 4 * rev * (CITY_BRANCH_RULES.actPct[c.tier] * (margin - CITY_BRANCH_RULES.upkeepOfAct) + CITY_BRANCH_RULES.branchWeight * tag);
    return gain / cost * (c.capOver > 0 ? 0.3 : 1) + Math.random() * 0.05;
}

/** Co kwartał: boty otwierają oddziały (spółki pod kontrolą funduszu czekają na decyzję gracza) i kończą konsolidacje. */
function processBranchesQuarterly() {
    for (const s of stocks) {
        if (!hasCityOffice(s) || !s.hq) continue;
        if (s.consolid?.length) resolveConsolidations(s);
        if (s.branchOverMa && (s.branches || []).length < getBranchLimit(s)) s.branchOverMa = false;
        if (!isPlayerControlled(s) && isAdvancedProducer(s) && !cityHasAdvancedProduction(getStockHqCity(s) || city)) relocateAdvancedHq(s); // G3: zaawansowana produkcja przenosi się do miasta z nauką ≥ 50
        if (isPlayerControlled(s) || (s.branches || []).length >= getBranchLimit(s) || (Number(s.financialHealth) || 0) < 0) continue;
        if (Math.random() >= CITY_BRANCH_RULES.botChance) continue;
        const options = getOpenCities().filter(c => canOpenBranch(s, c).ok && s.cash >= 3 * getBranchOpenCost(s, c));
        if (!options.length) continue;
        const best = options.map(c => ({ c, v: scoreBranchCity(s, c) })).sort((a, b) => b.v - a.v)[0];
        openBranch(s, best.c);
    }
}
/** Zarząd przenosi siedzibę zaawansowanego producenta do miasta z nauką ≥ 50 (koszt 2% przychodu, bez czekania 5 lat). */
function relocateAdvancedHq(stock) {
    const best = getOpenCities().filter(c => cityHasAdvancedProduction(c) && cityAllowsEmitter(c, stock)).sort((a, b) => getCityIndex(b, 'science') - getCityIndex(a, 'science'))[0];
    if (!best || !(stock.cash >= getHqMoveCost(stock))) return false;
    stock.hqSinceQ = -1e9;
    return moveStockHq(stock, best);
}
function isPlayerControlled(stock) { return typeof getFundStakePct === 'function' && getFundStakePct(stock) > 0.5; }

// ---------------------------------------------------------------------------------
// G1a: przejęcia — córka zachowuje siedzibę; wchłonięcie lub fuzja w tym samym mieście daje konsolidację biur
// ---------------------------------------------------------------------------------
/** Hak z resolveMerger i wchłonięcia córki: biura wchłanianej spółki przechodzą do przejmującej. */
function mergeCityOffices(parent, child) {
    if (!hasCityOffice(parent) || !child) return;
    if (!parent.hq) assignStockHq(parent);
    if (typeof mergeFixedAssets === 'function') mergeFixedAssets(parent, child); // 0.19.2d BD3: biura, budynki i działki
    const own = new Set(getStockOfficeCities(parent)), q = macro.quarter;
    for (const id of getStockOfficeCities(child)) {
        if (!getCityById(id)) continue;
        if (own.has(id)) { (parent.consolid = parent.consolid || []).push({ c: id, untilQ: q + getRandomIntInRange(...CITY_BRANCH_RULES.consolidQ), from: child.name }); continue; }
        const share = Math.min(1, Math.max(0, getStockRevenue(child)) / Math.max(1, getStockRevenue(parent))); // 0.19.2c D0a: oddział z przejęcia ważony przychodem wchłoniętej spółki
        parent.branches = [...(parent.branches || []), { c: id, q, pct: CITY_BRANCH_RULES.actPct[getCityById(id).tier] * share, from: child.symbol }];
        own.add(id);
    }
    if ((parent.branches || []).length > getBranchLimit(parent)) parent.branchOverMa = true; // oddziały ponad limit zostają, blokują nowe
    child.branches = []; child.consolid = [];
}

/** Koniec konsolidacji: bot wybiera według cech prezesa i gotówki; gracz przy kontroli > 50% wybiera w Zarządzaniu (do tego czasu 120%). */
function resolveConsolidations(stock) {
    for (const k of [...stock.consolid]) {
        if (macro.quarter < k.untilQ) continue;
        if (isPlayerControlled(stock)) { k.pending = true; continue; }
        const thrifty = (stock.ceo?.traits || []).some(t => ['frugal', 'thrifty', 'costCutter', 'oszczedny'].includes(t.id));
        chooseConsolidation(stock, k.c, !thrifty && stock.cash >= 4 * getAnnualRevenue(stock) * CITY_BRANCH_RULES.biggerPct ? 'bigger' : 'reduce');
    }
}
/** Wybór (a) „większe biuro”: 2% rocznego przychodu; (b) „redukcja etatów”: odprawy = 1 kw. płac biura. */
function getConsolidationCost(stock, c, kind) {
    const tier = getCityById(c)?.tier || 3;
    const raise = kind === 'bigger' && typeof getConsolidationRaiseCost === 'function' ? getConsolidationRaiseCost(stock, c) : null; // 0.19.2d BD3: większe biuro na budynkach
    if (raise != null) return raise;
    return Math.round(kind === 'bigger' || kind === 'bigger2' ? getAnnualRevenue(stock) * CITY_BRANCH_RULES.biggerPct : getStockRevenue(stock) * CITY_BRANCH_RULES.actPct[tier] * Math.max(0.2, getLaborShare(stock)));
}
function chooseConsolidation(stock, cityId, kind) {
    const i = (stock.consolid || []).findIndex(k => k.c === cityId);
    if (i < 0 || !['bigger', 'reduce'].includes(kind)) return false;
    if (kind === 'bigger' && typeof getConsolidationRaiseCost === 'function' && getConsolidationRaiseCost(stock, cityId) != null && stock.cash >= getConsolidationRaiseCost(stock, cityId)) { resolveOfficeConsolidation(stock, cityId, kind); stock.consolid.splice(i, 1); return true; } // 0.19.2d BD3: podniesienie biura (własność w bilansie)
    const cost = getConsolidationCost(stock, cityId, kind === 'bigger' ? 'bigger2' : kind);
    adjustCompanyCash(stock, -cost);
    adjustBalanceSheet(stock, { assets: -cost, retainedEarnings: -cost });
    recordPayment(stock, 'external:oddzial', cost, kind === 'bigger' ? 'Konsolidacja biur: większe biuro' : 'Konsolidacja biur: odprawy');
    if (typeof resolveOfficeConsolidation === 'function') { if (kind === 'bigger') { const { extra } = getConsolidationOffices(stock, cityId); for (const o of extra) { releaseOffice(stock, o); stock.offices = stock.offices.filter(x => x !== o); } } else resolveOfficeConsolidation(stock, cityId, kind); } // 0.19.2d BD3
    stock.consolid.splice(i, 1);
    return true;
}

// ---------------------------------------------------------------------------------
// Skutki tagów przez biura (zasada średniej zero: średnia ważona przychodem w sektorze = 0)
// ---------------------------------------------------------------------------------
/** Surowy skutek miasta dla sektora: marża (koszty, fracht, prąd, polityka) i wzrost na kwartał. */
function getCityOfficeRaw(c, sector) {
    const R = CITY_BRANCH_RULES;
    let margin = -getCityTagRaw(c, 'cost', sector) * R.costToMargin;
    const fr = typeof FREIGHT_SECTOR_COST === 'object' ? FREIGHT_SECTOR_COST[sector] || 0 : 0, mix = typeof FREIGHT_RULES === 'object' ? FREIGHT_RULES.buyerMix : { land: 0.4, sea: 0.4 };
    margin -= fr * (getCityTagRaw(c, 'freight', 'land') * mix.land + getCityTagRaw(c, 'freight', 'sea') * mix.sea);
    margin -= (typeof POWER_INPUTS === 'object' ? POWER_INPUTS[sector] || 0 : 0) * (c.tags || []).reduce((t, x) => t + (Number(CITY_TAG_EFFECTS[x]?.power) || 0), 0);
    const uniOff = (c.tags || []).includes('uni') && !c.uni ? Number(CITY_TAG_EFFECTS.uni.growth[sector]) || 0 : 0; // H21: bonus uczelni tylko w mieście z uczelnią (siedziba 100%, oddział 50% przez wagi biur)
    return { margin, growth: (getCityTagRaw(c, 'growth', sector) - uniOff) / 4 };
}
function getStockOfficeRaw(stock, sector) {
    const R = CITY_BRANCH_RULES, list = [[stock.hq, R.hqWeight], ...(stock.branches || []).map(b => [b.c, R.branchWeight])];
    let m = 0, g = 0, w = 0;
    for (const [id, wt] of list) { const c = getCityById(id); if (!c) continue; const r = getCityOfficeRaw(c, sector); m += r.margin * wt; g += r.growth * wt; w += wt; }
    return w > 0 ? { margin: m / w, growth: g / w } : null;
}
/** Średnie sektorów ważone przychodem (raz na kwartał). */
function updateCityOfficeMeans() {
    const acc = {};
    for (const s of stocks) {
        if (!hasCityOffice(s) || !s.hq) continue;
        const rev = Math.max(0, getStockRevenue(s));
        for (const sec of [getMainSector(s)].filter(Boolean)) { /* 0.19.2c D0a: tylko sektor główny (średnia zero w sektorze głównym) */ const r = getStockOfficeRaw(s, sec); if (!r) continue; const a = acc[sec] || (acc[sec] = [0, 0, 0]); a[0] += r.margin * rev; a[1] += r.growth * rev; a[2] += rev; }
    }
    cityEco.tagMean = Object.fromEntries(Object.entries(acc).map(([k, a]) => [k, a[2] > 0 ? [a[0] / a[2], a[1] / a[2]] : [0, 0]]));
    cityEco.q = macro.quarter;
}
function getCityOfficeAdj(stock, kind) {
    if (!stock?.hq || !hasCityOffice(stock)) return 0;
    if (cityEco.q !== macro.quarter) updateCityOfficeMeans();
    const secs = [getMainSector(stock)].filter(Boolean); // 0.19.2c D0a: skutek tagów tylko dla sektora głównego
    if (!secs.length) return 0;
    const i = kind === 'growth' ? 1 : 0;
    return secs.reduce((t, sec) => { const r = getStockOfficeRaw(stock, sec), m = cityEco.tagMean[sec]; return t + (r ? (i ? r.growth : r.margin) - (m ? m[i] : 0) : 0); }, 0) / secs.length;
}
/** Skutki polityk miast w biurach (nie średnia zero): Strefa czystego powietrza +2% kosztów produkcji kat. 1–2. */
function getCityPolicyMarginAdj(stock) {
    if (!stock?.hq || !(stock.sector || []).some(s => CITY_PRODUCTION_SECTORS.includes(s))) return 0;
    const R = CITY_BRANCH_RULES, list = [[stock.hq, R.hqWeight], ...(stock.branches || []).map(b => [b.c, R.branchWeight])];
    let v = 0, w = 0;
    for (const [id, wt] of list) { const c = getCityById(id); if (!c) continue; if (hasCityPolicy(c, 'clean_air')) v -= CITY_CLEAN_AIR_COST * R.costToMargin * wt; w += wt; }
    return w > 0 ? v / w : 0;
}
function getCityMarginAdj(stock) { return getCityOfficeAdj(stock, 'margin') + getCityPolicyMarginAdj(stock) + getCityOverMarginAdj(stock); }
function getCityGrowthAdj(stock) { return getCityOfficeAdj(stock, 'growth'); }

/** Co kwartał (z processCityQuarterly): siedziby nowych spółek, oddziały, średnie skutków. */
function processCityEconomyQuarterly() {
    if (!getAllCities().some(c => 'uni' in c)) initCityUniversities();
    updateCityUniversities();
    ensureStockOffices();
    if (typeof ensureMunicipalCompanies === 'function') { ensureMunicipalCompanies(); processMunicipalDebuts(); } // 0.19.2d BD5
    assignInstituteCities();
    if (typeof syncAllOffices === 'function') syncAllOffices(!getOpenCities().some(c => c.bld)); // 0.19.2d BD1: biura przed kalibracją punktów (start)
    updateCityCapacities();
    updateCityEmissionDev();
    updateCityClasses();
    updateCityRetail();
    processBranchesQuarterly();
    if (typeof processOfficesQuarterly === 'function') { processOfficesQuarterly(); updateCityHousing(); processCityPlotsQuarterly(); processCityCofinQuarterly(); } // 0.19.2d BD1, BD2, BD4
    payOfficeReitRent();
    updateCityBroadband();
    updateCityPower();
    updateCityOfficeMeans();
}

// ---------------------------------------------------------------------------------
// G2: pojemność miasta = punkty infrastruktury (M11, H19)
// ---------------------------------------------------------------------------------
const CITY_CAPACITY_RULES = {
    pool: [0, 100, 60, 25], perInfra: 0.3,           // pula: szczebel + 0,3 punktu na punkt infrastruktury ponad 50
    pts: { office: 2, campus: 4.5, factory: 3, warehouse: 2, mall: 3, hospital: 2, uni: 2, workshop: 1, plot: 1, housing: 1 }, housingPer: 0.02, // 0.19.2d BD1: biurowce (5 miejsc) i kampusy zamiast 0,4 za siedzibę i 0,2 za oddział; warsztaty komunalne // osiedle: 1 punkt na 2% ludności kraju w mieście
    startUse: [0.6, 0.8],                            // wykorzystanie na starcie (kalibracja: budynki miasta)
    overWage: 0.02, overTax: 0.005, overPollution: 3, overSatisfaction: -5
};
const CITY_BUILDING_IDS = {
    factory: ['new_factory', 'new_mine', 'chip_factory', 'pharma_factory', 'energy_plant', 'industrial_park'],
    warehouse: ['warehouse', 'logistics_hub', 'distribution_center'],
    mall: ['shopping_center'], hospital: ['hospital']
};
const CITY_BUILDING_OF = Object.fromEntries(Object.entries(CITY_BUILDING_IDS).flatMap(([k, ids]) => ids.map(id => [id, k])));

/** Miasto nowej inwestycji spółki: siedziba (waga 2) albo oddział (waga 1). */
function pickInvestmentCity(stock, invId = null) {
    if (!stock?.hq) return null;
    const plotCity = invId && typeof usePlotFor === 'function' && ['factory', 'warehouse'].includes(CITY_BUILDING_OF[invId]) ? usePlotFor(stock, CITY_BUILDING_OF[invId], getStockOfficeCities(stock)) : null; // 0.19.2d BD2: budowa na własnej działce
    if (plotCity) return plotCity;
    const list = [stock.hq, stock.hq, ...(stock.branches || []).map(b => b.c)];
    return list[Math.floor(Math.random() * list.length)];
}
function getCityCapacityPool(c) { const R = CITY_CAPACITY_RULES; return Math.max(1, R.pool[c.tier] + R.perInfra * (getCityInfra(c) - 50) + (Number(c.capInv) || 0)); }

/** Zajęcie według rodzaju: liczby obiektów i punkty (siedziby, oddziały, zakłady i magazyny spółek, budynki miasta, osiedla). */
function getCityCapacityRows(c) {
    const R = CITY_CAPACITY_RULES, n = { office: 0, campus: 0, factory: 0, warehouse: 0, mall: 0, hospital: 0, uni: 0, workshop: 0, plot: 0, housing: 0 };
    for (const b of c.offB || []) n[b.k === 'campus' ? 'campus' : 'office']++; // 0.19.2d BD1: budynki, nie biura
    for (const s of stocks) {
        if (!hasCityOffice(s) || !s.hq) continue;
        for (const inv of [...(s.operatingInvestments || []), ...(s.activeInvestments || [])]) { const k = CITY_BUILDING_OF[inv.id]; if (k && (inv.city || s.hq) === c.id) n[k]++; }
    }
    const b = c.bld || {};
    for (const k of ['factory', 'warehouse', 'mall', 'hospital']) n[k] += Number(b[k]) || 0;
    if (typeof getCityHospitals === 'function') n.hospital += getCityHospitals(c).filter(o => o.state === 'done').length; // 0.19.2d BD0a: szpitale z D7 (obiekty) zamiast dawnego c.bld.hospital
    n.uni = c.uni ? 1 : 0;
    n.workshop = getCityMunicipalCount(c);
    if (typeof getCityPlotPoints === 'function') n.plot = getCityPlotPoints(c); // 0.19.2d BD2: kupione działki rezerwują punkty
    n.housing = c.homes ?? (Number(c.share) || 0) / R.housingPer; // 0.19.2d BD1: osiedla rosną za ludnością (buildings.js)
    return Object.entries(n).map(([k, v]) => ({ k, n: v, pts: v * R.pts[k] }));
}
function getCityCapacity(c) {
    if (!c?.open) return null;
    const rows = getCityCapacityRows(c), used = rows.reduce((t, r) => t + r.pts, 0), pool = getCityCapacityPool(c);
    return { rows, used, pool, free: pool - used, over: Math.max(0, used / pool - 1) };
}
/** Kalibracja startu (i otwarcia miasta): budynki miasta (zakłady, magazyny, galerie) dopełniają wykorzystanie do 60–80%. */
function calibrateCityBuildings(c) {
    const R = CITY_CAPACITY_RULES, P = R.pts;
    c.bld = { factory: 0, warehouse: 0, mall: 0, hospital: 0 };
    const cap = getCityCapacity(c), target = getRandomInRange(...R.startUse) * cap.pool, rest = Math.max(0, target - cap.used);
    const ind = (c.tags || []).some(t => ['ind', 'ore', 'en'].includes(t)) ? 0.55 : 0.3;
    c.bld.mall = Math.max(1, Math.round(rest * 0.3 / P.mall));
    c.bld.factory = Math.round(rest * ind / P.factory);
    c.bld.warehouse = Math.max(0, Math.round((target - getCityCapacity(c).used) / P.warehouse));
}
/** Ponad pojemność: o ile (0,1 = 10%). Skutki: płace +2% na każde 10%, podatek miejski +0,5 pp, zanieczyszczenie +3, zadowolenie −5. */
function getCityOver(c) { const k = c?.open && c.capOver; return Number(k) || 0; }
function updateCityCapacities() {
    for (const c of getOpenCities()) { if (!c.bld) calibrateCityBuildings(c); const cap = getCityCapacity(c); c.capOver = +cap.over.toFixed(4); c.capUsed = +cap.used.toFixed(2); c.capPool = +cap.pool.toFixed(2); }
}
/** Płace w miastach ponad pojemność (siedziba i oddziały ważone): marża −udział płac × 2% na każde 10%. */
function getCityOverMarginAdj(stock) {
    if (!stock?.hq) return 0;
    const R = CITY_BRANCH_RULES, list = [[stock.hq, R.hqWeight], ...(stock.branches || []).map(b => [b.c, R.branchWeight])];
    let v = 0, w = 0;
    for (const [id, wt] of list) { const c = getCityById(id); if (!c) continue; v += getCityOver(c) * 10 * CITY_CAPACITY_RULES.overWage * wt; w += wt; }
    return w > 0 && v > 0 ? -getLaborShare(stock) * v / w : 0;
}

// ---------------------------------------------------------------------------------
// G2a: zanieczyszczenie na miasto (M12) — emisje siedzib i oddziałów z pamięcią 0,9; kraj = średnia ważona mieszkańcami
// ---------------------------------------------------------------------------------
const CITY_POLLUTION_RULES = { memory: 0.9, scale: 10, clip: 15, pressureFrom: 60, pressureScale: 1 }; // strojenie po serii G7: 20/25 → 10/15 (miasta do 100, za dużo stref czystego powietrza)

/** Odchylenie zanieczyszczenia od emisji biur: udział emisji miasta do udziału mieszkańców; średnia ważona (miasta + prowincja) = 0. */
function updateCityEmissionDev() {
    const R = CITY_POLLUTION_RULES, open = getOpenCities(), pop = Number(society?.population) || 0;
    if (!open.length || !(pop > 0)) return;
    const em = Object.fromEntries(open.map(c => [c.id, 0]));
    let tot = 0;
    for (const s of stocks) {
        if (!hasCityOffice(s) || !s.hq) continue;
        const e = (Number(typeof getStockEmissionFactor === 'function' ? getStockEmissionFactor(s) : 0) || 0) * Math.max(0, getStockRevenue(s));
        if (!(e > 0)) continue;
        const list = [[s.hq, CITY_BRANCH_RULES.hqWeight], ...(s.branches || []).map(b => [b.c, CITY_BRANCH_RULES.branchWeight])], w = list.reduce((t, x) => t + x[1], 0);
        for (const [id, wt] of list) if (id in em) { em[id] += e * wt / w; tot += e * wt / w; }
    }
    const raw = c => tot > 0 ? clampValue(R.scale * (em[c.id] / tot / Math.max(1e-6, getCityResidents(c) / pop) - 1), -R.clip, R.clip) : 0;
    const r = open.map(raw), mean = open.reduce((t, c, i) => t + r[i] * getCityResidents(c), 0) / pop;
    open.forEach((c, i) => { c.emDev = +(R.memory * (Number(c.emDev) || 0) + (1 - R.memory) * (r[i] - mean)).toFixed(3); });
    if (typeof cityStateCache === 'object') cityStateCache.key = null;
}
/** Dodatek do presji ekologicznej z miast ≥ 60 (ważony mieszkańcami). */
function getCityEcoPressureExtra() {
    const R = CITY_POLLUTION_RULES, pop = Number(society?.population) || 0;
    if (!(pop > 0) || typeof getOpenCities !== 'function') return 0;
    return getOpenCities().reduce((t, c) => t + Math.max(0, getCityPollution(c) - R.pressureFrom) * getCityResidents(c), 0) / pop * R.pressureScale;
}
/** Średnia ważona mieszkańcami (miasta + prowincja) — do testu i karty. */
function getCitiesPollutionMean() {
    const pop = Number(society?.population) || 1;
    return (getOpenCities().reduce((t, c) => t + getCityPollution(c) * getCityResidents(c), 0) + getCityPollution(null) * getProvinceResidents()) / pop;
}

// ---------------------------------------------------------------------------------
// W1 (z kontroli 0.19.2a): klasy na miasto — odchylenie od kraju (`classesAdj`), średnia ważona miast i prowincji = kraj
// ---------------------------------------------------------------------------------
const CITY_CLASS_RULES = {
    tier: [null, [-0.054, -0.029, 0.013, 0.039, 0.026, 0.005], [-0.02, -0.01, 0.005, 0.013, 0.01, 0.002], [0.06, 0.03, -0.015, -0.03, -0.03, -0.015]], // Stolica, wojewódzkie, powiatowe (makieta 48: Warszawa, Rybnik)
    heavy: [0.015, 0.01, 0, -0.01, -0.01, -0.005], rich: [-0.01, -0.005, 0, 0.005, 0.007, 0.003], // tagi przemysłowe / Centrum finansowe i technologiczne
    immigrant: [0.5, 0.3, 0.15, 0.05, 0, 0], internal: [0.08, 0.22, 0.36, 0.22, 0.1, 0.02], decay: 0.02, min: 0.005
};
function getCountryClassShares() { return SOCIETY_CLASSES.map(k => Number(society?.classes?.[k.id]) || k.start); }
function getCityClassTemplate(c) {
    const R = CITY_CLASS_RULES, t = [...R.tier[c.tier]], tags = c.tags || [];
    const add = v => v.forEach((x, i) => { t[i] += x; });
    if (tags.some(x => ['ind', 'ore', 'en'].includes(x))) add(R.heavy);
    if (tags.some(x => ['fin', 'tec'].includes(x))) add(R.rich);
    return t;
}
/** Udziały klas w mieście (c = null: prowincja); suma 1. */
function getCityClassShares(c) {
    const base = getCountryClassShares(), pop = Number(society?.population) || 1, prov = Math.max(1, getProvinceResidents());
    const adj = c ? (c.classesAdj || getCityClassTemplate(c)) : base.map((_, i) => -getOpenCities().reduce((t, x) => t + (x.classesAdj || getCityClassTemplate(x))[i] * getCityResidents(x), 0) / prov);
    const v = base.map((b, i) => Math.max(CITY_CLASS_RULES.min, b + adj[i])), s = v.reduce((a, b) => a + b, 0);
    return v.map(x => x / s);
}
/** Co kwartał: napływ zmienia klasy (imigranci do biednej, migracja wewnętrzna do Stolicy i wojewódzkich — klasy średnie), powolny powrót do wzoru, średnia zero. */
function updateCityClasses() {
    const R = CITY_CLASS_RULES, open = getOpenCities(), pop = Number(society?.population) || 0, base = getCountryClassShares();
    if (!open.length || !(pop > 0)) return;
    for (const c of open) {
        const tpl = getCityClassTemplate(c);
        if (!Array.isArray(c.classesAdj)) c.classesAdj = [...tpl];
        const prev = Number.isFinite(c.prevShare) ? c.prevShare : c.share, gain = Math.max(0, (c.share - prev) / Math.max(1e-9, c.share));
        const fromAbroad = Math.max(0, Number(c.migIn) || 0) / Math.max(1, getCityResidents(c)), internal = c.tier <= 2 ? Math.max(0, gain - fromAbroad) : 0;
        const cur = base.map((b, i) => b + c.classesAdj[i]);
        c.classesAdj = c.classesAdj.map((a, i) => {
            const mixed = cur[i] * (1 - fromAbroad - internal) + R.immigrant[i] * fromAbroad + R.internal[i] * internal;
            const next = mixed - base[i];
            return next + (tpl[i] - next) * R.decay;
        });
        c.moveQ = Math.round((c.share - prev) * pop); c.prevShare = c.share; c.migIn = 0;
    }
    for (let i = 0; i < base.length; i++) { // średnia ważona miast i prowincji = kraj: odchylenie miast ze średnią wliczoną w prowincję
        const m = open.reduce((t, c) => t + c.classesAdj[i] * getCityResidents(c), 0) / pop;
        if (Math.abs(m) > 0.05) for (const c of open) c.classesAdj[i] -= m;
    }
}

// ---------------------------------------------------------------------------------
// G3: kategorie dóbr na mapie — usługi lokalne (kat. 0), indeks nauki miasta i wymóg nauki ≥ 50 dla zaawansowanej produkcji (zdolność ogniwa w grafie)
// G6: indeksy zdrowia i nauki na miasto (średnia ważona = kraj), uczelnie
// ---------------------------------------------------------------------------------
const CITY_INDEX_RULES = { uniScience: 14, tierScience: [0, 6, 1, -4], tierHealth: [0, 6, 2, -3], hospitalHealth: 4, scienceMin: 50 };
const CITY_ADVANCED_UNITS = ['Technologia/Półprzewodniki', 'Chemia/Farmacja', 'Medycyna/Biotechnologia', 'Medycyna/Sprzęt medyczny']; // „zaawansowana produkcja kat. 4”: technologia, farmacja
const CITY_START_UNI = { PL: ['waw', 'krk', 'gda'], later: { PL: ['wro', 'lod', 'gli'] } }; // M9: uczelnie na start i po otwarciu

/** Uczelnie (M9): na start Stolica i dwa największe miasta akademickie; Wrocław, Łódź, Gliwice (i odpowiedniki) wnoszą swoją po otwarciu. Najwyżej 1 na miasto. */
function initCityUniversities() {
    const cc = getStartCountry(), list = CITY_START_UNI[cc] || getAllCities().filter(c => c.open && (c.tags || []).includes('uni')).sort((a, b) => b.share - a.share).slice(0, 3).map(c => c.id);
    for (const c of getAllCities()) c.uni = list.includes(c.id);
}
function updateCityUniversities() {
    const cc = getStartCountry(), later = CITY_START_UNI.later[cc] || null;
    for (const c of getOpenCities()) if (!c.uni && (later ? later.includes(c.id) : (c.tags || []).includes('uni') && c.tier <= 2) && c.openedQ > 0) c.uni = true;
}
function getCityIndexDev(c, kind) {
    const R = CITY_INDEX_RULES;
    if (kind === 'science') return (c.uni ? R.uniScience * (typeof getUniversityEffect === 'function' ? getUniversityEffect(getUniversityOf(c)) : 1) : 0) + R.tierScience[c.tier] + ((c.tags || []).includes('uni') ? 3 : 0) + (typeof getCityFacultyScience === 'function' ? getCityFacultyScience(c) + getCitySciGroupScience(c) : 0); // 0.19.2c D7a, D8
    if (typeof getCityHospitals === 'function' && getCityHospitals(c).length) return R.tierHealth[c.tier] + HOSPITAL_RULES.healthDev * (Math.min(1.5, getCityCareCoverage(c)) - 0.8); // 0.19.2c D7: szpitale z łóżkami
    return R.tierHealth[c.tier] + R.hospitalHealth * (Number(c.hospitals) || 0);
}
/** Indeks nauki albo zdrowia miasta (c = null: prowincja): kraj + odchylenie, średnia ważona mieszkańcami = kraj. */
function getCityIndex(c, kind) {
    const base = Number(society?.[kind]?.index) || 50, pop = Number(society?.population) || 1;
    const mean = getOpenCities().reduce((t, x) => t + getCityIndexDev(x, kind) * getCityResidents(x), 0) / pop;
    return clampValue(base + (c ? getCityIndexDev(c, kind) : 0) - mean, 0, 100);
}
function cityHasAdvancedProduction(c) { return getCityIndex(c, 'science') >= CITY_INDEX_RULES.scienceMin; }
function isAdvancedProducer(stock) { return getStockSegments(stock).some(seg => CITY_ADVANCED_UNITS.includes(getChainUnitKey(seg.sector, seg.subsector))); }

/** Zdolność ogniw zaawansowanej produkcji z miast z nauką < 50 nie wchodzi do grafu: mnożnik = udział przychodu z siedzib w miastach z nauką ≥ 50. */
function getCityAdvancedShocks() {
    if (cityEco.advQ === macro.quarter && cityEco.adv) return cityEco.adv;
    const home = getStartCountry(), acc = {};
    for (const s of stocks) {
        if (!hasCityOffice(s) || !s.hq) continue;
        const ok = cityHasAdvancedProduction(getCityById(s.hq) || city), rev = getStockRevenue(s);
        for (const seg of getStockSegments(s)) { const k = getChainUnitKey(seg.sector, seg.subsector); if (!CITY_ADVANCED_UNITS.includes(k)) continue; const a = acc[k] || (acc[k] = [0, 0]); a[0] += rev * seg.share * (ok ? 1 : 0); a[1] += rev * seg.share; }
    }
    cityEco.advQ = macro.quarter;
    return (cityEco.adv = Object.fromEntries(Object.entries(acc).filter(([, a]) => a[1] > 0 && a[0] < a[1]).map(([k, a]) => [`${k}|${home}`, a[0] / a[1]])));
}

/** Usługi lokalne (kat. 0): pokrycie potrzeb miasta 0–100% — bezpieczeństwo (policja), komunalne (spółki miejskie albo budżet miasta), opieka (szpitale). */
function getCityCoverage(c) {
    const mun = getCityMunicipalCount(c), budgetOk = (Number(c.budget) || 0) > 0 ? 8 : -10;
    return {
        security: Math.round(clampValue(getCitySecurity(c) + 30, 0, 100)),
        municipal: Math.round(clampValue(72 + Math.min(3, mun) * 6 + 0.4 * (getCityInfra(c) - 50) + budgetOk + (typeof getCityMunicipalObjAdj === 'function' ? getCityMunicipalObjAdj(c) : 0), 0, 100)), municipalSrc: mun > 0 ? 'companies' : 'budget', // 0.19.2c: spalarnia +10
        care: Math.round(clampValue(typeof getCityHospitals === 'function' && getCityHospitals(c).length ? getCityCareCoverage(c) * 100 : getCityIndex(c, 'health') + 30, 0, 100)) // 0.19.2c D7: łóżka / potrzeba
    };
}
/** Spółki miejskie w mieście (H7): niewprowadzone na giełdę należą do Stolicy (EkoGdańsk do Gdańska), notowane według siedziby. */
function getMunicipalCityId(m) { if (m?.city && getCityById(m.city)) return m.city; const c = getOpenCities().find(x => x !== city && String(m?.name || '').includes(x.name)); return c ? c.id : getCapitalId(); }
function getCityMunicipalCount(c) {
    const listed = stocks.filter(s => s.isMunicipal && !s.isBankrupt && s.hq === c.id).length;
    const own = (typeof municipalCompanies === 'object' ? municipalCompanies : []).filter(m => getMunicipalCityId(m) === c.id).length;
    return listed + own;
}
function getCityCoverageMean(c) { const v = getCityCoverage(c); return (v.security + v.municipal + v.care) / 3; }

// ---------------------------------------------------------------------------------
// G4: galerie jako ogniwo dystrybucji — pokrycie powierzchni handlowej skaluje popyt D_g dóbr Z w grafie (bez kary marży)
// ---------------------------------------------------------------------------------
const CITY_RETAIL_RULES = { throughRetail: 0.6, ecom0: 0.28, ecomBroadband: 0.1, mallShare: 0.45, threshold: 0.8, startCover: [1.0, 1.08], grow: 0.01, wear: 0.002, tenderShare: 0.15, tenderBudget: 0.1, tenderMax: 400_000, tenderGapQ: 8 };

/** Potrzeba powierzchni: udział miasta w ludności kraju (sieci rosną z gospodarką kraju; miasto traci pokrycie przez napływ mieszkańców albo brak punktów). */
function getCityRetailNeed(c) { return Number(c.share) || 0; }
function getCityEcomShare(c) { const R = CITY_RETAIL_RULES; return R.ecom0 + R.ecomBroadband * (Number(c.broadband ?? 50) || 0) / 100; } // e-commerce rośnie z łączami (G7); przy łączach 50: 33%
function getCityRetailCoverage(c) {
    if (!c?.open) return 1;
    if (!c.retail) c.retail = { area: getCityRetailNeed(c) * getRandomInRange(...CITY_RETAIL_RULES.startCover) };
    return clampValue(c.retail.area / Math.max(1e-9, getCityRetailNeed(c)), 0, 1);
}
/** Spadek popytu na dobra codzienne w mieście: poniżej 80% pokrycia 0,6 × (1 − e-commerce) × (1 − pokrycie); przy 70% ok. 12%. */
function getCityRetailDemandCut(c) {
    const R = CITY_RETAIL_RULES, cov = getCityRetailCoverage(c);
    return cov < R.threshold ? R.throughRetail * (1 - getCityEcomShare(c)) * (1 - cov) : 0;
}
/** Mnożnik popytu kraju na dobra Z: Σ miast (mieszkańcy × (1 − spadek)) + prowincja. */
function getRetailDemandFactor() {
    const pop = Number(society?.population) || 0;
    if (!(pop > 0) || typeof getOpenCities !== 'function') return 1;
    return 1 - getOpenCities().reduce((t, c) => t + getCityResidents(c) * getCityRetailDemandCut(c), 0) / pop;
}
/** Podział sprzedaży w mieście: galerie, sieci handlowe, e-commerce (suma 1). */
function getCityRetailSplit(c) { const e = getCityEcomShare(c), g = (1 - e) * CITY_RETAIL_RULES.mallShare; return { malls: g, chains: 1 - e - g, ecom: e }; }

/** Co kwartał: sieci i galerie dobudowują powierzchnię, gdy miasto ma wolne punkty; zużycie; przetarg miasta na galerię przy pokryciu < 80% (H11). */
function updateCityRetail() {
    const R = CITY_RETAIL_RULES;
    for (const c of getOpenCities()) {
        getCityRetailCoverage(c);
        const need = getCityRetailNeed(c), gap = need - c.retail.area;
        if (gap > 0 && !(c.capOver > 0) && (Number(c.capPool) || 0) - (Number(c.capUsed) || 0) >= 1) c.retail.area += Math.min(gap, R.grow * need);
        else c.retail.area *= 1 - R.wear;
        if (getCityRetailCoverage(c) < R.threshold && macro.quarter - (Number(c.retail.tenderQ) || -99) >= R.tenderGapQ) commissionCityMall(c);
    }
}
function commissionCityMall(c) {
    const R = CITY_RETAIL_RULES, builders = stocks.filter(s => !s.assetType && !s.isBankrupt && (s.sector || []).includes('Budowlany'));
    const grant = Math.round(Math.min(R.tenderMax * (Number(society?.priceLevel) || 1), Math.max(0, c.budget) * R.tenderBudget));
    if (!builders.length || !(grant > 10_000)) return false;
    const b = getRandomElement(builders);
    c.budget -= grant; adjustCompanyCash(b, grant); adjustBalanceSheet(b, { assets: grant, retainedEarnings: grant });
    recordPayment('external:miasto', b, grant, `Galeria handlowa: ${c.name}`);
    c.retail.area += R.tenderShare * getCityRetailNeed(c); c.retail.tenderQ = macro.quarter; c.bld = c.bld || {}; c.bld.mall = (Number(c.bld.mall) || 0) + 1;
    if (typeof addMacroLog === 'function') addMacroLog(`${c.name}: przetarg na galerię handlową (${b.name}).`);
    return true;
}

// ---------------------------------------------------------------------------------
// G5: REIT z najmu — czynsz z popytu miast. Szpitale: najem z wydatków Ministerstwa Zdrowia (placówki publiczne);
// biura (i portfele mieszane): utrzymanie oddziałów spółek; mieszkania: mieszkańcy i polityka „Budownictwo mieszkaniowe”; galerie: pokrycie handlu.
// ---------------------------------------------------------------------------------
const CITY_REIT_RULES = { healthYield: 0.032, healthShareMax: 0.3, officeShare: 0.6, officeYieldMax: 0.004, housingOcc: 0.02, retailOcc: 0.04 }; // officeYieldMax: strojenie po serii g8a (biura +4,6 pp bez limitu)

/** Najem szpitali od państwa: najwyżej 30% wydatków MZ na placówki publiczne, do 3,2% wartości portfela REIT-ów zdrowia rocznie. Zwraca listę wypłat (z puli placówek). */
function payHealthReitRent(pool) {
    const R = CITY_REIT_RULES, list = stocks.filter(s => s.assetType === 'REIT' && !s.isBankrupt && s.reit?.type === 'health');
    const want = list.reduce((t, s) => t + s.reit.portfolioValue * R.healthYield / 4, 0), pay = Math.min(want, Math.max(0, pool) * R.healthShareMax);
    if (!(pay > 0)) return [];
    return list.map(s => { const a = pay * s.reit.portfolioValue * R.healthYield / 4 / want; s.reit.cityRent = (Number(s.reit.cityRent) || 0) + a; recordPayment('external:skarb-panstwa', s, a, 'Ministerstwo Zdrowia: najem szpitali'); return { symbol: s.symbol, amount: Math.round(a) }; });
}
/** Najem biur: 60% utrzymania oddziałów spółek (najwyżej 0,4% wartości portfela rocznie) trafia do REIT-ów biurowych i mieszanych; reszta to koszty własne biur. */
function payOfficeReitRent() {
    const list = stocks.filter(s => s.assetType === 'REIT' && !s.isBankrupt && ['office', 'mixed'].includes(s.reit?.type));
    const tot = list.reduce((t, s) => t + s.reit.portfolioValue, 0), pool = Math.min(tot * CITY_REIT_RULES.officeYieldMax / 4, stocks.reduce((t, s) => t + (s.branches?.length ? getBranchUpkeep(s) : 0), 0) * CITY_REIT_RULES.officeShare); // najwyżej 0,4% portfela rocznie
    if (!(pool > 0) || !(tot > 0)) return 0;
    // 0.19.2c (decyzja użytkownika): czynsz płacą spółki z oddziałami, proporcjonalnie do utrzymania swoich oddziałów (z kasy, jako koszt)
    const payers = stocks.filter(s => s.branches?.length && !s.isBankrupt), up = payers.map(getBranchUpkeep), upTot = up.reduce((a, b) => a + b, 0);
    let paid = 0;
    payers.forEach((s, i) => { const a = Math.min(pool * up[i] / Math.max(1e-9, upTot), Math.max(0, Number(s.cash) || 0)); if (!(a > 0)) return; adjustCompanyCash(s, -a); adjustBalanceSheet(s, { assets: -a, retainedEarnings: -a }); paid += a; });
    if (!(paid > 0)) return 0;
    for (const s of list) { const a = paid * s.reit.portfolioValue / tot; s.reit.cityRent = (Number(s.reit.cityRent) || 0) + a; recordPayment('external:najemcy-biur', s, a, 'Najem biur oddziałów'); }
    return paid;
}
/** Obłożenie docelowe z miast: mieszkania z polityką „Budownictwo mieszkaniowe” (udział mieszkańców), galerie z pokryciem handlu (nadmiar powierzchni obniża obłożenie). */
function getCityReitOccupancyAdj(type) {
    const pop = Number(society?.population) || 0;
    if (!(pop > 0) || typeof getOpenCities !== 'function') return 0;
    if (type === 'residential') return CITY_REIT_RULES.housingOcc * getOpenCities().filter(c => hasCityPolicy(c, 'housing')).reduce((t, c) => t + getCityResidents(c), 0) / pop;
    if (type === 'retail') return -CITY_REIT_RULES.retailOcc * getOpenCities().reduce((t, c) => t + getCityResidents(c) * Math.max(0, (c.retail?.area || 0) / Math.max(1e-9, getCityRetailNeed(c)) - 1), 0) / pop;
    return 0;
}

/** G6: instytuty badawcze i szpital kliniczny dostają miasto (UnG nad morzem, pozostałe w miastach z uczelnią); szpitale miasta = obiekty z pojemności. */
function assignInstituteCities() {
    const uniCities = getOpenCities().filter(c => c.uni);
    for (const s of stocks) {
        if (s.isBankrupt || s.hq || s.assetType !== 'ResearchInstitute') continue;
        const coast = uniCities.find(c => getCityDefs(getStartCountry()).find(d => d.id === c.id)?.coast);
        s.hq = (s.symbol === 'UnG' && coast ? coast : uniCities.length ? pickWeighted(uniCities, c => getCityResidents(c)) : city).id;
    }
    const clinic = typeof getClinicalHospital === 'function' ? getClinicalHospital() : null;
    if (clinic && !clinic.hq) clinic.hq = getCapitalId();
    for (const c of getOpenCities()) c.hospitals = (getCityCapacityRows(c).find(r => r.k === 'hospital')?.n || 0) + (clinic && clinic.hq === c.id ? 1 : 0);
}

// ---------------------------------------------------------------------------------
// G7: prąd miast (udział domowy według mieszkańców i klas, przemysł z biur), lokalny blackout, łącza `broadband`
// ---------------------------------------------------------------------------------
const CITY_POWER_RULES = { gridSlack: 1.1, blackoutChance: 0.2, blackoutGapQ: 8, broadband: [0, 80, 60, 35], tecBroadband: 10, bbStep: 25, bbBuildQ: 6, bbCost: 120_000, bbTec: 0.8, bbFrom: 70, bbLife: 0.05 };
const CITY_CLASS_POWER = [0.7, 0.85, 1, 1.2, 1.5, 2.2]; // zużycie gospodarstw według klasy (względem średniej)

/** Zużycie prądu miasta: { home, firms, total } w jednostkach popytu kraju; prowincja: c = null. Suma miast i prowincji = popyt kraju. */
function getCityPowerDemand(c) {
    const e = society?.energy, D = Number(e?.demand) || 0, hs = typeof ENERGY_RULES === 'object' ? ENERGY_RULES.householdShare : 0.25, pop = Number(society?.population) || 1;
    const hw = x => getCityClassShares(x).reduce((t, s, i) => t + s * CITY_CLASS_POWER[i], 0);
    const open = getOpenCities(), homeW = open.reduce((t, x) => t + getCityResidents(x) * hw(x), 0) + getProvinceResidents() * hw(null);
    const ind = getCityIndustryShares(), home = D * hs * (c ? getCityResidents(c) * hw(c) : getProvinceResidents() * hw(null)) / (homeW || pop);
    const firms = D * (1 - hs) * (c ? ind[c.id] || 0 : ind.province || 0);
    return { home, firms, total: home + firms };
}
/** Udział przemysłu w popycie (biura ważone przychodem × prąd w kosztach); spółki bez biura liczą się w prowincji. */
function getCityIndustryShares() {
    if (cityEco.indQ === macro.quarter && cityEco.ind) return cityEco.ind;
    const out = { province: 0 }, wOf = s => Math.max(0, getStockRevenue(s)) * (0.02 + (typeof POWER_INPUTS === 'object' ? (s.sector || []).reduce((t, x) => t + (POWER_INPUTS[x] || 0), 0) : 0));
    let tot = 0;
    for (const s of stocks) {
        if (s.isBankrupt || s.kind) continue;
        const w = wOf(s); if (!(w > 0)) continue; tot += w;
        const list = s.hq && !s.assetType ? [[s.hq, 1], ...(s.branches || []).map(b => [b.c, CITY_BRANCH_RULES.branchWeight])] : [['province', 1]], lw = list.reduce((t, x) => t + x[1], 0);
        for (const [id, wt] of list) out[id] = (out[id] || 0) + w * wt / lw;
    }
    for (const k of Object.keys(out)) out[k] = tot > 0 ? out[k] / tot : 0;
    if (!(tot > 0)) out.province = 1;
    cityEco.ind = out; cityEco.indQ = macro.quarter;
    return out;
}
/** Produkcja prądu w mieście: elektrownie spółek z siedzibą (MW według rodzaju). */
function getCityPowerPlants(c) {
    const out = {};
    for (const s of stocks) if (!s.isBankrupt && s.power && s.hq === c.id) out[s.power.type] = (out[s.power.type] || 0) + (Number(s.power.capacity) || 0);
    return out;
}
/** Lokalny blackout: miasto bez elektrowni, sieć miasta (rośnie z infrastrukturą) mniejsza niż popyt, przy napiętej rezerwie kraju. */
function updateCityPower() {
    const R = CITY_POWER_RULES, e = society?.energy, q = macro.quarter;
    if (!e) return;
    for (const c of getOpenCities()) {
        const d = getCityPowerDemand(c).total;
        if (!(c.gridCap > 0)) c.gridCap = d * R.gridSlack;
        c.gridCap = Math.max(c.gridCap, d * R.gridSlack * clampValue(getCityInfra(c) / Math.max(1, c.infraStart ?? 50), 0.7, 1.3) * 0.96);
        const plants = Object.keys(getCityPowerPlants(c)).length > 0, tight = typeof getEnergyReserve === 'function' ? getEnergyReserve(e) < 1.05 : false;
        if (!plants && tight && d > c.gridCap && q - (Number(c.blackoutQ) || -99) >= R.blackoutGapQ && Math.random() < R.blackoutChance) {
            c.blackoutQ = q; c.blackoutUntil = q + 1;
            c.events = [...(c.events || []), { q, id: 'grid' }].slice(-8);
            if (typeof addMacroLog === 'function') addMacroLog(`${c.name}: lokalny blackout, sieć miasta nie nadąża za zużyciem.`);
        }
    }
}
function isStockLocalBlackout(stock) { const c = stock?.hq && getCityById(stock.hq); return !!(c && c.blackoutUntil >= macro.quarter); }

/** Łącza: start według szczebla (Centrum technologiczne +10); miasto zamawia rozbudowę (+25 pp, 6 kw.) u spółki Telekomunikacji, gdy łącza < 70% i budżet pozwala. */
function updateCityBroadband() {
    const R = CITY_POWER_RULES, q = macro.quarter, price = Number(society?.priceLevel) || 1;
    for (const c of getOpenCities()) {
        if (!Number.isFinite(c.broadband)) c.broadband = clampValue(R.broadband[c.tier] + ((c.tags || []).includes('tec') ? R.tecBroadband : 0), 0, 100);
        const b = c.bbBuild;
        if (b && q >= b.doneQ) { c.broadband = clampValue(c.broadband + R.bbStep, 0, 100); c.bbBuild = null; if (typeof cityStateCache === 'object') cityStateCache.key = null; continue; }
        if (b || c.broadband >= R.bbFrom) continue;
        const cost = Math.round(R.bbCost * price * Math.max(0.2, getCityResidents(c) / 1e6) * ((c.tags || []).includes('tec') ? R.bbTec : 1));
        const firms = stocks.filter(s => !s.assetType && !s.isBankrupt && (s.sector || []).includes('Telekomunikacja')), pool = firms.length ? firms : stocks.filter(s => !s.assetType && !s.isBankrupt && (s.sector || []).includes('Budowlany'));
        if (!pool.length || !(c.budget > cost * 3)) continue;
        const to = getRandomElement(pool);
        c.budget -= cost; adjustCompanyCash(to, cost); adjustBalanceSheet(to, { assets: cost, retainedEarnings: cost }); recordPayment('external:miasto', to, cost, `Łącza: ${c.name}`);
        c.bbBuild = { startQ: q, doneQ: q + R.bbBuildQ, by: to.symbol };
    }
}
function getCityBroadbandProgress(c) { const b = c?.bbBuild; return b ? clampValue((macro.quarter - b.startQ) / Math.max(1, b.doneQ - b.startQ), 0, 1) : null; }
/** Łącza w czynniku „informacja” poziomu życia (odchylenie; średnia zero przez tabelę poziomu życia). */
function getCityBroadbandLife(c) { return CITY_POWER_RULES.bbLife * ((Number(c?.broadband) || 50) - 50); }
