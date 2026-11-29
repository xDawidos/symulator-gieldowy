// =================================================================================
// 0.17.2: ENERGIA I ŚRODOWISKO — moc, miks i cena prądu, budowa bloków, zlecenia, blackout
// =================================================================================
// Stan kraju w `society.energy`, moc spółki w `stock.power = { type, capacity }`. Moc startowa wynika z przychodu segmentu
// Energia, zużycie startowe to moc / startReserve. Zużycie rośnie z PKB (firmy) i ludnością (domy), moc tylko z ukończonych
// bloków, budynków energetycznych i projektów państwa. Odbiorcy widzą odchylenie ceny od jej średniej z 8 kw., więc wsad
// „prąd” działa jak wsad surowców: średnio zero, bez trwałego obniżania marż.

const ENERGY_TYPES = {
    coal:    { name: 'Węgiel', cost: 0.90, fuel: 'coal', fuelShare: 0.50, capitalShare: 0.15, emission: 1 },
    gas:     { name: 'Gaz', cost: 1.05, fuel: 'gas', fuelShare: 0.55, capitalShare: 0.15, emission: 0.5 },
    nuclear: { name: 'Atom', cost: 1.15, fuel: 'uranium', fuelShare: 0.10, capitalShare: 0.60, emission: 0.05 },
    oze:     { name: 'OZE', cost: 1.10, fuel: null, fuelShare: 0, capitalShare: 0.70, emission: 0.02 }
};
const ENERGY_TYPE_IDS = Object.keys(ENERGY_TYPES);
const ENERGY_SUBSECTOR_TYPE = { 'Energetyka węglowa': 'coal', 'Energetyka gazowa': 'gas', 'Energetyka jądrowa': 'nuclear', 'OZE': 'oze' };
const ENERGY_NO_POWER_SUBSECTORS = ['Rafinerie', 'Gaz'];
// Wsad „prąd” w kosztach odbiorców, część dawnego wsadu węgla i gazu.
const POWER_INPUTS = { 'Przemysł': 0.06, 'Chemia': 0.06, 'Motoryzacja': 0.04, 'Budowlany': 0.03 };
const POWER_INPUT_SYMBOLS = { PKC: 0.05 };
const ENERGY_RULES = {
    startCapacity: 30000, startReserve: 1.12, householdShare: 0.25, histQuarters: 8, demandTrend: 0.005, // elektryfikacja: +2% rocznie ponad PKB
    startMix: { coal: 0.55, gas: 0.15, nuclear: 0, oze: 0.30 }, // udział typu w mocy startowej; w typie moc dzieli przychód segmentu
    rateCost: 8,                 // +1 pp stopy to +8% kosztu kapitałowej części ceny
    shortagePremium: 1.5, pass: 0.6, producerPrice: 0.5, producerUtil: 0.5,
    blockRevenue: 0.20,          // przychód rośnie o 20% przyrostu mocy: reszta zysku z nowej mocy wraca przez wykorzystanie (serie: 100% → GIG +1,31 pp, 35% → +1,64 pp, 20% → +0,37 pp)
    targetReserve: 1.08, buildChance: 0.25, blockShare: 0.03, blockOwnMax: 0.30, blockCostQuarters: 6, minCashShare: 0.3,
    buildQuarters: { coal: [6, 10], gas: [4, 8], oze: [3, 6] },
    catalogPower: { energy_plant: 0.010, wind_farm: 0.006, solar_park: 0.004 }, // udział mocy kraju z budynku z katalogu
    blackoutAt: 0.06, blackoutChance: 0.25, blackoutCooldown: 8, blackoutCut: 0.03, blackoutMood: 3,
    municipalAfter: 6, municipalMax: 3, municipalBudget: 150000, municipalShare: 0.02,
    stateProjectAt: 1.02, stateProjectChance: 0.15,
    contractCost: 0.25, depositChance: 0.45, depositFactor: [1.08, 1.20], depositQuarters: [8, 16], siteCost: 0.8, siteTime: 0.75,
    techCost: 0.95, techGain: 0.03, techMax: 3, aiContractChance: 0.012
};
const ENERGY_CONTRACTS = {
    deposit: { name: 'Poszukiwanie nowych złóż', specialty: 'geology', quarters: [2, 4] },
    site:    { name: 'Szukanie działki pod inwestycję', specialty: 'geology', quarters: [1, 2] },
    tech:    { name: 'Inwestowanie w najnowsze technologie', specialty: 'energy', quarters: [4, 4] }
};
const DEPOSIT_COMMODITIES = ['oil', 'coal', 'gas'];
// 0.17.2 E3: ustawy. Polityka: bonus wybranego typu. Dostawcy: limit ceny albo dopłata budżetu.
const ENERGY_POLICY_TYPES = [null, 'coal', 'gas', 'nuclear', 'oze'];
const ENERGY_LAW_RULES = { policyMargin: 0.005, policyStability: 0.99, mixedCap: 1.15, statePrice: 0.92, subsidyMax: 0.15 }; // subsidyMax: dopłata do prądu najwyżej 15% kwartalnej bazy podatkowej (0.19.1c S1)

// Projekty państwa: przetargi jak infrastruktura S5, moc trafia do państwowej spółki tego typu.
Object.assign(INFRA_TYPES, {
    plant_coal: { name: 'Elektrownia węglowa', energy: 'coal', mode: null, gain: 0, power: 0.04, cost: 3_000_000, quarters: [8, 12], limit: 1 },
    plant_gas:  { name: 'Elektrownia gazowa', energy: 'gas', mode: null, gain: 0, power: 0.04, cost: 2_400_000, quarters: [6, 10], limit: 3 },
    plant_oze:  { name: 'Farma OZE', energy: 'oze', mode: null, gain: 0, power: 0.03, cost: 2_000_000, quarters: [4, 8], limit: 4 },
    plant_nuclear: { name: 'Elektrownia jądrowa', energy: 'nuclear', mode: null, gain: 0, power: 0.06, cost: 6_000_000, quarters: [12, 16], limit: 1 }
});

const getEnergyPolicyType = () => ENERGY_POLICY_TYPES[Number(society?.laws?.energyPolicy) || 0] || null;
/** Mnożnik zmienności po raporcie: spółka typu wspieranego ustawą jest nieco stabilniejsza. */
function getEnergyPolicyStability(stock) {
    return stock?.power && stock.power.type === getEnergyPolicyType() ? ENERGY_LAW_RULES.policyStability : 1;
}
/** Cena po ustawie „Dostawcy energii”: prywatna rynkowa, mieszana z limitem, państwowa niższa i z limitem. Reszta to dopłata budżetu. */
function applyEnergySuppliers(raw) {
    const level = Number(society?.laws?.energySuppliers ?? SOCIAL_LAWS.energySuppliers.start);
    if (level === 0) return raw;
    return level === 1 ? Math.min(raw, ENERGY_LAW_RULES.mixedCap) : Math.min(raw, ENERGY_LAW_RULES.mixedCap) * ENERGY_LAW_RULES.statePrice;
}
/** Dopłata budżetu przy cenie poniżej rynkowej: część przychodów producentów prądu; w limicie i ze skarbu powyżej zera, niepokryta część wraca do ceny (0.19.1c S1). */
function settleEnergySubsidy(e, raw) {
    const gap = raw > 0 ? Math.max(0, 1 - e.price / raw) : 0;
    const revenue = stocks.reduce((sum, stock) => sum + (stock.power && !stock.isBankrupt ? getStockRevenue(stock) * (getPowerSegment(stock)?.share || 0) : 0), 0);
    const due = Math.round(gap * revenue), amount = takeFromTreasury(Math.min(due, Math.round(Math.max(0, Number(society.budget.taxBase) || 0) * ENERGY_LAW_RULES.subsidyMax)));
    e.subsidy = amount;
    if (due > 0) e.price = +(raw - (raw - e.price) * amount / due).toFixed(4);
    if (amount > 0) { society.budget.extraSpending = (Number(society.budget.extraSpending) || 0) + amount; }
    return amount;
}

function createEnergyState() {
    return { v: 1, scale: 0, demand0: 0, activity: 1, pop0: 0, rate0: 0, price0: 0, fuel0: {}, price: 1, hist: [], demand: 0, capacity: 0, util0: 1 / ENERGY_RULES.startReserve,
        pool: {}, ledger: {}, shortQ: 0, blackoutQ: -99, blackoutUntil: -1, municipal: 0, stats: { blackouts: 0, blocks: 0, municipal: 0, projects: 0, contracts: 0, deposits: 0 } };
}

function getEnergyQuarter() { return typeof macro === 'object' && macro ? macro.quarter : 0; }
function hasEnergyState() { return typeof society === 'object' && society?.energy?.v > 0; }

/** Segment produkujący prąd: Energia poza rafineriami i wydobyciem gazu. */
function getPowerSegment(stock) {
    if (!stock || stock.isBankStock) return null;
    return getStockSegments(stock).find(seg => seg.sector === 'Energia' && !ENERGY_NO_POWER_SUBSECTORS.includes(seg.subsector)) || null;
}
function getPowerTypeForStock(stock) {
    return ENERGY_SUBSECTOR_TYPE[getPowerSegment(stock)?.subsector] || 'coal';
}
function getStockRevenue(stock) { return Number(stock?.fundamentals?.revenue) || 0; }

function getEnergyFuelPrice(id) {
    if (typeof commodityState !== 'object' || !commodityState || !COMMODITY_DEFS[id]) return 1;
    return Number(commodityState.prices?.[id]) || COMMODITY_DEFS[id].mean;
}
function getEnergyBaseRate() { return Number(centralBank?.baseInterestRate) || 0.05; }

/** Koszt typu: stała baza, paliwo względem ceny startowej, część kapitałowa względem stopy startowej. */
function getEnergyTypeCost(type, e = society.energy) {
    const def = ENERGY_TYPES[type];
    const fuel = def.fuel && e.fuel0[def.fuel] > 0 ? getEnergyFuelPrice(def.fuel) / e.fuel0[def.fuel] - 1 : 0;
    const rate = getEnergyBaseRate() - (e.rate0 || 0);
    return def.cost * Math.max(0.3, 1 + def.fuelShare * fuel + def.capitalShare * rate * ENERGY_RULES.rateCost);
}

function getEnergyMix(e = society.energy) {
    const mix = Object.fromEntries(ENERGY_TYPE_IDS.map(type => [type, Number(e.pool?.[type]) || 0]));
    for (const stock of stocks) {
        if (stock.isBankrupt || !stock.power) continue;
        mix[stock.power.type] += Number(stock.power.capacity) || 0;
        for (const type in stock.power.other || {}) mix[type] += stock.power.other[type];
    }
    if (typeof municipalCompanies !== 'undefined') for (const company of municipalCompanies) if (company.power) mix[company.power.type] += company.power.capacity;
    return mix;
}
function getEnergyCapacity(e = society.energy) { return Object.values(getEnergyMix(e)).reduce((sum, value) => sum + value, 0); }

function getRawEnergyPrice(e) {
    const mix = getEnergyMix(e), total = Object.values(mix).reduce((sum, value) => sum + value, 0);
    return total > 0 ? ENERGY_TYPE_IDS.reduce((sum, type) => sum + mix[type] / total * getEnergyTypeCost(type, e), 0) : 1;
}

/** Stan startowy: miks kraju z startMix (startCapacity MW), w typie moc według przychodu segmentu Energia. Typ bez spółek trafia do puli. */
function initEnergyState() {
    const e = createEnergyState();
    const producers = stocks.filter(stock => !stock.isBankrupt && !stock.assetType && getPowerSegment(stock));
    const output = stock => getStockRevenue(stock) * getPowerSegment(stock).share;
    const total = producers.reduce((sum, stock) => sum + output(stock), 0);
    e.scale = total > 0 ? ENERGY_RULES.startCapacity / total : 0;
    for (const type of ENERGY_TYPE_IDS) {
        // moc startowa tylko dla spółek z podsektorem energetyki; Energia bez podsektora (np. Meferox) zaczyna od 0 i może budować
        const target = ENERGY_RULES.startCapacity * ENERGY_RULES.startMix[type], list = producers.filter(stock => getPowerTypeForStock(stock) === type && ENERGY_SUBSECTOR_TYPE[getPowerSegment(stock).subsector]);
        const sum = list.reduce((acc, stock) => acc + output(stock), 0);
        for (const stock of list) stock.power = { type, capacity: sum > 0 ? Math.round(target * output(stock) / sum) : 0 };
        for (const stock of producers) if (!stock.power && getPowerTypeForStock(stock) === type) stock.power = { type, capacity: 0 };
        if (!(sum > 0) && target > 0) e.pool[type] = target;
    }
    e.demand0 = ENERGY_RULES.startCapacity / ENERGY_RULES.startReserve;
    e.demand = e.demand0;
    e.pop0 = Number(society.population) || 1;
    e.rate0 = getEnergyBaseRate();
    for (const type of ENERGY_TYPE_IDS) if (ENERGY_TYPES[type].fuel) e.fuel0[ENERGY_TYPES[type].fuel] = getEnergyFuelPrice(ENERGY_TYPES[type].fuel);
    e.price0 = 1;
    e.price0 = getRawEnergyPrice(e);
    e.capacity = getEnergyCapacity(e);
    e.hist = [1];
    society.energy = e;
    return e;
}
function ensureEnergy() {
    if (!society.energy || !(society.energy.v > 0)) return initEnergyState();
    return society.energy;
}

