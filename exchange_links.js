// =================================================================================
// exchange_links.js: 0.16.3 G12. Połączone giełdy (warstwa danych, bez DOM — okno wydarzenia jest w countries_ui.js).
// Raz na jakiś czas (liczone w kwartałach gry) wydarza się jedno z trzech połączeń naszej giełdy z giełdą kraju X:
//   pozytywne (50%): nasza giełda przejmuje giełdę X          — kraj X dołącza na naszych warunkach (link 'merged')
//   neutralne (30%): powstaje giełda międzynarodowa           — nasza + X + najwyżej 2 inne, kolejne dołączają powoli (link 'intl')
//   negatywne (20%): giełda X przejmuje naszą                 — kraj X dołącza na swoich warunkach (link 'taken'): wyższe opłaty
//                                                               za notowanie na GPW, kurs GPW spada o 5–15% w 2 kwartały
// Skutki dołączenia kraju przez połączenie: handel jego spółkami bez biletu i z prowizją krajową, boty kraju, waluta w kantorze,
// duży malejący bonus Turystyki. Trzy kraje europejskie (DE, CZ, SE, CH, FR) razem tworzą wspólnotę europejską (bot europejski, G14).
// Szansa startuje od 1%, podwaja się co kwartał do 32%, po wydarzeniu wraca do 1% i jest 4 kwartały przerwy. Zdarzenia od 24. kwartału (7. rok gry; poprawka z gry 2026-11-02, wcześniej 8. kwartał).
// =================================================================================

