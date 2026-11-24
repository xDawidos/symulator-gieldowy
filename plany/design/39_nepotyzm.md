# 39. Nepotyzm 2–4 (CV, karta spółki państwowej, Poczta; 0.19.1a A6) — zaakceptowana 2026-11-25

Makieta: [makiety/39_nepotyzm.html](makiety/39_nepotyzm.html) (samodzielna). Spec: „Nepotyzm 2–4”. Bez nowych okien.

## Co pokazuje
| Miejsce | Treść | Dane | Markup / ARIA |
|---|---|---|---|
| CV i szkolenia, wiersz umiejętności (**wzór dla wszystkich**) | ikona, nazwa, odcinki poziomów, „poziom 2 z 4”, cena następnego poziomu albo „ukończone”, strzałka; nad listą „Konto prywatne” z kwotą | `skills`, `getSkillLevel`, `getTrainingCost`, `playerWallet.cash` | `ul.tr`, `button.tr-row[aria-expanded][aria-controls]` |
| Rozwinięcie umiejętności | wszystkie poziomy: numer, nazwa, działanie w 1 zdaniu, cena w PLN, ryzyko afery (tylko tam, gdzie jest); stan: „masz”, „Kup: 2 000 PLN”, „poziom N” z kłódką, „utracony” | `skills[id].levels` | `div.tr-body[id] > ol.np[aria-label]` |
| Karta spółki państwowej, „Wpływy” | „Sugestia sprzedaży”: suwak do 3%, liczba akcji, cena (kurs −2%), razem, szansa zgody słowem i liczbą, ryzyko afery 4%, data ostatniego użycia; „Sugestia inwestycji” z kłódką i „Nepotyzm 4” (od poziomu 4: wybór projektu albo pozycji planu) | `playerProfile.nepotism` | `label` + `input[type=range][aria-valuetext]`, `output` |
| Poczta | temat „Szwagier w ministerstwie” z ikoną kłódki i znacznikiem „poufne”; sekcje: zapowiedź ustawy, plany ministerstw, spółki państwowe; ryzyko 2% i posiadany pakiet, gdy gracz ma akcje tej spółki | zapowiedzi, plany, zdarzenie | `article.mail-body > section` |
| Po aferze | wpis w Gazecie, notka: podejrzenia +20, zaufanie −5, utracony poziom; w szkoleniach ramka przerywana, słowo „utracony” i data; można kupić ponownie | afera | `.note.down`, `li.is-lost` |

Szansa zgody słowem według skali z makiety 38 (60% wysoka, 30% umiarkowana, 10% bardzo niska). Nazwa gałęzi bez emoji („Nepotyzm”).

## Decyzje użytkownika (2026-11-25)
- **Bez objaśnień mechaniki w UI** (dotyczy całego zestawu 0.19.1): karta pokazuje stan i liczby, bez wzorów, warunków i przykładów. Zasady działania są w tym pliku i w Akademii.
- Umiejętności kosztują pieniądze z portfela prywatnego, nie punkty. Układ Nepotyzmu jest rozwijany i jest wzorem dla pozostałych umiejętności.

## Testy DOM
- Każda umiejętność z `getAvailableTrainings` ma wiersz `.tr-row`; `aria-expanded` zgodne z widocznością rozwinięcia; unikalne id.
- W rozwinięciu tyle poziomów, ile w `levels`, i najwyżej jeden przycisk „Kup”; cena = `getTrainingCost`, wyłączony przy braku pieniędzy na koncie prywatnym.
- Nigdzie w DOM nie ma „pkt” ani „punktów”.
- „Wpływy” tylko w spółce Skarbu Państwa i przy poziomie ≥ 2.
- Suwak nie przekracza 3% spółki ani pakietu Skarbu Państwa; suma = akcje × kurs × 0,98.
- Po użyciu w tym roku przycisk wyłączony z datą następnego użycia.
- Mail ma trzy sekcje albo zdanie „brak zapowiedzi”; ostrzeżenie tylko, gdy gracz ma akcje spółki z maila.
- Po aferze najwyższy poziom ma „utracony” i datę.
- Brak emoji.

## Dla czatu kodu
- „Sugestia inwestycji” (poziom 4) nie ma w zleceniu osobnej makiety. Ten sam blok `.nx-act`: lista wyboru (projekt z `INVESTMENT_CATALOG` albo pozycja planu ministerstwa), skutek „+10% oceny oferty Twojej spółki”, ryzyko 6%, przycisk „Zasugeruj inwestycję”, raz na rok.
- **Odchylenie od specyfikacji:** koszty 3 500 / 8 000 / 15 000 „pkt” to w kodzie wartości `cost`; gracz płaci PLN z konta prywatnego (`cost × TRAINING_COST_FACTOR` = 0,25, czyli 875 / 2 000 / 3 750 PLN; poziom 1: 300 PLN). **Ceny do strojenia** (użytkownik 2026-11-25): zmieniasz `cost`, układ zostaje. Afera: bez zwrotu pieniędzy, ponowny zakup za pełną cenę.
- **Zakres (dyrygent, 2026-11-25: wchodzi w AK):** użytkownik chce tego układu dla **wszystkich umiejętności** (zastępuje siatkę `article.cv-training` w `renderCvPanel`). Nowe są krótkie nazwy poziomów (`levels[].name`; część już je ma) i ikony umiejętności zamiast emoji w `skills[].name`. Odznaki (brąz, srebro, złoto) i `unlock-preview` analityka indeksowego zostają: odznaka przy nazwie, podgląd w rozwinięciu.
