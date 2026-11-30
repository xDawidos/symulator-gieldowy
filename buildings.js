// =================================================================================
// buildings.js — 0.19.2d Budynki i działki, logika bez DOM. Korzysta z cities.js i cities_economy.js.
//
// BD1: biura spółek (stock.offices[]: miasto, poziom 1–5, najem albo własność, ulepszenia w slotach, komfort),
// biurowce w miastach (c.offB: 5 miejsc, właściciel), kampusy, mieszkania (c.homes), afery biurowe.
// Koszt biur w wyniku spółki liczy się jako zmiana wobec stanu z dnia założenia biur (stock.offK), więc start bez zmian.
// =================================================================================

const OFFICE_LEVELS = [null,
    { name: 'biuro w garażu', seats: 15, slots: 0, comfort: 40, q: 0.4 },
    { name: 'małe biuro', seats: 60, slots: 2, comfort: 50, q: 0.85 },
    { name: 'piętro w biurowcu', seats: 250, slots: 4, comfort: 58, q: 1 },
    { name: 'własny biurowiec', seats: 1000, slots: 6, comfort: 64, q: 1.08 },
    { name: 'kampus', seats: Infinity, slots: 8, comfort: 70, q: 1.15 }];
const OFFICE_UPGRADES = {
    open: { name: 'Open space', lv: 2, cost: 0.5, comfort: -5, seats: 0.15, fx: '+15% miejsc' },
    social: { name: 'Zaplecze socjalne', lv: 2, cost: 0.4, comfort: 5 },
    it: { name: 'Podstawowe IT', lv: 2, cost: 0.4, comfort: 3 },
    parking: { name: 'Parking', lv: 3, cost: 1, comfort: 10 },
    canteen: { name: 'Kantyna', lv: 3, cost: 0.8, comfort: 3, rotation: 0.9, fx: '−10% rotacji' },
    guard: { name: 'Ochrona', lv: 3, cost: 0.6, comfort: 3, scandal: 0.8, fx: 'mniej afer' },
    training: { name: 'Centrum szkoleniowe', lv: 4, cost: 1.5, comfort: 3, research: 0.05, fx: '+5% tempa R&D' },
    relax: { name: 'Strefa relaksu', lv: 4, cost: 1, comfort: 8 },
    agm: { name: 'Sala WZA', lv: 4, cost: 0.8, comfort: 2 },
    server: { name: 'Serwerownia', lv: 5, cost: 2, comfort: 2 },
    heli: { name: 'Lądowisko VIP', lv: 5, cost: 2.5, comfort: 2 },
    eco: { name: 'Certyfikat eko', lv: 5, cost: 2, esgE: 10, fx: '+10 do filaru E' }
};
const OFFICE_RULES = {
    staffShare: 0.06,                 // pracownicy biurowi: część zatrudnienia (reszta w zakładach i w terenie)
    branchWeight: 0.25,               // oddział ma 1/4 ludzi siedziby
    rentSeat: 220, tierRent: [0, 1, 0.7, 0.45], // czynsz na pracownika biurowego na kwartał (PLN, Stolica = 1)
    ownCost: 0.6,                     // własność: utrzymanie i amortyzacja = 60% czynszu
    valueQ: 50,                       // wartość godziwa = 50 kwartałów czynszu (stopa 8% rocznie)
    seatsPerBuilding: 5, pts: { office: 2, campus: 4.5 },
    noticeQ: [1, 2], b2bQ: [2, 4], discount: [0.15, 0.25],
    crowdFrom: 1, crowdSlope: 60, crowdMax: 40,
    botUpChance: 0.25, botUpCrowd: 1.1, botCashMult: 3,
    scandal: { base: 0.006, ignorant: 2.5, exploit: 2.5, lowComfort: 1.5, comfort: -15, sat: -8, esgS: 4, q: 8 },
    reduceComfort: -10, reduceQ: 4,   // konsolidacja (b): redukcja etatów
    moveCostQ: 1                      // przeprowadzka przy najmie: 1 kwartał nowego czynszu
};
const OFFICE_SCANDALS = ['Mobbing w dziale sprzedaży', 'Nadgodziny bez zapłaty', 'Dyskryminacja przy awansach', 'Wypadek w biurze'];
const CITY_BLD_NAMES = ['Centrum', 'Północ', 'Rondo', 'Park', 'Dworzec', 'Rynek', 'Nadbrzeże', 'Ogrody', 'Stare Miasto', 'Południe', 'Brama', 'Zachód', 'Wschód', 'Nowe Miasto', 'Zielony Taras'];