const LINK_RULES = {
    startChance: 0.01, maxChance: 0.32, gapQ: 4, fromQ: 24,
    infraMult: 3,                   // pierwsze lotnisko S5: szansa połączenia ×3; porty, magistrale i drugie lotnisko dokładają (getLinkInfraMult)
    weights: { merged: 0.5, intl: 0.3, taken: 0.2 },
    slowJoinChance: 0.12,           // na kwartał: giełda międzynarodowa przyjmuje kolejny kraj
    maxIntlAtStart: 2,              // z nami i krajem X najwyżej 2 inne
    domesticCommission: 0.0025,     // prowizja spółek połączonego kraju (jak na rynku krajowym)
    listingFeeMult: 1.5,            // po przejęciu naszej giełdy: GPW pobiera wyższe opłaty za notowanie
    dropRange: [0.05, 0.15], dropQuarters: 2,
    tourismBonus: 0.10,
    communityMin: 3,
    goldenShareGapQ: 12,            // 0.16.6 S1: złota akcja Gutzwillera — weto wobec przejęcia szwajcarskiej giełdy najwyżej raz na 12 kwartałów
    europe: ['DE', 'CZ', 'SE', 'CH', 'FR']
};
// 0.19.1c Q4: nazwy giełd wspólnych — rdzeń z regionu założycieli (od najdalszego) i końcówka; rdzenie bez prawdziwych marek (h7)
const SHARED_EXCHANGE_NAMES = {
    regions: [
        { id: 'asia', countries: ['JP', 'TW', 'CN', 'IN'], cores: ['Orienta', 'Pacyfika', 'Jedwabia'] },
        { id: 'america', countries: ['US'], cores: ['Zaoceania', 'Nowy Ląd'] },
        { id: 'north', countries: ['SE'], cores: ['Borealia', 'Polaria'] },
        { id: 'europe', countries: ['DE', 'CZ', 'CH', 'FR'], cores: ['Karpatia', 'Helwia', 'Kontynenta'] }
    ],
    community: ['Konkordia', 'Europia'],
    ends: { Exchange: 'X', Bourse: 'B', Markets: 'M', Parkiet: 'P' }
};
/** Losuje nazwę i 4-literowy skrót giełdy wspólnej; bez powtórzeń operatora, giełdy kraju, spółki i drugiej giełdy wspólnej. */
function createSharedExchangeName(members, community = false) {
    const N = SHARED_EXCHANGE_NAMES, region = N.regions.find(r => members.some(m => r.countries.includes(m))) || N.regions.at(-1);
    const all = cores => cores.flatMap(core => Object.entries(N.ends).map(([end, letter]) => ({ name: `${core} ${end}`, short: (core.replace(/[^A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż]/g, '').slice(0, 3) + letter).toUpperCase() })));
    const low = v => String(v || '').toLowerCase(), taken = new Set([exchangeLinks.intl?.name, exchangeLinks.intl?.short, exchangeLinks.communityName, exchangeLinks.communityShort,
        ...Object.entries(MARKET_OPERATOR_DEFS).flatMap(([id, d]) => [id, d.name, d.short]), ...Object.values(COUNTRY_DEFS).flatMap(d => [d.operator?.id, d.operator?.name]),
        ...stocks.flatMap(s => [s.symbol, s.name]), ...getForeignIssuerList().flatMap(i => [i.id, i.name])].map(low));
    const free = list => list.filter(x => !taken.has(low(x.name)) && !taken.has(low(x.short)));
    const pool = [free(all(community ? N.community : region.cores)), free(all([...N.community, ...N.regions.flatMap(r => r.cores)]))].find(l => l.length);
    return pool ? getRandomElement(pool) : { name: community ? 'Wspólnota giełd' : 'Giełda międzynarodowa', short: community ? 'WSPG' : 'GMIE' };
}
/** Stan giełd wspólnych do widoku: nazwa, rodzaj, od kiedy, kraje (bez naszego) i liczby. */
function getSharedExchanges() {
    const list = [], home = getStartCountry(), abroad = m => m !== 'PL' && m !== home;
    if (exchangeLinks.intl) list.push({ id: 'intl', name: exchangeLinks.intl.name, short: exchangeLinks.intl.short, kind: 'giełda międzynarodowa', q: exchangeLinks.intl.startedQ, members: [home, ...exchangeLinks.intl.members.filter(abroad)] });
    if (exchangeLinks.community) {
        const members = LINK_RULES.europe.filter(isCountryJoined).sort((a, b) => countryState[a].joinedQ - countryState[b].joinedQ);
        list.push({ id: 'community', name: exchangeLinks.communityName, short: exchangeLinks.communityShort, kind: 'wspólnota europejska giełd', q: exchangeLinks.communityQ ?? countryState[members[LINK_RULES.communityMin - 1]]?.joinedQ ?? 0, members });
    }
    for (const x of list) {
        const issuers = x.members.flatMap(m => getCountryIssuers(m)), own = x.members.includes(home) ? stocks.filter(s => !s.assetType && !s.isBankrupt) : [];
        x.companies = issuers.length + own.length;
        x.cap = issuers.reduce((t, i) => t + toPln(i.price * i.shares, i.currency), 0) + own.reduce((t, s) => t + s.price * s.totalShares, 0);
    }
    return list;
}

let exchangeLinks = createLinksState();
let linkEventLog = [];                  // do wglądu w oknie giełd (nie zapisujemy; historia wydarzeń jest w exchangeLinks.history)

function createLinksState() {
    return { chance: LINK_RULES.startChance, lastQ: -99, history: [], intl: null, takenBy: null, community: false, goldenQ: -99, communityName: null, communityShort: null, communityQ: null };
}

function resetLinksState() { exchangeLinks = createLinksState(); linkEventLog = []; }

function isCountryLinked(id) { return Boolean(countryState[id]?.link); }
function getLinkedCountries() { return getJoinedCountries().filter(isCountryLinked); }
function getLinkCandidates() { return Object.keys(COUNTRY_DEFS).filter(id => !isCountryLinked(id)); }
function countEuropeanJoined() { return LINK_RULES.europe.filter(id => isCountryJoined(id)).length; }
function isEuropeanCommunity() { return Boolean(exchangeLinks.community); }
/**
 * 0.17 S5 (decyzja 24): mnożnik szansy połączenia z infrastruktury S5 — 1 + 2 (pierwsze lotnisko) + 0,5 (drugie)
 * + 0,2 za port + 0,1 za magistralę (autostrady bez wpływu); najwyżej ×4,5.
 */