/** Moc spółek, które zniknęły (upadłość, przejęcie), zostaje w kraju jako pula, a nowe spółki energetyczne dostają moc z przychodu. */
function syncPowerProducers(e) {
    const seen = new Set();
    for (const stock of stocks) {
        if (stock.isBankrupt) continue;
        if (stock.power) seen.add(stock.symbol);
        else if (!stock.assetType && getPowerSegment(stock) && e.scale > 0) {
            const type = getPowerTypeForStock(stock);
            stock.power = { type, capacity: type === 'nuclear' ? 0 : Math.round(getStockRevenue(stock) * getPowerSegment(stock).share * e.scale) };
            seen.add(stock.symbol);
        }
    }
    for (const symbol of Object.keys(e.ledger)) {
        if (seen.has(symbol)) continue;
        const entry = e.ledger[symbol];
        e.pool[entry[0]] = (Number(e.pool[entry[0]]) || 0) + entry[1];
        delete e.ledger[symbol];
    }
    for (const stock of stocks) if (!stock.isBankrupt && stock.power) e.ledger[stock.symbol] = [stock.power.type, (Number(stock.power.capacity) || 0)];
}

function getEnergyDemand(e) {
    const household = (Number(society.population) || e.pop0) / e.pop0;
    return e.demand0 * ((1 - ENERGY_RULES.householdShare) * e.activity + ENERGY_RULES.householdShare * household) * (1 - getSmartGridCut());
}
function getEnergyTrend(e = society.energy) { return e.hist.length ? e.hist.reduce((sum, value) => sum + value, 0) / e.hist.length : 1; }
function getEnergyShortage(e = society.energy) { return e.capacity > 0 ? Math.max(0, e.demand / e.capacity - 1) : 0; }
function getEnergyReserve(e = society.energy) { return e.demand > 0 ? e.capacity / e.demand : 1; }
function getEnergyBuilding(e = society.energy) {
    return stocks.reduce((sum, stock) => sum + (stock.isBankrupt ? 0 : Number(stock.power?.build?.add) || 0), 0)
        + (society.infra?.projects || []).filter(p => INFRA_TYPES[p.type]?.energy && (p.status === 'tender' || p.status === 'build')).reduce((sum, p) => sum + INFRA_TYPES[p.type].power * e.capacity, 0);
}

function publishEnergyNews(text, subject, importance = 1) {
    logSociety(text);
    if (typeof addMail === 'function') addMail({ sender: getRandomElement(['PULS', 'FLESZ', 'OBSER']), subject, body: text, importance });
    if (typeof addTiedPost === 'function' && typeof mailbox === 'object' && stocks.some(stock => stock.symbol === 'PULS')) addTiedPost({ symbol: 'PULS', text, kind: 'note' });
}

/** Wpływ prądu na kwartał spółki (getCommodityResultAdj): producent zarabia na cenie i wykorzystaniu mocy, odbiorca płaci odchylenie ceny. */
function getPowerResultAdj(stock) {
    if (!hasEnergyState() || stock?.kind === 'share') return { revenueFactor: 1, marginAdj: 0 };
    const e = society.energy, deviation = e.price / getEnergyTrend(e) - 1;
    let revenueFactor = 1, marginAdj = 0;
    if (stock.power) {
        const share = getPowerSegment(stock)?.share || 0, utilization = Math.min(1, e.capacity > 0 ? e.demand / e.capacity : 1) / e.util0 - 1;
        revenueFactor += share * (ENERGY_RULES.producerPrice * deviation + ENERGY_RULES.producerUtil * utilization);
        if (stock.power.type === getEnergyPolicyType()) marginAdj += ENERGY_LAW_RULES.policyMargin;
    }
    const input = POWER_INPUT_SYMBOLS[stock.symbol] ?? getStockSegments(stock).reduce((sum, seg) => sum + (POWER_INPUTS[seg.sector] || 0) * seg.share, 0);
    if (input > 0) {
        marginAdj -= input * deviation * (1 - ENERGY_RULES.pass);
        if (e.blackoutUntil >= getEnergyQuarter() || (typeof isStockLocalBlackout === 'function' && isStockLocalBlackout(stock))) revenueFactor -= ENERGY_RULES.blackoutCut; // 0.19.2b G7: także lokalny blackout w mieście siedziby
    }
    if (stock.deposit && stock.deposit.untilQ > getEnergyQuarter()) revenueFactor *= stock.deposit.factor;
    const emission = getStockEmissionFactor(stock);
    if (emission > 0) { marginAdj -= getClimateFee() * emission + getEtsCostRate(stock); revenueFactor *= 1 - getPollutionProductionCut(e); }
    revenueFactor *= getOpinionRevenueFactor(stock, e) * getEcoIncidentRevenueFactor(stock); // 0.18.8 U9: skutki zdarzeń ekologicznych
    if (e.acidUntil >= getEnergyQuarter() && getStockSegments(stock).some(seg => seg.subsector === 'Rolnictwo')) revenueFactor -= ENERGY_EVENT_RULES.acidCut;
    return { revenueFactor, marginAdj };
}

// ---------------------------------------------------------------------------------
// Budowa bloków spółek
// ---------------------------------------------------------------------------------
function getPowerBlockSize(stock, e = society.energy) {
    const own = Number(stock.power?.capacity) || 0, national = e.capacity * ENERGY_RULES.blockShare;
    return Math.max(1, Math.round(own > 0 ? Math.min(national, own * ENERGY_RULES.blockOwnMax) : national * 0.25)); // mała spółka buduje mały blok, przychód rośnie najwyżej o 30%
}
function getRevenuePerMw(stock, e = society.energy) {
    const own = Number(stock.power?.capacity) || 0, share = getPowerSegment(stock)?.share || 1;
    return own > 0 ? getStockRevenue(stock) * share / own : (e.scale > 0 ? 1 / e.scale : 0);
}
function getPowerBlockCost(stock, add = getPowerBlockSize(stock), e = society.energy) {
    return Math.round(add * getRevenuePerMw(stock, e) * ENERGY_RULES.blockCostQuarters * (stock.power?.site ? ENERGY_RULES.siteCost : 1) * (Number(stock.power?.techCost) || 1));
}

function canStartPowerBlock(stock) {
    return Boolean(stock?.power && !stock.isBankrupt && !stock.power.build && stock.power.type !== 'nuclear');
}
function startPowerBlock(stock, type = stock?.power?.type) {
    if (!canStartPowerBlock(stock) || !ENERGY_RULES.buildQuarters[type]) return null;
    const e = ensureEnergy(), add = getPowerBlockSize(stock, e), cost = getPowerBlockCost(stock, add, e);
    const quarters = Math.max(1, Math.round(getRandomIntInRange(...ENERGY_RULES.buildQuarters[type]) * (stock.power.site ? ENERGY_RULES.siteTime : 1)));
    stock.power.build = { add, cost, spent: 0, quarters, dueQ: getEnergyQuarter() + quarters, type };
    stock.power.site = false;
    logEvent(`⚡ ${stock.name} rozpoczyna budowę bloku ${add} MW (${ENERGY_TYPES[type].name.toLowerCase()}, ok. ${quarters} kw., koszt ${formatZl(cost, 0)}).`, 'company');
    return stock.power.build;
}
function payPowerInstallment(stock) {
    const build = stock.power.build, installment = Math.min(build.cost - build.spent, Math.ceil(build.cost / build.quarters));
    if (!(installment > 0)) return 0;
    ensureCompanyCash(stock, installment, 'Kredyt na ratę budowy bloku energetycznego');
    adjustCompanyCash(stock, -installment); // aktywa bez zmian: gotówka zamienia się w budowę w toku, jak przy bloku jądrowym
    build.spent += installment;
    if (typeof recordPayment === 'function') recordPayment(stock, 'external:budowa_bloku', installment, 'Budowa bloku energetycznego');
    if (typeof coverNegativeCash === 'function') coverNegativeCash(stock);
    return installment;
}
/** Nowa moc spółki: przychód rośnie razem z mocą segmentu. */
function addStockPower(stock, add, type = stock.power.type) {
    const share = getPowerSegment(stock)?.share || 1, own = Number(stock.power.capacity) || 0;
    if (type === stock.power.type) stock.power.capacity = own + add;
    else (stock.power.other = stock.power.other || {})[type] = (Number(stock.power.other?.[type]) || 0) + add;
    if (own > 0 && stock.fundamentals) stock.fundamentals.revenue *= 1 + share * add / own * ENERGY_RULES.blockRevenue;
    society.energy.stats.blocks++;
}
function finishPowerBlock(stock) {
    const build = stock.power.build;
    stock.power.build = null;
    stock.power.techCost = 1;
    addStockPower(stock, build.add, build.type || stock.power.type);
    logEvent(`⚡ ${stock.name} uruchamia blok ${build.add} MW.`, 'company');
    if (typeof addChartEvent === 'function') addChartEvent(stock, '⚡', `Nowy blok ${build.add} MW`);
    return build.add;
}
function processPowerBuilds(e) {
    const quarter = getEnergyQuarter(), deviation = e.price / getEnergyTrend(e) - 1;
    let building = null; // moc w budowie liczona raz, od nowa po starcie bloku
    for (const stock of stocks) {
        if (stock.isBankrupt || !stock.power || stock.power.type === 'nuclear') continue;
        if (stock.power.build) {
            payPowerInstallment(stock);
            if (stock.power.build.dueQ <= quarter) finishPowerBlock(stock);
            continue;
        }
        if (typeof canFundControlAgm === 'function' && canFundControlAgm(stock)) continue; // właściciel decyduje sam
        if (building === null) building = getEnergyBuilding(e);
        const reserve = (e.capacity + building) / Math.max(1, e.demand);
        const need = clampValue((ENERGY_RULES.targetReserve - reserve) / 0.05, 0, 1);
        const chance = ENERGY_RULES.buildChance * need * (1 + Math.max(0, deviation) * 2);
        const cashOk = (Number(stock.cash) || 0) >= getPowerBlockCost(stock, undefined, e) * ENERGY_RULES.minCashShare;
        if (chance > 0 && cashOk && Math.random() < chance && startPowerBlock(stock, pickPowerBuildType(stock))) building = null; // 0.18.8 U9: pod presją OZE
    }
}
/** Budynek energetyczny z katalogu daje moc spółce (typ spółki, wiatr i słońce zawsze OZE). */
function noteEnergyBuilding(stock, id) {
    const share = ENERGY_RULES.catalogPower[id];
    if (!share || !hasEnergyState()) return 0;
    if (!stock.power) stock.power = { type: id === 'energy_plant' ? getPowerTypeForStock(stock) : 'oze', capacity: 0 };
    const type = id === 'energy_plant' ? stock.power.type : 'oze', add = Math.max(1, Math.round(society.energy.capacity * share));
    addStockPower(stock, add, type);
    return add;
}