function getOfficeLevel(o) { return OFFICE_LEVELS[Math.max(1, Math.min(5, Number(o?.lv) || 1))]; }
function getOfficeRole(stock, o) { return o.c === stock.hq ? 'hq' : 'branch'; }
function getOfficeSlots(o) { return getOfficeLevel(o).slots; }
function getOfficeSeats(o) { return getOfficeLevel(o).seats * (1 + ((o.up || []).includes('open') ? OFFICE_UPGRADES.open.seats : 0)); }

/** Pracownicy biurowi spółki i ich podział: siedziba waga 1, oddział 0,25. */
function getOfficeStaffTotal(stock) { return Math.round((Number(stock?.workforce?.employees) || 0) * OFFICE_RULES.staffShare); }
function getOfficeStaff(stock, o) {
    const offs = stock.offices || [], w = x => getOfficeRole(stock, x) === 'hq' ? 1 : OFFICE_RULES.branchWeight;
    const sum = offs.reduce((t, x) => t + w(x), 0) || 1;
    return getOfficeStaffTotal(stock) * w(o) / sum;
}
/** Poziom biura dla liczby ludzi: najmniejszy, który ich mieści. */
function getOfficeLevelFor(staff) { return OFFICE_LEVELS.findIndex((L, i) => i > 0 && staff <= L.seats); }

// ---------------------------------------------------------------------------------
// Koszt, wartość, bilans
// ---------------------------------------------------------------------------------
function getCityRentIndex(c) { return 1 + Math.min(0.2, 4 * getCityHousingShortage(c)); } // brak mieszkań podnosi czynsze
function getOfficeRefCost(stock, o) {
    const c = getCityById(o.c); if (!c) return 0;
    return getOfficeStaff(stock, o) * OFFICE_RULES.rentSeat * OFFICE_RULES.tierRent[c.tier || 3] * (Number(society?.priceLevel) || 1);
}
/** Czynsz najmu na kwartał (dla własności: równoważnik czynszu). */
function getOfficeRentQ(stock, o) { const c = getCityById(o.c); return c ? getOfficeRefCost(stock, o) * getOfficeLevel(o).q * getCityRentIndex(c) : 0; }
function getOfficeCostQ(stock, o) { return getOfficeRentQ(stock, o) * (o.own ? OFFICE_RULES.ownCost : 1); }
/** Wartość godziwa biura na własność (PLN); garaż bez wartości. */
function getOfficeValue(stock, o) { return o.lv <= 1 ? 0 : Math.round(getOfficeRentQ(stock, o) * OFFICE_RULES.valueQ); }
function getOfficeQuarterCost(stock) { return (stock?.offices || []).reduce((t, o) => t + getOfficeCostQ(stock, o), 0); }
function getOfficeRefSum(stock) { return (stock?.offices || []).reduce((t, o) => t + getOfficeRefCost(stock, o), 0); }
/** Zmiana kosztu biur wobec dnia założenia (PLN na kwartał, w kosztach stałych wyniku); na starcie 0. */
function getOfficeCostDelta(stock) {
    if (!stock?.offices?.length || !(stock.offK > 0)) return 0;
    return getOfficeQuarterCost(stock) - stock.offK * getOfficeRefSum(stock);
}
/** Koszty stałe spółki w wyniku kwartału: dzisiejsze fixedExpenses + zmiana kosztu biur (najem wyżej, własność niżej). */
function getStockFixedExpenses(stock) { return Math.max(0, Number(stock?.fixedExpenses) || 0) + getOfficeCostDelta(stock); }
function resetOfficeBaseline(stock, keepDelta = 0) {
    const ref = getOfficeRefSum(stock);
    stock.offK = ref > 0 ? Math.max(0.01, (getOfficeQuarterCost(stock) - keepDelta) / ref) : 1;
}
/** Aktywa stałe w bilansie: biura na własność (wartość księgowa) i działki. */
function getStockFixedAssets(stock) {
    return (stock?.offices || []).reduce((t, o) => t + (o.own ? Number(o.book) || 0 : 0), 0) + (stock?.plots || []).reduce((t, p) => t + (Number(p.book) || 0), 0);
}
function getStockFixedAssetsFair(stock) {
    return (stock?.offices || []).reduce((t, o) => t + (o.own ? getOfficeValue(stock, o) : 0), 0) + (stock?.plots || []).reduce((t, p) => t + getPlotValue(p), 0);
}

