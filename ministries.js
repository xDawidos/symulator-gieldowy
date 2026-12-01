// =================================================================================
// 0.19.1a A2: MINISTERSTWA — Infrastruktury (MI) oraz Obrony i Bezpieczeństwa (MOiB); 0.19.1b B3: Zdrowia (MZ) i Nauki (MN). Logika bez DOM.
// =================================================================================
// Ministerstwo przejmuje politykę, która wcześniej była ustawą (finansowanie infrastruktury) albo parametrem partii (udział obronny).
// Poziomy 0–4 i kwoty zostają te same, zmienia się tylko decydent: minister z partii rządzącej albo koalicjanta.
// Stan w society.ministries (zapis w całości): { infra, defense, health, science } z level, minister, lastChange, plan.

const MINISTRIES = {
    infra: { id: 'infra', name: 'Ministerstwo Infrastruktury', short: 'MI', icon: 'budownictwo', sectors: ['Budowlany', 'Transport i logistyka'],
        policy: 'Finansowanie infrastruktury', levels: ['Porzucenie', 'Łatanie dziur', 'Utrzymanie', 'Rozbudowa', 'Autostrady na wczoraj'], start: 2,
        program: { market: -1, libert: -1, state: 1, people: 1, tech: 1 }, // dawne ruchy `infrastructure` partii
        moveChance: 0.025 }, // na kwartał; tempo dawnej ustawy (1 zmiana ustaw na 4 kw., ok. 1 z 8 ruchów), żeby poziom został w ±0,3 od A0
    defense: { id: 'defense', name: 'Ministerstwo Obrony i Bezpieczeństwa', short: 'MOiB', icon: 'tarcza', sectors: ['Obronność'],
        policy: 'Wydatki na obronę', levels: ['minimalne', 'umiarkowane', 'standardowe', 'wysokie', 'bardzo wysokie'], shares: [0.015, 0.02, 0.025, 0.03, 0.035] },
    // 0.19.1b B3 (D4): poziom 2 = udział dawnych programów zdrowia i oświaty na starcie (pomiar B0: 4,0% dochodów każdy; 3,6%, żeby suma z rodzinami była w ±10%), pozostałe proporcjonalnie
    health: { id: 'health', name: 'Ministerstwo Zdrowia', short: 'MZ', icon: 'sektor-medycyna', sectors: ['Medycyna'], service: true,
        policy: 'Finansowanie zdrowia', levels: ['niedofinansowane', 'oszczędne', 'standardowe', 'wysokie', 'priorytet'], shares: [0.018, 0.027, 0.036, 0.045, 0.054], start: 2,
        program: { market: -1, libert: -1, state: 1, people: 1, social: 1, commie: 1 }, moveChance: 0.025, rule: () => society.health?.index < MINISTRY_RULES.healthTrigger ? `zdrowie ${formatNumberPl(society.health.index, 0)}` : null },
    science: { id: 'science', name: 'Ministerstwo Nauki', short: 'MN', icon: 'badania', sectors: ['Badania', 'Technologia'], service: true, noTakeover: true,
        policy: 'Finansowanie nauki', levels: ['niedofinansowane', 'oszczędne', 'standardowe', 'wysokie', 'priorytet'], shares: [0.018, 0.027, 0.036, 0.045, 0.054], start: 2,
        program: { market: -1, libert: -1, people: -1, tech: 1, social: 1, green: 1, state: 1 }, moveChance: 0.025, rule: () => society.shortage > MINISTRY_RULES.shortageTrigger ? `niedobór specjalistów ${formatNumberPl(society.shortage, 2)}` : null }
};
MINISTRIES.infra.rule = () => { const weak = INFRA_MODES.find(mode => getInfraCapacity(mode) < MINISTRY_RULES.capTrigger); return weak ? `przepustowość ${formatNumberPl(getInfraCapacity(weak), 2)}` : null; };
const SERVICE_IDS = ['health', 'science'];
const MINISTRY_IDS = Object.keys(MINISTRIES);
const POLICE_LEVELS = ['niedofinansowana', 'oszczędna', 'standardowa', 'wzmocniona', 'priorytet'];
const POLICE_FUNDING = [0.4, 0.7, 1, 1.3, 1.6]; // mnożnik dawnej kwoty; poziom 3 = dawne ×1,3 przy Bloku Państwowym
const POLICE_PROGRAM = { state: 1, people: 1, commie: 1, libert: -1, anarch: -1 };
// A10: z przydziału 15% to rezerwa (programy sektora, upaństwowienia), reszta idzie na bieżące wydatki; koszt dla skarbu jak przed A10.
const MINISTRY_BUDGET = { reserve: 0.15, maxAllocs: 4, deficitQuarters: 2, deficitCut: 0.10, programShare: 0.15, programQuarters: 8, programChance: 0.05, successBonus: 0.10, grant: [0.10, 0.20], debutWeight: 1.5, takeoverLock: 4 };
const NATIONALIZATION_RULES = { minProgram: 1.3, every: 8, chance: 0.03, target: 0.51, premium: [0.10, 0.20], health: -3, foreignShare: 0.20, antitrustStrict: 2, sectorShare: 0.5, max: 3, maxQ: 80 };
const MINISTRY_RULES = { capTrigger: 0.85, stateQuarters: 3, stateEvery: 4, planQuarters: 4, deficitCut: 2, policeCorruption: 60, policeMafiaStage: 2, shockLevels: 1, healthTrigger: 40, shortageTrigger: 1.1 };
const SERVICE_RECIPIENTS = { companies: 3, share: 0.1, revenue: 0.02 }; // spółka-odbiorca: najwyżej 10% wydatków i 2% swojego kwartalnego przychodu, reszta to placówki publiczne

function ensureMinistries() {
    if (typeof society !== 'object' || !society) return null;
    if (!society.ministries || typeof society.ministries !== 'object') society.ministries = {};
    const m = society.ministries;
    if (!m.infra) m.infra = { level: clampValue(Number(society.laws?.infrastructure ?? MINISTRIES.infra.start), 0, 4), plan: null }; // migracja v26: poziom ustawy
    if (society.laws) delete society.laws.infrastructure;
    if (!m.defense) m.defense = { level: getDefenseProgramLevel(), police: getPoliceProgramLevel() }; // migracja v26: defenseShare partii rządzącej → poziom
    for (const id of SERVICE_IDS) if (!m[id]) m[id] = { level: getServiceStartLevel(id) }; // migracja v27: udział programu
    for (const id of MINISTRY_IDS) if (!m[id].minister) appointMinister(id);
    if (!Array.isArray(m.infra.plan)) m.infra.plan = Array.from({ length: MINISTRY_RULES.planQuarters }, (_, i) => drawInfraPlanItem((Number(macro?.quarter) || 0) + 1 + i)).filter(Boolean);
    return m;
}
/** Poziom najbliższy udziałowi dawnego programu w dochodach (stary zapis); nowa gra: standardowe. */
function getServiceStartLevel(id) {
    const def = MINISTRIES[id], b = society.budget, spent = Number(b?.programs?.[id === 'health' ? 'health' : 'schools']) || 0;
    if (!(spent > 0 && b.revenue > 0)) return def.start;
    return def.shares.reduce((best, v, i) => Math.abs(v - spent / b.revenue) < Math.abs(def.shares[best] - spent / b.revenue) ? i : best, 0);
}
function getMinistry(id) { return ensureMinistries()?.[id] || null; }

// --- ministrowie ---
function appointMinister(id) {
    const party = typeof getLawMakingParty === 'function' ? getLawMakingParty(true) : 'market';
    society.ministries[id].minister = { name: `${getRandomElement(CLIENT_FIRST_NAMES)} ${getRandomElement(MINISTER_SURNAMES)}`, party };
    return society.ministries[id].minister;
}
const MINISTER_SURNAMES = ['Nowicka', 'Kmita', 'Żak', 'Bielak', 'Drozd', 'Sowa', 'Kalisz', 'Wrona', 'Lipa', 'Mazur', 'Gąsior', 'Zięba', 'Czapla', 'Ryś', 'Kostka', 'Maj'];

