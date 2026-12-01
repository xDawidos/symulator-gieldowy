// =================================================================================
// cities_data.js — dane miast kraju startowego (0.19.2a „Miasta”): szczeble, tagi, polityki, połączenia, mapa.
// Logika w cities.js (bez DOM). Udziały ludności i infrastruktura są startowe (kalibracja w raporcie kontroli).
// =================================================================================

/** Tagi specjalizacji: id → [nazwa, ikona, [skutek, liczba]] (teksty z makiet 47–48, H22). */
const CITY_TAGS = {
    ore: ['Zagłębie surowcowe', 'kopalnia', ['Koszty wydobycia', '−3%']],
    ind: ['Zagłębie przemysłowe', 'fabryka', ['Koszty pracy: półprodukty', '−2%']],
    rail: ['Węzeł kolejowy', 'magistrala', ['Fracht lądowy', '−5%']],
    port: ['Port', 'transport-sea', ['Fracht morski', '−5%']],
    uni: ['Miasto akademickie', 'akademia', ['Wzrost: Badania, Technologia', '+1%']],
    spa: ['Kurort', 'slonce', ['Brudny przemysł', 'zakaz']],
    fin: ['Centrum finansowe', 'bank', ['Siedziby: Finanse, Bankowość', '×1,5']],
    agr: ['Agrocentrum', 'surowiec-grain', ['Koszty: Rolnictwo, Żywność', '−2%']],
    tec: ['Centrum technologiczne', 'serwer', ['Wzrost: Technologia, Gaming', '+1%']],
    en: ['Miasto energetyczne', 'prad', ['Cena prądu na miejscu', '−3%']]
};
const CITY_TIER_NAMES = ['', 'Stolica', 'wojewódzkie', 'powiatowe'];
const CITY_TIER_MAX_TAGS = [0, 3, 2, 2];

/**
 * Miasta: [id, nazwa, szczebel (1 Stolica, 2 wojewódzkie, 3 powiatowe), region (id wojewódzkiego dla powiatowych),
 * tagi, otwarte na start (1), udział w ludności kraju (%), infrastruktura startowa 0–100, szer., dł., dx, dy, strona podpisu, nad morzem (1)].
 */
