// =================================================================================
// 0.19.1a A2: MINISTERSTWA — Infrastruktury (MI) oraz Obrony i Bezpieczeństwa (MOiB). Logika bez DOM.
// =================================================================================
// Ministerstwo przejmuje politykę, która wcześniej była ustawą (finansowanie infrastruktury) albo parametrem partii (udział obronny).
// Poziomy 0–4 i kwoty zostają te same, zmienia się tylko decydent: minister z partii rządzącej albo koalicjanta.
// Stan w society.ministries (zapis w całości): { infra, defense } z level, minister, lastChange, plan.

const MINISTRIES = {
    infra: { id: 'infra', name: 'Ministerstwo Infrastruktury', short: 'MI', icon: 'budownictwo', sectors: ['Budowlany', 'Transport i logistyka'],
        policy: 'Finansowanie infrastruktury', levels: ['Porzucenie', 'Łatanie dziur', 'Utrzymanie', 'Rozbudowa', 'Autostrady na wczoraj'], start: 2,
        program: { market: -1, libert: -1, state: 1, people: 1, tech: 1 }, // dawne ruchy `infrastructure` partii
        moveChance: 0.03 }, // na kwartał; tempo dawnej ustawy (1 zmiana ustaw na 4 kw., ok. 1 z 8 ruchów), żeby poziom został w ±0,3 od A0
    defense: { id: 'defense', name: 'Ministerstwo Obrony i Bezpieczeństwa', short: 'MOiB', icon: 'tarcza', sectors: ['Obronność'],
        policy: 'Wydatki na obronę', levels: ['minimalne', 'umiarkowane', 'standardowe', 'wysokie', 'bardzo wysokie'], shares: [0.015, 0.02, 0.025, 0.03, 0.035] }
};
const MINISTRY_IDS = Object.keys(MINISTRIES);
const POLICE_LEVELS = ['niedofinansowana', 'oszczędna', 'standardowa', 'wzmocniona', 'priorytet'];
const POLICE_FUNDING = [0.4, 0.7, 1, 1.3, 1.6]; // mnożnik dawnej kwoty; poziom 3 = dawne ×1,3 przy Bloku Państwowym
const POLICE_PROGRAM = { state: 1, people: 1, commie: 1, libert: -1, anarch: -1 };
const MINISTRY_RULES = { capTrigger: 0.85, stateEvery: 4, planQuarters: 4, deficitCut: 2, policeCorruption: 60, policeMafiaStage: 2, shockLevels: 1 };

function ensureMinistries() {
    if (typeof society !== 'object' || !society) return null;
    if (!society.ministries || typeof society.ministries !== 'object') society.ministries = {};
    const m = society.ministries;
    if (!m.infra) m.infra = { level: clampValue(Number(society.laws?.infrastructure ?? MINISTRIES.infra.start), 0, 4), plan: null }; // migracja v26: poziom ustawy
    if (society.laws) delete society.laws.infrastructure;
    if (!m.defense) m.defense = { level: getDefenseProgramLevel(), police: getPoliceProgramLevel() }; // migracja v26: defenseShare partii rządzącej → poziom
    for (const id of MINISTRY_IDS) if (!m[id].minister) appointMinister(id);
    if (!Array.isArray(m.infra.plan)) m.infra.plan = Array.from({ length: MINISTRY_RULES.planQuarters }, (_, i) => drawInfraPlanItem((Number(macro?.quarter) || 0) + 1 + i)).filter(Boolean);
    return m;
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

/** Decyzje ministrów co kwartał: nowy minister po zmianie władzy, program partii, reguły stanu. */
function processMinistriesQuarterly() {
    const m = ensureMinistries();
    if (!m) return;
    for (const id of MINISTRY_IDS) if (!isPartyInPower(m[id].minister.party)) appointMinister(id);
    // MI: reguła stanu (przepustowość < 0,85, najwyżej raz na rok), poza nią program z tempem dawnej ustawy
    const inf = m.infra, weak = INFRA_MODES.find(mode => getInfraCapacity(mode) < MINISTRY_RULES.capTrigger), party = inf.minister.party;
    if (weak && inf.level < 4 && !(macro.quarter - (inf.lastStateQ ?? -99) < MINISTRY_RULES.stateEvery)) {
        inf.lastStateQ = macro.quarter;
        setMinistryLevel('infra', 1, `przepustowość ${formatNumberPl(getInfraCapacity(weak), 2)}`);
    } else if (MINISTRIES.infra.program[party] && Math.random() < MINISTRIES.infra.moveChance) setMinistryLevel('infra', MINISTRIES.infra.program[party], `program: ${RULING_PARTIES[party].name}`);
    processInfraPlan(inf);
    // MOiB: obrona i policja o krok w stronę programu rządu; korupcja albo mafia podnosi policję o 1
    const def = m.defense, step = Math.sign(getDefenseProgramLevel() - def.level), target = Math.min(4, getPoliceProgramLevel() + (isPoliceReinforced() ? 1 : 0)), pStep = Math.sign(target - def.police);
    if (step) setMinistryLevel('defense', step, `program: ${RULING_PARTIES[def.minister.party].name}`);
    if (pStep) setMinistryLevel('defense', pStep, isPoliceReinforced() && pStep > 0 ? `korupcja ${formatNumberPl(oversight.corruption, 0)}` : 'program rządu', 'police');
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
    for (const item of due) announceInfraProject(getInfraOpenTypes().includes(item.type) ? item.type : pickInfraType(), 'plan Ministerstwa Infrastruktury');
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
