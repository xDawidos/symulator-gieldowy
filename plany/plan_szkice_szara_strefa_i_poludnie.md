# Szkice: „Szara strefa 2” i „Globalne Południe” (2026-11-24)

Źródło: lista użytkownika z 2026-11-24. Numery: Globalne Południe w 0.23 (decyzja użytkownika co do kwitów), Szara strefa 2 bez numeru (do ustalenia z dyrygentem; propozycja: po 0.21, przed 0.23).

## Szara strefa 2

- **Kryptowaluty:** zakup w Szarej strefie za gotówkę z konta prywatnego; kurs o bardzo dużej zmienności (osobny, bez GIG); nie widać ich w aktywach funduszu, nie płacą podatku od razu, a wypłata to ryzyko wykrycia przez KNF i policję (rośnie z kwotą).
- **Więcej korupcji:** propozycje: ukrywanie przychodu w spółkach-słupach, lewe faktury, łapówki w urzędach miast (pozwolenia i działki z 0.19.2d), pranie przez lombardy, kupowanie głosów w wyborach samorządowych. Każda ma koszt, szansę wykrycia i skalę kary (wzór: `bribePolice`, A11 i A12 z 0.19.1a).
- **Działki:** tańszy zakup z szarej strefy (0.19.2d) to pierwszy krok.
- Zależność: 0.19.1a (mafia, policja, czarny rynek uprawnień), 0.19.2d (działki), 0.19.5a (lombardy, księgowość: błędy w raportach).

## Globalne Południe (część 0.23)

- **Nowe państwa** z listy niedostępnych dziś: rynki z surowcami, unikalnymi produktami i niskim rozwojem. Specyfikacja wybierze 3–5.
- **Etapy rozwoju firm za granicą:** obecność nieustrukturyzowana → przedstawicielstwo → oddział → spółka zależna → wejście na rynek. Łączy się z poziomami obecności z dawnego punktu 8 Multikulturalizmu (0.22) i Globalnymi korporacjami (0.23); wspólny model zamiast trzech.
- **Surowce i produkty unikalne** podnoszą opłacalność wejścia; kraj może odpowiedzieć neokolonizacją i walką z nią (wydarzenia, nacjonalizacja złóż).
- **Powolne łączenie giełd** zastępuje losowy system (`exchange_links.js`, 1–32% na kwartał): kraj zbliża się wraz z obecnością firm i handlem, a połączenie wynika z przejścia progu.
- **Kwity depozytowe (decyzja użytkownika):** na spółki z krajów jeszcze niepołączonych. Spółka szuka banku depozytariusza (zwykle filia inwestycyjna albo międzynarodowa banku z 0.19.5a); bank bierze opłatę i ustala przelicznik (np. 1 kwit na 2 akcje, 1:1, 2 kwity na akcję); kwity kosztują w PLN, ale zawierają ryzyko kursu. Po połączeniu giełd kwity zamieniają się na akcje. Uwaga: poprzednie kwity usunięto w 0.18.0 bez migracji (`countries.js:4`), więc to nowa mechanika.

Zależności: 0.19.4 Handel światowy (cła, umowy), 0.19.5 Sektory 2 (banki), 0.22 (silnik krajów).