// --- poziomy według programu ---
/** Poziom obrony z programu rządu (dawne defenseShare partii; koalicja: średnia ważona). */
function getDefenseProgramLevel() {
    const share = typeof getRulingParty === 'function' ? Number(getRulingParty().defenseShare) : 0.02;
    return clampValue(Math.round(((share || 0.02) - MINISTRIES.defense.shares[0]) / 0.005), 0, 4);
}
function getPoliceProgramLevel() {
    const program = getProgramParties().reduce((sum, [id, w]) => sum + w * (POLICE_PROGRAM[id] || 0), 0);
    return 2 + (program >= 0.5 ? 1 : program <= -0.5 ? -1 : 0);
}
const isPoliceReinforced = () => (Number(oversight?.corruption) || 0) >= MINISTRY_RULES.policeCorruption || (typeof getMafiaStageIndex === 'function' && getMafiaStageIndex() >= MINISTRY_RULES.policeMafiaStage);
const getPoliceReason = () => (Number(oversight?.corruption) || 0) >= MINISTRY_RULES.policeCorruption ? `korupcja ${formatNumberPl(oversight.corruption, 0)}` : 'mafia';
function getPoliceFundingMult() { return POLICE_FUNDING[getMinistry('defense')?.police ?? 2]; }
/** Poziom obrony z czasowym podniesieniem po szoku geopolitycznym. */
function getDefenseLevel() {
    const d = getMinistry('defense');
    return Math.min(4, (d ? d.level : 1) + (typeof isDefenseBoosted === 'function' && isDefenseBoosted() ? MINISTRY_RULES.shockLevels : 0));
}

/** Zmiana poziomu polityki ministerstwa: wpis, reakcja rynku (impuls jak przy zapowiedzi ustawy). */
function setMinistryLevel(id, delta, why, key = 'level') {
    const m = getMinistry(id), from = m[key], to = clampValue(from + delta, 0, 4);
    if (to === from) return false;
    m[key] = to;
    m.lastChange = { q: macro.quarter, key, from, to, why, party: m.minister?.party || null };
    if (id === 'infra' && typeof applyLawPriceEffects === 'function') applyLawPriceEffects(MINISTRY_EFFECTS.infra[delta > 0 ? 1 : '-1']);
    const def = MINISTRIES[id], label = key === 'police' ? 'Finansowanie policji' : def.policy, levels = key === 'police' ? POLICE_LEVELS : def.levels;
    if (typeof logSociety === 'function') logSociety(`${def.name}: ${label.toLowerCase()} — ${levels[from]} → ${levels[to]} (${why}).`);
    return true;
}
const MINISTRY_EFFECTS = { infra: { 1: { 'Budowlany': 0.03, 'Transport i logistyka': 0.01 }, '-1': { 'Budowlany': -0.02, 'Transport i logistyka': -0.005 } } }; // dawne LAW_ANNOUNCEMENT_EFFECTS.infrastructure

const isLobbyHeld = (m, key, step) => step < 0 && macro.quarter < (m.lobbyUntil?.[key] ?? -1);
/** Reguła stanu (+1 na 3 kw., najwyżej raz na rok — +1 bez terminu dawało średni poziom 3,2), poza nią program partii z tempem dawnej ustawy. */
function processMinistryLevel(id) {
    const m = getMinistry(id), def = MINISTRIES[id], party = m.minister.party, why = def.rule();
    if (m.boostUntil != null && macro.quarter >= m.boostUntil) { // podniesienie z reguły stanu jest czasowe
        m.boostUntil = null;
        setMinistryLevel(id, -1, 'koniec programu naprawczego');
    } else if (why && m.level < 4 && !(macro.quarter - (m.lastStateQ ?? -99) < MINISTRY_RULES.stateEvery)) {
        m.lastStateQ = macro.quarter;
        m.boostUntil = macro.quarter + MINISTRY_RULES.stateQuarters;
        m.boostWhy = why;
        setMinistryLevel(id, 1, why);
    } else if (Math.random() < def.moveChance) { // partia bez programu wraca do poziomu startowego
        const step = def.program[party] || Math.sign(def.start - m.level);
        if (step && !isLobbyHeld(m, 'level', step)) setMinistryLevel(id, step, `program: ${RULING_PARTIES[party].name}`);
    }
}
/** Poziom w następnym kwartale, o ile wynika z reguły stanu (poufna informacja). */
function getServiceNextLevel(id) {
    const m = getMinistry(id);
    if (m.boostUntil != null && macro.quarter + 1 >= m.boostUntil) return Math.max(0, m.level - 1);
    return MINISTRIES[id].rule() && m.level < 4 && !(macro.quarter + 1 - (m.lastStateQ ?? -99) < MINISTRY_RULES.stateEvery) ? m.level + 1 : m.level;
}
/** Program rządu słowem (karty i ustawy). */
const getMinistryProgramWord = id => { const def = MINISTRIES[id], move = def.program[getMinistry(id).minister.party] || 0; return move > 0 ? 'w górę' : move < 0 ? 'w dół' : `do „${def.levels[def.start]}”`; };
/** Decyzje ministrów co kwartał: nowy minister po zmianie władzy, program partii, reguły stanu. */
function processMinistriesQuarterly() {
    const m = ensureMinistries();
    if (!m) return;
    getPoliticalMailState(); // zaległe maile z poprzedniego kwartału
    for (const id of MINISTRY_IDS) if (!isPartyInPower(m[id].minister.party)) appointMinister(id);
    processMinistryLevel('infra');
    processInfraPlan(m.infra);
    m.infra.lowSince = m.infra.level <= LIFE_RULES.infraLow ? m.infra.lowSince ?? macro.quarter : null; // 0.19.1b B4
    for (const id of SERVICE_IDS) processMinistryLevel(id); // 0.19.1b B3
    // MOiB: obrona i policja o krok w stronę programu rządu; korupcja albo mafia podnosi policję o 1
    const def = m.defense, step = Math.sign(getDefenseProgramLevel() - def.level), target = Math.min(4, getPoliceProgramLevel() + (isPoliceReinforced() ? 1 : 0)), pStep = Math.sign(target - def.police);
    if (step && !isLobbyHeld(def, 'level', step)) setMinistryLevel('defense', step, `program: ${RULING_PARTIES[def.minister.party].name}`);
    processMinistryInitiatives(); // A10
    if (pStep && !isLobbyHeld(def, 'police', pStep)) setMinistryLevel('defense', pStep, isPoliceReinforced() && pStep > 0 ? getPoliceReason() : 'program rządu', 'police');
}

// --- plan inwestycji MI na 4 kwartały ---
/** Losowanie pozycji planu na kwartał q: ta sama szansa co dawne ogłoszenie (poziom, połowa przy deficycie). */
function drawInfraPlanItem(q) {
    const chance = INFRA_LEVELS[society.ministries.infra.level].chance / 4 * ((Number(society.budget?.deficitQuarters) || 0) > 0 ? 0.5 : 1);
    if (Math.random() >= chance) return null;
    const type = pickInfraType();
    return type ? { q, type } : null;
}
function processInfraPlan(inf) {
    const due = inf.plan.filter(p => p.q <= macro.quarter);
    inf.plan = inf.plan.filter(p => p.q > macro.quarter);
    for (const item of due) { const p = item.link ? announceInfraProject(item.type, 'plan Ministerstwa Infrastruktury', item.link) : announceInfraProject(getInfraOpenTypes().includes(item.type) ? item.type : pickInfraType(), 'plan Ministerstwa Infrastruktury'); if (p && item.suggested) markSuggestedProject(p); } // 0.19.2a C2: odcinki między miastami
    const next = drawInfraPlanItem(macro.quarter + MINISTRY_RULES.planQuarters);
    if (next) inf.plan.push(next);
    if ((Number(society.budget?.deficitQuarters) || 0) === MINISTRY_RULES.deficitCut && inf.plan.length) {
        const cut = inf.plan.pop();
        logSociety(`Ministerstwo Infrastruktury: deficyt budżetu, z planu wypada ${INFRA_TYPES[cut.type].name}.`);
    }
}

/** Plan zamówień MOiB: 3 największe zamówienia kwartału. */
function getDefenseOrderPlan() {
    return Object.entries(society?.defense?.orders || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([symbol, amount]) => ({ symbol, amount }));
}

