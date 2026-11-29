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
const CITY_PRODUCTION_SECTORS = ['Przemysł', 'Chemia', 'Motoryzacja', 'Energia', 'Żywność', 'Budowlany'];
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
    if (stock.fundamentals) stock.fundamentals.revenue *= 1 + pct; // aktywność podsektora +3–6% przychodu
    stock.branches = [...(stock.branches || []), { c: c.id, q: macro.quarter, pct }];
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
    return true;
}

/** Ocena miasta dla bota: zysk z tagów i z przychodu oddziału / koszt; pełne miasto obniża ocenę. */
function scoreBranchCity(stock, c) {
    const rev = getStockRevenue(stock), cost = Math.max(1, getBranchOpenCost(stock, c));
    const margin = clampValue((Number(stock.quarterlyEarnings) || 0) / Math.max(1, rev), 0, 0.5);
    const tag = (stock.sector || []).reduce((t, s) => Math.max(t, getCityOfficeRaw(c, s).margin), 0);
    const gain = 4 * rev * (CITY_BRANCH_RULES.actPct[c.tier] * (margin - CITY_BRANCH_RULES.upkeepOfAct) + CITY_BRANCH_RULES.branchWeight * tag);
    const room = typeof getCityCapacity === 'function' ? getCityCapacity(c) : null;
    return gain / cost * (room && room.used > room.pool ? 0.3 : 1) + Math.random() * 0.05;
}

/** Co kwartał: boty otwierają oddziały (spółki pod kontrolą funduszu czekają na decyzję gracza) i kończą konsolidacje. */
function processBranchesQuarterly() {
    for (const s of stocks) {
        if (!hasCityOffice(s) || !s.hq) continue;
        if (s.consolid?.length) resolveConsolidations(s);
        if (s.branchOverMa && (s.branches || []).length < getBranchLimit(s)) s.branchOverMa = false;
        if (isPlayerControlled(s) || (s.branches || []).length >= getBranchLimit(s) || (Number(s.financialHealth) || 0) < 0) continue;
        if (Math.random() >= CITY_BRANCH_RULES.botChance) continue;
        const options = getOpenCities().filter(c => canOpenBranch(s, c).ok && s.cash >= 3 * getBranchOpenCost(s, c));
        if (!options.length) continue;
        const best = options.map(c => ({ c, v: scoreBranchCity(s, c) })).sort((a, b) => b.v - a.v)[0];
        openBranch(s, best.c);
    }
}
function isPlayerControlled(stock) { return typeof getFundStakePct === 'function' && getFundStakePct(stock) > 0.5; }

// ---------------------------------------------------------------------------------
// G1a: przejęcia — córka zachowuje siedzibę; wchłonięcie lub fuzja w tym samym mieście daje konsolidację biur
// ---------------------------------------------------------------------------------
/** Hak z resolveMerger i wchłonięcia córki: biura wchłanianej spółki przechodzą do przejmującej. */
function mergeCityOffices(parent, child) {
    if (!hasCityOffice(parent) || !child) return;
    if (!parent.hq) assignStockHq(parent);
    const own = new Set(getStockOfficeCities(parent)), q = macro.quarter;
    for (const id of getStockOfficeCities(child)) {
        if (!getCityById(id)) continue;
        if (own.has(id)) { (parent.consolid = parent.consolid || []).push({ c: id, untilQ: q + getRandomIntInRange(...CITY_BRANCH_RULES.consolidQ), from: child.name }); continue; }
        parent.branches = [...(parent.branches || []), { c: id, q, pct: CITY_BRANCH_RULES.actPct[getCityById(id).tier], from: child.symbol }];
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
    return Math.round(kind === 'bigger' ? getAnnualRevenue(stock) * CITY_BRANCH_RULES.biggerPct : getStockRevenue(stock) * CITY_BRANCH_RULES.actPct[tier] * Math.max(0.2, getLaborShare(stock)));
}
function chooseConsolidation(stock, cityId, kind) {
    const i = (stock.consolid || []).findIndex(k => k.c === cityId);
    if (i < 0 || !['bigger', 'reduce'].includes(kind)) return false;
    const cost = getConsolidationCost(stock, cityId, kind);
    adjustCompanyCash(stock, -cost);
    adjustBalanceSheet(stock, { assets: -cost, retainedEarnings: -cost });
    recordPayment(stock, 'external:oddzial', cost, kind === 'bigger' ? 'Konsolidacja biur: większe biuro' : 'Konsolidacja biur: odprawy');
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
    return { margin, growth: getCityTagRaw(c, 'growth', sector) / 4 };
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
        for (const sec of s.sector || []) { const r = getStockOfficeRaw(s, sec); if (!r) continue; const a = acc[sec] || (acc[sec] = [0, 0, 0]); a[0] += r.margin * rev; a[1] += r.growth * rev; a[2] += rev; }
    }
    cityEco.tagMean = Object.fromEntries(Object.entries(acc).map(([k, a]) => [k, a[2] > 0 ? [a[0] / a[2], a[1] / a[2]] : [0, 0]]));
    cityEco.q = macro.quarter;
}
function getCityOfficeAdj(stock, kind) {
    if (!stock?.hq || !hasCityOffice(stock)) return 0;
    if (cityEco.q !== macro.quarter) updateCityOfficeMeans();
    const secs = stock.sector || [];
    if (!secs.length) return 0;
    const i = kind === 'growth' ? 1 : 0;
    return secs.reduce((t, sec) => { const r = getStockOfficeRaw(stock, sec), m = cityEco.tagMean[sec]; return t + (r ? (i ? r.growth : r.margin) - (m ? m[i] : 0) : 0); }, 0) / secs.length;
}
/** Skutki polityk miast w biurach (nie średnia zero): Strefa czystego powietrza +2% kosztów produkcji kat. 1–2. */
function getCityPolicyMarginAdj(stock) {
    if (!stock?.hq || !(stock.sector || []).some(s => CITY_PRODUCTION_SECTORS.includes(s))) return 0;
    const R = CITY_BRANCH_RULES, list = [[stock.hq, R.hqWeight], ...(stock.branches || []).map(b => [b.c, R.branchWeight])];
    let v = 0, w = 0;
    for (const [id, wt] of list) { const c = getCityById(id); if (!c) continue; if (hasCityPolicy(c, 'clean_air')) v -= 0.02 * R.costToMargin * wt; w += wt; }
    return w > 0 ? v / w : 0;
}
function getCityMarginAdj(stock) { return getCityOfficeAdj(stock, 'margin') + getCityPolicyMarginAdj(stock); }
function getCityGrowthAdj(stock) { return getCityOfficeAdj(stock, 'growth'); }

/** Co kwartał (z processCityQuarterly): siedziby nowych spółek, oddziały, średnie skutków. */
function processCityEconomyQuarterly() {
    ensureStockOffices();
    processBranchesQuarterly();
    updateCityOfficeMeans();
}