// ---------------------------------------------------------------------------------
// Zlecenia: złoża, działka, technologie
// ---------------------------------------------------------------------------------
function getDepositCommodity(stock) {
    const product = getStockCommodityProfile(stock).product;
    return DEPOSIT_COMMODITIES.find(id => product[id] > 0) || null;
}
function canOrderEnergyContract(stock, kind) {
    if (!stock || stock.isBankrupt || stock.energyOrder || !ENERGY_CONTRACTS[kind]) return false;
    if (kind === 'deposit') return Boolean(getDepositCommodity(stock)) && !(stock.deposit?.untilQ > getEnergyQuarter());
    if (kind === 'site') return Boolean(stock.power) && !stock.power.site;
    return (stock.power?.type === 'oze' || stock.power?.type === 'nuclear') && (Number(stock.power.techs) || 0) < ENERGY_RULES.techMax;
}
function getEnergyContractCost(stock) { return Math.round(getStockRevenue(stock) * ENERGY_RULES.contractCost); }
/** Wykonawca: najlepsza firma z 3 najtańszych ofert. */
function pickEnergyContractor(kind) {
    const specialty = ENERGY_CONTRACTS[kind].specialty;
    ensureSubcontractorRegistry();
    return [...getSubcontractorsBySpecialty(specialty)].sort((a, b) => a.priceFactor - b.priceFactor).slice(0, 3).sort((a, b) => b.quality - a.quality)[0] || null;
}
function orderEnergyContract(stock, kind) {
    if (!canOrderEnergyContract(stock, kind)) return null;
    const def = ENERGY_CONTRACTS[kind], contractor = pickEnergyContractor(kind), cost = getEnergyContractCost(stock);
    ensureCompanyCash(stock, cost, `Kredyt na zlecenie: ${def.name}`);
    adjustCompanyCash(stock, -cost);
    adjustBalanceSheet(stock, { assets: -cost, retainedEarnings: -cost });
    if (kind === 'tech' && typeof recordResearchExpense === 'function') recordResearchExpense(stock, { amount: cost, techId: 'energy_tech' });
    if (contractor) { contractor.cash = (Number(contractor.cash) || 0) + cost; contractor.hires = (Number(contractor.hires) || 0) + 1; contractor.contractsCompleted = (Number(contractor.contractsCompleted) || 0) + 1; }
    if (typeof coverNegativeCash === 'function') coverNegativeCash(stock);
    stock.energyOrder = { kind, dueQ: getEnergyQuarter() + getRandomIntInRange(...def.quarters) };
    ensureEnergy().stats.contracts++;
    return stock.energyOrder;
}
function settleEnergyContract(stock, roll = Math.random()) {
    const order = stock.energyOrder, quarter = getEnergyQuarter();
    stock.energyOrder = null;
    if (order.kind === 'site') { if (stock.power) stock.power.site = true; stock.energyResult = { ok: true, text: 'działka gotowa, następna budowa tańsza i krótsza.' }; return true; }
    if (order.kind === 'tech') {
        if (stock.power) {
            stock.power.techs = (Number(stock.power.techs) || 0) + 1;
            const add = Math.round((Number(stock.power.capacity) || 0) * ENERGY_RULES.techGain);
            const more = add > 0 && roll < 0.5; // wynik: +3% mocy albo tańszy następny blok
            if (more) addStockPower(stock, add);
            else stock.power.techCost = ENERGY_RULES.techCost;
            stock.energyResult = { ok: true, text: more ? 'sprawność +3%.' : 'następny blok tańszy o 5%.' };
        }
        return true;
    }
    if (roll >= ENERGY_RULES.depositChance) { stock.energyResult = { ok: false, text: 'geolog nie znalazł złoża.' }; logEvent(`🪨 ${stock.name}: geolodzy nie znaleźli nowego złoża.`, 'company'); return false; }
    stock.deposit = { factor: +getRandomInRange(...ENERGY_RULES.depositFactor).toFixed(3), untilQ: quarter + getRandomIntInRange(...ENERGY_RULES.depositQuarters) };
    society.energy.stats.deposits++;
    stock.energyResult = { ok: true, text: `złoże znalezione, produkcja +${Math.round((stock.deposit.factor - 1) * 100)}% do kw. ${stock.deposit.untilQ}.` };
    logEvent(`🪨 ${stock.name}: nowe złoże, wyższa produkcja na czas eksploatacji.`, 'company');
    return true;
}
function processEnergyContracts() {
    const quarter = getEnergyQuarter();
    for (const stock of stocks) {
        if (stock.isBankrupt || stock.assetType) continue;
        if (stock.energyOrder) { if (stock.energyOrder.dueQ <= quarter) settleEnergyContract(stock); continue; }
        if (stock.deposit && stock.deposit.untilQ <= quarter) stock.deposit = null;
        if (!stock.power && !COMMODITY_ASSIGNMENTS[stock.symbol]?.product) continue;
        if (Math.random() >= ENERGY_RULES.aiContractChance || (typeof canFundControlAgm === 'function' && canFundControlAgm(stock))) continue;
        const kind = getRandomElement(Object.keys(ENERGY_CONTRACTS));
        if ((Number(stock.cash) || 0) >= getEnergyContractCost(stock) * 2) orderEnergyContract(stock, kind);
    }
}

// ---------------------------------------------------------------------------------
// Projekty państwa, spółki miejskie, blackout
// ---------------------------------------------------------------------------------
function addStatePower(type, add) {
    const owner = stocks.filter(stock => !stock.isBankrupt && stock.power?.type === type && stock.isStateOwned).sort((a, b) => b.power.capacity - a.power.capacity)[0];
    if (owner) addStockPower(owner, add);
    else { society.energy.pool[type] = (Number(society.energy.pool[type]) || 0) + add; society.energy.stats.blocks++; }
    return owner || null;
}
function onEnergyProjectCompleted(def) {
    const e = ensureEnergy(), add = Math.round(e.capacity * def.power);
    addStatePower(def.energy, add);
    e.stats.projects++;
    return add;
}
function maybeAnnounceEnergyProject(e) {
    if ((e.capacity + getEnergyBuilding(e)) / Math.max(1, e.demand) >= ENERGY_RULES.stateProjectAt || Math.random() >= ENERGY_RULES.stateProjectChance) return null;
    if ((Number(society.budget?.deficitQuarters) || 0) > 0) return null;
    const open = getInfraOpenTypes().filter(type => INFRA_TYPES[type].energy && (type !== 'plant_nuclear' || getEnergyPolicyType() === 'nuclear'));
    return open.length ? announceInfraProject(getRandomElement(open), 'niedobór mocy') : null;
}
function maybeSpawnMunicipalEnergy(e) {
    e.shortQ = getEnergyShortage(e) > 0 ? e.shortQ + 1 : 0;
    if (e.shortQ < ENERGY_RULES.municipalAfter || e.municipal >= ENERGY_RULES.municipalMax || typeof municipalCompanies === 'undefined') return null;
    e.shortQ = 0;
    const n = ++e.municipal, type = getRandomElement(['gas', 'oze']);
    const company = {
        willList: true, id: `mun_EN${n}`, name: `Elektrownia Miejska ${n}`, type: 'Energia', budget: ENERGY_RULES.municipalBudget, baseIncome: ENERGY_RULES.municipalBudget * 0.1,
        power: { type, capacity: Math.round(e.capacity * ENERGY_RULES.municipalShare) }
    };
    municipalCompanies.push(company);
    e.stats.municipal++;
    publishEnergyNews(`⚡ Miasto zakłada spółkę ${company.name}, bo zużycie prądu od dawna przekracza moc kraju.`, `⚡ Nowa spółka energetyczna: ${company.name}`);
    return company;
}
function triggerBlackout(e, quarter = getEnergyQuarter()) {
    e.blackoutQ = quarter;
    e.blackoutUntil = quarter + 1;
    e.stats.blackouts++;
    if (typeof unlockAcademyEntry === 'function') unlockAcademyEntry('cenaPradu', 'Blackout');
    for (const stock of stocks) if (stock.workforce) stock.workforce.satisfaction = clampValue(stock.workforce.satisfaction - ENERGY_RULES.blackoutMood, 0, 100);
    publishEnergyNews('🔌 Blackout: zużycie przekroczyło moc kraju, fabryki stoją, a ludzie są wściekli.', '🔌 Blackout w kraju', 2);
}
function maybeBlackout(e) {
    const quarter = getEnergyQuarter();
    if (getEnergyShortage(e) >= ENERGY_RULES.blackoutAt + getBatteryMargin() && quarter - e.blackoutQ >= ENERGY_RULES.blackoutCooldown && Math.random() < ENERGY_RULES.blackoutChance) triggerBlackout(e, quarter);
}

// ---------------------------------------------------------------------------------
// E4: Urząd Energii i Ekologii. E5: zanieczyszczenia, opłata, limity, zdarzenia
// ---------------------------------------------------------------------------------
const SECTOR_EMISSIONS = { 'Chemia': 0.7, 'Przemysł': 0.6, 'Motoryzacja': 0.3, 'Budowlany': 0.2, 'Energia': 0.5 };
// 0.17.1 S5: chemia według profilu spółki (rafinerie i nawozy wysoko, farmacja nisko). Chemia nie ma podsektorów, więc profil z symbolu albo końcówki nazwy.
const CHEM_EMISSIONS = { refinery: 1.0, fertilizer: 0.9, plastics: 0.6, pharma: 0.2 };
const CHEM_PROFILE_BY_SUBSECTOR = { 'Chemia polimerowa': 'plastics', 'Nawozy': 'fertilizer', 'Farmacja': 'pharma' }; // 0.18.1 P1: profil z podsektora
function getSegmentEmission(stock, seg) {
    if (seg.sector !== 'Chemia') return (SECTOR_EMISSIONS[seg.sector] || 0) * getRecipeEmissionFactor(seg.sector, seg.subsector);
    const profile = CHEM_PROFILE_BY_SUBSECTOR[seg.subsector] || null;
    return profile ? CHEM_EMISSIONS[profile] : SECTOR_EMISSIONS.Chemia;
}
// 0.18.3 M4: emisyjność podsektora z receptury łańcucha (ciężkie wsady: stal, paliwa, węgiel, półprodukty chemiczne) wobec receptury sektora; średnia sektora bez zmian, widełki 0,7–1,3
const RECIPE_EMISSION_WEIGHTS = { iron_ore: 0.8, steel: 1, fuel: 1, coal: 1.5, chem: 0.6, rubber: 0.4, lumber: 0.2, machines: 0.2 };
function getRecipeEmissionFactor(sector, subsector) {
    if (!subsector || typeof CHAIN_RECIPES !== 'object') return 1;
    const heavy = key => 1 + Object.entries(CHAIN_RECIPES[key] || {}).reduce((t, [g, w]) => t + w * (RECIPE_EMISSION_WEIGHTS[g] || 0), 0);
    const own = CHAIN_RECIPES[`${sector}/${subsector}`];
    return own ? Math.min(1.3, Math.max(0.7, heavy(`${sector}/${subsector}`) / heavy(sector))) : 1;
}
// 0.18.9 G1: getEsgRating (ocena publiczna) jest w esg.js
const POLLUTION_RULES = {
    start: 40, keep: 0.9, elasticity: 3.3, elasticityLate: 2.2, fadeFrom: 26, fadeTo: 80, normGrowth: 0.015, powerShare: 0.4, healthyLevel: 40, populationLoss: 0.0002, productionFrom: 80, productionCut: 0.02
};
const CLIMATE_FEES = [0, 0.003, 0.007, 0.012, 0.018];   // opłata: część przychodu przy emisyjności 1 (decyzja użytkownika, pkt 8)
const ENERGY_OFFICE_RULES = {
    // poziomy: 0 bez limitów, 1 pomiar kraju, 2 pomiar spółek i limit z karą, 3 częstsze kontrole i ESG, 4 dokładny pomiar i wyższe kary, 5 pełny nadzór
    limits: [Infinity, Infinity, 1.1, 0.9, 0.75, 0.6],
    checks: [0, 0, 0.12, 0.2, 0.25, 0.3], fines: [0, 0, 0.02, 0.02, 0.03, 0.03],
    pollutionTight: 400, budgetShare: 0.15, greenBudgetShare: 0.30, countryLevel: 1, companyLevel: 2,
    measureStep: [1, 1, 0.1, 0.05, 0.01, 0.01], esgLevel: 3, esgCost: 1, esgCut: 0.25, aiEsgChance: 0.003, ecoMax: 0.7
};
const ENERGY_EVENTS = {
    smog: { minPollution: 45, chance: 0.12, texts: ['🌫️ Smog nad miastami: szkoły odwołują lekcje, a przychodnie są pełne.', '🌫️ Alarm smogowy trzeci dzień z rzędu. Mieszkańcy pytają, kto za to odpowiada.', '🌫️ Gęsty smog zatrzymał lotnisko i zamknął przedszkola.'] },
    protest: { minPollution: 42, chance: 0.07, texts: ['📢 Protest pod bramą {name}: mieszkańcy żądają ograniczenia emisji.', '📢 Blokada dojazdu do zakładu {name}. Ekolodzy i sąsiedzi idą razem.', '📢 Marsz przeciw {name} przeszedł przez centrum miasta.'] },
    failure: { minPollution: 0, chance: 0.05, texts: ['⚠️ Awaria w elektrowni {name}: część mocy wypadła z sieci.', '⚠️ {name}: pożar transformatora, blok stoi.', '⚠️ {name}: awaryjne wyłączenie bloku po usterce turbiny.'] },
    acidRain: { minPollution: 50, chance: 0.06, texts: ['🌧️ Kwaśne deszcze niszczą uprawy, a rolnicy liczą straty.', '🌧️ Rolnicy alarmują: kwaśne deszcze obniżają plony.'] },
    scandal: { minPollution: 30, chance: 0.04, texts: ['🕵️ Skandal ekologiczny: {name} miała ukrywać prawdziwe emisje.', '🕵️ Dziennikarze ujawniają nielegalny zrzut ścieków spółki {name}.', '🕵️ {name} pod lupą po ujawnieniu sfałszowanych pomiarów emisji.'] }
};
// 0.18.6 O5 (U7): presja ekologiczna 0–100 — społeczna reakcja na zanieczyszczenie zamiast strojenia emisji.
const ECO_PRESSURE_RULES = {
    from: 45, scale: 3.0,             // cel presji = (zanieczyszczenie − 45) × 3 (zanieczyszczenie 78 → 100); 0.18.8 U9: 2,5 → 3 (decyzja użytkownika: więcej presji)
    up: 0.25, down: 0.10,             // dojście do celu na kwartał: szybko w górę, wolno w dół
    bumps: { smog: 5, protest: 4, acidRain: 3, ecoStrike: 2 },
    eventMult: 1,                     // szansa smogu i protestu × (1 + presja/100)
    strikeFrom: 30, strikeChance: 0.25, strikeMood: 12, // strajk ekologiczny: szansa 25% × presja/100 na kwartał u dużego emitenta
    officeShare: [0.15, 0.30], greenOfficeShare: [0.30, 0.40],
    greensSupport: 0.05, greensPressure: 60, greensPollution: 50, greensChance: 0.5,
    esgBoost: 50, esgCashRelief: 0.9, // ESG u emitenta ponad limit: szansa × (1 + 50 × presja/100), wymóg gotówki ≥ przychody × (1 − 0,9 × presja/100) (strojenie po serii o45b)
    lawFrom: 70, lawChance: 0.08 // przy presji ≥ 70 rząd z szansą 8%/kw. zapowiada wyższą politykę klimatyczną
};
const ECO_STRIKE_TEXTS = ['Strajk ekologiczny w {name}: załoga odmawia pracy przy instalacjach bez filtrów.', 'Pracownicy {name} przerywają zmianę i żądają planu ograniczenia emisji.', 'Strajk w {name}: związkowcy i mieszkańcy razem pod bramą zakładu.'];
/** Presja ekologiczna (0–100); stary zapis bez pola: start z bieżącego zanieczyszczenia. */
function getEcoPressure(e = society?.energy) {
    if (!e) return 0;
    if (!Number.isFinite(e.pressure)) e.pressure = getEcoPressureTarget(e);
    return e.pressure;
}
function getEcoPressureTarget(e) { return clampValue(((Number(e.pollution) || 0) - ECO_PRESSURE_RULES.from) * ECO_PRESSURE_RULES.scale + (typeof getCityEcoPressureExtra === 'function' && e === society?.energy ? getCityEcoPressureExtra() : 0), 0, 100); } // 0.19.2b G2a: dodatek z miast ≥ 60
function bumpEcoPressure(e, id) { const b = ECO_PRESSURE_RULES.bumps[id]; if (b && e) e.pressure = clampValue(getEcoPressure(e) + b, 0, 100); }
/** Co kwartał (po zanieczyszczeniu i zdarzeniach): presja dąży do celu, przy wysokiej możliwy strajk ekologiczny. */
function processEcoPressure(e) {
    const p = getEcoPressure(e), target = getEcoPressureTarget(e);
    e.pressure = +clampValue(p + (target - p) * (target > p ? ECO_PRESSURE_RULES.up : ECO_PRESSURE_RULES.down), 0, 100).toFixed(2);
    if (e.pressure >= ECO_PRESSURE_RULES.strikeFrom && Math.random() < ECO_PRESSURE_RULES.strikeChance * e.pressure / 100) runEcoStrike(e);
    const climate = Number(society?.laws?.climatePolicy) || 0; // 0.18.6 O5: rząd odpowiada na presję zaostrzeniem polityki klimatycznej
    if (e.pressure >= ECO_PRESSURE_RULES.lawFrom && society && !society.pendingLaw && climate < SOCIAL_LAWS.climatePolicy.levels.length - 1 && typeof announceLawChange === 'function' && Math.random() < ECO_PRESSURE_RULES.lawChance) announceLawChange('climatePolicy', 1, undefined, 'presja ekologiczna');
    // 0.19.1a A3: przy polityce klimatycznej od „Średniej” presja popycha też handel emisjami (spec: maksimum; w serii a6 presja nigdy tam nie dochodziła)
    if (e.pressure >= ECO_PRESSURE_RULES.lawFrom && society && !society.pendingLaw && climate >= ETS_RULES.lawClimate && getEtsLevel() < SOCIAL_LAWS.emissionTrading.levels.length - 1 && typeof announceLawChange === 'function' && Math.random() < ETS_RULES.lawChance) announceLawChange('emissionTrading', 1, undefined, 'presja ekologiczna');
    return e.pressure;
}
function runEcoStrike(e = society.energy) {
    const stock = pickPolluter();
    if (!stock) return null;
    if (stock.workforce) stock.workforce.satisfaction = clampValue(stock.workforce.satisfaction - ECO_PRESSURE_RULES.strikeMood, 0, 100); // niższe zadowolenie → wyższe getStrikeRisk
    e.stats.events = e.stats.events || {};
    e.stats.events.ecoStrike = (e.stats.events.ecoStrike || 0) + 1;
    bumpEcoPressure(e, 'ecoStrike');
    if (typeof noteEnergyOpinion === 'function') noteEnergyOpinion('ecoStrike');
    publishEnergyNews(fillEnergyText(getRandomElement(ECO_STRIKE_TEXTS), stock), `Strajk ekologiczny: ${stock.name}`, 1);
    return stock;
}
/** Udział UEiE w opłacie klimatycznej: rośnie z presją (bez Zielonych 15 → 30%, z Zielonymi 30 → 40%). */
function getEnergyOfficeBudgetShare(greens, e = society?.energy) {
    const [lo, hi] = greens ? ECO_PRESSURE_RULES.greenOfficeShare : ECO_PRESSURE_RULES.officeShare;
    return lo + (hi - lo) * getEcoPressure(e) / 100;
}