// ---------------------------------------------------------------------------------
// Biurowce i miejsca
// ---------------------------------------------------------------------------------
function getCityOfficeBuildings(c) { return c?.offB || (c.offB = []); }
function getBuildingOccupants(c, bid) {
    const out = [];
    for (const s of stocks) for (const o of s.offices || []) if (o.c === c.id && o.b === bid) out.push([s, o]);
    return out;
}
function getCityBuildingName(c, k) { const n = CITY_BLD_NAMES.length, i = (Number(c.nb) || 0) % n, r = Math.floor((Number(c.nb) || 0) / n); return `${k === 'campus' ? 'Kampus' : 'Biurowiec'} ${CITY_BLD_NAMES[i]}${r ? ' ' + (r + 1) : ''}`; }
/** Właściciel nowego biurowca na wynajem: REIT biurowy (według portfela) albo miasto. */
function pickOfficeLandlord() {
    const reits = stocks.filter(s => s.assetType === 'REIT' && !s.isBankrupt && ['office', 'mixed'].includes(s.reit?.type));
    return reits.length ? pickWeighted(reits, s => Math.max(1, s.reit.portfolioValue)).symbol : 'city';
}
function getLandlordName(o) { if (o === 'city') return 'miasto'; return stocks.find(s => s.symbol === o)?.name || o; }
/** Wolne punkty dla spółki (pierwszeństwo ze współfinansowania odejmuje zarezerwowane dla innych). */
function getCityFreePointsFor(c, stock = null) {
    const cap = getCityCapacity(c); if (!cap) return 0;
    const pr = c.prio && c.prio.untilQ > (Number(macro?.quarter) || 0) && !(stock && c.prio.syms.includes(stock.symbol)) ? c.prio.pts : 0;
    return cap.free - pr;
}
function canBuildInCity(c, pts, stock = null) { return !!c?.open && getCityFreePointsFor(c, stock) >= pts; }
function addCityBuilding(c, k, owner) {
    c.nb = (Number(c.nb) || 0) + 1;
    const b = { id: `${c.id}-b${c.nb}`, k, nm: getCityBuildingName(c, k), o: owner, q: Number(macro?.quarter) || 0 };
    getCityOfficeBuildings(c).push(b);
    return b;
}
function findFreeSeat(c) {
    for (const b of getCityOfficeBuildings(c)) if (b.k === 'office' && getBuildingOccupants(c, b.id).length < OFFICE_RULES.seatsPerBuilding) return b;
    return null;
}
/** Miejsce dla biura na danym poziomie: { b } albo null (brak punktów). init: start gry bez sprawdzania punktów (kalibracja). */
function findOfficePlace(stock, c, lv, init = false) {
    if (lv <= 1) return { b: null };
    if (lv <= 3) { const b = findFreeSeat(c); if (b) return { b, fresh: false }; }
    const k = lv === 5 ? 'campus' : 'office';
    if (!init && !canBuildInCity(c, OFFICE_RULES.pts[k], stock)) return null;
    return { k, fresh: true, owner: lv >= 4 ? stock.symbol : pickOfficeLandlord() };
}
function placeOffice(stock, o, c, place) {
    const b = place.fresh ? addCityBuilding(c, place.k, place.owner) : place.b;
    o.b = b ? b.id : null;
}
/** Zwolnienie miejsca: własny budynek sprzedaje się po wartości godziwej (kupiec z rynku), garaż i najem po prostu znikają. */
function releaseOffice(stock, o) {
    const c = getCityById(o.c);
    if (o.own && o.lv >= 2) sellOfficeToMarket(stock, o, 0, 'Sprzedaż biura przy wyprowadzce');
    if (c && o.b) { const b = getCityOfficeBuildings(c).find(x => x.id === o.b); if (b && b.o === stock.symbol) b.o = pickOfficeLandlord(); if (b && b.k === 'campus') c.offB = c.offB.filter(x => x !== b); }
    o.b = null;
}