const CITY_DEFS_RAW = {
    PL: [
        ['waw', 'Warszawa', 1, null, ['fin', 'tec', 'uni'], 1, 12, 70, 52.23, 21.01, 0, 0, 'r'],
        ['krk', 'Kraków', 2, null, ['uni', 'spa'], 1, 5.4, 63, 50.06, 19.94, 0, 0, 'r'],
        ['gda', 'Gdańsk', 2, null, ['port'], 1, 4.9, 62, 54.35, 18.65, 0, 16, 'l', 1],
        ['kat', 'Katowice', 2, null, ['ind', 'rail'], 1, 5.6, 60, 50.26, 19.02, 12, -8, 't'],
        ['poz', 'Poznań', 2, null, ['rail', 'agr'], 1, 4.6, 61, 52.41, 16.93, 0, 0, 'l'],
        ['wro', 'Wrocław', 2, null, ['tec', 'uni'], 0, 5.0, 59, 51.11, 17.04, 0, 0, 'r'],
        ['lod', 'Łódź', 2, null, ['ind', 'uni'], 0, 4.5, 56, 51.76, 19.46, 0, 0, 'l'],
        ['zak', 'Zakopane', 3, 'krk', ['spa'], 1, 0.8, 50, 49.30, 19.95, 0, -8, 'r'],
        ['tar', 'Tarnów', 3, 'krk', ['ind'], 0, 1.1, 45, 50.01, 20.99, 30, -16, 'r'],
        ['gdy', 'Gdynia', 3, 'gda', ['port'], 1, 1.4, 54, 54.52, 18.53, -26, 0, 'l', 1],
        ['elb', 'Elbląg', 3, 'gda', ['ind'], 0, 1.0, 44, 54.16, 19.40, 22, 8, 'r'],
        ['ryb', 'Rybnik', 3, 'kat', ['ore'], 1, 1.2, 46, 50.10, 18.55, -14, 22, 'l'],
        ['gli', 'Gliwice', 3, 'kat', ['uni', 'tec'], 0, 1.4, 52, 50.29, 18.67, -22, -14, 'l'],
        ['kon', 'Konin', 3, 'poz', ['en'], 1, 1.0, 45, 52.22, 18.25, 0, 4, 'b'],
        ['les', 'Leszno', 3, 'poz', ['agr'], 0, 0.9, 42, 51.84, 16.57, 0, 0, 'l'],
        ['leg', 'Legnica', 3, 'wro', ['ore'], 1, 1.1, 47, 51.21, 16.16, 0, 0, 'l'],
        ['wal', 'Wałbrzych', 3, 'wro', ['ind'], 0, 1.25, 41, 50.77, 16.28, 6, 4, 'l'],
        ['bel', 'Bełchatów', 3, 'lod', ['en', 'ore'], 1, 1.05, 44, 51.36, 19.36, 0, 0, 'l'],
        ['ski', 'Skierniewice', 3, 'lod', ['agr'], 0, 1.0, 40, 51.96, 20.15, 8, 2, 'b']
    ],
    DE: [
        ['ber', 'Berlin', 1, null, ['fin', 'tec', 'uni'], 1, 12, 70, 52.52, 13.40, 0, 0, 'r'],
        ['ham', 'Hamburg', 2, null, ['port'], 1, 5.4, 64, 53.55, 9.99, 0, 0, 'r', 1],
        ['mun', 'München', 2, null, ['tec', 'spa'], 1, 5.6, 65, 48.14, 11.58, 0, 0, 'r'],
        ['kol', 'Köln', 2, null, ['ind', 'rail'], 1, 4.9, 60, 50.94, 6.96, 0, 0, 'l'],
        ['fra', 'Frankfurt', 2, null, ['fin', 'rail'], 1, 4.6, 63, 50.11, 8.68, 0, 0, 'r'],
        ['stu', 'Stuttgart', 2, null, ['ind', 'tec'], 0, 5.0, 61, 48.78, 9.18, 0, 0, 'l'],
        ['lei', 'Leipzig', 2, null, ['rail', 'uni'], 0, 4.5, 56, 51.34, 12.37, 0, 0, 'l'],
        ['brh', 'Bremerhaven', 3, 'ham', ['port'], 1, 0.8, 48, 53.55, 8.58, -4, 0, 'l', 1],
        ['kie', 'Kiel', 3, 'ham', ['port'], 1, 1.4, 50, 54.32, 10.14, 0, 0, 'r', 1],
        ['ing', 'Ingolstadt', 3, 'mun', ['ind'], 1, 1.2, 52, 48.77, 11.43, 0, 0, 'r'],
        ['gap', 'Garmisch-Partenkirchen', 3, 'mun', ['spa'], 0, 1.0, 45, 47.49, 11.10, 0, 0, 'b'],
        ['lev', 'Leverkusen', 3, 'kol', ['ind'], 1, 1.1, 50, 51.03, 6.98, 6, -10, 't'],
        ['bon', 'Bonn', 3, 'kol', ['uni'], 1, 1.05, 54, 50.74, 7.10, 0, 6, 'b'],
        ['dar', 'Darmstadt', 3, 'fra', ['tec', 'uni'], 1, 1.1, 53, 49.87, 8.65, 0, 6, 'l'],
        ['off', 'Offenbach', 3, 'fra', ['ind'], 0, 1.0, 46, 50.10, 8.76, 16, 10, 'r'],
        ['wob', 'Wolfsburg', 3, 'stu', ['ind'], 0, 1.4, 49, 52.42, 10.79, 0, 0, 'r'],
        ['hei', 'Heilbronn', 3, 'stu', ['agr'], 0, 0.9, 44, 49.14, 9.22, 0, 0, 'r'],
        ['hal', 'Halle', 3, 'lei', ['uni'], 0, 1.25, 45, 51.48, 11.97, 0, 0, 'l'],
        ['che', 'Chemnitz', 3, 'lei', ['ind'], 0, 1.0, 43, 50.83, 12.92, 0, 0, 'r']
    ],
    US: [
        ['was', 'Washington', 1, null, ['fin', 'uni'], 1, 12, 70, 38.91, -77.04, 0, 6, 'b'],
        ['nyc', 'New York', 2, null, ['fin', 'port'], 1, 5.6, 65, 40.71, -74.01, 0, 0, 't', 1],
        ['lax', 'Los Angeles', 2, null, ['tec', 'port'], 1, 5.4, 62, 34.05, -118.24, 0, 0, 'r', 1],
        ['chi', 'Chicago', 2, null, ['rail', 'agr'], 1, 4.9, 61, 41.88, -87.63, 0, 0, 't'],
        ['hou', 'Houston', 2, null, ['en', 'port'], 1, 4.6, 58, 29.76, -95.37, 0, 0, 'r', 1],
        ['sea', 'Seattle', 2, null, ['tec', 'port'], 0, 4.5, 60, 47.61, -122.33, 0, 0, 'r', 1],
        ['bos', 'Boston', 2, null, ['uni'], 0, 5.0, 63, 42.36, -71.06, 0, 0, 'r', 1],
        ['phl', 'Philadelphia', 3, 'nyc', ['port'], 1, 1.4, 54, 39.95, -75.17, 2, 8, 'r', 1],
        ['buf', 'Buffalo', 3, 'nyc', ['ind'], 0, 0.9, 44, 42.89, -78.88, 0, 0, 't'],
        ['sdg', 'San Diego', 3, 'lax', ['port'], 1, 1.2, 52, 32.72, -117.16, 0, 0, 'r', 1],
        ['sjo', 'San Jose', 3, 'lax', ['tec'], 1, 1.1, 53, 37.34, -121.89, 0, 0, 'r'],
        ['det', 'Detroit', 3, 'chi', ['ind'], 1, 1.0, 46, 42.33, -83.05, 0, 0, 't'],
        ['dsm', 'Des Moines', 3, 'chi', ['agr'], 0, 0.8, 42, 41.59, -93.62, 0, 0, 'b'],
        ['dal', 'Dallas', 3, 'hou', ['ind'], 1, 1.4, 51, 32.78, -96.80, 0, 0, 'l'],
        ['mid', 'Midland', 3, 'hou', ['en', 'ore'], 1, 1.05, 45, 31.99, -102.08, 0, 0, 'l'],
        ['pdx', 'Portland', 3, 'sea', ['port'], 0, 1.25, 48, 45.52, -122.68, 0, 0, 'r', 1],
        ['spo', 'Spokane', 3, 'sea', ['agr'], 0, 1.0, 43, 47.66, -117.43, 0, 0, 'r'],
        ['pme', 'Portland (Maine)', 3, 'bos', ['port'], 0, 1.0, 44, 43.66, -70.26, 0, 0, 't', 1],
        ['hfd', 'Hartford', 3, 'bos', ['ind'], 0, 1.1, 46, 41.76, -72.67, 0, 0, 'b']
    ],
    CZ: [
        ['pra', 'Praha', 1, null, ['fin', 'tec', 'uni'], 1, 12, 70, 50.08, 14.44, 0, 0, 'r'],
        ['brn', 'Brno', 2, null, ['uni', 'tec'], 1, 5.6, 64, 49.20, 16.61, 0, 0, 'l'],
        ['ost', 'Ostrava', 2, null, ['ind', 'ore'], 1, 5.4, 60, 49.82, 18.26, 0, -6, 't'],
        ['plz', 'Plzeň', 2, null, ['ind'], 1, 4.9, 61, 49.74, 13.38, 0, 0, 'l'],
        ['olo', 'Olomouc', 2, null, ['uni', 'agr'], 1, 4.6, 59, 49.59, 17.25, -8, -10, 't'],
        ['lib', 'Liberec', 2, null, ['ind'], 0, 4.5, 57, 50.77, 15.06, 0, 0, 'r'],
        ['hra', 'Hradec Králové', 2, null, ['agr'], 0, 5.0, 58, 50.21, 15.83, 0, 0, 'r'],
        ['zli', 'Zlín', 3, 'brn', ['ind'], 1, 0.8, 48, 49.23, 17.67, 0, 8, 'b'],
        ['jih', 'Jihlava', 3, 'brn', ['agr'], 0, 1.1, 44, 49.40, 15.59, 0, 0, 'b'],
        ['kar', 'Karviná', 3, 'ost', ['ore'], 1, 1.2, 45, 49.85, 18.54, 6, 4, 'r'],
        ['opa', 'Opava', 3, 'ost', ['ind'], 1, 1.0, 46, 49.94, 17.90, 0, -8, 't'],
        ['kla', 'Klatovy', 3, 'plz', ['agr'], 0, 0.9, 42, 49.40, 13.30, 0, 0, 'b'],
        ['kvy', 'Karlovy Vary', 3, 'plz', ['spa'], 1, 1.4, 52, 50.23, 12.87, 0, 0, 'l'],
        ['pre', 'Přerov', 3, 'olo', ['rail'], 1, 1.1, 47, 49.46, 17.45, 14, 8, 'r'],
        ['pro', 'Prostějov', 3, 'olo', ['agr'], 0, 1.0, 43, 49.47, 17.11, -6, 14, 'b'],
        ['jab', 'Jablonec', 3, 'lib', ['ind'], 0, 1.25, 44, 50.72, 15.17, 10, 10, 'r'],
        ['mos', 'Most', 3, 'lib', ['ore', 'en'], 1, 1.05, 43, 50.50, 13.64, 0, 0, 'l'],
        ['par', 'Pardubice', 3, 'hra', ['en'], 0, 1.0, 46, 50.04, 15.78, 0, 8, 'b'],
        ['tru', 'Trutnov', 3, 'hra', ['spa'], 0, 1.4, 41, 50.56, 15.91, 0, 0, 'r']
    ]
};