const ENERGY_EVENT_RULES = { smogMood: 1, protestPrice: -0.02, failureQuarters: 2, failureShare: 0.5, failurePrice: -0.03, acidCut: 0.05, acidQuarters: 2, scandalPrice: -0.04 };

const getEnergyOfficeLevel = () => Number(oversight?.energy?.level) || 0;
function getClimateFee() { return CLIMATE_FEES[Number(society?.laws?.climatePolicy ?? SOCIAL_LAWS.climatePolicy.start)] || 0; }
function getStockEcoCut(stock) { return Math.min(ENERGY_OFFICE_RULES.ecoMax, (Number(stock?.ecoCut) || 0) + getStockTechCut(stock)); }
/** Emisyjność spółki: średnia sektorów, prąd według typu elektrowni, po obniżkach (technologie, ESG). */
// shortcut: emisyjność liczona raz na kwartał; zmiana segmentu w trakcie kwartału działa od następnego, ESG czyści pamięć od razu
let emissionCache = { quarter: null, map: new WeakMap() };
function clearEmissionCache() { emissionCache = { quarter: null, map: new WeakMap() }; }
function getStockEmissionFactor(stock) {
    if (!stock || stock.assetType || stock.isBankStock) return 0;
    const quarter = getEnergyQuarter();
    if (emissionCache.quarter !== quarter) emissionCache = { quarter, map: new WeakMap() };
    const cached = emissionCache.map.get(stock);
    if (cached !== undefined) return cached;
    const factor = getStockSegments(stock).reduce((sum, seg) => {
        const power = seg.sector === 'Energia' && stock.power && !ENERGY_NO_POWER_SUBSECTORS.includes(seg.subsector);
        return sum + (power ? ENERGY_TYPES[stock.power.type].emission : getSegmentEmission(stock, seg)) * seg.share;
    }, 0) * (1 - getStockEcoCut(stock));
    emissionCache.map.set(stock, factor);
    return factor;
}
/** Emisje kwartału: produkcja (przychód bez części inflacyjnej) × emisyjność. */
/** Emisje kwartału. Elektrownie: produkcja prądu (moc × wykorzystanie) × emisja typu × skala kraju, reszta spółki: przychód w cenach startowych × emisyjność sektora. */
function getStockEmissions(stock) {
    const e = society.energy, cut = 1 - getStockEcoCut(stock);
    if (!stock || stock.assetType || stock.isBankStock) return 0;
    const powerShare = stock.power ? getPowerSegment(stock)?.share || 0 : 0;
    const rest = getStockSegments(stock).reduce((sum, seg) => sum + (seg.sector === 'Energia' && powerShare > 0 && !ENERGY_NO_POWER_SUBSECTORS.includes(seg.subsector) ? 0 : getSegmentEmission(stock, seg) * seg.share), 0);
    // przychody niosą tylko INFLATION_PASS_THROUGH inflacji (0.15 H1a), więc produkcję liczymy deflatorem z tym samym udziałem
    const other = getStockRevenue(stock) / Math.pow(Number(society.priceLevel) || 1, typeof INFLATION_PASS_THROUGH === 'number' ? INFLATION_PASS_THROUGH : 1) * rest * cut;
    return other + (powerShare > 0 && e ? getPowerGenerationEmissions(stock, e) * cut : 0);
}
/** Produkcja prądu spółki ważona emisją typu (bez skali kraju). */
function getRawPowerEmissions(stock, e) {
    const util = e.capacity > 0 ? Math.min(1, e.demand / e.capacity) : 1;
    let sum = (Number(stock.power.capacity) || 0) * ENERGY_TYPES[stock.power.type].emission;
    for (const type in stock.power.other || {}) sum += stock.power.other[type] * ENERGY_TYPES[type].emission;
    return sum * util;
}
function getPowerGenerationEmissions(stock, e) { return getRawPowerEmissions(stock, e) * (Number(e.powerScale) || 0); }
/** Emisje spółki w widokach: od poziomu 2 (debug zawsze), wyższy poziom mierzy dokładniej. */
function getMeasuredEmissionFactor(stock) {
    const debug = typeof isDebugMode === 'function' && isDebugMode(), level = getEnergyOfficeLevel();
    if (!debug && level < ENERGY_OFFICE_RULES.companyLevel) return null;
    const step = debug ? 0.01 : ENERGY_OFFICE_RULES.measureStep[level];
    return Math.round(getStockEmissionFactor(stock) / step) * step;
}
const canSeeCountryEmissions = () => (typeof isDebugMode === 'function' && isDebugMode()) || getEnergyOfficeLevel() >= ENERGY_OFFICE_RULES.countryLevel;
function getEmissionLimit(e = society.energy) {
    return ENERGY_OFFICE_RULES.limits[getEnergyOfficeLevel()] * (1 - (Number(e?.pollution) || 0) / ENERGY_OFFICE_RULES.pollutionTight);
}
function getPollutionProductionCut(e = society.energy) {
    return Math.max(0, (Number(e?.pollution) || 0) - POLLUTION_RULES.productionFrom) / (100 - POLLUTION_RULES.productionFrom) * POLLUTION_RULES.productionCut;
}

/** 0.17.1 S4: od 6,5 roku norma rośnie o 1,5% rocznie (technologia), a elastyczność gaśnie do 20 lat (3,3 → 2,2).
 * Emisje przemysłu rosną z realnym przychodem (+40–70% przez 20 lat), więc przy stałej normie z 1. kwartału zanieczyszczenie dochodziło do 100. */