// ---------------------------------------------------------------------------------
// Zakładanie i synchronizacja biur z siedzibą i oddziałami
// ---------------------------------------------------------------------------------
function createOffice(stock, cityId, init = false) {
    const c = getCityById(cityId); if (!c) return null;
    const o = { c: cityId, lv: 1, own: true, up: [], q: Number(macro?.quarter) || 0 };
    (stock.offices = stock.offices || []).push(o);
    let lv = Math.max(1, getOfficeLevelFor(getOfficeStaff(stock, o)));
    let place = null;
    for (; lv >= 1; lv--) if ((place = findOfficePlace(stock, c, lv, init))) break;
    o.lv = Math.max(1, lv);
    o.own = o.lv === 1 || o.lv >= 4 || (init && o.lv >= 2 && Math.random() < 0.2);
    placeOffice(stock, o, c, place || { b: null });
    if (o.own) o.book = getOfficeValue(stock, o);
    return o;
}
/** Biura = siedziba + oddziały; nowe biura dostają poziom według ludzi, zamknięte zwalniają miejsce. */
function syncStockOffices(stock, init = false) {
    if (!hasCityOffice(stock) || !stock.hq) return;
    const want = getStockOfficeCities(stock), first = !stock.offices;
    stock.offices = stock.offices || [];
    for (const o of [...stock.offices]) if (!want.includes(o.c)) { releaseOffice(stock, o); stock.offices.splice(stock.offices.indexOf(o), 1); }
    const before = first ? 0 : getOfficeCostDelta(stock);
    let added = false;
    for (const id of want) if (!stock.offices.some(o => o.c === id)) { createOffice(stock, id, init || first); added = true; }
    if (first || !(stock.offK > 0)) resetOfficeBaseline(stock);
    else if (added && init) resetOfficeBaseline(stock, before);
}
function syncAllOffices(init = false) { for (const s of stocks) if (hasCityOffice(s) && s.hq) syncStockOffices(s, init); }