function getLinkInfraMult() {
    const done = type => typeof countInfraDone === 'function' ? countInfraDone(type) : 0;
    const airports = Math.max(done('airport'), typeof isAirportBuilt === 'function' && isAirportBuilt() ? 1 : 0);
    return 1 + (airports >= 1 ? LINK_RULES.infraMult - 1 : 0) + (airports >= 2 ? 0.5 : 0) + 0.2 * done('port') + 0.1 * done('rail');
}
function hasLinkInfrastructure() { return getLinkInfraMult() > 1; }
function getEffectiveLinkChance() { return Math.min(1, exchangeLinks.chance * getLinkInfraMult()); }
/** Po przejęciu naszej giełdy GPW pobiera od notowanych spółek podwyższone opłaty (mnożnik do opłaty z finance.js). */
function getListingFeeBoost() { return exchangeLinks.takenBy ? LINK_RULES.listingFeeMult : 1; }

/** Podpina kraj do naszej giełdy (kraj niedołączony najpierw dołącza). Zwraca true, gdy kraj jest teraz połączony. */
function linkCountry(id, kind) {
    if (!COUNTRY_DEFS[id] || isCountryLinked(id)) return false;
    if (!isCountryJoined(id)) joinCountry(id, `link:${kind}`);
    if (!isCountryJoined(id)) return false;
    countryState[id].link = kind; countryState[id].linkQ = macro.quarter;
    if (typeof applySectorShock === 'function') applySectorShock('Turystyka', LINK_RULES.tourismBonus, 2, { fadeQ: 4 });
    return true;
}

/** Spadek kursów GPW po przejęciu naszej giełdy: premia wszystkich sektorów w dół o 5–15%, wygaszana w 2 kwartały. */
function applyTakeoverDrop() {
    const drop = getRandomInRange(...LINK_RULES.dropRange);
    if (typeof addSectorShock === 'function') for (const sector of SECTOR_NAMES) addSectorShock(sector, -drop, { holdQ: 1, fadeQ: LINK_RULES.dropQuarters });
    return drop;
}

/** Ostatnio podpięty kraj (ostatni w kolejności dołączenia z flagą link). */
function countryLastLinked() { return getLinkedCountries().sort((a, b) => countryState[a].joinedQ - countryState[b].joinedQ || (a < b ? -1 : 1)).pop(); }

function pickLinkKind() {
    const weights = { ...LINK_RULES.weights, ...(exchangeLinks.intl || exchangeLinks.community ? { taken: 0 } : {}) }; // 0.19.1c h2: zjednoczonej giełdy nikt nie przejmie
    let roll = Math.random() * Object.values(weights).reduce((a, b) => a + b, 0);
    for (const [kind, weight] of Object.entries(weights)) { if (!weight) continue; roll -= weight; if (roll <= 0) return kind; }
    return 'merged';
}