// ---------------------------------------------------------------------------------
// A10: własny budżet, upaństwowienie spółek strategicznych, program finansowania sektora
// ---------------------------------------------------------------------------------
/** Rozliczenie kwartału: przydział (po cięciu przy deficycie), wydatki, saldo do 4 przydziałów; nadwyżka wraca do skarbu. Zwraca kwotę obciążającą budżet. nominal: przydział bez przycięcia do skarbu (limit rezerwy, 0.19.1c S2). */
function settleMinistryBudget(id, amount, nominal = amount) {
    const m = getMinistry(id), R = MINISTRY_BUDGET, cut = (Number(society.budget?.deficitQuarters) || 0) >= R.deficitQuarters, alloc = Math.max(0, amount) * (cut ? 1 - R.deficitCut : 1);
    const b = m.budget || (m.budget = { balance: 0 }), carried = Number(b.balance) || 0, program = payMinistryProgram(m, alloc, carried + alloc * R.reserve);
    const spent = alloc * (1 - R.reserve) + program, limit = R.maxAllocs * Math.max(0, nominal) * (cut ? 1 - R.deficitCut : 1), raw = carried + alloc - spent, balance = Math.min(limit, Math.max(0, raw)), surplus = Math.max(0, raw - limit);
    m.budget = { alloc, spent, carried, balance, cut, surplus };
    governmentTreasury += surplus - alloc;
    return alloc;
}
/** B3: zdrowie i nauka płacą z dochodów według poziomu, najwyżej tyle, ile jest w skarbie (skarb nie schodzi przez nie poniżej zera). Zwraca wydatek ponad poziom startowy (tylko on wchodzi do salda budżetu: dawne programy też były poza saldem). */
function settleServiceMinistries(revenue) {
    let extra = 0;
    for (const id of SERVICE_IDS) {
        const m = getMinistry(id), def = MINISTRIES[id], rev = Math.max(0, revenue), base = rev * def.shares[def.start];
        const nominal = rev * def.shares[m.level], alloc = settleMinistryBudget(id, Math.min(nominal, Math.max(0, governmentTreasury)), nominal);
        m.funding = base > 0 ? alloc / base : 1;
        society.budget[`${id}Spending`] = alloc;
        payServiceRecipients(id, alloc * (1 - MINISTRY_BUDGET.reserve));
        extra += nominal * (m.budget.cut ? 1 - MINISTRY_BUDGET.deficitCut : 1) - base; // 0.19.1c S2: pusty skarb nie poprawia salda
    }
    return extra;
}
/** Odbiorcy wydatków: spółki (SZK; uczelnie) i placówki publiczne. Suma = wydatki bez programu sektora. */
function payServiceRecipients(id, spent) {
    const R = SERVICE_RECIPIENTS, companies = (id === 'health' ? [getClinicalHospital()].filter(Boolean) : getUniversities().filter(x => !x.assetType)).slice(0, R.companies), list = [];
    let left = spent;
    for (const stock of companies) {
        const revenue = Number(stock.fundamentals?.history?.at(-1)?.revenue) || 0, amount = Math.round(Math.max(0, Math.min(spent * R.share, revenue * R.revenue)));
        if (!(amount > 0)) continue;
        adjustCompanyCash(stock, amount);
        adjustBalanceSheet(stock, { assets: amount, retainedEarnings: amount });
        recordPayment('external:skarb-panstwa', stock, amount, `${MINISTRIES[id].name}: finansowanie`);
        list.push({ symbol: stock.symbol, amount });
        left -= amount;
    }
    if (id === 'health' && typeof payHealthReitRent === 'function') for (const r of payHealthReitRent(left)) { left -= r.amount; list.push(r); } // 0.19.2b G5: placówki publiczne płacą najem szpitali REIT-om
    society.ministries[id].recipients = [...list, { symbol: null, amount: left }];
}
function payMinistryProgram(m, alloc, available) {
    const p = m.program;
    if (!p) return 0;
    if (macro.quarter >= p.until) { m.program = null; return -(Number(p.fund) || 0); } // niewydana pula wraca do salda
    p.cost = Math.min(available, alloc * MINISTRY_BUDGET.programShare);
    p.fund = (Number(p.fund) || 0) + p.cost; // pula dotacji programu
    return p.cost;
}
/** Wydatek z salda ministerstwa, resztę dopłaca skarb. Zwraca kwotę zapłaconą przez skarb. */
function payFromMinistry(id, amount) {
    const b = getMinistry(id).budget || (getMinistry(id).budget = { balance: 0 }), own = Math.min(amount, Number(b.balance) || 0);
    b.balance -= own; b.spent = (Number(b.spent) || 0) + own;
    governmentTreasury -= amount - own;
    return amount - own;
}

// --- program finansowania sektora ---
const getMinistryPrograms = () => typeof society === 'object' && society?.ministries ? MINISTRY_IDS.map(id => society.ministries[id]?.program ? { id, ...society.ministries[id].program } : null).filter(Boolean) : [];
const getSectorProgram = sector => getMinistryPrograms().find(p => p.sector === sector) || null;
const getProgramSuccessBonus = startup => getSectorProgram(getMainSector(startup)) ? MINISTRY_BUDGET.successBonus : 0;
function maybeStartMinistryProgram(id) {
    const m = getMinistry(id), R = MINISTRY_BUDGET;
    if (m.program || !(m.budget?.balance >= m.budget?.alloc * R.programShare) || Math.random() >= R.programChance) return null;
    const sector = getRandomElement(MINISTRIES[id].sectors);
    m.program = { sector, start: macro.quarter, until: macro.quarter + R.programQuarters, cost: 0, fund: 0 };
    logSociety(`${MINISTRIES[id].name}: program finansowania nowych spółek, sektor ${sector}, do ${formatQuarterDate(m.program.until)}.`);
    return m.program;
}
/** Pula sektorów nowych startupów: sektor z programem i sektory nauki (indeks ≥ 60) 1,5 × częściej; sektor spoza listy dostaje wagę 1,5 z programu, 1 z nauki. */
function getStartupSectorPool(base) {
    const programs = [...new Set(getMinistryPrograms().map(p => p.sector))], science = isScienceStrong() ? INDEX_RULES.science.sectors.filter(s => !programs.includes(s)) : []; // 0.19.1b B2: nauka ≥ 60
    const boosted = [...programs, ...science];
    if (!boosted.length) return base;
    const k = MINISTRY_BUDGET.debutWeight * 2;
    return [...base.flatMap(s => boosted.includes(s[0]) ? [] : [s, s]), ...boosted.flatMap(sector => { const known = base.find(s => s[0] === sector); return Array(known || programs.includes(sector) ? k : 2).fill(known || [sector]); })];
}
/** Dotacja 10–20% rundy dla nowego startupu z sektora programu: cel zbiórki spada, wycena debiutu zostaje. */
function grantStartup(startup) {
    const p = getSectorProgram(getMainSector(startup)), prog = p ? getMinistry(p.id).program : null;
    if (!prog) return 0;
    const amount = Math.min(prog.fund || 0, startup.fundingGoal * getRandomInRange(...MINISTRY_BUDGET.grant));
    if (!(amount >= startup.fundingGoal * 0.01)) return 0;
    prog.fund -= amount;
    startup.grant = { by: p.id, pct: amount / startup.fundingGoal };
    startup.ipoPriceBonus = (Number(startup.ipoPriceBonus) || 0) + amount;
    startup.fundingGoal = Math.round(startup.fundingGoal - amount);
    return amount;
}