// ---------------------------------------------------------------------------------
// Komfort pracy 0–100 i afery biurowe
// ---------------------------------------------------------------------------------
function getOfficeCrowding(stock, o) { return getOfficeStaff(stock, o) / Math.max(1, getOfficeSeats(o)); }
function getOfficeComfort(stock, o) {
    const R = OFFICE_RULES, q = Number(macro?.quarter) || 0, crowd = getOfficeCrowding(stock, o);
    let v = getOfficeLevel(o).comfort + (o.up || []).reduce((t, id) => t + (OFFICE_UPGRADES[id]?.comfort || 0), 0);
    if (crowd > R.crowdFrom) v -= Math.min(R.crowdMax, R.crowdSlope * (crowd - R.crowdFrom));
    v += (o.hit || []).reduce((t, h) => t + (h.until > q ? h.v : 0), 0);
    return clampValue(Math.round(v), 0, 100);
}
/** Komfort spółki: średnia biur ważona ludźmi (czyta go wybór pracodawcy w 0.19.3). */
function getStockComfort(stock) {
    const offs = stock?.offices || []; if (!offs.length) return null;
    let t = 0, w = 0;
    for (const o of offs) { const n = Math.max(1, getOfficeStaff(stock, o)); t += getOfficeComfort(stock, o) * n; w += n; }
    return Math.round(t / w);
}
function addOfficeHit(o, v, quarters) { const q = Number(macro?.quarter) || 0; o.hit = [...(o.hit || []).filter(h => h.until > q), { v, until: q + quarters }]; }
function getOfficeScandalChance(stock) {
    const S = OFFICE_RULES.scandal, cf = getStockComfort(stock);
    let p = S.base;
    if (typeof hasCeoTrait === 'function' && hasCeoTrait(stock, 'ignorant')) p *= S.ignorant;
    if (stock.workforce?.policy === 'exploit') p *= S.exploit;
    if (cf != null && cf < 40) p *= S.lowComfort;
    if ((stock.offices || []).some(o => (o.up || []).includes('guard'))) p *= OFFICE_UPGRADES.guard.scandal;
    return p;
}
/** Afera biurowa: komfort biura −15 na 8 kw., opinia pracowników −8, filar S −4 na 8 kw. */
function triggerOfficeScandal(stock, o = null) {
    const S = OFFICE_RULES.scandal, q = Number(macro?.quarter) || 0;
    o = o || pickWeighted(stock.offices, x => Math.max(1, getOfficeStaff(stock, x)));
    if (!o) return null;
    const t = getRandomElement(OFFICE_SCANDALS);
    addOfficeHit(o, S.comfort, S.q);
    if (stock.workforce) stock.workforce.satisfaction = clampValue((Number(stock.workforce.satisfaction) || 0) + S.sat, 0, 100);
    if (typeof addEsgHit === 'function') addEsgHit(stock, 's', S.esgS, S.q, 'afera biurowa');
    stock.offSc = [...(stock.offSc || []).filter(x => q - x.q < S.q), { q, c: o.c, t }];
    if (typeof cityMeta === 'object' && cityMeta) cityMeta.scandals = (Number(cityMeta.scandals) || 0) + 1;
    if (isPlayerControlled(stock) && typeof logEvent === 'function') logEvent(`${stock.name}: ${t.toLowerCase()} (${getCityById(o.c)?.name || ''}). Komfort pracy i opinia o firmie w dół.`, 'company');
    return { o, t };
}
function getOfficeRotationFactor(stock) { return (stock?.offices || []).some(o => (o.up || []).includes('canteen')) ? OFFICE_UPGRADES.canteen.rotation : 1; }
function getOfficeResearchFactor(stock) { return (stock?.offices || []).some(o => (o.up || []).includes('training')) ? 1 + OFFICE_UPGRADES.training.research : 1; }
function getOfficeEsgE(stock) { return (stock?.offices || []).some(o => (o.up || []).includes('eco')) ? OFFICE_UPGRADES.eco.esgE : 0; }