/** Sąsiedztwo wojewódzkich (połączenia między nimi); Stolica łączy się z każdym wojewódzkim, powiatowe ze swoim wojewódzkim. */
const CITY_VOIV_NEIGHBORS = {
    PL: [['krk', 'kat'], ['poz', 'gda'], ['poz', 'wro'], ['wro', 'kat'], ['lod', 'kat'], ['lod', 'poz']],
    DE: [['ham', 'kol'], ['kol', 'fra'], ['fra', 'stu'], ['stu', 'mun'], ['lei', 'mun'], ['ham', 'lei']],
    US: [['nyc', 'bos'], ['nyc', 'chi'], ['chi', 'hou'], ['chi', 'sea'], ['lax', 'sea'], ['lax', 'hou']],
    CZ: [['brn', 'olo'], ['olo', 'ost'], ['hra', 'lib'], ['hra', 'olo'], ['plz', 'brn'], ['lib', 'plz']]
};
/** Wyjątki H6: miasta otwarte na start bez otwartego wojewódzkiego dostają połączenie z najbliższym otwartym. */
const CITY_START_LINKS = { PL: [['poz', 'leg'], ['waw', 'bel']], DE: [], US: [], CZ: [['pra', 'mos']] };
/** Połączenia, które na start mają też kolej (reszta: droga). */
const CITY_START_RAIL = { PL: [['waw', 'krk'], ['waw', 'gda'], ['waw', 'poz'], ['krk', 'kat'], ['gda', 'gdy']], DE: [['ber', 'ham'], ['ber', 'fra'], ['kol', 'fra']], US: [['was', 'nyc'], ['nyc', 'phl']], CZ: [['pra', 'brn'], ['brn', 'olo'], ['olo', 'ost']] };