function getPollutionNormFactor(quarter = getEnergyQuarter()) {
    const r = POLLUTION_RULES;
    return Math.pow(1 + r.normGrowth, Math.max(0, quarter - r.fadeFrom) / 4);
}
function getPollutionElasticity(quarter = getEnergyQuarter()) {
    const r = POLLUTION_RULES, t = clampValue((quarter - r.fadeFrom) / (r.fadeTo - r.fadeFrom), 0, 1);
    return r.elasticity + (r.elasticityLate - r.elasticity) * t;
}
/** Wskaźnik P = 0,9 × P + 0,1 × cel, cel = 40 × (emisje / emisje pierwszego kwartału)^elastyczność. */
function processPollution(e) {
    if (!(e.powerScale > 0)) { // energetyka daje na starcie POLLUTION_RULES.powerShare emisji kraju
        e.powerScale = 1;
        const power = stocks.reduce((sum, stock) => sum + (!stock.isBankrupt && stock.power ? getRawPowerEmissions(stock, e) : 0), 0);
        const other = stocks.reduce((sum, stock) => sum + (stock.isBankrupt ? 0 : getStockEmissions(stock)), 0) - power;
        e.powerScale = power > 0 && other > 0 ? other * POLLUTION_RULES.powerShare / (1 - POLLUTION_RULES.powerShare) / power : 0;
    }
    const emissions = stocks.reduce((sum, stock) => sum + (stock.isBankrupt ? 0 : getStockEmissions(stock)), 0);
    if (!(e.norm > 0)) { // norma: emisje pierwszego kwartału
        e.norm = emissions > 0 ? emissions : 1;
        e.pollution = POLLUTION_RULES.start;
    }
    e.emissions = Math.round(emissions);
    e.pollutionLast = e.pollution;
    // cel: start × (emisje / norma)^elastyczność; +10% emisji to ok. +15 pkt (decyzja użytkownika: przez grę do ok. 55)
    const target = Math.min(100, POLLUTION_RULES.start * Math.pow(Math.max(0, emissions / (e.norm * getPollutionNormFactor())), getPollutionElasticity()));
    e.pollution = +clampValue(POLLUTION_RULES.keep * e.pollution + (1 - POLLUTION_RULES.keep) * target, 0, 100).toFixed(2);
    if (e.pollution > POLLUTION_RULES.healthyLevel) society.population = Math.round(society.population * (1 - (e.pollution - POLLUTION_RULES.healthyLevel) / 60 * POLLUTION_RULES.populationLoss));
    return e.pollution;
}
/** Opłata za emisje zbierana z marż (getPowerResultAdj) trafia do funduszu energii, część do urzędu. */
function collectClimateFee(e) {
    const fee = getClimateFee();
    let amount = 0, permits = 0;
    const ets = getEtsPrice() > 0;
    for (const stock of stocks) {
        if (stock.isBankrupt || !(fee > 0 || ets)) continue;
        const revenue = getStockRevenue(stock);
        amount += revenue * getStockEmissionFactor(stock) * fee;
        if (ets) permits += revenue * getEtsFundRate(stock); // 0.19.1a A3: uprawnienia w tej samej pętli
    }
    e.feeQuarter = Math.round(amount);
    if (ets) { society.ets.income = Math.round(permits); society.ets.incomeTotal = Math.round((society.ets.incomeTotal || 0) + permits); }
    amount += permits;
    const greens = macro?.election?.ruling === 'green' || macro?.election?.coalition?.partner === 'green';
    const office = amount * getEnergyOfficeBudgetShare(greens, e); // 0.18.6 O5: udział rośnie z presją ekologiczną
    if (office > 0) fundInstitution(oversight.energy, office);
    e.fund = (Number(e.fund) || 0) + amount - office;
    return amount;
}
// ---------------------------------------------------------------------------------
// 0.19.1a A3: handel emisjami (ustawa emissionTrading 0–3). Limit maleje co rok, cena uprawnienia z emisji do limitu, koszt w pętli
// opłaty klimatycznej (marża), wpływy do funduszu energii. Stan: society.ets. Emisje w jednostkach gry (getStockEmissions, na kwartał).
// ---------------------------------------------------------------------------------
const ETS_RULES = { p0: 0.005, exp: 3, band: [0.2, 4], decline: [0, 0.02, 0.04, 0.06], free: [0, 0.3, 0, 0], histQ: 8, lawChance: 0.08, lawClimate: 2,
    conv: { share: 0.008, quarters: 4, cost: 0.6, buildQ: [6, 8], pressure: 60, cash: 0.25 },
    abate: { on: true, from: 0.004, chance: 0.03, ref: 0.01, cut: 0.06, cost: 0.02 } }; // modernizacja emitentów poza węglem: kalibracja (seria a11: sama konwersja bloków zostawiała zanieczyszczenie 84)
const getEtsLevel = () => Number(society?.laws?.emissionTrading) || 0;
const isEtsActive = () => getEtsLevel() >= 1 && society?.ets?.cap > 0;
/** Cena uprawnienia: część przychodu przy emisyjności 1. */
const getEtsPrice = () => isEtsActive() ? Number(society.ets.price) || 0 : 0;
/** Część emisji spółki z bezpłatnym przydziałem (pilotaż: 30% emisji z wejścia ustawy). */
function getEtsFreeShare(stock) {
    const free = ETS_RULES.free[getEtsLevel()] || 0;
    if (!free || !isEtsActive()) return 0;
    const now = getStockEmissions(stock), base = Number(society.ets.base?.[stock.symbol]) || now;
    return now > 0 ? Math.min(1, free * base / now) : free;
}
/** Koszt uprawnień jako część przychodu (marża). Lewe uprawnienia (A11) pokrywają część kosztu. */
function getEtsCostRate(stock) {
    const price = getEtsPrice();
    return price > 0 ? price * getStockEmissionFactor(stock) * (1 - getEtsFreeShare(stock)) * (1 - (1 - FAKE_PERMIT_RULES.price) * getFakePermitShare(stock)) : 0;
}
/** Część kosztu, która trafia do funduszu energii: bez zapłaty za lewe uprawnienia (czarny rynek). */
function getEtsFundRate(stock) { const price = getEtsPrice(); return price > 0 ? price * getStockEmissionFactor(stock) * (1 - getEtsFreeShare(stock)) * (1 - getFakePermitShare(stock)) : 0; }
/** Emisje kwartału względem limitu (limit roczny / 4) powiększonego o lewe uprawnienia w obiegu. */
function computeEtsPrice(emissions, cap, fake = 0) {
    const ratio = cap > 0 ? emissions / (cap / 4 + fake) : 1;
    return ETS_RULES.p0 * clampValue(Math.pow(Math.max(0, ratio), ETS_RULES.exp), ...ETS_RULES.band);
}
function processEts(e) {
    e.emHist = [...(Array.isArray(e.emHist) ? e.emHist : []), e.emissions].slice(-4);
    const level = getEtsLevel(), q = getEnergyQuarter();
    if (level < 1) { if (society.ets) society.ets = null; processCoalConversions(e); return null; } // rozpoczęte konwersje kończą się także po zniesieniu ustawy
    let x = society.ets;
    if (!(x?.cap > 0)) {
        const year = e.emHist.reduce((a, b) => a + b, 0) / e.emHist.length * 4;
        x = society.ets = { cap0: year, cap: year, price: ETS_RULES.p0, fake: 0, start: q, cutQ: q + 4, priceHist: [], income: 0, incomeTotal: 0, base: {} };
        if (typeof unlockAcademyEntry === 'function' && typeof playerPortfolio === 'object' && stocks.some(s => getStockEmissionFactor(s) > 0.3 && isPlayerHolding(s))) unlockAcademyEntry('handelEmisjami');
        for (const s of stocks) if (!s.isBankrupt && getStockEmissions(s) > 0) x.base[s.symbol] = Math.round(getStockEmissions(s));
    }
    if (q >= x.cutQ) { x.cap = Math.round(x.cap * (1 - ETS_RULES.decline[level])); x.cutQ += 4; }
    if (level > 1) x.base = {}; // przydział darmowy tylko w pilotażu
    x.price = computeEtsPrice(e.emissions, x.cap, x.fake);
    x.priceHist = [...x.priceHist, +(x.price / ETS_RULES.p0).toFixed(3)].slice(-ETS_RULES.histQ);
    processCoalConversions(e);
    processEtsAbatement(e);
    processFakePermits(e, x);
    return x;
}
/** Emitent z kosztem uprawnień > 0,4% przychodu modernizuje instalacje: emisje −6 pp za 2% przychodu kwartału, szansa rośnie z kosztem. Gdy emisje zejdą pod limit, cena spada i modernizacje ustają. */
function processEtsAbatement(e) {
    const R = ETS_RULES.abate;
    if (!R.on) return 0; // przełącznik: mechanika spoza specyfikacji (raport kontroli)
    let n = 0;
    for (const stock of stocks) {
        if (stock.isBankrupt || stock.assetType || stock.power?.conversion || getStockEcoCut(stock) >= ENERGY_OFFICE_RULES.ecoMax) continue;
        const rate = getEtsCostRate(stock);
        if (rate < R.from || Math.random() >= R.chance * (1 + rate / R.ref) * Math.min(1, getCeoEsgFactor(stock))) continue;
        const cost = Math.round(getStockRevenue(stock) * R.cost);
        ensureCompanyCash(stock, cost, 'Kredyt na modernizację instalacji');
        adjustCompanyCash(stock, -cost);
        adjustBalanceSheet(stock, { assets: -cost, retainedEarnings: -cost });
        if (typeof coverNegativeCash === 'function') coverNegativeCash(stock);
        stock.ecoCut = (Number(stock.ecoCut) || 0) + R.cut;
        n++;
    }
    if (n) { clearEmissionCache(); e.stats.abatements = (e.stats.abatements || 0) + n; }
    return n;
}
// --- 0.19.1a A11: czarny rynek uprawnień ---
// Lewe uprawnienia kosztują 40% ceny, pokrywają koszt spółki, ale nie emisje: zwiększają obieg (ets.fake), więc cena spada dla wszystkich.
const FAKE_PERMIT_RULES = { price: 0.4, minCost: 0.01, maxOffice: 2, chance: [0.05, 0.15], share: [0.3, 0.6], quarters: 4, checkMult: 1.5, fine: 3, esgG: 30, esgQ: 8, drop: [0.08, 0.15], auditOffice: 4, auditShare: 0.05, auditQ: 4 };
function getFakePermitShare(stock) { const p = stock?.fakePermits; return p && p.until > getEnergyQuarter() ? Number(p.share) || 0 : 0; }
function buyFakePermits(stock, share = getRandomInRange(...FAKE_PERMIT_RULES.share)) {
    if (!isEtsActive() || getFakePermitShare(stock) > 0 || !(getEtsCostRate(stock) > 0)) return null;
    stock.fakePermits = { share: +share.toFixed(3), q: getEnergyQuarter(), until: getEnergyQuarter() + FAKE_PERMIT_RULES.quarters };
    return stock.fakePermits;
}
/** Wartość rynkowa lewych uprawnień spółki od zakupu. */
function getFakePermitValue(stock) {
    const share = getFakePermitShare(stock);
    if (!(share > 0)) return 0;
    const quarters = Math.max(1, getEnergyQuarter() - stock.fakePermits.q + 1);
    return getEtsPrice() * getStockEmissionFactor(stock) * (1 - getEtsFreeShare(stock)) * share * getStockRevenue(stock) * quarters;
}
function detectFakePermits(stock, by = 'Urząd Energii i Ekologii', fromAct = false) {
    const act = stock.shadyActs?.find(a => a.id === 'fakePermits' && !a.done && a.until > getEnergyQuarter());
    if (act) return revealShadyAct(stock, act, by)?.fine || 0; // A12: pełne ujawnienie decyzji, wraca tu z act.done
    const R = FAKE_PERMIT_RULES, fine = Math.round(R.fine * getFakePermitValue(stock));
    stock.fakePermits = null;
    if (fine > 0) {
        ensureCompanyCash(stock, fine, 'Kredyt na karę za lewe uprawnienia');
        adjustCompanyCash(stock, -fine);
        adjustBalanceSheet(stock, { assets: -fine, retainedEarnings: -fine });
        if (typeof coverNegativeCash === 'function') coverNegativeCash(stock);
        society.energy.fund = (Number(society.energy.fund) || 0) + fine;
    }
    addEsgHit(stock, 'g', R.esgG, R.esgQ, 'lewe uprawnienia do emisji');
    applyPriceEffect(stock.symbol, -getRandomInRange(...R.drop), 'negative', 'company');
    society.energy.stats.fakeCaught = (society.energy.stats.fakeCaught || 0) + 1;
    logPolitics(`${by}: ${stock.name} rozliczała emisje lewymi uprawnieniami. Kara ${formatZl(fine, 0)}.`, { mail: false });
    if (!fromAct && typeof politicalMail === 'function' && isPlayerHolding(stock)) politicalMail({ sender: 'FLESZ', subject: `Lewe uprawnienia do emisji: ${stock.name}`, body: `${by} wykrył, że ${stock.name} (${stock.symbol}) rozliczała emisje fałszywymi uprawnieniami. Kara ${formatZl(fine, 0)}, uprawnienia unieważnione.`, importance: 2, symbol: stock.symbol }, true);
    return fine;
}
function processFakePermits(e, x) {
    const R = FAKE_PERMIT_RULES, q = getEnergyQuarter(), office = getEnergyOfficeLevel(), chance = ENERGY_OFFICE_RULES.checks[office] * R.checkMult * (x.auditUntil > q ? 2 : 1);
    for (const stock of stocks) {
        if (stock.isBankrupt || stock.assetType) continue;
        if (getFakePermitShare(stock) > 0) { if (Math.random() < chance) detectFakePermits(stock); continue; }
        if (stock.fakePermits) stock.fakePermits = null;
        if (office > R.maxOffice || !(hasCeoTrait(stock, 'ignorant') || stock.workforce?.policy === 'exploit') || hasCeoTrait(stock, 'etyk')) continue;
        if (typeof canFundControlAgm === 'function' && canFundControlAgm(stock)) continue; // spółka gracza tylko uchwałą (A12)
        if (getEtsCostRate(stock) > R.minCost && Math.random() < getRandomInRange(...R.chance)) buyFakePermits(stock);
    }
    x.fake = stocks.reduce((t, s) => t + (s.isBankrupt ? 0 : getFakePermitShare(s) * getStockEmissions(s)), 0);
    if (office >= R.auditOffice && q % 4 === 0) { // audyt obiegu raz w roku
        const share = x.fake / (x.cap / 4 + x.fake);
        x.audit = { q, fake: Math.round(x.fake), share: +share.toFixed(4) };
        if (share > R.auditShare) { x.auditUntil = q + R.auditQ; logEvent(`Audyt obiegu uprawnień: ${formatNumberPl(share * 100, 1)}% uprawnień jest lewych. Urząd Energii i Ekologii ogłasza ogólną kontrolę.`, 'state'); }
    }
}