// ---------------------------------------------------------------------------------
// Decyzje: podniesienie poziomu, ulepszenia, kupno, najem, sprzedaż (rynek wtórny BD3)
// ---------------------------------------------------------------------------------
/** Koszt podniesienia do lv: najem = przeprowadzka (1 kw. nowego czynszu), własność = różnica wartości. */
function getOfficeRaiseCost(stock, o, lv = o.lv + 1) {
    const next = { ...o, lv, own: o.own || lv >= 4 };
    return Math.round(next.own ? Math.max(getOfficeRentQ(stock, next) * OFFICE_RULES.moveCostQ, getOfficeValue(stock, next) - (o.own ? getOfficeValue(stock, o) : 0)) : getOfficeRentQ(stock, next) * OFFICE_RULES.moveCostQ);
}
/** { ok, why }: why = max, points, cash. */
function canRaiseOffice(stock, o, lv = o.lv + 1) {
    if (lv > 5 || lv <= o.lv) return { ok: false, why: 'max' };
    const c = getCityById(o.c);
    const needsNew = lv >= 4 || !findFreeSeat(c) || (o.b && lv <= 3 && o.lv >= 2);
    if (lv >= 2 && needsNew && !(lv <= 3 && o.b && o.lv >= 2) && !canBuildInCity(c, OFFICE_RULES.pts[lv === 5 ? 'campus' : 'office'], stock)) return { ok: false, why: 'points' };
    if (!(stock.cash >= getOfficeRaiseCost(stock, o, lv))) return { ok: false, why: 'cash' };
    return { ok: true };
}
function payOffice(stock, amount, purpose, capital = false) {
    adjustCompanyCash(stock, -amount);
    if (!capital) adjustBalanceSheet(stock, { assets: -amount, retainedEarnings: -amount });
    recordPayment(stock, 'external:nieruchomosci', amount, purpose);
}
function raiseOfficeLevel(stock, o, lv = o.lv + 1, who = 'bot') {
    if (!canRaiseOffice(stock, o, lv).ok) return false;
    const c = getCityById(o.c), cost = getOfficeRaiseCost(stock, o, lv), keep = getOfficeCostDelta(stock);
    const ownNow = o.own || lv >= 4;
    if (ownNow) payOffice(stock, cost, `Biuro: ${OFFICE_LEVELS[lv].name}`, true); else payOffice(stock, cost, `Przeprowadzka biura: ${OFFICE_LEVELS[lv].name}`);
    const stay = lv <= 3 && o.b && o.lv >= 2; // piętro w tym samym biurowcu
    if (!stay) { const old = o.own && o.lv >= 4 && o.b ? getCityOfficeBuildings(c).find(x => x.id === o.b) : null; if (old) { if (old.k === 'campus') c.offB = c.offB.filter(x => x !== old); else old.o = pickOfficeLandlord(); } o.b = null; placeOffice(stock, o, c, findOfficePlace(stock, c, lv, true)); }
    o.lv = lv; o.own = ownNow; o.up = (o.up || []).slice(0, OFFICE_LEVELS[lv].slots);
    if (o.own) o.book = (Number(o.book) || 0) + cost;
    void keep;
    if (who === 'player' && typeof logEvent === 'function') logEvent(`${stock.name}: biuro w mieście ${c.name} — ${OFFICE_LEVELS[lv].name} (${formatZl(cost, 0)}).`, 'company');
    return true;
}
function getOfficeUpgradeCost(stock, o, id) { return Math.round(Math.max(2000, getOfficeRentQ(stock, o) * (OFFICE_UPGRADES[id]?.cost || 1))); }
function canAddOfficeUpgrade(stock, o, id) {
    const u = OFFICE_UPGRADES[id];
    if (!u || (o.up || []).includes(id)) return { ok: false, why: 'has' };
    if (o.lv < u.lv) return { ok: false, why: 'level' };
    if ((o.up || []).length >= getOfficeSlots(o)) return { ok: false, why: 'slots' };
    if (!(stock.cash >= getOfficeUpgradeCost(stock, o, id))) return { ok: false, why: 'cash' };
    return { ok: true };
}
function addOfficeUpgrade(stock, o, id) {
    if (!canAddOfficeUpgrade(stock, o, id).ok) return false;
    payOffice(stock, getOfficeUpgradeCost(stock, o, id), `Biuro: ${OFFICE_UPGRADES[id].name}`);
    o.up = [...(o.up || []), id];
    return true;
}
/** Kupno biura z najmu: cena = wartość godziwa, płaci kasa spółki właścicielowi budynku. */
function buyOffice(stock, o) {
    if (o.own || o.lv < 2) return false;
    const price = getOfficeValue(stock, o), c = getCityById(o.c), b = getCityOfficeBuildings(c).find(x => x.id === o.b);
    if (!(stock.cash >= price)) return false;
    adjustCompanyCash(stock, -price);
    const seller = b && b.o !== 'city' ? stocks.find(s => s.symbol === b.o) : null;
    if (seller?.reit) { adjustCompanyCash(seller, price); seller.reit.portfolioValue = Math.max(1, seller.reit.portfolioValue - price); recordPayment(stock, seller, price, 'Zakup biura'); }
    else if (seller) { adjustCompanyCash(seller, price); recordPayment(stock, seller, price, 'Zakup biura'); }
    else { if (c) c.budget = (Number(c.budget) || 0) + price; recordPayment(stock, 'external:miasto', price, 'Zakup biura od miasta'); }
    o.own = true; o.book = price;
    return true;
}
/** Sprzedaż od ręki (REIT-owi albo funduszowi z rynku) z dyskontem; biuro zostaje w najmie u kupującego. */
function getOfficeQuickPrice(stock, o, disc = null) { return Math.round(getOfficeValue(stock, o) * (1 - (disc ?? (OFFICE_RULES.discount[0] + OFFICE_RULES.discount[1]) / 2))); }
function sellOfficeToMarket(stock, o, disc = null, purpose = 'Sprzedaż biura od ręki') {
    if (!o.own || o.lv < 2) return 0;
    const d = disc ?? getRandomInRange(...OFFICE_RULES.discount), fair = getOfficeValue(stock, o), price = Math.round(fair * (1 - d)), book = Number(o.book) || fair;
    const reit = stocks.find(s => s.symbol === pickOfficeLandlord() && s.reit && s.cash >= price);
    adjustCompanyCash(stock, price);
    adjustBalanceSheet(stock, { assets: price - book, retainedEarnings: price - book });
    if (reit) { adjustCompanyCash(reit, -price); reit.reit.portfolioValue += fair; recordPayment(reit, stock, price, purpose); }
    else recordPayment('external:rynek-nieruchomosci', stock, price, purpose);
    const c = getCityById(o.c), b = c && getCityOfficeBuildings(c).find(x => x.id === o.b);
    if (b && b.o === stock.symbol) b.o = reit ? reit.symbol : 'city';
    o.own = false; o.book = 0;
    return price;
}
/** Sprzedaż innej spółce: wartość godziwa po 2–4 kw. (kupiec z kasą); do tego czasu biuro działa jak dotąd. */
function listOfficeForSale(stock, o) { if (!o.own || o.lv < 2 || o.sale) return false; o.sale = macro.quarter + getRandomIntInRange(...OFFICE_RULES.b2bQ); return true; }
function completeOfficeSale(stock, o) {
    const price = getOfficeValue(stock, o), buyer = stocks.filter(s => s !== stock && hasCityOffice(s) && s.cash >= 3 * price && !s.isBankrupt).sort((a, b) => b.cash - a.cash)[0];
    o.sale = null;
    if (!buyer) return sellOfficeToMarket(stock, o, 0, 'Sprzedaż biura');
    const book = Number(o.book) || price;
    adjustCompanyCash(buyer, -price); adjustCompanyCash(stock, price);
    adjustBalanceSheet(stock, { assets: price - book, retainedEarnings: price - book });
    recordPayment(buyer, stock, price, 'Zakup biura');
    const c = getCityById(o.c), b = c && getCityOfficeBuildings(c).find(x => x.id === o.b);
    if (b) b.o = buyer.symbol;
    (buyer.plots = buyer.plots || []); // kupujący ma budynek jako aktywo (wartość w portfelu działek i budynków)
    buyer.plots.push({ c: o.c, k: 'office', pts: 0, nm: b?.nm || 'Biuro', book: price, bid: b?.id || null, q: macro.quarter });
    o.own = false; o.book = 0;
    return price;
}
/** Wypowiedzenie najmu oddziału: po 1–2 kw. oddział się zamyka (bez dopłaty przychodu). */
function terminateOfficeLease(stock, o) {
    if (o.own || getOfficeRole(stock, o) === 'hq' || o.notice) return false;
    o.notice = macro.quarter + getRandomIntInRange(...OFFICE_RULES.noticeQ);
    return true;
}
function closeBranchOffice(stock, o) {
    const b = (stock.branches || []).find(x => x.c === o.c);
    if (b && stock.fundamentals) stock.fundamentals.revenue *= 1 - (Number(b.pct) || 0) * (1 - CITY_BRANCH_RULES.upkeepOfAct) / (1 + (Number(b.pct) || 0));
    stock.branches = (stock.branches || []).filter(x => x.c !== o.c);
    releaseOffice(stock, o);
    stock.offices = stock.offices.filter(x => x !== o);
}