/** Rzut mapy (H26): x = (dł − dł0) × c × k + x0 + dx; y = (szer0 − szer) × k + y0 + dy; viewBox -30 -10 800 700. */
const CITY_MAP_VIEWBOX = '-30 -10 800 700';
const CITY_MAPS = {
    PL: { lon0: 14, lat0: 54.9, c: 0.6157, k: 112, x0: 10, y0: 10,
        out: 'M664,121 667,170 686,213 686,258 644,280 666,333 667,382 702,479 694,512 660,524 597,617 615,667 600,661 535,618 485,634 453,623 412,646 377,607 349,622 344,615 313,560 262,553 255,518 208,506 198,534 160,512 164,480 113,471 80,434 52,363 58,325 40,265 15,225 34,195 18,138 65,105 173,54 260,16 329,35 334,62 400,63 485,76 612,74 647,86Z' },
    DE: { lon0: 5.8, lat0: 55.1, c: 0.6266, k: 84, x0: 130, y0: 10,
        out: 'M541,532 522,571 503,582 511,637 505,651 489,634 464,632 426,647 379,643 372,665 346,642 329,646 273,621 263,639 218,638 224,579 251,521 175,506 151,484 153,447 143,427 149,371 140,283 172,283 185,251 198,175 188,146 198,128 243,123 252,142 288,101 276,69 274,22 313,33 347,20 348,52 401,72 401,102 454,86 484,63 543,96 568,123 580,165 565,188 585,218 598,263 594,291 615,345 592,354 578,344 565,360 527,377 507,398 469,416 478,441 484,476 511,496Z' },
    CZ: { lon0: 12.0, lat0: 51.1, c: 0.6455, k: 158, x0: 10, y0: 130,
        out: 'M516,525 469,495 421,504 341,455 306,468 249,531 173,481 115,413 63,375 53,309 34,261 109,228 147,188 220,157 246,127 272,146 318,128 366,181 442,193 436,237 491,269 507,230 576,247 586,296 662,305 709,383 678,383 663,411 639,419 632,455 613,462 611,478 576,493 530,490Z' },
    US: { lon0: -125, lat0: 49.5, c: 0.788, k: 15.8, x0: 10, y0: 140,
        out: 'M37,148 382,148 382,142 386,142 392,153 425,161 455,163 466,159 510,181 513,188 519,187 526,198 539,206 544,234 531,257 537,264 583,245 581,235 586,233 610,233 634,211 676,211 687,204 704,172 722,178 722,200 733,214 693,232 684,253 689,262 694,262 692,256 696,260 695,264 649,275 667,272 671,275 646,278 642,283 645,283 643,295 634,307 626,298 632,315 621,334 624,323 617,317 616,304 616,320 608,318 616,323 623,360 616,372 582,393 554,425 554,447 570,497 566,524 556,524 549,513 535,481 537,471 524,449 519,447 507,454 491,442 451,446 453,461 435,462 425,453 406,452 387,456 357,482 357,513 352,514 333,505 309,458 301,452 290,452 283,464 272,460 259,438 240,420 219,420 219,427 184,427 137,408 138,405 108,408 106,400 91,384 65,375 17,285 20,258 16,246 24,203 14,161 15,158 33,163 40,178 43,174Z' }
};