// --- konwersja bloków węglowych ---
/** Węgiel z kosztem uprawnień > 0,8% przychodu przez 4 kw. zleca konwersję: OZE (prezes ekolog albo presja ≥ 60), inaczej gaz. */
function processCoalConversions(e) {
    const R = ETS_RULES.conv;
    for (const stock of stocks) {
        const p = stock.power;
        if (!p || stock.isBankrupt) continue;
        if (p.conversion) { payConversion(stock); continue; }
        if (p.type !== 'coal') continue;
        p.etsQ = getEtsCostRate(stock) > R.share ? (p.etsQ || 0) + 1 : 0;
        p.convWait = p.etsQ >= R.quarters && !startConversion(stock, e) ? 'cash' : null;
    }
}
function getConversionCost(stock) { return Math.round(getStockRevenue(stock) * 4 * (getPowerSegment(stock)?.share || 1) * ETS_RULES.conv.cost); }
function startConversion(stock, e = society.energy) {
    const R = ETS_RULES.conv, cost = getConversionCost(stock);
    if (stock.power.conversion || !((Number(stock.cash) || 0) >= cost * R.cash / 4)) return null; // bez gotówki na pierwsze raty konwersja czeka
    const eco = stock.ceo?.traits?.some(t => t.id === 'ekolog') || getEcoPressure(e) >= R.pressure, quarters = getRandomIntInRange(...R.buildQ), q = getEnergyQuarter();
    stock.power.conversion = { to: eco ? 'oze' : 'gas', start: q, due: q + quarters, quarters, cost, spent: 0 };
    stock.power.etsQ = 0;
    e.stats.conversions = (e.stats.conversions || 0) + 1;
    logEvent(`${stock.name} zamienia bloki węglowe na ${eco ? 'OZE' : 'gazowe'}: ${quarters} kw., koszt ${formatZl(cost, 0)}.`, 'company');
    return stock.power.conversion;
}
function payConversion(stock) {
    const c = stock.power.conversion, due = getEnergyQuarter() >= c.due, part = due ? c.cost - c.spent : Math.min(c.cost - c.spent, Math.ceil(c.cost / c.quarters)); // w terminie reszta kosztu
    if (part > 0) {
        ensureCompanyCash(stock, part, 'Kredyt na konwersję bloków węglowych');
        adjustCompanyCash(stock, -part); // jak blok energetyczny: gotówka zamienia się w aktywa
        c.spent += part;
        if (typeof recordPayment === 'function') recordPayment(stock, 'external:konwersja_bloku', part, 'Konwersja bloków węglowych');
        if (typeof coverNegativeCash === 'function') coverNegativeCash(stock);
    }
    if (!due) return false;
    const p = stock.power;
    p.type = c.to;
    if (p.other?.[c.to]) { p.capacity = (Number(p.capacity) || 0) + p.other[c.to]; delete p.other[c.to]; }
    p.conversion = null; p.etsQ = 0;
    clearEmissionCache();
    logEvent(`${stock.name}: konwersja zakończona, bloki pracują na ${c.to === 'oze' ? 'OZE' : 'gazie'}.`, 'company');
    if (typeof addChartEvent === 'function') addChartEvent(stock, 'prad', `Konwersja na ${ENERGY_TYPES[c.to].name}`);
    return true;
}

/** Kontrola urzędu: spółka ponad limitem płaci karę, jej szansa rośnie ze skutecznością urzędu. */
function processEnergyOffice(e) {
    const level = getEnergyOfficeLevel();
    if (level < ENERGY_OFFICE_RULES.companyLevel) return 0;
    const limit = getEmissionLimit(e), chance = getInstitutionEffectiveness(oversight.energy) * ENERGY_OFFICE_RULES.checks[level];
    let fines = 0;
    for (const stock of stocks) {
        if (stock.isBankrupt || stock.assetType) continue;
        const factor = getStockEmissionFactor(stock);
        if (factor <= limit || Math.random() >= chance) continue;
        const fine = Math.round(getStockRevenue(stock) * ENERGY_OFFICE_RULES.fines[level] * Math.min(1, (factor - limit) / limit));
        if (!(fine > 0)) continue;
        ensureCompanyCash(stock, fine, 'Kredyt na karę za emisje');
        adjustCompanyCash(stock, -fine);
        adjustBalanceSheet(stock, { assets: -fine, retainedEarnings: -fine });
        if (typeof coverNegativeCash === 'function') coverNegativeCash(stock);
        e.fund = (Number(e.fund) || 0) + fine;
        e.stats.fines = (e.stats.fines || 0) + 1;
        fines += fine;
        logEvent(`🏛️ Urząd Energii i Ekologii: kara ${formatZl(fine, 0)} dla ${stock.name} za przekroczenie limitu emisji.`, 'company');
    }
    return fines;
}
function canOrderEsg(stock) {
    return Boolean(stock && !stock.isBankrupt && !stock.assetType && !stock.esg && getEnergyOfficeLevel() >= ENERGY_OFFICE_RULES.esgLevel && getStockEmissionFactor(stock) > 0);
}
/** Ścieżka ESG: jednorazowy koszt i trwale niższe emisje, także po spadku poziomu urzędu. */
function orderEsg(stock) {
    if (!canOrderEsg(stock)) return false;
    const cost = Math.round(getStockRevenue(stock) * ENERGY_OFFICE_RULES.esgCost);
    ensureCompanyCash(stock, cost, 'Kredyt na program ESG');
    adjustCompanyCash(stock, -cost);
    adjustBalanceSheet(stock, { assets: -cost, retainedEarnings: -cost });
    if (typeof coverNegativeCash === 'function') coverNegativeCash(stock);
    stock.ecoCut = (Number(stock.ecoCut) || 0) + ENERGY_OFFICE_RULES.esgCut;
    stock.esg = true;
    clearEmissionCache();
    society.energy.stats.esg = (society.energy.stats.esg || 0) + 1;
    if (typeof unlockAcademyEntry === 'function' && isPlayerHolding(stock)) unlockAcademyEntry('esg', stock.name);
    logEvent(`🌿 ${stock.name} wchodzi na ścieżkę ESG: wyższe koszty dziś, niższe emisje na stałe.`, 'company');
    return true;
}
function processAiEsg(e) {
    for (const stock of stocks) {
        if (!canOrderEsg(stock) || getStockEmissionFactor(stock) <= getEmissionLimit(e)) continue;
        const p = getEcoPressure(e) / 100; // 0.18.6 O5: presja ekologiczna przyspiesza ESG u emitentów ponad limit (sprzężenie zwrotne: czyściej → mniejsza presja)
        if (Math.random() < ENERGY_OFFICE_RULES.aiEsgChance * getCeoEsgFactor(stock) * (1 + ECO_PRESSURE_RULES.esgBoost * p) * (1 + ECO_INCIDENT_RULES.esgBoost * ecoHeat(stock)) && (Number(stock.cash) || 0) > getStockRevenue(stock) * (1 - ECO_PRESSURE_RULES.esgCashRelief * p) && !(typeof canFundControlAgm === 'function' && canFundControlAgm(stock))) orderEsg(stock);
    }
}

function fillEnergyText(text, stock) { return text.replace('{name}', stock?.name || 'spółki'); }
function pickPolluter() {
    const top = stocks.filter(stock => !stock.isBankrupt && !stock.assetType && getStockEmissionFactor(stock) > 0.3).map(stock => [stock, getStockEmissions(stock)]).sort((a, b) => b[1] - a[1]).slice(0, 6);
    return top.length ? getRandomElement(top)[0] : null;
}
/** Zdarzenia: najwyżej jedno na kwartał. */
function runEnergyEvent(id, e = society.energy) {
    const def = ENERGY_EVENTS[id], rules = ENERGY_EVENT_RULES, quarter = getEnergyQuarter();
    let stock = null;
    if (id === 'smog') { for (const item of stocks) if (item.workforce) item.workforce.satisfaction = clampValue(item.workforce.satisfaction - rules.smogMood, 0, 100); }
    else if (id === 'protest' || id === 'scandal') {
        stock = pickPolluter();
        if (!stock) return null;
        applyPriceEffect(stock.symbol, id === 'protest' ? rules.protestPrice : rules.scandalPrice, 'negative', 'company');
    } else if (id === 'failure') {
        const list = stocks.filter(item => !item.isBankrupt && item.power?.capacity > 0 && !item.power.outage);
        if (!list.length) return null;
        stock = getRandomElement(list);
        stock.power.outage = { until: quarter + rules.failureQuarters, lost: Math.round(stock.power.capacity * rules.failureShare) };
        stock.power.capacity -= stock.power.outage.lost;
        applyPriceEffect(stock.symbol, rules.failurePrice, 'negative', 'company');
    } else if (id === 'acidRain') e.acidUntil = quarter + rules.acidQuarters;
    e.stats.events = e.stats.events || {};
    e.stats.events[id] = (e.stats.events[id] || 0) + 1;
    publishEnergyNews(fillEnergyText(getRandomElement(def.texts), stock), `${def.texts[0].split(' ')[0]} ${stock?.name || 'Środowisko'}`, id === 'scandal' ? 2 : 1);
    if (typeof noteEnergyOpinion === 'function') noteEnergyOpinion(id);
    bumpEcoPressure(e, id); // 0.18.6 O5
    return { id, stock };
}
function processEnergyEvents(e) {
    const quarter = getEnergyQuarter();
    for (const stock of stocks) {
        const outage = stock.power?.outage;
        if (outage && outage.until <= quarter) { stock.power.capacity += outage.lost; stock.power.outage = null; }
    }
    if (e.pollution >= ENERGY_EVENTS.smog.minPollution && typeof unlockAcademyEntry === 'function') unlockAcademyEntry('emisjeLimity', 'Wysokie zanieczyszczenie');
    const open = Object.keys(ENERGY_EVENTS).filter(id => e.pollution >= ENERGY_EVENTS[id].minPollution).sort(() => Math.random() - 0.5);
    const mult = 1 + ECO_PRESSURE_RULES.eventMult * getEcoPressure(e) / 100; // 0.18.6 O5: presja zwiększa szansę smogu i protestu (×2 przy 100)
    for (const id of open) if (Math.random() < ENERGY_EVENTS[id].chance * (id === 'smog' || id === 'protest' ? mult : 1)) return runEnergyEvent(id, e);
    return null;
}

// ---------------------------------------------------------------------------------
// E6: poziom życia. E7: OZE i atom. E8: opinia publiczna. E9: technologie
// ---------------------------------------------------------------------------------
const LIFE_RULES = { factors: ['consumption', 'health', 'safety', 'education', 'information'], attractiveness: 0.1, population: 0.00001, vote: 0.3, voteMax: 3, infraLow: 1, infraQuarters: 4, infraPenalty: 3, model: 2 };
const LIFE_NAMES = { consumption: 'Konsumpcja i zadowolenie', health: 'Zdrowie', safety: 'Bezpieczeństwo', education: 'Edukacja i nauka', information: 'Informacja' };
function countSectorStocks(sector) {
    let n = 0;
    for (const stock of stocks) if (!stock.isBankrupt && !stock.assetType && getStockSegments(stock).some(seg => seg.sector === sector)) n++;
    return n;
}
/** 5 czynników 0–100. 0.19.1b B4: zdrowie i nauka z indeksów S2, konsumpcja także z udziału klas średnich i wyższych. */
function getLifeFactors(e = society.energy) {
    const satisfaction = typeof getAverageSatisfaction === 'function' ? getAverageSatisfaction() : 60;
    const wage = typeof getAverageWageIndex === 'function' ? getAverageWageIndex() : 1;
    const upperStart = getMiddleUpperShare(Object.fromEntries(SOCIETY_CLASSES.map(c => [c.id, c.start])));
    ensurePublicIndices();
    const police = typeof oversight === 'object' && oversight?.police ? oversight.police.level : 0;
    const security = typeof getHomeSecurityLevel === 'function' ? getHomeSecurityLevel() : 50;
    return {
        consumption: clampValue(0.5 * satisfaction + 20 * wage + 15 * getMiddleUpperShare() / upperStart, 0, 100),
        health: society.health.index,
        safety: clampValue(0.8 * security + 4 * police, 0, 100),
        education: society.science.index,
        information: clampValue(50 + 1.5 * Math.min(10, countSectorStocks('Media')) + 3 * Math.min(4, stocks.filter(stock => !stock.isBankrupt && getStockSegments(stock).some(seg => seg.subsector === 'Telekomunikacja')).length) - (Number(oversight?.corruption) || 0) / 5 - Math.min(10, Number(e?.stats?.events?.scandal) || 0), 0, 100)
    };
}
function getLifeQuality(e = society.energy) {
    const factors = getLifeFactors(e);
    return LIFE_RULES.factors.reduce((sum, id) => sum + factors[id], 0) / LIFE_RULES.factors.length - getInfraNeglectPenalty();
}
/** B4: poziom infrastruktury 0–1 przez co najmniej 4 kwartały. */
function getInfraNeglectPenalty() {
    const since = society.ministries?.infra?.lowSince;
    return since != null && macro.quarter - since >= LIFE_RULES.infraQuarters ? LIFE_RULES.infraPenalty : 0;
}
function processLifeQuality(e) {
    const value = getLifeQuality(e);
    if (!(e.life0 > 0)) e.life0 = +value.toFixed(2);
    else if (e.lifeModel !== LIFE_RULES.model) { const shift = value - e.life; e.life0 += shift; e.lifeHist = (e.lifeHist || []).map(v => +(v + shift).toFixed(2)); } // zapis v27: nowe źródła nie ruszają migracji ani głosów
    e.lifeModel = LIFE_RULES.model;
    e.life = +value.toFixed(2);
    e.lifeHist = [...(e.lifeHist || []), e.life].slice(-5);
    society.population = Math.round(society.population * (1 + (e.life - e.life0) * LIFE_RULES.population));
}
/** Wkład w atrakcyjność kraju: odchylenie od poziomu startowego, więc na starcie migracja bez zmian. */
function getLifeAttractiveness() { return hasEnergyState() && society.energy.life0 > 0 ? (society.energy.life - society.energy.life0) * LIFE_RULES.attractiveness : 0; }
/** Nastroje wyborcze: rząd traci, gdy poziom życia spadł w ostatnim roku. */
function getLifeVoteAdj() {
    const hist = society.energy?.lifeHist;
    // tylko kara: poziom życia rośnie w prawie każdej grze, więc nagroda znosiła karę za kadencje (reelekcja 20% → 35%)
    return hist?.length > 1 ? clampValue((hist[hist.length - 1] - hist[0]) * LIFE_RULES.vote, -LIFE_RULES.voteMax, 0) : 0;
}