/** Co kwartał: biura (po siedzibach i oddziałach), boty podnoszą poziom przy zatłoczeniu, afery, sprzedaże i wypowiedzenia. */
function processOfficesQuarterly() {
    const q = macro.quarter, R = OFFICE_RULES;
    syncAllOffices();
    for (const s of stocks) {
        if (!s.offices?.length || !hasCityOffice(s)) continue;
        for (const o of [...s.offices]) {
            if (o.sale && q >= o.sale) completeOfficeSale(s, o);
            if (o.notice && q >= o.notice) { closeBranchOffice(s, o); continue; }
            if (o.hit?.length) o.hit = o.hit.filter(h => h.until > q);
            if (isPlayerControlled(s) || o.lv >= 5 || getOfficeCrowding(s, o) <= R.botUpCrowd || Math.random() >= R.botUpChance) continue;
            if (canRaiseOffice(s, o).ok && s.cash >= R.botCashMult * getOfficeRaiseCost(s, o)) raiseOfficeLevel(s, o);
        }
        if (Math.random() < getOfficeScandalChance(s)) triggerOfficeScandal(s);
    }
}

// ---------------------------------------------------------------------------------
// Mieszkania: osiedla rosną za ludnością, gdy są wolne punkty; brak mieszkań hamuje napływ i podnosi czynsze
// ---------------------------------------------------------------------------------
const CITY_HOUSING_RULES = { growQ: 0.5, migration: 2, migrationMin: 0.5 };
function getCityHousingNeed(c) { return (Number(c?.share) || 0) / CITY_CAPACITY_RULES.housingPer; }
function getCityHomes(c) { return c?.homes ?? getCityHousingNeed(c); }
function getCityHousingShortage(c) { const n = getCityHousingNeed(c); return c && n > 0 ? Math.max(0, n - getCityHomes(c)) / n : 0; }
function getCityHousingFactor(c) { return Math.max(CITY_HOUSING_RULES.migrationMin, 1 - CITY_HOUSING_RULES.migration * getCityHousingShortage(c)); }
function updateCityHousing() {
    for (const c of getOpenCities()) {
        const need = getCityHousingNeed(c);
        if (c.homes == null) { c.homes = +need.toFixed(3); continue; }
        if (c.homes >= need) { c.homes = +need.toFixed(3); continue; } // osiedla za ludnością (nadmiar rozbiera rynek)
        const cap = getCityCapacity(c), room = cap ? Math.max(0, cap.free) : 0;
        c.homes = +(c.homes + Math.min(need - c.homes, CITY_HOUSING_RULES.growQ, room)).toFixed(3);
    }
}

