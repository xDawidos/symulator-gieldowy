# 0.21 „Chaos” — szkic zakresu (2026-11-24)

Źródło: lista użytkownika z 2026-11-24 (pełne słowa w `lista_2026-11-24.md`). Numer 0.21 według użytkownika. Dotąd 0.21 to „Rynek pracy 2”: jego strajki wchłania Chaos, a reszta (pracownicy zakładają firmy, podkupowanie prywatnych inwestorów) dostaje nowy numer od dyrygenta. To szkic: przed kodem powstaje specyfikacja.

Stan w kodzie: `crises.js` ma linie kryzysów z 6 etapami (zapowiedź, wybuch, zarażanie, interwencja, dno, odbicie) i zarażaniem krajów, `core.js` zdarzenia, 0.13 strajki i związki, 0.14.1 wojny PR, `tied.js` sieć Tied. Chaos rozszerza te linie o fazy specjalne, a nie zastępuje ich.

## Podział (propozycja)

**0.21a Kryzysy** (fazy, spisek, reżimy, linie tematyczne, schrony i sejfy) i **0.21b Ulica i opinia** (strajki, agencje ochrony, popularność prezesów i firm, media i PR, analiza techniczna).

## 0.21a Kryzysy

**Fazy wspólne** (mapa na obecne etapy):

| Faza | Co się dzieje | Dzisiejszy etap |
|---|---|---|
| 1. Teoria | jeden mail „ważne” pisany niechlujnie, wygląda jak spam; gracz może go przegapić | nowe, przed „Zapowiedź” |
| 2. Niepokój | lekki wzrost cen surowców; spółka może zatrudnić prezesa lub zastępcę z cechą **foliarz** (większa szansa kryzysu, niestabilność spółki, wydatki na zabezpieczenie, łagodniejszy cios); także **głosiciel**, **paranoik**, **ignorant** (kary w kryzysie) | Zapowiedź |
| 3. Rozwój | mocniejsze wzrosty cen, braki, pierwsza firma słabnie, pieniądze uciekają z giełdy; zyskują metale szlachetne i schrony | Wybuch i zarażanie |
| 4. Apogeum | upada 1–3 firm (w grze łącznie w limicie dzisiejszych upadłości kryzysowych), największy spadek; interwencja państwa, rozwiązanie albo przeczekanie | Interwencja, dno |
| 5. Powrót | stopniowy powrót | Odbicie |
| 6. Fala wtórna | drugie, lżejsze uderzenie; zabiera jeszcze jedną spółkę | nowe |

**Fazy specjalne** (rzadkie, jedna na kryzys):
- **1.1 Spisek:** w Tied pojawia się wewnętrzny krąg „Conecdot” (inspiracja anonimowymi forami obrazkowymi w rodzaju 4chana: surowy układ, wątki, anonimowe wpisy; **własna nazwa, kolory, logo i teksty, nie kopia 1:1**, decyzja użytkownika). Wejście przez link z profilu. Bonusy do relacji z prezesami w kręgu. Propozycja rozwinięcia: zadania kręgu, fałszywe i prawdziwe przecieki, ryzyko zdemaskowania.
- **2.5 Samospełniająca się przepowiednia:** panika w kilku firmach, wypłaty klientów z funduszu.
- **3.5 Reżim (decyzja użytkownika):** przełącznik **włącz / wyłącz** w nowej grze (domyślnie włączone; można zmienić też w ustawieniach). Szansa **2,5% na nowy kryzys**; po każdym reżimie **0% przez 20 lat gry** (80 kw.). Najwyżej jeden reżim naraz, losowany raz na kryzys. **Uwaga o koszcie:** przy n kryzysach w grze szansa zobaczenia reżimu to 1 − 0,975ⁿ (5 kryzysów 12%, 10 kryzysów 22%), więc trzy pełne reżimy to dużo treści dla małej części graczy. Propozycja: wspólny silnik reżimu, a osobna treść tylko w tekstach, grafice i regułach A, B, C.
  - **A. Wojsko:** przejmuje część udziałów państwa; prezes NBP dostaje cechę Junta; przez 2 kadencje nie ma partii, zamiast nich grafika „rządu rady odbudowy” (inspiracja Papers, Please: pieczątki, dokumenty, szarości; **własna kompozycja, nie kopia 1:1**, decyzja użytkownika); większa stabilność; rynek nie łączy się z zagranicą; nowa spółka oddaje 5–10% akcji wojsku; losowe blokady handlu; mafia na poziomie 0 i pierwszy kontakt od nowa; typ klienta „były wojskowy”.
  - **B. Technokracja:** więcej technologii i wydatków na naukę; państwo wykupuje udziały w spółkach fintech, biotech, chemii, technologii; korupcja 0; klient „uczony”.
  - **C. Władza ludu:** nacjonalizacja spółek dóbr podstawowych i wojskowych (odszkodowanie 60–80% wartości, propozycja planowania), cecha prezesa „członek partii”, areszty prezesów, mniej startupów, spółki partyjne na giełdzie; upada najpóźniej po 4 latach po strajkach w stoczni. Klasy: bardzo bogaci znikają, bogaci do 1%.
  - Fundusz gracza nigdy nie znika, a odszkodowanie za nacjonalizację trafia do funduszu.
