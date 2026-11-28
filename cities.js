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