// ---------------------------------------------------------------------------------
// Budynki miasta (lista makiety 58): biurowce z miejscami, kampusy, zakłady i magazyny spółek, galerie, osiedla, warsztaty
// ---------------------------------------------------------------------------------
const CITY_BUILDING_LIST_MAX = 12;
/** Budynki miasta: { list (≤ 12 obiektów), rest } — obiekt: { k, nm, owner, pts, seats? }. */
function getCityBuildings(c) {
    const all = [];
    for (const b of getCityOfficeBuildings(c)) all.push({ k: b.k, id: b.id, nm: b.nm, owner: getLandlordName(b.o), pts: OFFICE_RULES.pts[b.k], seats: b.k === 'office' ? getBuildingOccupants(c, b.id).map(([s, o]) => ({ s, o })) : null });
    for (const s of stocks) {
        if (!hasCityOffice(s) || !s.hq) continue;
        for (const inv of [...(s.operatingInvestments || [])]) { const k = CITY_BUILDING_OF[inv.id]; if (k && (inv.city || s.hq) === c.id) all.push({ k, nm: `${CITY_CAP_KIND_NAMES[k]} ${s.name}`, owner: s.name, pts: CITY_CAPACITY_RULES.pts[k] }); }
    }
    return { list: all.slice(0, CITY_BUILDING_LIST_MAX), rest: Math.max(0, all.length - CITY_BUILDING_LIST_MAX) + ['factory', 'warehouse', 'mall'].reduce((t, k) => t + (Number(c.bld?.[k]) || 0), 0) };
}
const CITY_CAP_KIND_NAMES = { factory: 'Zakład', warehouse: 'Magazyn', mall: 'Galeria', hospital: 'Szpital' };