// --- upaństwowienie ---
/** Powód strategiczny: największa w podsektorze, zagrożenie kapitałem obcym albo upadłością. */
function getStrategicReason(stock) {
    const key = x => getMainSubsector(x) || getMainSector(x), cap = x => x.price * x.totalShares;
    if ((Number(stock.financialHealth) || 0) <= NATIONALIZATION_RULES.health) return 'grozi jej upadłość';
    const foreign = typeof getForeignBots === 'function' ? getForeignBots().reduce((t, b) => t + (Number(b.portfolio?.[stock.symbol]?.shares) || 0), 0) : 0;
    if (foreign >= stock.totalShares * NATIONALIZATION_RULES.foreignShare) return 'przejęcie przez kapitał zagraniczny';
    return stocks.some(x => x !== stock && !x.assetType && !x.isBankrupt && key(x) === key(stock) && getMainSector(x) === getMainSector(stock) && cap(x) > cap(stock)) ? null : 'największa w podsektorze';
}
/** Ustawa antymonopolowa „surowa” blokuje, gdy po wezwaniu państwo miałoby ponad 50% sektora (kapitalizacja). */
function isNationalizationBlocked(stock) {
    if (Number(society.laws?.antitrust) !== NATIONALIZATION_RULES.antitrustStrict) return false;
    let all = 0, state = 0;
    for (const x of stocks) {
        if (x.assetType || x.isBankrupt || getMainSector(x) !== getMainSector(stock)) continue;
        const c = x.price * x.totalShares; all += c;
        if (x === stock || (Number(x.stateOwnershipPct) || 0) >= 0.5) state += c;
    }
    return all > 0 && state / all > NATIONALIZATION_RULES.sectorShare;
}
function getNationalizationTargets(id) {
    const R = NATIONALIZATION_RULES;
    return stocks.filter(s => !s.assetType && !s.isBankrupt && !s.isSubsidiaryOf && !s.tender && !s.mergerProcess && !s.spinoff && !s.isBankStock && MINISTRIES[id].sectors.includes(getMainSector(s))
        && (Number(s.stateOwnershipPct) || 0) < R.target && getStrategicReason(s) && !isNationalizationBlocked(s));
}
function maybeNationalize(id) {
    const m = getMinistry(id), R = NATIONALIZATION_RULES;
    if (MINISTRIES[id].noTakeover) return null;
    if (getRulingParty().nationalization < R.minProgram || macro.quarter - (m.lastNationalization?.q ?? -99) < R.every || Math.random() >= R.chance) return null;
    if ((society.nationalizationLog || []).filter(q => macro.quarter - q < R.maxQ).length >= R.max) return null; // najwyżej 3 na 20 lat (bramka)
    const open = stocks.reduce((t, s) => t + (s.tender?.buyerKind === 'state' && !s.isBankrupt ? s.tender.left * s.tender.price : 0), 0); // 0.19.1c S1: trwające wezwania państwa
    const list = getNationalizationTargets(id).filter(s => open + (R.target - (Number(s.stateOwnershipPct) || 0)) * s.totalShares * s.price * (1 + R.premium[1]) <= Math.max(0, governmentTreasury) * 0.5);
    return list.length ? startNationalization(id, getRandomElement(list)) : null;
}
/** Wezwanie Skarbu Państwa do 51%: mechanizm wezwania z grup kapitałowych (stock.tender), płaci ministerstwo, resztę skarb. */
function startNationalization(id, stock) {
    const m = getMinistry(id), R = NATIONALIZATION_RULES, premium = getRandomInRange(...R.premium), price = stock.price * (1 + premium), reason = getStrategicReason(stock) || 'strategiczna';
    const start = Number(stock.stateOwnershipPct) || 0, left = Math.ceil((R.target - start) * stock.totalShares);
    const held = (playerPortfolio[stock.symbol]?.shares || 0) + (playerWallet?.portfolio?.[stock.symbol]?.shares || 0), reserved = Math.min(left, held, Math.ceil(left * held / (stock.totalShares * (1 - start)))); // część proporcjonalna gracza
    stock.tender = { buyerKind: 'state', buyerId: 'state', buyerName: 'Skarb Państwa', ministry: id, price, premium, reason, from: stock.symbol, until: getSubQuarter() + SUB_TENDER_QUARTERS, accepted: 0, left, reserved, start };
    m.lastNationalization = { q: macro.quarter, symbol: stock.symbol, reason, premium, price };
    m.nationalizations = (m.nationalizations || 0) + 1;
    society.nationalizationLog = [...(society.nationalizationLog || []), macro.quarter].slice(-R.max);
    logPolitics(`${MINISTRIES[id].name} ogłasza wezwanie Skarbu Państwa na ${stock.name} po ${formatZl(price)} (premia ${formatNumberPl(premium * 100, 0)}%, powód: ${reason}). Cel: 51% akcji.`, { mail: false });
    applyPriceEffect(stock.symbol, premium * 0.8, 'positive', 'company');
    runStateTenderRound(stock);
    if (held > 0) politicalMail({ sender: CORPORATION_SENDER, subject: `Wezwanie Skarbu Państwa: ${stock.name}`, body: `${MINISTRIES[id].name} wzywa do sprzedaży akcji ${stock.name} po ${formatZl(price)} (kurs ${formatZl(stock.price)}). Powód: ${reason}. Cel to 51% akcji. Wezwanie trwa do końca: ${formatQuarterDate(stock.tender.until)}.`, untilQ: stock.tender.until, importance: 3, symbol: stock.symbol, pinned: true, action: { type: 'tender', symbol: stock.symbol } }, true);
    return stock.tender;
}
/** Runda wezwania państwa: boty, banki, ETF-y i drobni akcjonariusze (wolny obrót). Na początku i na końcu wezwania. */
function runStateTenderRound(stock) {
    const t = stock.tender;
    runTenderForBots(stock);
    const free = buyForState(stock, getAvailableShares(stock) * getRandomInRange(...SUB_TENDER_BOT_ACCEPT));
    if (!(free > 0)) return;
    giveHolderShares({ kind: 'state', entity: null }, stock, free, t.price);
    t.accepted += free;
    recordPayment('external:skarb-panstwa', 'external:inwestorzy', free * t.price, `Wezwanie ${stock.symbol}`);
}
/** Koniec wezwania: niewykorzystana część gracza wraca do puli, druga runda, wpis z wynikiem. */
function endStateTender(stock) {
    stock.tender.reserved = 0;
    if (stock.tender.left > 0) runStateTenderRound(stock);
    const pct = Number(stock.stateOwnershipPct) || 0;
    politicsStats.tenders.push(+pct.toFixed(3));
    logPolitics(`Koniec wezwania na ${stock.name}: Skarb Państwa ma ${formatNumberPl(pct * 100, 1)}% akcji.`, { mail: false });
}
/** Zakup państwa w wezwaniu: najwyżej do 51% i za saldo ministerstwa z dodatnim skarbem (0.19.1c S1), boty bez części zarezerwowanej dla gracza. Zwraca liczbę akcji. */
function buyForState(child, n, player = false) {
    const t = child.tender, money = (Number(getMinistry(t.ministry).budget?.balance) || 0) + Math.max(0, governmentTreasury);
    const count = Math.max(0, Math.min(Math.floor(n), t.left - (player ? 0 : t.reserved || 0), Math.floor(money / t.price + 1e-9)));
    if (count > 0) { t.left -= count; if (player) t.reserved = Math.max(0, (t.reserved || 0) - count); payFromMinistry(t.ministry, count * t.price); }
    return count;
}
function processMinistryInitiatives() {
    for (const id of MINISTRY_IDS) { maybeStartMinistryProgram(id); maybeNationalize(id); }
}