/** Wykonuje wydarzenie wybranego rodzaju; zwraca wpis { q, kind, country, members, drop } albo null (brak kandydata). */
function runLinkEvent(kind = pickLinkKind(), country = null) {
    const candidates = getLinkCandidates();
    if (!candidates.length) return null;
    const x = country && candidates.includes(country) ? country : getRandomElement(candidates);
    const entry = { q: macro.quarter, kind, country: x, members: [x], drop: 0 };
    if (kind === 'merged' && x === 'CH' && macro.quarter - exchangeLinks.goldenQ >= LINK_RULES.goldenShareGapQ && getForeignBots().some(b => b.id === 'fb_gutz')) { // złota akcja Gutzwillera (decyzja 2)
        exchangeLinks.goldenQ = macro.quarter;
        const veto = 'Złota akcja: Gutzwiller wetuje przejęcie szwajcarskiej giełdy przez naszą. Szwajcaria zostaje poza połączeniem.';
        logEvent(`🌍 ${veto}`, 'market');
        if (typeof pushNews === 'function') pushNews(`🌍 ${veto}`, null);
        return null;
    }
    if (!linkCountry(x, kind)) return null;
    const name = COUNTRY_DEFS[x].name, ex = COUNTRY_DEFS[x].operator.name;
    let text;
    if (kind === 'merged') {
        if (typeof spawnBayerBot === 'function' && !aiCompetitors.some(b => b.id === 'fb_bayer')) spawnBayerBot(x); // pierwsze przejęcie giełdy przez naszą
        text = `Nasza giełda przejmuje giełdę ${ex}: spółki kraju ${name} są u nas notowane bez biletu, z prowizją krajową.`;
    } else if (kind === 'intl') {
        for (let i = getRandomIntInRange(0, LINK_RULES.maxIntlAtStart); i > 0; i--) {
            const rest = getLinkCandidates();
            if (rest.length && linkCountry(getRandomElement(rest), 'intl')) entry.members.push(countryLastLinked());
        }
        exchangeLinks.intl = { members: ['PL', ...entry.members], startedQ: macro.quarter, ...createSharedExchangeName(entry.members) };
        entry.name = exchangeLinks.intl.name;
        text = `Powstaje ${entry.name}, giełda międzynarodowa: Polska, ${entry.members.map(m => COUNTRY_DEFS[m].name).join(', ')}. Kolejne kraje mogą dołączać powoli.`;
    } else {
        entry.drop = applyTakeoverDrop();
        exchangeLinks.takenBy = x;
        entry.name = ex;
        text = `Giełda ${ex} przejmuje naszą i dołącza ją na swoich warunkach: wyższe opłaty za notowanie, kurs ${getMarketLabel('GPW')} spada o ok. ${Math.round(entry.drop * 100)}%.`;
    }
    entry.text = text;
    exchangeLinks.history.push({ q: entry.q, kind, country: x, members: entry.members, drop: Math.round(entry.drop * 1000) / 1000 });
    if (exchangeLinks.history.length > 12) exchangeLinks.history.shift();
    linkEventLog.push(entry);
    logEvent(`🌍 Połączone giełdy: ${text}`, 'market');
    if (typeof pushNews === 'function') pushNews(`🌍 ${text}`, null);
    if (typeof unlockAcademyEntry === 'function') unlockAcademyEntry('konsolidacjaGield');
    checkEuropeanCommunity();
    if (typeof onLinkEvent === 'function') onLinkEvent(entry);
    return entry;
}

/** Wspólnota europejska: ≥ 3 kraje europejskie na giełdzie → pojawia się bot europejski (G14). */
function checkEuropeanCommunity() {
    if (exchangeLinks.community || countEuropeanJoined() < LINK_RULES.communityMin) return false;
    exchangeLinks.community = true; exchangeLinks.communityQ = macro.quarter;
    { const n = createSharedExchangeName(LINK_RULES.europe, true); exchangeLinks.communityName = n.name; exchangeLinks.communityShort = n.short; }
    logEvent(`Powstaje ${exchangeLinks.communityName}, wspólnota europejska giełd. Na rynek wchodzi europejski hazardzista.`, 'market');
    if (typeof pushNews === 'function') pushNews(`Powstaje ${exchangeLinks.communityName}, wspólnota europejska giełd`, null);
    if (typeof spawnEuropeanBot === 'function') spawnEuropeanBot();
    return true;
}

/** Co kwartał: szansa na wydarzenie (1% → podwajana do 32%), powolne dołączanie do giełdy międzynarodowej, wspólnota. */
function processLinksQuarterly() {
    const q = macro.quarter;
    checkEuropeanCommunity();
    if (exchangeLinks.intl && Math.random() < LINK_RULES.slowJoinChance) {
        const candidates = getLinkCandidates();
        if (candidates.length) {
            const id = getRandomElement(candidates);
            if (linkCountry(id, 'intl')) {
                exchangeLinks.intl.members.push(id);
                logEvent(`🌍 ${exchangeLinks.intl.name} przyjmuje kolejny kraj: ${COUNTRY_DEFS[id].name}.`, 'market');
                checkEuropeanCommunity();
            }
        }
    }
    if (q < LINK_RULES.fromQ || q - exchangeLinks.lastQ <= LINK_RULES.gapQ) return null;
    if (Math.random() < getEffectiveLinkChance()) {
        const entry = runLinkEvent();
        if (entry) { exchangeLinks.chance = LINK_RULES.startChance; exchangeLinks.lastQ = q; return entry; }
    }
    exchangeLinks.chance = Math.min(LINK_RULES.maxChance, exchangeLinks.chance * 2);
    return null;
}