- **4.5.1 Koniec jest bliski:** wyprzedaż prawie wszystkiego, bardzo rzadka. **4.5.2 Wsparcie zewnętrzne:** giełda zagraniczna przejmuje naszą (korzysta z połączenia `taken`, zakazanego przy zjednoczonej giełdzie), klient „turysta”, od razu faza 5. **4.5.3 Otworzyć sejfy:** państwo zadłuża się i podnosi podatki. **4.1 Fałszywy kryzys:** nie było podstaw.

**Linie tematyczne:**
- **Kultyści boga zarazy (biotech; nazwa i „Imperator” zostają, decyzja użytkownika):** 1. Pogłoski o ogrodzie zarazy; 2. Dziadek nowym bogiem; 3. Nadchodzi zaraza; 4. Wybuchy w laboratoriach, roślinność mutuje; 5. Nadejście „Imperatora”. Teksty, postacie i grafika własne.
- **Wyprzedany papier** (żywność i dobra), **UFO porywa ludzi** (turystyka).

**Schrony i sejfy:** spółka specjalna buduje je dla firm i państwa (bezpieczeństwo); po kryzysie banki oferują gwarancje i sejfy.

## 0.21b Ulica i opinia

- **Strajki innych grup:** ekolodzy, naukowcy, mieszkańcy; blokują inwestycje, prawa, wydobycie, transport; mogą przejść w zamieszki. Odpowiedź spółki: akcje jako rekompensata, siła, negocjacje, reorganizacja, czekanie.
- **Agencje ochrony:** 4–6 firm, kwartalny koszt, wpis „chronione przez” w Przeglądzie spółki; losowe przejęcia między nimi; ostatnie 2 wchodzą na giełdę jako podsektor Ochrona w Usługach (zmiana po przeglądzie 0.19.5; użytkownik pisał o Obronności).
- **Popularność:** prezes szanowany / neutralny / nielubiany (kurs, rozwój, strajki); firma 1–10 w każdym mieście (festyny w górę, zanieczyszczenie w dół, drobne zdarzenia w PR spółki).
- **Media i PR:** media zarabiają na reklamach spółek i mogą za opłatą atakować PR celu; poprawiona mechanika wojen PR (dziś mało znacząca).
- **Analiza techniczna (5 wskaźników na wykresie spółki):** średnia krocząca, RSI, MACD, wstęgi Bollingera, wolumen. Żeby miało to oparcie: część botów handluje według sygnału, więc sygnał daje małą, zmienną przewagę (celność 45–60%, losowana na kwartał, ≤ 0,3% kursu na tydzień). Wskaźnik kończy się oszustwem, gdy jego skuteczność spada. Test: strategia samego sygnału w serii nie bije GIG o więcej niż 1 pp.

## Ryzyka

- Więcej upadków i paniki może obniżyć GIG poniżej celu 10–13%: pomiar częstości kryzysów przed i po, fazy specjalne liczone w budżecie tych samych zdarzeń.
- Reżim zmienia klasy, partie, budżet i posiadanie spółek: migracja wstecz po upadku (własność, wybory, klienci), zapis stanu sprzed reżimu.
- Treść: teksty kryzysów wymagają wielu wpisów; limit maili 3 na kwartał zostaje.

## Pytania do specyfikacji

1. Czy przełącznik reżimów wyłącza też już trwający reżim (propozycja: nie, tylko nowe)?
2. Analiza techniczna w 0.21b czy wcześniej (np. 0.19.3)?
3. Które fazy specjalne mają być wybierane przez gracza (np. wewnętrzny krąg), a które losowe?