// ---------------------------------------------------------------------------------
// 0.19.1b B2: indeksy zdrowia i nauki (0–100) — sumy źródeł, każde źródło wygładzone; skutki liczone od wartości startowej
// ---------------------------------------------------------------------------------
const INDEX_RULES = {
    keep: 0.75, // co kwartał źródło przechodzi 25% drogi do wartości docelowej
    health: { ministry: 26, goods: 24, hospital: 7, hospitals: 2, pollution: 0.5, pollutionStart: 8, population: 0.00001, productivity: 0.0004, productivityMax: 0.01, demand: 0.0008, demandMax: 0.02 },
    science: { ministry: 24, university: 5, universityMax: 15, education: 0.3, tech: 2, techMax: 10, supply: 0.002, supplyMax: 0.1, research: 0.003, researchMax: 0.1, startupFrom: 60, startup: 0.001, startupMax: 0.04, sectors: ['Badania', 'Technologia', 'Medycyna'] },
    spinoff: { every: 4, chance: 0.10, log: 8 }
};
const HEALTH_GOODS = ['drugs', 'med_equipment'];
/** Uczelnie: Kampus Technologiczny i spółki z sektora Badania (także instytuty, np. Uniwersytet Nadmorski); spin-off nie jest uczelnią. */
const getUniversities = () => stocks.filter(x => (!x.assetType || x.assetType === 'ResearchInstitute') && !x.isBankrupt && !x.spinoffOf && (x.superproject === 'techcampus' || getMainSector(x) === 'Badania'));
const getClinicalHospital = () => stocks.find(x => x.superproject === 'hospital' && !x.isBankrupt) || null;
const getHospitalCount = () => INDEX_RULES.health.hospitals + (getClinicalHospital() ? 1 : 0);
/** Finansowanie wobec poziomu startowego (1 = start). */
function getServiceFunding(id) {
    const m = getMinistry(id), def = MINISTRIES[id];
    return society[id] && Number.isFinite(m?.funding) ? m.funding : def.shares[m?.level ?? def.start] / def.shares[def.start];
}
function getHealthTargets() {
    const R = INDEX_RULES.health, home = typeof getStartCountry === 'function' ? getStartCountry() : 'PL';
    const goods = HEALTH_GOODS.map(id => typeof getChainGoodView === 'function' ? getChainGoodView(id, home)?.b : null).filter(Number.isFinite);
    const b = goods.length ? goods.reduce((t, v) => t + clampValue(v, 0, 1), 0) / goods.length : 1;
    return { ministry: R.ministry * getServiceFunding('health'), goods: R.goods * b, hospitals: R.hospital * getHospitalCount(), pollution: Math.min(0, -R.pollutionStart - R.pollution * ((Number(society.energy?.pollution) || POLLUTION_RULES.start) - POLLUTION_RULES.start)) };
}
function getScienceTargets() {
    const R = INDEX_RULES.science, techs = stocks.reduce((sum, x) => sum + Object.values(x.research?.completedInvestments || {}).reduce((a, v) => a + (Number(v) || 0), 0), 0);
    return { ministry: R.ministry * getServiceFunding('science'), universities: Math.min(R.universityMax, R.university * getUniversities().length), education: R.education * (Number(society.education) || 0), tech: Math.min(R.techMax, techs / Math.max(1, stocks.length) * R.tech) };
}
/** Krok indeksu; pierwszy ustala wartość startową (skutki od zera, także w starym zapisie). */
function stepPublicIndex(id, targets) {
    const old = society[id]?.parts, parts = {};
    for (const key of Object.keys(targets)) parts[key] = +(old && Number.isFinite(old[key]) ? old[key] * INDEX_RULES.keep + targets[key] * (1 - INDEX_RULES.keep) : targets[key]).toFixed(3);
    const index = +clampValue(Object.values(parts).reduce((a, v) => a + v, 0), 0, 100).toFixed(2);
    society[id] = { index, start: society[id]?.start ?? index, parts };
    return society[id];
}
function ensurePublicIndices() {
    if (!society.health) stepPublicIndex('health', getHealthTargets());
    if (!society.science) stepPublicIndex('science', getScienceTargets());
}
function processPublicIndices() {
    stepPublicIndex('health', getHealthTargets());
    stepPublicIndex('science', getScienceTargets());
    society.population = Math.round(society.population * (1 + getHealthPopulationAdj()));
    processSpinoffs();
}
const getIndexDelta = id => { const x = typeof society === 'object' ? society?.[id] : null; return x ? x.index - x.start : 0; };
const getHealthPopulationAdj = () => getIndexDelta('health') * INDEX_RULES.health.population;
/** Wydajność pracy: ±1% kosztu pracy. */
const getHealthProductivity = () => clampValue(getIndexDelta('health') * INDEX_RULES.health.productivity, -INDEX_RULES.health.productivityMax, INDEX_RULES.health.productivityMax);
/** Popyt Medycyny: gorsze zdrowie = więcej leczenia. */
const getHealthDemandAdj = () => clampValue(-getIndexDelta('health') * INDEX_RULES.health.demand, -INDEX_RULES.health.demandMax, INDEX_RULES.health.demandMax);
const getScienceSupplyFactor = () => 1 + clampValue(getIndexDelta('science') * INDEX_RULES.science.supply, -INDEX_RULES.science.supplyMax, INDEX_RULES.science.supplyMax);
const getScienceResearchFactor = () => 1 + clampValue(getIndexDelta('science') * INDEX_RULES.science.research, -INDEX_RULES.science.researchMax, INDEX_RULES.science.researchMax);
const isScienceStrong = () => (society?.science?.index || 0) >= INDEX_RULES.science.startupFrom;
/** Szansa sukcesu startupów: +0,1 pp na punkt ponad 60, najwyżej +4 pp. */
const getScienceStartupBonus = () => clampValue(((society?.science?.index || 0) - INDEX_RULES.science.startupFrom) * INDEX_RULES.science.startup, 0, INDEX_RULES.science.startupMax);
/** Raz w roku każda uczelnia z szansą 10% zakłada startup ze swojego sektora („z uczelni”). */
function processSpinoffs() {
    const R = INDEX_RULES.spinoff;
    if (macro.quarter % R.every !== 0) return;
    for (const uni of getUniversities()) {
        if (Math.random() >= R.chance * (typeof getSciGroupSpinoffFactor === 'function' ? getSciGroupSpinoffFactor(uni) : 1)) continue; // 0.19.2c D8: Grupa Naukowa ×1,5
        const sector = getMainSector(uni), startup = generateNewStartup(sector, true);
        startup.spinoffOf = uni.symbol;
        grantStartup(startup);
        stocks.push(startup);
        society.spinoffs = [{ symbol: startup.symbol, name: startup.name, uni: uni.symbol, uniName: uni.name, sector, q: macro.quarter }, ...(society.spinoffs || [])].slice(0, R.log);
        society.stats = { ...(society.stats || {}), uniSpinoffs: (Number(society.stats?.uniSpinoffs) || 0) + 1 }; // stats.spinoffs liczy wydzielenia spółek
        logSociety(`${uni.name}: spin-off uczelni ${startup.name} (${sector}) szuka finansowania w Inkubatorze.`, 'market');
    }
}

// ---------------------------------------------------------------------------------
// A5: lobbing gracza (cel: ustawa albo polityka sektorowa, poziom ministerstwa, pozycja planu MI)
// ---------------------------------------------------------------------------------
const LOBBY_RULES = { cost: 0.001, minCost: 5000, // minimum: w małym funduszu 0,1% aktywów to 10 PLN
     quarters: [1, 4], holdQ: 8, base: 0.15, program: 0.10, favor: 0.10, min: 0.05, max: 0.45, suspicion: 2, limit: 1, limitNepotism: 2 };