function checkLinkInvariants() {
    const problems = [];
    for (const id of getLinkedCountries()) if (!COUNTRY_DEFS[id]) problems.push(`połączony kraj ${id} bez definicji`);
    if (exchangeLinks.takenBy && !isCountryLinked(exchangeLinks.takenBy)) problems.push(`przejmujący ${exchangeLinks.takenBy} nie jest połączony`);
    if (exchangeLinks.intl) for (const m of exchangeLinks.intl.members) if (m !== 'PL' && !isCountryLinked(m)) problems.push(`członek giełdy międzynarodowej ${m} nie jest połączony`);
    if (!(exchangeLinks.chance >= LINK_RULES.startChance - 1e-12 && exchangeLinks.chance <= LINK_RULES.maxChance + 1e-12)) problems.push(`szansa połączenia ${exchangeLinks.chance}`);
    return problems;
}

function getLinksSnapshot() { return JSON.parse(JSON.stringify(exchangeLinks)); }
function applyLinksSnapshot(snapshot) {
    exchangeLinks = createLinksState();
    if (!snapshot || typeof snapshot !== 'object') return;
    exchangeLinks.chance = Math.min(LINK_RULES.maxChance, Math.max(LINK_RULES.startChance, Number(snapshot.chance) || LINK_RULES.startChance));
    exchangeLinks.lastQ = Number.isFinite(Number(snapshot.lastQ)) ? Number(snapshot.lastQ) : -99;
    exchangeLinks.history = Array.isArray(snapshot.history) ? snapshot.history.slice(-12) : [];
    exchangeLinks.intl = snapshot.intl && Array.isArray(snapshot.intl.members) ? { members: snapshot.intl.members.filter(m => m === 'PL' || COUNTRY_DEFS[m]), startedQ: Number(snapshot.intl.startedQ) || 0, name: snapshot.intl.name || null, short: snapshot.intl.short || null } : null;
    exchangeLinks.takenBy = snapshot.takenBy && COUNTRY_DEFS[snapshot.takenBy] ? snapshot.takenBy : null;
    exchangeLinks.community = Boolean(snapshot.community);
    exchangeLinks.goldenQ = Number.isFinite(Number(snapshot.goldenQ)) ? Number(snapshot.goldenQ) : -99;
    exchangeLinks.communityName = snapshot.communityName || null; exchangeLinks.communityShort = snapshot.communityShort || null;
    exchangeLinks.communityQ = Number.isFinite(snapshot.communityQ) ? snapshot.communityQ : null;
    // zapis sprzed v29: nazwy losowane raz, kwartał połączenia z historii albo ze startu giełdy międzynarodowej
    if (exchangeLinks.intl && !exchangeLinks.intl.name) Object.assign(exchangeLinks.intl, createSharedExchangeName(exchangeLinks.intl.members));
    if (exchangeLinks.community && !exchangeLinks.communityName) { const n = createSharedExchangeName(LINK_RULES.europe, true); exchangeLinks.communityName = n.name; exchangeLinks.communityShort = n.short; }
    for (const id of getLinkedCountries()) {
        const st = countryState[id];
        if (Number.isFinite(st.linkQ)) continue;
        const entry = exchangeLinks.history.find(h => h.country === id || (h.members || []).includes(id));
        st.linkQ = entry ? entry.q : st.link === 'intl' && exchangeLinks.intl ? Math.max(exchangeLinks.intl.startedQ, st.joinedQ) : st.joinedQ;
    }
}