const ENERGY_STATE_RULES = { ozeShare: 0.5, nuclearPower: 0.06, nuclearMaxBlocks: 4, nuclearNextChance: 0.5, atomAfterQuarters: 20, atomChance: 0.03, atomStatePct: 0.8, atomPrice: 1700, atomShares: 1000000 };
const NUCLEAR_BLOCK_BOOSTS = [0.15, 0.10, 0.05];
/** Fundusz energii płaci spółkom OZE według mocy. Wpływy i wydatek to opłaty za emisje, więc saldo budżetu się nie zmienia. */
function payOzeSubsidies(e) {
    society.budget.energyFund = 0;
    const list = stocks.filter(stock => !stock.isBankrupt && (stock.power?.type === 'oze' || stock.power?.other?.oze > 0));
    const capacity = stock => (stock.power.type === 'oze' ? stock.power.capacity : 0) + (Number(stock.power.other?.oze) || 0);
    const total = list.reduce((sum, stock) => sum + capacity(stock), 0), pot = (Number(e.fund) || 0) * ENERGY_STATE_RULES.ozeShare;
    if (!(total > 0) || !(pot >= 1)) return 0;
    for (const stock of list) {
        const amount = Math.round(pot * capacity(stock) / total);
        if (!(amount > 0)) continue;
        adjustCompanyCash(stock, amount);
        adjustBalanceSheet(stock, { assets: amount, retainedEarnings: amount });
        if (typeof recordPayment === 'function') recordPayment('external:skarb-panstwa', stock, amount, 'Dopłata do OZE z opłat za emisje');
    }
    e.fund -= pot;
    e.ozeSpent = (Number(e.ozeSpent) || 0) + pot;
    e.ozeQuarters = (Number(e.ozeQuarters) || 0) + 1;
    society.budget.energyFund = Math.round(pot);
    return pot;
}
/** Nowy blok działa: moc kraju rośnie o stały udział, przychód liczy mechanika atomu. */
function addNuclearPower(stock) {
    const e = ensureEnergy(), add = Math.max(1, Math.round(e.capacity * ENERGY_STATE_RULES.nuclearPower));
    stock.power = stock.power || { type: 'nuclear', capacity: 0 };
    if (stock.power.type === 'nuclear') stock.power.capacity += add;
    else e.pool.nuclear = (Number(e.pool.nuclear) || 0) + add;
    e.stats.blocks++;
    return add;
}
/** Kontrakt z państwem: partia, a do tego ustawy „Polityka energetyczna” i „Dostawcy energii”. */
function getNuclearContractFactor(partyFactor) {
    const suppliers = Number(society?.laws?.energySuppliers ?? 1);
    return Math.max(0, partyFactor + (getEnergyPolicyType() === 'nuclear' ? 0.5 : 0) + (suppliers === 2 ? 0.25 : suppliers === 0 ? -0.25 : 0));
}
/** Państwowa spółka atomowa: po latach dopłat do OZE, od razu na Platynowej, bez NewHorizons. Prywatyzacja zwykłą ścieżką spółek państwowych. */
function maybeFoundStateAtom(e, roll = Math.random()) {
    if (e.stateAtom || (Number(e.ozeQuarters) || 0) < ENERGY_STATE_RULES.atomAfterQuarters || roll >= ENERGY_STATE_RULES.atomChance || typeof createListedCompany !== 'function') return null;
    const stock = createListedCompany({ name: 'Narodowy Atom', symbol: uniqueSymbol('NAT'), sector: ['Energia'], price: ENERGY_STATE_RULES.atomPrice, totalShares: ENERGY_STATE_RULES.atomShares, exchange: 'PLATINUM', market: 'GPW' });
    stock.segments = [{ sector: 'Energia', share: 1, subsector: 'Energetyka jądrowa' }];
    Object.assign(stock, { isStateOwned: true, stateOwnershipPct: ENERGY_STATE_RULES.atomStatePct, volatilityFactor: 0.7, power: { type: 'nuclear', capacity: 0 } });
    initializeFundamentals(stock, true);
    stocks.push(stock);
    e.stateAtom = stock.symbol;
    publishEnergyNews(`☢️ Państwo zakłada spółkę ${stock.name} i wprowadza ją wprost na Giełdę Platynową. Pierwszy blok to dopiero początek drogi.`, `☢️ ${stock.name} na Giełdzie Platynowej`, 2);
    return stock;
}

const OPINION_RULES = { start: 50, pull: 0.1, climateStep: 3, pollutionWeight: 0.2, certWeight: 0.3, maxEffect: 0.02, sectors: ['Dobra konsumpcyjne', 'Media', 'Turystyka'] };
const OPINION_EVENTS = { smog: -2, protest: -1, failure: -1, acidRain: -1, scandal: -4, ecoStrike: -1 };
function noteEnergyOpinion(id) {
    const e = society.energy;
    e.opinion = clampValue((e.opinion ?? OPINION_RULES.start) + (OPINION_EVENTS[id] || 0), 0, 100);
}
function processOpinion(e) {
    const climate = Number(society.laws?.climatePolicy ?? 1) - SOCIAL_LAWS.climatePolicy.start;
    const certificates = stocks.filter(stock => !stock.isBankrupt && stock.research?.completedInvestments?.COMMON_ECO_1 > 0).length;
    const target = OPINION_RULES.start + climate * OPINION_RULES.climateStep - (e.pollution - POLLUTION_RULES.start) * OPINION_RULES.pollutionWeight + Math.min(5, certificates * OPINION_RULES.certWeight);
    const value = e.opinion ?? OPINION_RULES.start;
    e.opinion = +clampValue(value + (target - value) * OPINION_RULES.pull, 0, 100).toFixed(2);
}
function getOpinionRevenueFactor(stock, e = society.energy) {
    const share = getStockSegments(stock).reduce((sum, seg) => sum + (OPINION_RULES.sectors.includes(seg.sector) ? seg.share : 0), 0);
    return share > 0 ? 1 + share * OPINION_RULES.maxEffect * ((e.opinion ?? OPINION_RULES.start) - OPINION_RULES.start) / OPINION_RULES.start : 1;
}

// Technologie bez nowego katalogu: istniejące pozycje `technologies` obniżają emisje, zużycie albo próg blackoutu.
const ENERGY_TECH_EFFECTS = { CHEM_CO2_CAPTURE_1: 0.15, BUILDING_GREEN_MATERIALS_1: 0.10, COMMON_ECO_1: 0.05, ENERGY_ALGAE_1: 0.05 };
const ENERGY_TECH_RULES = { smartGrid: 0.02, smartGridMax: 0.06, battery: 0.01, batteryMax: 0.03 };
const hasStockTech = (stock, id) => (Number(stock?.research?.completedInvestments?.[id]) || 0) > 0;
function getStockTechCut(stock) {
    if (!stock?.research?.completedInvestments) return 0;
    let cut = 0;
    for (const id in ENERGY_TECH_EFFECTS) if (hasStockTech(stock, id)) cut += ENERGY_TECH_EFFECTS[id];
    return cut;
}
const countTechOwners = id => stocks.filter(stock => !stock.isBankrupt && hasStockTech(stock, id)).length;
const getSmartGridCut = () => Math.min(ENERGY_TECH_RULES.smartGridMax, countTechOwners('ENERGY_SMART_GRID_1') * ENERGY_TECH_RULES.smartGrid);
const getBatteryMargin = () => Math.min(ENERGY_TECH_RULES.batteryMax, countTechOwners('ENERGY_BATTERY_1') * ENERGY_TECH_RULES.battery);

/** Kwartał energetyki: zużycie, moc, cena, budowy, zlecenia, nowe spółki, blackout, zanieczyszczenia, poziom życia, opinia. */
function processEnergyQuarterly() {
    if (typeof society !== 'object' || !society || !stocks?.length) return null;
    const e = ensureEnergy();
    clearEmissionCache();
    syncPowerProducers(e);
    e.activity *= 1 + ENERGY_RULES.demandTrend + (Number(economyCycle?.gdpGrowth) || 0);
    e.demand = getEnergyDemand(e);
    e.capacity = getEnergyCapacity(e);
    const raw = getRawEnergyPrice(e) / e.price0 * (1 + ENERGY_RULES.shortagePremium * getEnergyShortage(e));
    e.price = +applyEnergySuppliers(raw).toFixed(4);
    settleEnergySubsidy(e, raw);
    e.hist.push(e.price);
    if (e.hist.length > ENERGY_RULES.histQuarters) e.hist.shift();
    processPowerBuilds(e);
    processEnergyContracts();
    maybeAnnounceEnergyProject(e);
    maybeSpawnMunicipalEnergy(e);
    maybeBlackout(e);
    processPollution(e);
    processEts(e); // 0.19.1a A3
    collectClimateFee(e);
    processEnergyOffice(e);
    processAiEsg(e);
    processEnergyEvents(e);
    processEcoPressure(e); // 0.18.6 O5 (U7)
    processEcoIncidents(e); // 0.18.8 U9: zdarzenia ekologiczne u emitentów
    payOzeSubsidies(e);
    maybeFoundStateAtom(e);
    processOpinion(e);
    processLifeQuality(e);
    if (typeof unlockAcademyEntry === 'function' && stocks.some(stock => stock.power && isPlayerHolding(stock))) unlockAcademyEntry('miksEnergetyczny', 'Spółka energetyczna w portfelu');
    return e;
}

// ---------------------------------------------------------------------------------
// Polecenia właściciela (> 50% akcji): blok, zlecenie, ESG
// ---------------------------------------------------------------------------------
function getOwnedEnergyStock(symbol) {
    const stock = stocks.find(item => item.symbol === symbol);
    if (stock && typeof canFundControlAgm === 'function' && canFundControlAgm(stock)) return stock;
    if (typeof showToast === 'function') showToast('Zlecać może tylko większościowy akcjonariusz (> 50%).', 'warning');
    return null;
}
function orderOwnerPowerBlock(symbol, type) {
    const stock = getOwnedEnergyStock(symbol);
    if (!stock) return null;
    if (!canStartPowerBlock(stock)) { if (typeof showToast === 'function') showToast('Poprzedni blok jest jeszcze w budowie.', 'warning'); return null; }
    if ((Number(stock.cash) || 0) < getPowerBlockCost(stock) * ENERGY_RULES.minCashShare) { if (typeof showToast === 'function') showToast('Za mało gotówki na start budowy.', 'warning'); return null; }
    return startPowerBlock(stock, type || stock.power.type);
}
function orderOwnerEnergyContract(symbol, kind) {
    const stock = getOwnedEnergyStock(symbol);
    if (!stock) return null;
    const order = orderEnergyContract(stock, kind);
    if (!order && typeof showToast === 'function') showToast('Tego zlecenia nie można teraz złożyć.', 'warning');
    return order;
}
function orderOwnerEsg(symbol) {
    const stock = getOwnedEnergyStock(symbol);
    return stock ? orderEsg(stock) : false;
}