function getLobbyState() {
    if (!playerProfile) return { campaigns: [] };
    if (!playerProfile.lobby || !Array.isArray(playerProfile.lobby.campaigns)) playerProfile.lobby = { campaigns: [], next: 1 };
    return playerProfile.lobby;
}
const getLobbyLimit = () => getSkillLevel('nepotism') >= 2 ? LOBBY_RULES.limitNepotism : LOBBY_RULES.limit;
const getLobbyCost = () => Math.max(LOBBY_RULES.minCost, Math.round(getFundAssets() * LOBBY_RULES.cost));
/** Zgodność celu z programem rządu: 1 zgodny, −1 sprzeczny, 0 obojętny. */
function getLobbyProgramFit(target) {
    if (target.kind === 'law') return Math.sign(getProgramParties().reduce((sum, [id, w]) => {
        const move = PARTY_PROGRAMS[id].moves.find(([law]) => law === target.law);
        const dir = !move ? 0 : move[2] === 'set' ? Math.sign(move[1] - (Number(society.laws[target.law]) || 0)) : Math.sign(move[1]);
        return sum + w * dir * target.dir;
    }, 0));
    if (target.kind === 'ministry' && target.key === 'police') return Math.sign(getPoliceProgramLevel() - getMinistry('defense').police);
    if (target.kind === 'ministry') return target.ministry !== 'defense' ? Math.sign(getProgramParties().reduce((s, [id, w]) => s + w * (MINISTRIES[target.ministry].program[id] || 0), 0)) : Math.sign(getDefenseProgramLevel() - getMinistry('defense').level);
    return 0;
}
/** Szansa powodzenia na kwartał z rozbiciem (suma = razem po przycięciu 5–45%). */
function getLobbyChance(target) {
    const R = LOBBY_RULES, program = getLobbyProgramFit(target) * R.program, favor = (typeof getPoliticalFavor === 'function' ? getPoliticalFavor() : 0) * R.favor;
    return { base: R.base, program, favor, total: Math.round(clampValue(R.base + program + favor, R.min, R.max) * 1000) / 1000 };
}
function isLobbyTargetValid(target) {
    if (target.kind === 'law') { const law = SOCIAL_LAWS[target.law], to = (Number(society.laws[target.law]) || 0) + target.dir; return Boolean(law) && Math.abs(target.dir) === 1 && to >= 0 && to < law.levels.length; }
    if (target.kind === 'ministry') return Boolean(MINISTRIES[target.ministry]) && getMinistry(target.ministry)[target.key || 'level'] < 4;
    if (target.kind === 'plan') return getMinistry('infra').plan.some(p => p.type === target.type);
    return false;
}
function describeLobbyTarget(t) {
    if (t.kind === 'law') return `${SOCIAL_LAWS[t.law].name}: ${SOCIAL_LAWS[t.law].sectorPolicy ? (t.dir > 0 ? 'włączyć' : 'wyłączyć') : t.dir > 0 ? 'wyżej' : 'niżej'}`;
    if (t.kind === 'ministry' && t.key === 'police') return `${MINISTRIES.defense.name}: policja +1`;
    if (t.kind === 'ministry') return `${MINISTRIES[t.ministry].name}: ${MINISTRIES[t.ministry].policy.toLowerCase()} +1`;
    return `Plan inwestycji: ${INFRA_TYPES[t.type].name} wcześniej`;
}
function canStartLobby(target, quarters = 4) {
    const st = getLobbyState(), cost = getLobbyCost();
    if (!playerFund) return { ok: false, cost, reason: 'Brak funduszu.' };
    if (st.campaigns.length >= getLobbyLimit()) return { ok: false, cost, reason: `Kampanie lobbingu: ${st.campaigns.length} z ${getLobbyLimit()}.` };
    if (!isLobbyTargetValid(target)) return { ok: false, cost, reason: 'Tego celu nie da się już zmienić.' };
    if (st.campaigns.some(c => JSON.stringify(c.target) === JSON.stringify(target))) return { ok: false, cost, reason: 'Ta kampania już trwa.' };
    if (!(quarters >= LOBBY_RULES.quarters[0] && quarters <= LOBBY_RULES.quarters[1])) return { ok: false, cost, reason: 'Kampania trwa 1–4 kwartały.' };
    if (playerCash < cost) return { ok: false, cost, reason: 'Za mało gotówki funduszu.' };
    return { ok: true, cost };
}
function startLobby(target, quarters = 4) {
    const check = canStartLobby(target, quarters);
    if (!check.ok) { showToast(check.reason, 'warning'); return null; }
    const st = getLobbyState(), c = { id: st.next = (st.next || 0) + 1, target: { ...target }, quarters, left: quarters, start: macro.quarter, log: [], paid: 0 };
    st.campaigns.push(c);
    if (typeof unlockAcademyEntry === 'function') unlockAcademyEntry('lobbing');
    payLobbyQuarter(c);
    logEvent(`Fundusz zaczyna kampanię lobbingu (${describeLobbyTarget(target)}, ${quarters} kw.).`, 'review');
    return c;
}
function payLobbyQuarter(c) {
    const cost = getLobbyCost();
    if (playerCash < cost) return false;
    playerCash -= cost; c.paid += cost;
    recordPayment('player-fund', 'external:lobbing', cost, `Lobbing: ${describeLobbyTarget(c.target)}`);
    getRecord('player').suspicion += LOBBY_RULES.suspicion;
    return true;
}
/** „Zakończ” nie zwraca zapłaconych kwartałów. */
function stopLobby(id) { const st = getLobbyState(); st.campaigns = st.campaigns.filter(c => c.id !== id); }
function applyLobbySuccess(target, by) {
    if (target.kind === 'law') society.lobbyBoosts = [...(society.lobbyBoosts || []), { law: target.law, dir: target.dir, by }];
    else if (target.kind === 'ministry') {
        const m = getMinistry(target.ministry), key = target.key || 'level';
        if (setMinistryLevel(target.ministry, 1, 'lobbing', key)) m.lobbyUntil = { ...m.lobbyUntil, [key]: macro.quarter + LOBBY_RULES.holdQ }; // program rządu nie cofa poziomu przez 8 kw.
    }
    else { const plan = getMinistry('infra').plan, item = plan.find(p => p.type === target.type); if (item) { plan.splice(plan.indexOf(item), 1); item.q = macro.quarter + 1; plan.unshift(item); } }
}
function processLobbyQuarterly() {
    processBotLobbyQuarterly(); // A14
    const st = getLobbyState();
    for (const c of [...st.campaigns]) {
        const valid = isLobbyTargetValid(c.target), won = valid && Math.random() < getLobbyChance(c.target).total;
        c.left--; c.log.push(won);
        if (won) applyLobbySuccess(c.target, 'player');
        if (won || !valid || c.left <= 0 || !payLobbyQuarter(c)) {
            stopLobby(c.id);
            logEvent(won ? `Lobbing: rząd zajmie się sprawą (${describeLobbyTarget(c.target)}).` : `Kampania lobbingu zakończona bez skutku (${describeLobbyTarget(c.target)}).`, 'review');
        }
    }
}

// ---------------------------------------------------------------------------------
// A14: lobbing botów — duże spółki (górne 10% kapitalizacji), 1 kampania na sektor; obniża filar G
// ---------------------------------------------------------------------------------
const BOT_LOBBY_RULES = { top: 0.10, start: 0.04, quarters: 4, win: 0.15, sponsor: 0.25, g: 5, sponsorG: 10, reveal: 0.10, revealG: 15, revealQ: 4, drop: [0.03, 0.06] };
const isBotLobbyActive = stock => Boolean(stock?.lobby && stock.lobby.until > macro.quarter);
function getLobbyGCut(stock) { return isBotLobbyActive(stock) ? BOT_LOBBY_RULES.g + (stock.lobby.sponsor ? BOT_LOBBY_RULES.sponsorG : 0) : 0; }
/** Kto z botów lobbuje za ustawą (karta ustawy). */
function getBotLobbyists(law) { return stocks.filter(s => isBotLobbyActive(s) && s.lobby.law === law).map(s => ({ symbol: s.symbol, name: s.name, dir: s.lobby.dir })); }
/** Polityki korzystne dla spółki: włączyć te, które podnoszą marżę, wyłączyć te, które ją obniżają. */
function getBotLobbyTargets(stock) {
    const main = getMainSector(stock), sub = getMainSubsector(stock), out = [];
    for (const id of SECTOR_POLICY_IDS) {
        const pp = SECTOR_POLICIES[id].effects[sub] ?? SECTOR_POLICIES[id].effects[main], on = Number(society.laws[id]) > 0;
        if (pp > 0 && !on) out.push({ law: id, dir: 1 });
        if (pp < 0 && on) out.push({ law: id, dir: -1 });
    }
    return out;
}
function processBotLobbyQuarterly() {
    const R = BOT_LOBBY_RULES, q = macro.quarter, list = stocks.filter(s => !s.assetType && !s.isBankrupt), busy = new Set();
    for (const s of list) {
        if (!s.lobby) continue;
        if (!isBotLobbyActive(s)) { s.lobby = null; continue; }
        const won = Math.random() < R.win;
        if (won) applyLobbySuccess({ kind: 'law', law: s.lobby.law, dir: s.lobby.dir }, s.symbol);
        if (Math.random() < R.reveal) revealBotLobby(s);
        else if (won) s.lobby = null;
        else busy.add(getMainSector(s));
    }
    const caps = list.map(s => s.price * s.totalShares).sort((a, b) => b - a), min = caps[Math.max(0, Math.floor(caps.length * R.top) - 1)] || Infinity;
    for (const s of list) {
        if (s.lobby || s.price * s.totalShares < min || busy.has(getMainSector(s)) || hasCeoTrait(s, 'etyk') || (typeof canFundControlAgm === 'function' && canFundControlAgm(s))) continue;
        const targets = getBotLobbyTargets(s);
        if (!targets.length || Math.random() >= R.start) continue;
        s.lobby = { ...getRandomElement(targets), q, until: q + R.quarters, sponsor: macro.election?.campaign && Math.random() < R.sponsor ? macro.election.ruling : null };
        busy.add(getMainSector(s));
    }
}
/** Dziennikarze ujawniają kampanię: kurs −3–6%, G −15 na 4 kw. */
function revealBotLobby(stock) {
    const R = BOT_LOBBY_RULES, law = SOCIAL_LAWS[stock.lobby.law].name;
    stock.lobby = null;
    addEsgHit(stock, 'g', R.revealG, R.revealQ, 'ujawniony lobbing');
    applyPriceEffect(stock.symbol, -getRandomInRange(...R.drop), 'negative', 'company');
    logPolitics(`FLESZ ujawnia lobbing: ${stock.name} zabiegała w rządzie o zmianę (${law}).`, { mail: false });
}