/** Definicje miast kraju (obiekty); kraj bez listy dostaje listę PL (H1: miasta tylko w kraju startowym). */
function getCityDefs(country) {
    const raw = CITY_DEFS_RAW[country] || CITY_DEFS_RAW.PL, map = CITY_MAPS[country] || CITY_MAPS.PL;
    return raw.map(([id, name, tier, region, tags, start, share, infra, lat, lon, dx, dy, lab, coast]) => ({
        id, name, tier, region, tags, start: !!start, share: share / 100, infra, lat, lon, lab, coast: !!coast,
        x: +((lon - map.lon0) * map.c * map.k + map.x0 + dx).toFixed(1), y: +((map.lat0 - lat) * map.k + map.y0 + dy).toFixed(1)
    }));
}

// 0.19.2d BD5: spółki miejskie (podmioty komunalne, nie OTC) — Stolica: dzisiejsze 9 + Transport Miejski i Koleje Stolicy;
// wojewódzkie 2–4 z listy, powiatowe 1 („Komunalna”). {c} = nazwa miasta. Zakres i udział w pokryciu „Komunalne” (pp) do karty miasta (makieta 59).
const MUNICIPAL_CAPITAL_EXTRA = [
    { name: 'Transport Miejski', type: 'Transport i logistyka', budget: 70000, scope: 'autobusy i tramwaje', cov: 4 },
    { name: 'Koleje Stolicy', type: 'Transport i logistyka', budget: 90000, scope: 'kolej podmiejska', cov: 3 }
];
const MUNICIPAL_SCOPES = { 'Oczyszczalnia Ścieków': ['ścieki', 3], 'Drogi i Zieleń': ['drogi i zieleń', 3], 'Sortownia Odpadów': ['odpady', 3], 'Elektrociepłownia': ['ciepło i prąd', 4], 'Stadion': ['sport', 1], 'Szpital Miejski': ['opieka', 2], 'Dom Kultury': ['kultura', 1], 'Wodociągi Miejskie': ['woda', 4], 'Kantor Miejski': ['wymiana walut', 0] };
const MUNICIPAL_TIER_TEMPLATES = {
    2: [{ name: 'Transport Miejski {c}', type: 'Transport i logistyka', budget: 35000, scope: 'autobusy i tramwaje', cov: 4 }, { name: 'Wodociągi {c}', type: 'Usługi', budget: 30000, scope: 'woda i ścieki', cov: 5 }, { name: 'Ciepłownia {c}', type: 'Energia', budget: 40000, scope: 'ciepło', cov: 4 }, { name: 'Komunalna {c}', type: 'Usługi', budget: 20000, scope: 'odpady i zieleń', cov: 4 }],
    3: [{ name: 'Komunalna {c}', type: 'Usługi', budget: 12000, scope: 'woda, odpady, zieleń', cov: 6 }]
};