// ---------------------------------------------------------------------------------
// E10: Akademia
// ---------------------------------------------------------------------------------
Object.assign(ACADEMY_ENTRIES, {
    miksEnergetyczny: {
        title: 'Miks energetyczny', get icon() { return academyIcon('prad'); },
        text: 'Miks to udział każdego typu elektrowni w mocy kraju: węgla, gazu, atomu i OZE. Zmienia się powoli, bo moc rośnie tylko przez nowe bloki, a budowa trwa od roku do kilku lat. Węgiel i gaz drożeją razem z surowcem, atom i OZE zależą głównie od kosztu kapitału, więc miks decyduje, co wstrząśnie ceną prądu.',
        example: () => { if (!hasEnergyState()) return 'Dane pojawią się po pierwszym kwartale gry.'; const mix = getEnergyMix(), total = Object.values(mix).reduce((a, b) => a + b, 0) || 1; return ENERGY_TYPE_IDS.map(type => `${ENERGY_TYPES[type].name} ${Math.round(mix[type] / total * 100)}%`).join(', ') + '.'; },
        quiz: [
            { q: 'Co zmienia miks energetyczny?', a: ['nowe bloki', 'kurs akcji spółek', 'wynik wyborów tego samego dnia'], c: 0 },
            { q: 'Który typ najsilniej reaguje na cenę surowca?', a: ['gaz', 'OZE', 'atom'], c: 0 },
            { q: 'Co najbardziej zwiększa koszt OZE?', a: ['wyższy koszt kapitału', 'droższy węgiel', 'droższy uran'], c: 0 }
        ]
    },
    cenaPradu: {
        title: 'Cena prądu', get icon() { return academyIcon('prad'); },
        text: 'Cena prądu to średnia kosztów typów elektrowni ważona ich udziałem w miksie. Przy niedoborze mocy rośnie jeszcze szybciej, a przy dużym niedoborze grozi blackout. Ustawa „Dostawcy energii” może ją ograniczyć albo obniżyć kosztem budżetu. Przemysł, Chemia, Motoryzacja, Budowlany i kolej płacą za zmianę ceny marżą, a producenci na niej zarabiają.',
        example: () => hasEnergyState() ? `Rezerwa mocy: ${Math.round((getEnergyReserve() - 1) * 100)}%.` : 'Dane pojawią się po pierwszym kwartale gry.',
        quiz: [
            { q: 'Co się dzieje z ceną przy niedoborze mocy?', a: ['rośnie', 'spada', 'nie zmienia się'], c: 0 },
            { q: 'Kto traci marżę, gdy prąd drożeje?', a: ['odbiorcy, np. Przemysł', 'wszystkie spółki po równo', 'tylko banki'], c: 0 },
            { q: 'Kto płaci za niższą cenę przy państwowych dostawcach?', a: ['budżet', 'producenci węgla', 'nikt'], c: 0 }
        ]
    },
    emisjeLimity: {
        title: 'Emisje i limity', get icon() { return academyIcon('emisje'); },
        text: 'Spółki emitują tyle, ile produkują, razy emisyjność sektora i typu elektrowni. Zanieczyszczenie kraju zmienia się wolno, a wysokie obniża zdrowie, przyrost ludności i przy poziomie krytycznym produkcję. Polityka klimatyczna ustala opłatę, a Urząd Energii i Ekologii mierzy emisje i od poziomu 2 pilnuje limitów. Bez pomiaru emisji nie widać, ale nadal działają.',
        example: () => hasEnergyState() && canSeeCountryEmissions() ? `Zanieczyszczenie: ${Math.round(society.energy.pollution)} na 100.` : 'Urząd nie mierzy jeszcze emisji.',
        quiz: [
            { q: 'Od którego poziomu UEiE działają limity?', a: ['od 2', 'od 0', 'od 5'], c: 0 },
            { q: 'Kto płaci opłatę za emisje najwięcej?', a: ['spółka o wysokiej emisyjności', 'każda po równo', 'tylko OZE'], c: 0 },
            { q: 'Na co idzie opłata za emisje?', a: ['na urząd i dopłaty do OZE', 'na dywidendy', 'na podatek dochodowy'], c: 0 }
        ]
    },
    poziomZycia: {
        title: 'Poziom życia', get icon() { return academyIcon('serce'); },
        text: 'Poziom życia to średnia 5 czynników: konsumpcji, zdrowia, bezpieczeństwa, edukacji i informacji. Wyższy przyciąga ludzi do kraju i przyspiesza przyrost ludności. Spadek w ciągu roku szkodzi rządzącym w wyborach. Zdrowie obniża zanieczyszczenie, a podnoszą je usługi publiczne i sektor Medycyna.',
        example: () => hasEnergyState() && society.energy.life ? `Teraz ${Math.round(society.energy.life)} na 100.` : 'Dane pojawią się po pierwszym kwartale gry.',
        quiz: [
            { q: 'Ile czynników tworzy poziom życia?', a: ['5', '2', '10'], c: 0 },
            { q: 'Co wyższy poziom życia robi z migracją?', a: ['przyciąga ludzi', 'wypycha ludzi', 'nic'], c: 0 },
            { q: 'Co obniża czynnik zdrowia?', a: ['zanieczyszczenie', 'wyższy kurs GIG', 'dywidendy'], c: 0 }
        ]
    },
    esg: {
        title: 'ESG', get icon() { return academyIcon('lisc'); },
        text: 'ESG to ścieżka spółki, która płaci raz i na stałe emituje mniej. Otwiera się przy silnym Urzędzie Energii i Ekologii, od poziomu 3. Niższe emisje to mniejsza opłata i mniejsze ryzyko kary, ale koszt przychodzi od razu. Dlatego warto policzyć, czy spółka odzyska te pieniądze w rozsądnym czasie.',
        example: () => { const s = stocks.find(x => x.esg && !x.isBankrupt); return s ? `${s.name} jest na ścieżce ESG.` : 'Żadna spółka nie weszła jeszcze na ścieżkę ESG.'; },
        quiz: [
            { q: 'Kiedy spółka płaci za ESG?', a: ['raz, na początku', 'co kwartał', 'po 10 latach'], c: 0 },
            { q: 'Od którego poziomu UEiE można wejść na ścieżkę?', a: ['od 3', 'od 0', 'od 5'], c: 0 },
            { q: 'Co się dzieje, gdy poziom urzędu później spadnie?', a: ['niższe emisje zostają', 'spółka traci ESG', 'spółka dostaje zwrot'], c: 0 }
        ]
    }
});

// =================================================================================
// 0.18.8 U9 (decyzja użytkownika 2026-11-21): NEGATYWNE WYDARZENIA EKOLOGICZNE u dużych emitentów — związki zawodowe, strajki aktywistów,
// kontrole z karami, oskarżenia o zanieczyszczanie. Skutki: kurs, produkcja (przychód przez 1–2 kw.), kara; każde dokłada spółce
// „presję” (ecoHeat, gaśnie 25%/kw.), która przyspiesza jej ESG i skłania energetykę węglową do budowy bloków OZE zamiast węglowych.
// Lista zdarzeń spółki w karcie: Przegląd → „Wpływ na cenę i produkcję”. Gdy to nie wystarczy → handel emisjami w Polityce 2 (0.19.1).
// =================================================================================
const ECO_INCIDENT_RULES = { from: 25, maxPerQ: 3, chance: 0.45, decay: 0.75, esgBoost: 3, ozeMax: 0.8, logMax: 8, fineShare: 0.004 };
const ECO_INCIDENTS = {
    union: { name: 'Związki zawodowe', weight: 3, price: -0.01, prod: -0.03, q: 1, heat: 0.20, mood: 8, texts: ['Związkowcy w {name} żądają planu ograniczenia emisji i dodatku za pracę w złych warunkach.', 'Załoga {name} grozi strajkiem: chce filtrów na kominach i badań lekarskich.'] },
    activists: { name: 'Strajk aktywistów', weight: 3, price: -0.02, prod: -0.05, q: 1, heat: 0.30, texts: ['Aktywiści blokują bramy {name}. Dostawy stoją, linia produkcyjna zwalnia.', 'Protestujący przykuli się do taśmociągu w {name}. Zakład przerywa pracę.'] },
    inspection: { name: 'Kontrola i kara', weight: 2, price: -0.015, prod: -0.02, q: 1, heat: 0.30, fine: true, texts: ['Inspekcja ochrony środowiska w {name}: przekroczone normy emisji, kara.', 'Kontrola w {name} kończy się karą za brak pozwoleń na emisję.'] },
    accusation: { name: 'Oskarżenie o zanieczyszczanie', weight: 2, price: -0.03, prod: 0, q: 0, heat: 0.40, texts: ['Mieszkańcy pozywają {name} za zatrucie rzeki. Sprawa trafia do mediów.', 'Raport lekarzy łączy wzrost zachorowań z emisjami {name}.'] }
};
const ecoHeat = stock => Number(stock?.ecoHeat) || 0;
/** Mnożnik przychodu spółki z trwających skutków zdarzeń (getPowerResultAdj). */
function getEcoIncidentRevenueFactor(stock) { const c = stock?.ecoProd; return c && c.until >= getEnergyQuarter() ? 1 + c.cut : 1; }
function runEcoIncident(stock, kind) {
    const def = ECO_INCIDENTS[kind], q = getEnergyQuarter(); if (!def || !stock) return null;
    let fine = 0;
    if (def.price && typeof applyPriceEffect === 'function') applyPriceEffect(stock.symbol, def.price, 'negative', 'company');
    if (def.prod) stock.ecoProd = { cut: Math.max(-0.15, (stock.ecoProd?.until >= q ? stock.ecoProd.cut : 0) + def.prod), until: q + def.q };
    if (def.mood && stock.workforce) stock.workforce.satisfaction = clampValue(stock.workforce.satisfaction - def.mood, 0, 100);
    if (def.fine) {
        fine = Math.round((Number(stock.price) || 0) * (Number(stock.totalShares) || 0) * ECO_INCIDENT_RULES.fineShare * Math.min(2, getStockEmissionFactor(stock)));
        if (fine > 0 && typeof adjustCompanyCash === 'function') {
            if (typeof ensureCompanyCash === 'function') ensureCompanyCash(stock, fine, 'Kredyt na karę za emisje');
            adjustCompanyCash(stock, -fine); if (typeof adjustBalanceSheet === 'function') adjustBalanceSheet(stock, { assets: -fine, retainedEarnings: -fine });
            if (typeof coverNegativeCash === 'function') coverNegativeCash(stock);
            if (typeof recordPayment === 'function') recordPayment(stock, 'external:skarb-panstwa', fine, 'Kara za przekroczenie norm emisji');
            if (typeof governmentTreasury === 'number') governmentTreasury += fine;
        }
    }
    stock.ecoHeat = Math.min(3, ecoHeat(stock) + def.heat);
    stock.ecoLog = [{ q, kind, price: def.price, prod: def.prod, fine }, ...(stock.ecoLog || [])].slice(0, ECO_INCIDENT_RULES.logMax);
    const e = society.energy; e.stats.events = e.stats.events || {}; e.stats.events[`eco_${kind}`] = (e.stats.events[`eco_${kind}`] || 0) + 1;
    publishEnergyNews(fillEnergyText(getRandomElement(def.texts), stock), `${def.name}: ${stock.name}`, 1);
    return { kind, fine };
}
/** Co kwartał: presja spółek gaśnie; przy presji ≥ 25 duzi emitenci mają zdarzenia (najwyżej 3 na kwartał, szansa rośnie z presją). */
function processEcoIncidents(e = society.energy) {
    for (const s of stocks) if (s.ecoHeat) { s.ecoHeat = +(s.ecoHeat * ECO_INCIDENT_RULES.decay).toFixed(3); if (s.ecoHeat < 0.02) delete s.ecoHeat; }
    const p = getEcoPressure(e); if (p < ECO_INCIDENT_RULES.from) return [];
    const top = stocks.filter(s => !s.isBankrupt && !s.assetType && getStockEmissionFactor(s) > 0.3).map(s => [s, getStockEmissions(s)]).sort((a, b) => b[1] - a[1]).slice(0, 8).map(x => x[0]);
    const out = [], kinds = Object.keys(ECO_INCIDENTS), total = kinds.reduce((a, k) => a + ECO_INCIDENTS[k].weight, 0);
    for (const s of top) {
        if (out.length >= ECO_INCIDENT_RULES.maxPerQ) break;
        if (Math.random() >= ECO_INCIDENT_RULES.chance * p / 100 * (Number(s.ecoIncidentMult) || 1)) continue; // 0.18.9 G4: oczyszczalnia ścieków
        let r = Math.random() * total, kind = kinds[0]; for (const k of kinds) { r -= ECO_INCIDENTS[k].weight; if (r <= 0) { kind = k; break; } }
        out.push(runEcoIncident(s, kind));
    }
    return out;
}
/** Typ nowego bloku: energetyka węglowa pod presją częściej buduje OZE (szansa = presja spółki, do 80%). */
function pickPowerBuildType(stock) {
    const traits = stock?.ceo?.traits || [];
    if (traits.some(t => t.id === 'ekolog')) return 'oze'; // 0.18.9 G3: ekolog buduje OZE
    if (traits.some(t => t.id === 'konserwatysta')) return stock?.power?.type; // konserwatysta zostaje przy swoim źródle
    return stock?.power?.type === 'coal' && Math.random() < Math.min(ECO_INCIDENT_RULES.ozeMax, ecoHeat(stock)) ? 'oze' : stock?.power?.type;
}