// ---------------------------------------------------------------------------------
// A6: nepotyzm 2–4 (stan: playerProfile.nepotism)
// ---------------------------------------------------------------------------------
const NEPOTISM_INFO_RISK = 0.02, NEPOTISM_INVEST_RISK = 0.06, NEPOTISM_BID_BONUS = 1.1;
const NEPOTISM_RULES = { yearQ: 4, saleMax: 0.03, discount: 0.02, consent: { 1: 0.6, 0: 0.3, '-1': 0.1 }, saleRisk: 0.04, favorRisk: 0.7, suspicion: 20, trust: 5 };
function getNepotismState() { return playerProfile ? (playerProfile.nepotism = playerProfile.nepotism || {}) : {}; }
const getNepotismConsent = () => NEPOTISM_RULES.consent[getPoliticalFavor()] ?? NEPOTISM_RULES.consent[0];
const getNepotismRisk = base => base * (getPoliticalFavor() > 0 ? NEPOTISM_RULES.favorRisk : 1);
/** Najwięcej akcji w sugestii sprzedaży: 3% spółki i pakiet Skarbu Państwa. */
function getStateSaleLimit(stock) { return stock?.isStateOwned ? Math.floor(stock.totalShares * Math.min(NEPOTISM_RULES.saleMax, Number(stock.stateOwnershipPct) || 0) + 1e-6) : 0; }
function canSuggestStateSale(stock, quantity) {
    const st = getNepotismState(), price = Math.round((Number(stock?.price) || 0) * (1 - NEPOTISM_RULES.discount) * 100) / 100, cost = price * quantity, fail = reason => ({ ok: false, price, cost, reason });
    if (getSkillLevel('nepotism') < 2) return fail('Wymaga Nepotyzmu 2.');
    if (!stock?.isStateOwned || stock.isBankrupt) return fail('Tylko spółki Skarbu Państwa.');
    if (isMarketHalted() || stock.isTradeLocked) return fail('Handel wstrzymany.');
    if (isTradingBlocked('player')) return fail('Blokada handlu nałożona przez organy ścigania.');
    if (!canAccessExchange(stock.exchange, stock)) return fail('Stanowisko nie daje dostępu do tej giełdy.');
    if (st.lastSale != null && macro.quarter - st.lastSale < NEPOTISM_RULES.yearQ) return fail(`Następna sugestia: ${formatQuarterDate(st.lastSale + NEPOTISM_RULES.yearQ)}.`);
    if (!(quantity >= 1) || quantity > getStateSaleLimit(stock)) return fail('Najwyżej 3% akcji z pakietu Skarbu Państwa.');
    if (playerCash < cost) return fail('Za mało gotówki funduszu.');
    return { ok: true, price, cost };
}
function suggestStateSale(symbol, quantity) {
    const stock = stocks.find(s => s.symbol === symbol), n = Math.floor(Number(quantity)), check = canSuggestStateSale(stock, n);
    if (!check.ok) { showToast(check.reason, 'warning'); return null; }
    getNepotismState().lastSale = macro.quarter;
    const agreed = Math.random() < getNepotismConsent();
    if (agreed) {
        playerCash -= check.cost;
        governmentTreasury += check.cost;
        recordPayment('player-fund', 'external:skarb-panstwa', check.cost, `Pakiet Skarbu Państwa ${symbol}`);
        transferStateShares(stock, n);
        const h = playerPortfolio[symbol] || { shares: 0, avgPrice: 0, assetType: 'stock' };
        h.avgPrice = (h.avgPrice * h.shares + check.cost) / (h.shares + n);
        h.shares += n;
        playerPortfolio[symbol] = h;
        logEvent(`Skarb Państwa sprzedaje funduszowi ${formatInt(n)} akcji ${stock.name} po ${formatZl(check.price)}.`, 'review');
    } else logEvent(`${stock.name}: Skarb Państwa odmówił sprzedaży pakietu.`, 'review');
    if (Math.random() < getNepotismRisk(NEPOTISM_RULES.saleRisk)) triggerNepotismScandal(`pakiet ${stock.name}`);
    if (typeof refreshFundViews === 'function') refreshFundViews();
    return agreed;
}
/** Afera nepotyzmu: podejrzenia +20, zaufanie −5, utrata najwyższego poziomu bez zwrotu pieniędzy. */
function triggerNepotismScandal(why) {
    const lost = getSkillLevel('nepotism');
    if (lost < 1) return null;
    skills.nepotism.unlockedLevel = lost - 1;
    getNepotismState().lost = { level: lost, q: macro.quarter, why };
    getRecord('player').suspicion += NEPOTISM_RULES.suspicion;
    if (playerFund) playerFund.trust = Math.max(0, playerFund.trust - NEPOTISM_RULES.trust);
    logEvent(`Afera nepotyzmu: media opisują znajomości Twojego funduszu w rządzie (${why}). Podejrzenia KNF +${NEPOTISM_RULES.suspicion}, zaufanie klientów −${NEPOTISM_RULES.trust}, Nepotyzm spada do poziomu ${lost - 1}.`, 'error');
    politicalMail({ sender: 'FLESZ', subject: 'Afera nepotyzmu', body: `Znajomości funduszu ${playerProfile?.fundName || ''} w rządzie wyszły na jaw (${why}). KNF przygląda się uważniej.`, importance: 3 }, true);
    return lost;
}

/** Poufne informacje (poziom 3): planowana ustawa, plany ministerstw i najbliższe zdarzenie spółek państwowych. */
function getNepotismInfo() {
    if (!macro.nextStateEvent) macro.nextStateEvent = pickStateCompanyEvent()?.id || null;
    const plan = society.plannedLaw, law = plan?.law && isPlannedLawValid(plan) ? { ...plan, name: SOCIAL_LAWS[plan.law].name, to: (Number(society.laws[plan.law]) || 0) + plan.delta } : null;
    const infra = getMinistry('infra'), def = getMinistry('defense'), event = STATE_COMPANY_EVENTS.find(e => e.id === macro.nextStateEvent) || null;
    return { q: macro.quarter, law, infra: infra.plan.filter(p => p.q > macro.quarter).map(p => ({ ...p })), infraLevel: infra.level, defense: { level: def.level, next: def.level + Math.sign(getDefenseProgramLevel() - def.level) }, services: SERVICE_IDS.map(id => ({ id, level: getMinistry(id).level, next: getServiceNextLevel(id) })), event: event ? { id: event.id, text: event.text, type: event.type, sectors: event.sectors || null } : null };
}
/** Czy informacja dotyczy spółki: sektory planowanej ustawy albo spółki państwowe ze zdarzenia. */
function isNepotismInfoAbout(info, stock) {
    if (!info || !stock) return false;
    const sectors = info.law ? Object.keys(SECTOR_POLICIES[info.law.law]?.effects || LAW_ANNOUNCEMENT_EFFECTS[info.law.law]?.[1] || {}) : [];
    if (sectors.includes(getMainSector(stock)) || sectors.includes(getMainSubsector(stock))) return true;
    return Boolean(info.event && stock.isStateOwned && (!info.event.sectors || info.event.sectors.includes(getMainSector(stock))));
}
function noteNepotismTrade(symbol) {
    const st = playerProfile?.nepotism;
    if (!st?.info || macro.quarter - st.info.q > 1 || getSkillLevel('nepotism') < 3) return;
    if (isNepotismInfoAbout(st.info, stocks.find(s => s.symbol === symbol))) st.traded = symbol;
}
function getNepotismMailBody(info) {
    const parts = [info.law ? `Zapowiedź ustawy: ${info.law.name} (${describeLawLevel(info.law.law)} → ${describeLawLevel(info.law.law, info.law.to)}).` : 'Ustawy: brak zapowiedzi.',
        `Ministerstwa: ${info.infra.length ? info.infra.map(p => `${INFRA_TYPES[p.type].name}, ${formatQuarterDate(p.q)}`).join('; ') : 'brak nowych inwestycji'}; obrona: ${MINISTRIES.defense.levels[info.defense.next]}${(info.services || []).map(x => `; ${x.id === 'health' ? 'zdrowie' : 'nauka'}: ${MINISTRIES[x.id].levels[x.next]}`).join('')}.`,
        info.event ? `Spółki państwowe: ${info.event.text}` : 'Spółki państwowe: brak zapowiedzi.'];
    return parts.join('\n\n');
}
function processNepotismQuarterly() {
    if (!playerProfile || getSkillLevel('nepotism') < 3) return null;
    const st = getNepotismState();
    if (st.traded) {
        const symbol = st.traded;
        st.traded = null;
        if (Math.random() < getNepotismRisk(NEPOTISM_INFO_RISK)) { triggerNepotismScandal(`handel akcjami ${symbol} przed decyzją rządu`); if (getSkillLevel('nepotism') < 3) return null; }
    }
    st.info = getNepotismInfo();
    politicalMail({ sender: CORPORATION_SENDER, subject: 'Szwagier w ministerstwie', body: getNepotismMailBody(st.info), importance: 2, action: { type: 'insider' } }, true, false); // przy pełnym limicie treść jest w karcie umiejętności
    return st.info;
}
/** Wspólny limit maili politycznych: 3 na kwartał (H9), nadmiar zwykłych zostaje w dzienniku, priorytetowe czekają na następny kwartał. */
const POLITICAL_MAIL_LIMIT = 3;
function getPoliticalMailState() { // w zapisie: limit działa też po wczytaniu w tym samym kwartale
    if (!society) return { q: macro.quarter, n: 0, queue: [] };
    const m = society.politicalMail || (society.politicalMail = { q: macro.quarter, n: 0, queue: [] });
    if (m.q !== macro.quarter) { m.q = macro.quarter; m.n = 0; m.queue = m.queue.filter(x => !(x.untilQ < m.q)); for (const mail of m.queue.splice(0, POLITICAL_MAIL_LIMIT)) if (addMail(mail)) m.n++; }
    return m;
}
function politicalMail(mail, priority = false, wait = priority) { // priorytet (wybory, oferty, wezwania, afery) ma zarezerwowane 3. miejsce
    const m = getPoliticalMailState();
    if (m.n >= POLITICAL_MAIL_LIMIT - (priority ? 0 : 1)) { if (wait) m.queue[mail.untilQ != null ? 'unshift' : 'push'](mail); return null; } // z terminem najpierw, po terminie nie przychodzi
    const sent = addMail(mail);
    if (sent) m.n++;
    return sent;
}

/** Poziom 4: projekt z katalogu w spółce państwowej albo pozycja planu MI (raz na rok, ryzyko afery 6%). */
function canSuggestInvestment() {
    const st = getNepotismState();
    if (getSkillLevel('nepotism') < 4) return { ok: false, reason: 'Wymaga Nepotyzmu 4.' };
    if (st.lastSuggest != null && macro.quarter - st.lastSuggest < NEPOTISM_RULES.yearQ) return { ok: false, reason: `Następna sugestia: ${formatQuarterDate(st.lastSuggest + NEPOTISM_RULES.yearQ)}.` };
    return { ok: true };
}
function suggestInvestment(choice) {
    const check = canSuggestInvestment();
    if (!check.ok) { showToast(check.reason, 'warning'); return null; }
    let text;
    if (choice.type) { // pozycja planu ministerstwa
        if (!getInfraOpenTypes().includes(choice.type)) { showToast('Limit takich projektów wykorzystany.', 'warning'); return null; }
        const plan = getMinistry('infra').plan, item = plan.find(p => p.type === choice.type) || null;
        if (item) item.suggested = true;
        else { if (plan.length >= MINISTRY_RULES.planQuarters) plan.pop(); plan.push({ q: macro.quarter + 1, type: choice.type, suggested: true }); plan.sort((a, b) => a.q - b.q); }
        text = `plan inwestycji: ${INFRA_TYPES[choice.type].name}`;
    } else {
        const stock = stocks.find(s => s.symbol === choice.symbol);
        if (!stock?.isStateOwned) { showToast('Tylko spółki Skarbu Państwa.', 'warning'); return null; }
        const before = new Set(activeTenders), r = startCompanyInvestment(stock, choice.investment, 'owner');
        if (!r.ok) { showToast(r.message, 'warning'); return null; }
        const tender = activeTenders.find(t => t.clientCompany === stock && !before.has(t));
        if (tender) tender.suggested = true;
        text = `${stock.name}: ${getCatalogEntryById(choice.investment)?.name || choice.investment}`;
    }
    getNepotismState().lastSuggest = macro.quarter;
    logEvent(`Sugestia inwestycji przyjęta (${text}).`, 'review');
    if (Math.random() < getNepotismRisk(NEPOTISM_INVEST_RISK)) triggerNepotismScandal(`inwestycja: ${text}`);
    return true;
}
function markSuggestedProject(p) { for (const t of activeTenders) if (t.infra?.pid === p.id) t.suggested = true; }
/** Mnożnik oceny oferty w przetargu z sugestii: spółka kontrolowana przez fundusz ×1,1. */
function getSuggestedBidFactor(bid, tender) { return tender?.suggested && typeof canFundControlAgm === 'function' && canFundControlAgm(bid.bidder) ? NEPOTISM_BID_BONUS : 1; }

// ---------------------------------------------------------------------------------
// A13: prezesi z nadania partii po zmianie władzy
// ---------------------------------------------------------------------------------
const PARTY_CEO_RULES = { chance: 0.5, price: { etyk: 0.02, ekolog: 0.01, konserwatysta: -0.01, ignorant: -0.02 }, research: 1.1, privatization: 0.2 };
const PARTY_CEO_TRAIT = { green: 'ekolog', state: 'konserwatysta', commie: 'konserwatysta', tech: 'etyk', people: () => Math.random() < 0.5 ? 'ignorant' : null };
const getPartyCeoTrait = party => typeof PARTY_CEO_TRAIT[party] === 'function' ? PARTY_CEO_TRAIT[party]() : PARTY_CEO_TRAIT[party] || null;
const isPartyCeo = (stock, party) => Boolean(stock?.partyCeo && stock.partyCeo.ceo === stock.ceo?.id && (!party || stock.partyCeo.party === party));
/** Każda spółka państwowa z szansą 50% dostaje prezesa z cechą partii (pozostałe cechy ESG z nadania znikają); kurs ±2% według cechy. */
function runPartyCeoCarousel(party = macro.election.ruling) {
    const companies = stocks.filter(s => s.isStateOwned && !s.isBankrupt && !s.assetType), list = [];
    for (const stock of companies) {
        if (Math.random() >= PARTY_CEO_RULES.chance) continue;
        generateCEO(stock, true);
        const trait = getPartyCeoTrait(party), ceo = stock.ceo;
        ceo.traits = (ceo.traits || []).filter(t => !['ekolog', 'konserwatysta', 'etyk', 'ignorant'].includes(t.id));
        if (trait) ceo.traits.push({ id: trait, name: ceoTraits[trait].name, rarity: ceoTraits[trait].rarity });
        stock.partyCeo = { party, ceo: ceo.id };
        const effect = PARTY_CEO_RULES.price[trait] ?? getRandomInRange(-0.01, 0.01);
        applyPriceEffect(stock.symbol, effect, effect >= 0 ? 'positive' : 'negative', 'company');
        list.push({ symbol: stock.symbol, ceo: ceo.name, party, trait, price: effect });
    }
    society.carousel = { q: macro.quarter, party, total: companies.length, list };
    if (list.length) logPolitics(`Karuzela kadrowa: ${list.length} z ${companies.length} spółek Skarbu Państwa ma nowych prezesów (${RULING_PARTIES[party].name}).`);
    return list;
}
/** Liberałowie i libertarianie z nadania: +20% szansy prywatyzacji (udział takich spółek wśród państwowych). */
function getPartyCeoPrivatizationFactor() {
    const list = stocks.filter(s => s.isStateOwned && !s.isBankrupt && !s.assetType);
    return list.length ? 1 + PARTY_CEO_RULES.privatization * list.filter(s => isPartyCeo(s, 'market') || isPartyCeo(s, 'libert')).length / list.length : 1;
}
