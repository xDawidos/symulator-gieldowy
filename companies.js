// =================================================================================
// companies.js: Spółki: technologie i R&D, opisy i prezesi, model spółek i wyników, dywidendy, inwestycje, startupy, zbrojeniówka, księgowość i audyt.
// Złączone pliki: technologies.js, descriptions.js, companies.js, dividends.js, investments.js, startups.js, defense.js, accounting.js (w kolejności ładowania).
// =================================================================================

// #################################################################################
// ## technologies.js
// #################################################################################

// Plik: technologies.js
const RESEARCH_MAINTENANCE_COST = 50; // Np. 50 PLN na tydzień czasu gry

const technologies = {
    // ### BADANIA OGÓLNE (dla wszystkich sektorów) ###
    'COMMON_MANAGEMENT_1': { name: "Szkolenie Agile",minResearchLevel: 2, description: "Wdrożenie zwinnych metodyk zarządzania projektami poprawia ogólną kondycję finansową firmy.", type: "wzmacnianie rozwoju", cost: 120, initialCashCost: 1200, sector: 'common', icon: '🧑‍🏫', applyEffect: (stock) => { stock.financialHealth += 0.5; logEvent(`🎓 Wdrożenie Agile w ${stock.name} poprawia jej kondycję.`); } },
    'COMMON_MARKETING_1': { name: "Kampania Marketingowa Online", description: "Zwiększona obecność w mediach społecznościowych pozytywnie wpływa na postrzeganie marki i cenę akcji.", type: "wzmacnianie pozycji na rynku", cost: 150, initialCashCost: 1500, sector: 'common', icon: '📈', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.03, 'positive'); logEvent(`📣 Udana kampania marketingowa podnosi wycenę ${stock.name}!`); } },
    'COMMON_LOGISTICS_1': { name: "Optymalizacja Logistyki", description: "Usprawnienie łańcucha dostaw zmniejsza wahania kursu związane z opóźnieniami.", type: "wzmacnianie ceny i zysków", cost: 180, initialCashCost: 1800, sector: 'common', icon: '🚚', applyEffect: (stock) => { stock.volatilityFactor *= 0.95; } },
    'COMMON_HR_1': { name: "Program Benefitów Pracowniczych", description: "Wprowadzenie benefitów pozapłacowych zwiększa satysfakcję załogi i stabilność operacyjną firmy.", type: "wzmacnianie rozwoju", cost: 100, initialCashCost: 1000, sector: 'common', icon: '🎁', applyEffect: (stock) => { stock.financialHealth += 0.25; stock.volatilityFactor *= 0.98; } },
    'COMMON_ECO_1': { name: "Certyfikat Eko-Odpowiedzialności", description: "Uzyskanie certyfikatu ekologicznego poprawia wizerunek firmy i przyciąga nowych inwestorów.", type: "wzmacnianie pozycji na rynku", cost: 200, initialCashCost: 2000, sector: 'common', icon: '🌿', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.04, 'positive'); } },
    'COMMON_IT_1': { name: "System ERP", description: "Wdrożenie zintegrowanego systemu planowania zasobów przedsiębiorstwa zwiększa efektywność.", type: "wzmacnianie rozwoju", cost: 300, initialCashCost: 3000, sector: 'common', icon: '💻', applyEffect: (stock) => { stock.financialHealth += 1.0; } },
    'COMMON_FINANCE_1': { name: "Zaawansowany Audyt Finansowy",minResearchLevel: 2, description: "Przeprowadzenie dogłębnego audytu pozwala zoptymalizować koszty i zwiększyć rentowność.", type: "wzmacnianie ceny i zysków", cost: 220, initialCashCost: 2200, sector: 'common', icon: '💰', applyEffect: (stock) => { stock.financialHealth += 0.5; stock.volatilityFactor *= 0.97; } },
    'COMMON_SECURITY_1': { name: "Systemy Cyberbezpieczeństwa", description: "Nowoczesne systemy ochrony danych zmniejszają ryzyko kryzysów wizerunkowych i kar finansowych.", type: "wzmacnianie rozwoju", cost: 280, initialCashCost: 2800, sector: 'common', icon: '🛡️', applyEffect: (stock) => { stock.volatilityFactor *= 0.92; } },
    'COMMON_AUTOMATION_1': { name: "Automatyzacja Procesów Biznesowych", description: "Automatyzacja powtarzalnych zadań biurowych obniża koszty i przyspiesza działanie firmy.", type: "wzmacnianie ceny i zysków", cost: 350, initialCashCost: 3500, sector: 'common', icon: '🤖', applyEffect: (stock) => { stock.financialHealth += 1.2; } },
    'COMMON_LEGAL_1': { name: "Optymalizacja Podatkowa",minResearchLevel: 2, description: "Nowa strategia podatkowa pozwala na legalne obniżenie obciążeń fiskalnych, co zwiększa zysk netto.", type: "wzmacnianie ceny i zysków", cost: 400, initialCashCost: 4000, sector: 'common', icon: '🧾', applyEffect: (stock) => { stock.financialHealth += 1.5; } },
    'COMMON_DATA_1': { name: "Analityka Big Data", description: "Wdrożenie narzędzi do analizy dużych zbiorów danych pozwala lepiej przewidywać trendy rynkowe.", type: "wzmacnianie pozycji na rynku", cost: 320, initialCashCost: 3200, sector: 'common', icon: '📊', applyEffect: (stock) => { stock.volatilityFactor *= 0.90; } },
    'COMMON_EXPANSION_1': { name: "Badanie Rynków Zagranicznych",minResearchLevel: 2, description: "Analiza potencjału eksportowego otwiera drzwi do przyszłej ekspansji i nowych źródeł przychodu.", type: "wzmacnianie rozwoju", cost: 250, initialCashCost: 2500, sector: 'common', icon: '🌍', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.05, 'positive'); } },

    // ### BADANIA SEKTOROWE (9 TECHNOLOGII NA SEKTOR) ###

    // Przemysł
    'INDUSTRY_STEEL_1': { name: "Wzmocniona Stal", icon: '🔩', description: "Nowy stop stali jest lżejszy i bardziej wytrzymały.", type: "wzmacnianie ceny i zysków", cost: 200, initialCashCost: 2000, sector: 'Przemysł', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.04, 'positive'); } },
    'INDUSTRY_EXCAVATOR_1': { name: "Nowoczesne Koparki", icon: '🏗️', description: "Większa wydajność maszyn budowlanych przyspiesza realizację kontraktów.", type: "wzmacnianie rozwoju", cost: 220, initialCashCost: 2200, sector: 'Przemysł', applyEffect: (stock) => { stock.financialHealth += 1.0; } },
    'INDUSTRY_PLASTAL_1': { name: "Plastal",minResearchLevel: 2, icon: '🧱', description: "Opatentowanie nowego, ultralekkiego kompozytu otwiera rynek premium.", type: "wzmacnianie ceny i zysków", cost: 300, initialCashCost: 3000, sector: 'Przemysł', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.08, 'positive'); } },
    'INDUSTRY_LOGISTICS_1': { name: "Logistyka Just-In-Time", icon: '📦', description: "Perfekcyjna logistyka redukuje koszty magazynowania.", type: "wzmacnianie rozwoju", cost: 180, initialCashCost: 1800, sector: 'Przemysł', applyEffect: (stock) => { stock.financialHealth += 0.8; } },
    'INDUSTRY_ROBO_1': { name: "Roboinżynieria",minResearchLevel: 2, icon: '🦾', description: "Automatyzacja linii produkcyjnej zwiększa wydajność i jakość.", type: "wzmacnianie ceny i zysków", cost: 400, initialCashCost: 4000, sector: 'Przemysł', applyEffect: (stock) => { stock.financialHealth += 1.2; stock.volatilityFactor *= 0.95; } },
    'INDUSTRY_TRAINING_1': { name: "Szkolenia Pracowników", icon: '👷', description: "Podniesienie kwalifikacji załogi poprawia bezpieczeństwo i efektywność.", type: "wzmacnianie rozwoju", cost: 150, initialCashCost: 1500, sector: 'Przemysł', applyEffect: (stock) => { stock.financialHealth += 0.5; } },
    'INDUSTRY_QUANTUM_BARRACKS_1': { name: "Baraki Kwantowe",minResearchLevel: 2, icon: '🌌', description: "Zastosowanie fizyki kwantowej do... budowy baraków? Brzmi innowacyjnie.", type: "wzmacnianie pozycji na rynku", cost: 500, initialCashCost: 5000, sector: 'Przemysł', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.10, 'positive'); } },
    'INDUSTRY_SUPERMETAL_1': { name: "Supermetal", icon: '✨', description: "Odkrycie stopu o niemal niezniszczalnych właściwościach.", type: "wzmacnianie ceny i zysków", cost: 700, initialCashCost: 7000, sector: 'Przemysł', applyEffect: (stock) => { stock.volatilityFactor *= 0.7; applyPriceEffect(stock.symbol, 0.15, 'positive'); } },
    'INDUSTRY_TRUCK_1': { name: "Powiększone Ciężarówki", icon: '🚛', description: "Zwiększenie ładowności floty transportowej o 15%. Proste i skuteczne.", type: "wzmacnianie rozwoju", cost: 240, initialCashCost: 2400, sector: 'Przemysł', applyEffect: (stock) => { stock.financialHealth += 1.1; } },

    // Bankowość
    'BANKING_EWALLET_1': { name: "E-Bankowość Mobilna", icon: '📱', description: "Nowa, intuicyjna aplikacja mobilna przyciąga młodszych klientów.", type: "wzmacnianie pozycji na rynku", cost: 250, initialCashCost: 2500, sector: 'Bankowość', applyEffect: (stock) => { stock.financialHealth += 0.75; } },
    'BANKING_CRYPTO_1': { name: "Integracja z Kryptowalutami", icon: '₿', description: "Możliwość handlu kryptowalutami przyciąga nowych, ryzykujących inwestorów.", type: "wzmacnianie pozycji na rynku", cost: 350, initialCashCost: 3500, sector: 'Bankowość', applyEffect: (stock) => { stock.volatilityFactor *= 1.2; applyPriceEffect(stock.symbol, 0.05, 'positive');} },
    'BANKING_AI_ADVISOR_1': { name: "Doradca Inwestycyjny AI", icon: '🤖', description: "Automatyczny doradca pomaga klientom w zarządzaniu portfelem, zwiększając przychody z opłat.", type: "wzmacnianie ceny i zysków", cost: 400, initialCashCost: 4000, sector: 'Bankowość', applyEffect: (stock) => { stock.financialHealth += 1.5; } },
    'BANKING_SECURITY_2': { name: "Sejfy w Innym Wymiarze",minResearchLevel: 2, icon: '🌀', description: "Przełomowa, kwantowa technologia zabezpieczeń staje się legendą na rynku.", type: "wzmacnianie pozycji na rynku", cost: 500, initialCashCost: 5000, sector: 'Bankowość', applyEffect: (stock) => { stock.volatilityFactor *= 0.8; stock.financialHealth += 1.0; } },
    'BANKING_PAPER_1': { name: "Lepszy Papier do Banknotów", icon: '💵', description: "Opracowanie trwalszego i bezpieczniejszego materiału na banknoty.", type: "wzmacnianie rozwoju", cost: 180, initialCashCost: 1800, sector: 'Bankowość', applyEffect: (stock) => { stock.financialHealth += 0.6; } },
    'BANKING_PRINTER_1': { name: "Drukarki Pieniędzy", icon: '🖨️', description: "Usprawnienie procesu druku banknotów. Plotki mówią, że czasem się 'zacina' i drukuje za dużo...", type: "wzmacnianie ceny i zysków", cost: 280, initialCashCost: 2800, sector: 'Bankowość', applyEffect: (stock) => { stock.financialHealth += 1.0; } },
    'BANKING_CRASH_AI_1': { name: "AI Przewidujące Krachy",minResearchLevel: 2, icon: '🔮', description: "System wczesnego ostrzegania przed kryzysami, co znacząco stabilizuje portfel banku.", type: "wzmacnianie rozwoju", cost: 600, initialCashCost: 6000, sector: 'Bankowość', applyEffect: (stock) => { stock.volatilityFactor *= 0.75; } },
    'BANKING_UNLIMITED_CARD_1': { name: "Nielimitowane Karty Kredytowe", icon: '💳', description: "Oferta kart kredytowych bez limitu dla najbogatszych klientów. Bardzo dochodowe, bardzo ryzykowne.", type: "wzmacnianie ceny i zysków", cost: 450, initialCashCost: 4500, sector: 'Bankowość', applyEffect: (stock) => { stock.financialHealth += 2.0; stock.volatilityFactor *= 1.3; } },

    // Żywność
    'FOOD_ECO_PACKAGING_1': { name: "Ekoplastik", icon: '♻️', description: "Biodegradowalne opakowania poprawiają wizerunek firmy.", type: "wzmacnianie pozycji na rynku", cost: 160, initialCashCost: 1600, sector: 'Żywność', applyEffect: (stock) => { stock.financialHealth += 0.4; } },
    'FOOD_TASTER_1': { name: "Automatyczni Testerzy Żywności", icon: '🧪', description: "System AI do kontroli jakości eliminuje ryzyko wadliwych partii produktu.", type: "wzmacnianie rozwoju", cost: 200, initialCashCost: 2000, sector: 'Żywność', applyEffect: (stock) => { stock.volatilityFactor *= 0.9; } },
    'FOOD_HYDRO_1': { name: "Baseny Hydroponiczne", icon: '🌱', description: "Własne uprawy hydroponiczne uniezależniają firmę od wahań cen na rynku rolnym.", type: "wzmacnianie ceny i zysków", cost: 300, initialCashCost: 3000, sector: 'Żywność', applyEffect: (stock) => { stock.financialHealth += 1.0; stock.volatilityFactor *= 0.92; } },
    'FOOD_VITAMIN_1': { name: "Sok Multiwitamina",minResearchLevel: 2, icon: '🧃', description: "Wprowadzenie na rynek nowego, prozdrowotnego produktu staje się hitem sprzedażowym.", type: "wzmacnianie pozycji na rynku", cost: 220, initialCashCost: 2200, sector: 'Żywność', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.06, 'positive'); } },
    'FOOD_NO_ROT_1': { name: "Niegnijąca Mąka",minResearchLevel: 2, icon: '🍞', description: "Opatentowanie metody przechowywania, która rewolucjonizuje logistykę i zapasy.", type: "wzmacnianie rozwoju", cost: 280, initialCashCost: 2800, sector: 'Żywność', applyEffect: (stock) => { stock.financialHealth += 1.2; } },
    'FOOD_EDIBLE_CUP_1': { name: "Jadalne Kubki",minResearchLevel: 2, icon: '☕', description: "Innowacyjny, ekologiczny produkt, który staje się viralem w mediach.", type: "wzmacnianie pozycji na rynku", cost: 190, initialCashCost: 1900, sector: 'Żywność', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.05, 'positive'); } },
    'FOOD_BOWL_1': { name: "Chlebowe Miski", icon: '🥣', description: "Wprowadzenie jadalnych misek do zup. Genialne w swojej prostocie.", type: "wzmacnianie pozycji na rynku", cost: 150, initialCashCost: 1500, sector: 'Żywność', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.03, 'positive'); } },
    'FOOD_3D_MEAT_1': { name: "Mięso z Drukarki 3D", icon: '🥩', description: "Rozpoczęcie produkcji syntetycznego mięsa, które idealnie imituje prawdziwe.", type: "wzmacnianie cen i zysków", cost: 500, initialCashCost: 5000, sector: 'Żywność', applyEffect: (stock) => { stock.financialHealth += 1.8; } },
    'FOOD_STUDENT_MIX_1': { name: "Mieszanka Studencka Premium", icon: '🥜', description: "Nowa, luksusowa wersja mieszanki studenckiej z rzadkimi orzechami. Hit w korporacjach.", type: "wzmacnianie ceny i zysków", cost: 120, initialCashCost: 1200, sector: 'Żywność', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.02, 'positive'); } },

    // Gaming
    'GAMING_CONSOLE_1': { name: "Nowa Konsola", icon: '🎮', description: "Wypuszczenie własnej konsoli tworzy zamknięty, dochodowy ekosystem.", type: "wzmacnianie pozycji na rynku", cost: 1000, initialCashCost: 10000, sector: 'Gaming', applyEffect: (stock) => { stock.financialHealth += 3; applyPriceEffect(stock.symbol, 0.20, 'positive'); } },
    'GAMING_VR_1': { name: "Gry na Okulary VR", icon: '🕶️', description: "Wejście na nową, obiecującą platformę VR przyciąga entuzjastów technologii.", type: "wzmacnianie rozwoju", cost: 300, initialCashCost: 3000, sector: 'Gaming', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.07, 'positive'); } },
    'GAMING_ADDICTION_1': { name: "System Uzależniania Graczy",minResearchLevel: 2, icon: '🎰', description: "Kontrowersyjny, ale skuteczny system pętli behawioralnych maksymalizuje przychody.", type: "wzmacnianie ceny i zysków", cost: 400, initialCashCost: 4000, sector: 'Gaming', applyEffect: (stock) => { stock.financialHealth += 2.0; stock.volatilityFactor *= 1.1; } },
    'GAMING_SLEEP_1': { name: "Granie Przez Sen",minResearchLevel: 2, icon: '😴', description: "Technologia pozwalająca na zdobywanie postępów w grze podczas snu. Gracze to kochają.", type: "wzmacnianie pozycji na rynku", cost: 600, initialCashCost: 6000, sector: 'Gaming', applyEffect: (stock) => { stock.financialHealth += 1.5; } },
    'GAMING_ENGINE_1': { name: "Własny Silnik Graficzny", icon: '🖼️', description: "Stworzenie własnego silnika uniezależnia od zewnętrznych firm i obniża koszty.", type: "wzmacnianie rozwoju", cost: 500, initialCashCost: 5000, sector: 'Gaming', applyEffect: (stock) => { stock.financialHealth += 1.0; stock.volatilityFactor *= 0.9; } },
    'GAMING_CLOUD_1': { name: "Granie w Chmurze", icon: '☁️', description: "Uruchomienie własnej platformy do streamingu gier otwiera nowe źródło subskrypcji.", type: "wzmacnianie ceny i zysków", cost: 700, initialCashCost: 7000, sector: 'Gaming', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.15, 'positive'); } },
    'GAMING_AI_QUEST_1': { name: "AI Generujące Questy", icon: '✍️', description: "System AI, który tworzy nieskończoną liczbę zadań dla graczy, utrzymując ich zaangażowanie.", type: "wzmacnianie pozycji na rynku", cost: 450, initialCashCost: 4500, sector: 'Gaming', applyEffect: (stock) => { stock.financialHealth += 1.2; } },
    'GAMING_DREAM_MICRO_1': { name: "Mikrotransakcje w Snach", icon: '🌙', description: "Gracze mogą kupować przedmioty we śnie. Zyski są nierealne.", type: "wzmacnianie ceny i zysków", cost: 900, initialCashCost: 9000, sector: 'Gaming', applyEffect: (stock) => { stock.financialHealth += 4.0; } },
    'GAMING_PORTABLE_PAD_1': { name: "Przenośne Pady", icon: '🕹️', description: "Kompaktowe, wysokiej jakości kontrolery do gier mobilnych stają się rynkowym hitem.", type: "wzmacnianie pozycji na rynku", cost: 250, initialCashCost: 2500, sector: 'Gaming', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.06, 'positive'); } },

    // Technologia
    'TECH_CLOUD_2': { name: "Chmura w Chmurze", icon: '☁️', description: "Abstrakcyjna optymalizacja infrastruktury chmurowej, która (podobno) działa.", type: "wzmacnianie rozwoju", cost: 300, initialCashCost: 3000, sector: 'Technologia', applyEffect: (stock) => { stock.financialHealth += 1.0; } },
    'TECH_ZERO_G_1': { name: "Serwery w Stanie Nieważkości", icon: '🛰️', description: "Przechowywanie danych na orbicie zmniejsza koszty chłodzenia i jest bardzo medialne.", type: "wzmacnianie pozycji na rynku", cost: 800, initialCashCost: 8000, sector: 'Technologia', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.18, 'positive'); } },
    'TECH_PATENT_1': { name: "Nowe Patenty", icon: '⚖️', description: "Zabezpieczenie kluczowych technologii patentami generuje stały dochód z licencji.", type: "wzmacnianie ceny i zysków", cost: 400, initialCashCost: 4000, sector: 'Technologia', applyEffect: (stock) => { stock.financialHealth += 1.5; } },
    'TECH_AGENT_AI_1': { name: "Agenci AI", icon: '🤖', description: "Autonomiczni agenci AI, którzy samodzielnie piszą i sprzedają oprogramowanie.", type: "wzmacnianie ceny i zysków", cost: 1200, initialCashCost: 12000, sector: 'Technologia', applyEffect: (stock) => { stock.financialHealth += 4; } },
    'TECH_FAB_1': { name: "Fabryki Komponentów", icon: '🏭', description: "Budowa własnej fabryki półprzewodników uniezależnia od azjatyckich dostawców.", type: "wzmacnianie rozwoju", cost: 900, initialCashCost: 9000, sector: 'Technologia', applyEffect: (stock) => { stock.volatilityFactor *= 0.7; stock.financialHealth += 2.0; } },
    'TECH_QUANTUM_1': { name: "Komputery Kwantowe",minResearchLevel: 2, icon: '⚛️', description: "Przełom w obliczeniach kwantowych daje firmie ogromną przewagę technologiczną.", type: "wzmacnianie pozycji na rynku", cost: 1500, initialCashCost: 15000, sector: 'Technologia', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.30, 'positive'); } },
    'TECH_HOLO_1': { name: "Holograficzne Telekonferencje",minResearchLevel: 2, icon: '👨‍🚀', description: "System do telekonferencji, który wyświetla rozmówców jako trójwymiarowe hologramy.", type: "wzmacnianie pozycji na rynku", cost: 600, initialCashCost: 6000, sector: 'Technologia', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.12, 'positive'); } },
    'TECH_SELF_WRITE_1': { name: "Samospisujące się Oprogramowanie", icon: '✍️', description: "Stworzenie kodu, który sam się rozwija i naprawia. Przerażające i genialne.", type: "wzmacnianie rozwoju", cost: 2000, initialCashCost: 20000, sector: 'Technologia', applyEffect: (stock) => { stock.financialHealth += 5; } },
    'TECH_NEURAL_1': { name: "Neuralink-as-a-Service",minResearchLevel: 2, icon: '🧠', description: "Platforma chmurowa do zarządzania implantami neuronowymi. Przyszłość jest teraz.", type: "wzmacnianie ceny i zysków", cost: 1800, initialCashCost: 18000, sector: 'Technologia', applyEffect: (stock) => { stock.financialHealth += 3; applyPriceEffect(stock.symbol, 0.20, 'positive'); } },

    // Nieruchomości
    'REALTY_SMART_HOME_1': { name: "System Smart Home", icon: '🏠', description: "Integracja mieszkań z systemem inteligentnego domu staje się standardem w ofercie.", type: "wzmacnianie ceny i zysków", cost: 250, initialCashCost: 2500, sector: 'Nieruchomości', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.05, 'positive'); } },
    'REALTY_MODULAR_1': { name: "Budownictwo Modułowe", icon: '📦', description: "Wdrożenie technologii budowy z prefabrykatów skraca czas i obniża koszty inwestycji.", type: "wzmacnianie rozwoju", cost: 350, initialCashCost: 3500, sector: 'Nieruchomości', applyEffect: (stock) => { stock.financialHealth += 1.5; } },
    'REALTY_3DPRINT_1': { name: "Domy z Drukarki 3D",minResearchLevel: 2, icon: '🖨️', description: "Zastosowanie druku 3D do wznoszenia budynków rewolucjonizuje rynek budowlany.", type: "wzmacnianie rozwoju", cost: 600, initialCashCost: 6000, sector: 'Nieruchomości', applyEffect: (stock) => { stock.financialHealth += 2.0; stock.volatilityFactor *= 0.85; } },
    'REALTY_GREEN_ROOF_1': { name: "Zielone Dachy", icon: '🌿', description: "Standardowe wyposażanie budynków w zielone dachy i systemy odzysku wody.", type: "wzmacnianie pozycji na rynku", cost: 200, initialCashCost: 2000, sector: 'Nieruchomości', applyEffect: (stock) => { stock.financialHealth += 0.5; applyPriceEffect(stock.symbol, 0.03, 'positive'); } },
    'REALTY_METAVERSE_1': { name: "Wirtualne Nieruchomości", icon: '🌐', description: "Sprzedaż działek i apartamentów w popularnym metawersum jako nowa gałąź biznesu.", type: "wzmacnianie ceny i zysków", cost: 400, initialCashCost: 4000, sector: 'Nieruchomości', applyEffect: (stock) => { stock.financialHealth += 1.0; stock.volatilityFactor *= 1.2; } },
    'REALTY_ANTIGRAV_1': { name: "Antygrawitacyjne Fundamenty",minResearchLevel: 2, icon: '🚀', description: "Pozwalają budować na dowolnym terenie. Fizycy twierdzą, że to niemożliwe, ale działa.", type: "wzmacnianie pozycji na rynku", cost: 1500, initialCashCost: 15000, sector: 'Nieruchomości', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.35, 'positive'); } },
    'REALTY_UNDERGROUND_1': { name: "Luksusowe Bunkry", icon: ' bunkers.png', description: "Budowa luksusowych, samowystarczalnych bunkrów dla najbogatszych.", type: "wzmacnianie ceny i zysków", cost: 700, initialCashCost: 7000, sector: 'Nieruchomości', applyEffect: (stock) => { stock.financialHealth += 2.2; } },
    'REALTY_AI_ARCHITECT_1': { name: "Architekt AI",minResearchLevel: 2, icon: '🏛️', description: "AI, która projektuje zoptymalizowane i piękne budynki w ułamku sekundy.", type: "wzmacnianie rozwoju", cost: 450, initialCashCost: 4500, sector: 'Nieruchomości', applyEffect: (stock) => { stock.financialHealth += 1.8; } },
    'REALTY_DYNAMIC_WALLS_1': { name: "Dynamiczne Ściany", icon: '🧱', description: "System przesuwnych ścian pozwalający na dowolną rekonfigurację mieszkania.", type: "wzmacnianie pozycji na rynku", cost: 380, initialCashCost: 3800, sector: 'Nieruchomości', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.07, 'positive'); } },

    // Energia
    'ENERGY_FUSION_1': { name: "Reaktor Fuzyjny",minResearchLevel: 2, requires: { subsector: 'Energetyka jądrowa', orTech: 'ENERGY_SMART_GRID_1' }, icon: '☀️', description: "Przełom w badaniach nad fuzją jądrową obiecuje tanią, czystą energię.", type: "wzmacnianie pozycji na rynku", cost: 2000, initialCashCost: 20000, sector: 'Energia', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.50, 'positive'); stock.financialHealth += 2; } },
    'ENERGY_BATTERY_1': { name: "Magazyny Bateryjne", icon: '🔋', description: "Rozwój technologii magazynowania energii stabilizuje sieć i zyski.", type: "wzmacnianie ceny i zysków", cost: 400, initialCashCost: 4000, sector: 'Energia', applyEffect: (stock) => { stock.volatilityFactor *= 0.8; } },
    'ENERGY_WIRELESS_1': { name: "Bezprzewodowy Przesył Energii", icon: '📡', description: "Technologia przesyłu energii na odległość eliminuje potrzebę budowy drogich linii energetycznych.", type: "wzmacnianie pozycji na rynku", cost: 1200, initialCashCost: 12000, sector: 'Energia', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.30, 'positive'); } },
    'ENERGY_SMART_GRID_1': { name: "Inteligentna Sieć (Smart Grid)", icon: '🌐', description: "Sieć energetyczna, która sama zarządza popytem i podażą, minimalizując straty.", type: "wzmacnianie rozwoju", cost: 500, initialCashCost: 5000, sector: 'Energia', applyEffect: (stock) => { stock.financialHealth += 2.0; stock.volatilityFactor *= 0.88; } },
    'ENERGY_BLACK_HOLE_1': { name: "Energia z Osobliwości",minResearchLevel: 2, icon: '⚫', description: "Niezwykle wydajne, choć nieco niepokojące źródło energii.", type: "wzmacnianie ceny i zysków", cost: 3000, initialCashCost: 30000, sector: 'Energia', applyEffect: (stock) => { stock.financialHealth += 10; } },
    'ENERGY_GEO_1': { name: "Geotermia Głębinowa", icon: '🌋', description: "Odwierty do jądra Ziemi pozwalają na pozyskanie niemal nieskończonej energii.", type: "wzmacnianie rozwoju", cost: 800, initialCashCost: 8000, sector: 'Energia', applyEffect: (stock) => { stock.financialHealth += 3.0; } },
    'ENERGY_KINETIC_1': { name: "Płytki Kinetyczne",minResearchLevel: 2, icon: '🚶', description: "Płytki chodnikowe, które generują energię z kroków przechodniów.", type: "wzmacnianie pozycji na rynku", cost: 300, initialCashCost: 3000, sector: 'Energia', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.05, 'positive'); } },
    'ENERGY_SOLAR_PAINT_1': { name: "Farba Fotowoltaiczna",minResearchLevel: 2, icon: '🎨', description: "Farba, którą można pomalować dowolną powierzchnię, zamieniając ją w panel słoneczny.", type: "wzmacnianie ceny i zysków", cost: 600, initialCashCost: 6000, sector: 'Energia', applyEffect: (stock) => { stock.financialHealth += 1.5; applyPriceEffect(stock.symbol, 0.10, 'positive'); } },
    'ENERGY_ALGAE_1': { name: "Biopaliwo z Alg", icon: '🌿', description: "Wydajne i ekologiczne paliwo produkowane w bioreaktorach z alg.", type: "wzmacnianie rozwoju", cost: 450, initialCashCost: 4500, sector: 'Energia', applyEffect: (stock) => { stock.financialHealth += 1.2; } },

    // Chemia
    'CHEM_GRAPHENE_1': { name: "Produkcja Grafenu", icon: '✒️', description: "Opanowanie masowej produkcji grafenu otwiera drzwi do rewolucji materiałowej.", type: "wzmacnianie pozycji na rynku", cost: 900, initialCashCost: 9000, sector: 'Chemia', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.25, 'positive'); } },
    'CHEM_SELF_HEAL_1': { name: "Polimery Samonaprawiające", icon: '🩹', description: "Tworzywa sztuczne, które same 'leczą' pęknięcia i zarysowania.", type: "wzmacnianie ceny i zysków", cost: 500, initialCashCost: 5000, sector: 'Chemia', applyEffect: (stock) => { stock.financialHealth += 1.5; applyPriceEffect(stock.symbol, 0.05, 'positive'); } },
    'CHEM_SMART_PAINT_1': { name: "Inteligentne Farby", icon: '🎨', description: "Farby, które zmieniają kolor w zależności od temperatury lub nastroju.", type: "wzmacnianie pozycji na rynku", cost: 300, initialCashCost: 3000, sector: 'Chemia', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.08, 'positive'); } },
    'CHEM_ALCHEMY_1': { name: "Alchemia Stosowana", icon: '🧪', description: "Transmutacja ołowiu w złoto. Wciąż na etapie eksperymentalnym, ale rynek jest podekscytowany.", type: "wzmacnianie ceny i zysków", cost: 2500, initialCashCost: 25000, sector: 'Chemia', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.60, 'positive'); } },
    'CHEM_WATER_FUEL_1': { name: "Paliwo z Wody",minResearchLevel: 2, icon: '💧', description: "Opatentowanie wydajnego katalizatora do elektrolizy wody.", type: "wzmacnianie rozwoju", cost: 1200, initialCashCost: 12000, sector: 'Chemia', applyEffect: (stock) => { stock.financialHealth += 4.0; } },
    'CHEM_CO2_CAPTURE_1': { name: "Wychwyt CO2 z Atmosfery", icon: '☁️', description: "Technologia, która zamienia dwutlenek węgla w użyteczne polimery. Niezwykle dochodowa i proekologiczna.", type: "wzmacnianie pozycji na rynku", cost: 800, initialCashCost: 8000, sector: 'Chemia', applyEffect: (stock) => { stock.financialHealth += 2.0; applyPriceEffect(stock.symbol, 0.15, 'positive'); } },
    'CHEM_PLASTIC_EATING_1': { name: "Enzymy trawiące plastik", icon: '🗑️', description: "Odkrycie enzymów, które w szybkim tempie rozkładają odpady z tworzyw sztucznych.", type: "wzmacnianie rozwoju", cost: 600, initialCashCost: 6000, sector: 'Chemia', applyEffect: (stock) => { stock.financialHealth += 2.5; } },
    'CHEM_AERO_GEL_1': { name: "Produkcja Aerożelu",minResearchLevel: 2, icon: '🧊', description: "Uruchomienie produkcji najlżejszego materiału stałego na świecie o niezwykłych właściwościach izolacyjnych.", type: "wzmacnianie ceny i zysków", cost: 400, initialCashCost: 4000, sector: 'Chemia', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.10, 'positive'); } },
    'CHEM_MED_POLYMER_1': { name: "Polimery Medyczne",minResearchLevel: 2, icon: '❤️', description: "Stworzenie biokompatybilnych polimerów do produkcji implantów i protez.", type: "wzmacnianie pozycji na rynku", cost: 450, initialCashCost: 4500, sector: 'Chemia', applyEffect: (stock) => { stock.financialHealth += 1.2; } },

    // Dobra konsumpcyjne
    'CONSUMER_3DPRINT_1': { name: "Druk 3D na Życzenie",minResearchLevel: 2, icon: '🖨️', description: "Możliwość personalizacji produktów za pomocą druku 3D przyciąga klientów premium.", type: "wzmacnianie pozycji na rynku", cost: 280, initialCashCost: 2800, sector: 'Dobra konsumpcyjne', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.06, 'positive'); } },
    'CONSUMER_SELF_CLEAN_1': { name: "Samoczyszczące Ubrania", icon: '👕', description: "Nanotechnologia w tkaninach, która odpycha brud i wodę.", type: "wzmacnianie ceny i zysków", cost: 400, initialCashCost: 4000, sector: 'Dobra konsumpcyjne', applyEffect: (stock) => { stock.financialHealth += 1.5; } },
    'CONSUMER_ETERNAL_BULB_1': { name: "Wieczna Żarówka",minResearchLevel: 2, icon: '💡', description: "Żarówka, która nigdy się nie przepala. Jednorazowy zakup, ale ogromny prestiż.", type: "wzmacnianie pozycji na rynku", cost: 600, initialCashCost: 6000, sector: 'Dobra konsumpcyjne', applyEffect: (stock) => { stock.volatilityFactor *= 0.8; applyPriceEffect(stock.symbol, 0.10, 'positive'); } },
    'CONSUMER_SMART_PACK_1': { name: "Inteligentne Opakowania", icon: '📦', description: "Opakowania, które informują o świeżości produktu lub same zamawiają uzupełnienie.", type: "wzmacnianie rozwoju", cost: 220, initialCashCost: 2200, sector: 'Dobra konsumpcyjne', applyEffect: (stock) => { stock.financialHealth += 0.8; } },
    'CONSUMER_SCENT_1': { name: "Personalizowane Zapachy", icon: '👃', description: "System AI, który tworzy unikalne perfumy na podstawie preferencji klienta.", type: "wzmacnianie pozycji na rynku", cost: 320, initialCashCost: 3200, sector: 'Dobra konsumpcyjne', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.07, 'positive'); } },
    'CONSUMER_SUSTAINABLE_1': { name: "Materiały z Recyklingu", icon: '♻️', description: "Pełne przejście na produkcję z materiałów pochodzących w 100% z recyklingu.", type: "wzmacnianie pozycji na rynku", cost: 250, initialCashCost: 2500, sector: 'Dobra konsumpcyjne', applyEffect: (stock) => { stock.financialHealth += 0.5; } },
    'CONSUMER_TELEPORT_1': { name: "Teleportacja Produktów", icon: '🌀', description: "Natychmiastowa dostawa do domu. Technologia wciąż niestabilna, czasem zamiast tostera pojawia się pingwin.", type: "wzmacnianie ceny i zysków", cost: 2000, initialCashCost: 20000, sector: 'Dobra konsumpcyjne', applyEffect: (stock) => { stock.financialHealth += 5.0; stock.volatilityFactor *= 1.5; } },
    'CONSUMER_LOYALTY_AI_1': { name: "Program Lojalnościowy AI",minResearchLevel: 2, icon: '❤️', description: "AI, które personalizuje zniżki i nagrody, maksymalizując lojalność klientów.", type: "wzmacnianie rozwoju", cost: 380, initialCashCost: 3800, sector: 'Dobra konsumpcyjne', applyEffect: (stock) => { stock.financialHealth += 1.2; } },
    'CONSUMER_UNIVERSAL_REMOTE_1': { name: "Uniwersalny Pilot", icon: '🎛️', description: "Jeden pilot do sterowania absolutnie wszystkim. Ostateczne rozwiązanie problemu pierwszego świata.", type: "wzmacnianie pozycji na rynku", cost: 420, initialCashCost: 4200, sector: 'Dobra konsumpcyjne', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.10, 'positive'); } },

    // Usługi
    'SERVICES_DRONE_1': { name: "Dostawy Dronami", icon: '🛸', description: "Automatyzacja 'ostatniej mili' w dostawach rewolucjonizuje logistykę firmy.", type: "wzmacnianie rozwoju", cost: 450, initialCashCost: 4500, sector: 'Usługi', applyEffect: (stock) => { stock.financialHealth += 1.8; } },
    'SERVICES_AI_LAWYER_1': { name: "Prawnik AI", icon: '⚖️', description: "AI, które analizuje dokumenty i przygotowuje pisma procesowe, obniżając koszty obsługi prawnej.", type: "wzmacnianie ceny i zysków", cost: 600, initialCashCost: 6000, sector: 'Usługi', applyEffect: (stock) => { stock.financialHealth += 2.0; } },
    'SERVICES_AI_SUPPORT_1': { name: "Wsparcie Klienta AI", icon: '🎧', description: "Chatboty i voiceboty, które są nieodróżnialne od ludzi i rozwiązują 99% problemów.", type: "wzmacnianie rozwoju", cost: 400, initialCashCost: 4000, sector: 'Usługi', applyEffect: (stock) => { stock.financialHealth += 1.5; } },
    'SERVICES_DIGITAL_TWIN_1': { name: "Cyfrowe Sobowtóry", icon: '👨‍💻', description: "Usługa tworzenia cyfrowych awatarów, które mogą uczestniczyć w spotkaniach za klienta.", type: "wzmacnianie pozycji na rynku", cost: 700, initialCashCost: 7000, sector: 'Usługi', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.12, 'positive'); } },
    'SERVICES_PREDICTIVE_1': { name: "Konserwacja Predykcyjna", icon: '🔧', description: "Systemy, które przewidują awarie maszyn, zanim one nastąpią, oferowane jako usługa.", type: "wzmacnianie ceny i zysków", cost: 500, initialCashCost: 5000, sector: 'Usługi', applyEffect: (stock) => { stock.volatilityFactor *= 0.85; stock.financialHealth += 1.0; } },
    'SERVICES_OUTSOURCE_DIMENSION_1': { name: "Outsourcing Międzywymiarowy", icon: '🌀', description: "Zlecanie zadań istotom z innych wymiarów. Taniej, ale komunikacja bywa trudna.", type: "wzmacnianie ceny i zysków", cost: 1500, initialCashCost: 15000, sector: 'Usługi', applyEffect: (stock) => { stock.financialHealth += 6.0; } },
    'SERVICES_CLOUD_PLATFORM_1': { name: "Własna Platforma Chmurowa",minResearchLevel: 2, icon: '☁️', description: "Stworzenie własnej infrastruktury chmurowej uniezależnia od gigantów i staje się nowym źródłem przychodu.", type: "wzmacnianie rozwoju", cost: 800, initialCashCost: 8000, sector: 'Usługi', applyEffect: (stock) => { stock.financialHealth += 2.5; } },
    'SERVICES_SUBSCRIPTION_1': { name: "Model Subskrypcyjny",minResearchLevel: 2, icon: '🔁', description: "Przejście z jednorazowych usług na model subskrypcyjny, zapewniający stały dopływ gotówki.", type: "wzmacnianie ceny i zysków", cost: 300, initialCashCost: 3000, sector: 'Usługi', applyEffect: (stock) => { stock.volatilityFactor *= 0.9; } },
    'SERVICES_ON_DEMAND_1': { name: "Eksperci na Żądanie",minResearchLevel: 2, icon: '💡', description: "Platforma łącząca firmy z wysoko wykwalifikowanymi ekspertami na godziny.", type: "wzmacnianie pozycji na rynku", cost: 350, initialCashCost: 3500, sector: 'Usługi', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.07, 'positive'); } },

    // Turystyka
    'TOURISM_VR_1': { name: "Wirtualne Wycieczki",minResearchLevel: 2, icon: '🌐', description: "Oferowanie wycieczek w wirtualnej rzeczywistości jako nowa gałąź przychodów.", type: "wzmacnianie ceny i zysków", cost: 320, initialCashCost: 3200, sector: 'Turystyka', applyEffect: (stock) => { stock.financialHealth += 1.0; } },
    'TOURISM_SPACE_1': { name: "Turystyka Kosmiczna",minResearchLevel: 2, icon: '🚀', description: "Organizacja lotów suborbitalnych dla najbogatszych klientów.", type: "wzmacnianie pozycji na rynku", cost: 2500, initialCashCost: 25000, sector: 'Turystyka', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.70, 'positive'); } },
    'TOURISM_AI_PLANNER_1': { name: "Planer Podróży AI", icon: '🗺️', description: "AI, które tworzy idealnie spersonalizowane plany podróży, maksymalizując satysfakcję klientów.", type: "wzmacnianie rozwoju", cost: 400, initialCashCost: 4000, sector: 'Turystyka', applyEffect: (stock) => { stock.financialHealth += 1.5; } },
    'TOURISM_UNDERWATER_HOTEL_1': { name: "Hotel Podwodny", icon: '🐠', description: "Budowa luksusowego hotelu na dnie oceanu. Ogromna atrakcja.", type: "wzmacnianie pozycji na rynku", cost: 1200, initialCashCost: 12000, sector: 'Turystyka', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.25, 'positive'); } },
    'TOURISM_LOYALTY_1': { name: "Globalny Program Lojalnościowy", icon: '⭐', description: "Wspólny program lojalnościowy z liniami lotniczymi i hotelami na całym świecie.", type: "wzmacnianie pozycji na rynku", cost: 300, initialCashCost: 3000, sector: 'Turystyka', applyEffect: (stock) => { stock.financialHealth += 0.8; } },
    'TOURISM_DYNAMIC_PRICING_1': { name: "Dynamiczne Wyceny", icon: '💲', description: "System AI, który w czasie rzeczywistym dostosowuje ceny wycieczek do popytu, maksymalizując zyski.", type: "wzmacnianie ceny i zysków", cost: 450, initialCashCost: 4500, sector: 'Turystyka', applyEffect: (stock) => { stock.financialHealth += 1.8; } },
    'TOURISM_TRANSLATOR_1': { name: "Tłumacz Neuronowy",minResearchLevel: 2, icon: '🗣️', description: "Urządzenie, które w czasie rzeczywistym tłumaczy rozmowy na dowolny język.", type: "wzmacnianie rozwoju", cost: 600, initialCashCost: 6000, sector: 'Turystyka', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.10, 'positive'); } },
    'TOURISM_TIME_TRAVEL_1': { name: "Podróże w Czasie (Symulacje)",minResearchLevel: 2, icon: '⏳', description: "Historyczne symulacje VR pozwalające 'odwiedzić' starożytny Rzym lub pole bitwy pod Grunwaldem.", type: "wzmacnianie pozycji na rynku", cost: 800, initialCashCost: 8000, sector: 'Turystyka', applyEffect: (stock) => { stock.financialHealth += 1.2; applyPriceEffect(stock.symbol, 0.15, 'positive'); } },
    'TOURISM_ECO_1': { name: "Ekoturystyka", icon: '🌲', description: "Certyfikowane, neutralne dla środowiska wycieczki, które stają się nowym, modnym trendem.", type: "wzmacnianie rozwoju", cost: 280, initialCashCost: 2800, sector: 'Turystyka', applyEffect: (stock) => { stock.financialHealth += 0.7; } },

    // Medycyna
    'MED_GENE_1': { name: "Terapie Genowe",minResearchLevel: 2, icon: '🧬', description: "Przełom w personalizowanych terapiach genowych daje nadzieję milionom pacjentów.", type: "wzmacnianie pozycji na rynku", cost: 1800, initialCashCost: 18000, sector: 'Medycyna', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.40, 'positive'); } },
    'MED_AI_DIAG_1': { name: "Diagnostyka AI", icon: '🩺', description: "System AI, który trafniej niż lekarze diagnozuje choroby ze zdjęć, rewolucjonizuje rynek.", type: "wzmacnianie rozwoju", cost: 600, initialCashCost: 6000, sector: 'Medycyna', applyEffect: (stock) => { stock.financialHealth += 2.5; } },
    'MED_NANOBOTS_1': { name: "Nanoboty Naprawcze",minResearchLevel: 2, icon: '🤖', description: "Mikroskopijne roboty krążące w krwiobiegu, które naprawiają uszkodzone komórki.", type: "wzmacnianie cen i zysków", cost: 2200, initialCashCost: 22000, sector: 'Medycyna', applyEffect: (stock) => { stock.financialHealth += 5.0; } },
    'MED_REGEN_CAPSULE_1': { name: "Kapsuły Regeneracyjne", icon: '🛌', description: "Urządzenia, które w ciągu kilku godzin leczą złamania i poważne urazy.", type: "wzmacnianie rozwoju", cost: 1500, initialCashCost: 15000, sector: 'Medycyna', applyEffect: (stock) => { stock.financialHealth += 4.0; } },
    'MED_ANTI_AGING_1': { name: "Odwracanie Starzenia",minResearchLevel: 2, icon: '👶', description: "Terapia, która cofa zegar biologiczny. Skutki uboczne są... nieznane.", type: "wzmacnianie pozycji na rynku", cost: 3000, initialCashCost: 30000, sector: 'Medycyna', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 1.0, 'positive'); } },
    'MED_3D_ORGANS_1': { name: "Druk Organów 3D", icon: '🖨️', description: "Możliwość 'wydrukowania' w pełni funkcjonalnej nerki lub serca na zamówienie.", type: "wzmacnianie rozwoju", cost: 1900, initialCashCost: 19000, sector: 'Medycyna', applyEffect: (stock) => { stock.financialHealth += 6.0; } },
    'MED_ROBO_SURGEON_1': { name: "Zdalny Chirurg Robotyczny", icon: '🦾', description: "Robot, który pozwala najlepszym chirurgom na świecie operować pacjentów na odległość.", type: "wzmacnianie pozycji na rynku", cost: 800, initialCashCost: 8000, sector: 'Medycyna', applyEffect: (stock) => { stock.volatilityFactor *= 0.8; } },
    'MED_CRYO_1': { name: "Krionika", icon: '🥶', description: "Usługa zamrażania pacjentów z nadzieją na ich ożywienie w przyszłości. Biznes z zerową liczbą reklamacji.", type: "wzmacnianie ceny i zysków", cost: 700, initialCashCost: 7000, sector: 'Medycyna', applyEffect: (stock) => { stock.financialHealth += 2.0; } },
    'MED_TELEPATHY_1': { name: "Leczenie Telepatyczne", icon: '🧠', description: "Terapia dla pacjentów w śpiączce za pomocą interfejsu mózg-komputer. Przełom w neurologii.", type: "wzmacnianie rozwoju", cost: 900, initialCashCost: 9000, sector: 'Medycyna', applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.20, 'positive'); } },

    // Budowlany — constructionEffects działają na NOWE kontrakty (koszt, tempo, ryzyko opóźnień)
    'BUILDING_PREFAB_1': { name: "Budownictwo Prefabrykowane", icon: '🏗️', description: "Szybka i tania metoda budowy z gotowych modułów przyspiesza realizację projektów.", type: "wzmacnianie rozwoju", cost: 300, initialCashCost: 3000, sector: 'Budowlany', constructionEffects: { speedBonus: 0.10, costReduction: 0.03 }, applyEffect: (stock) => { stock.financialHealth += 1.0; } },
    'BUILDING_GREEN_MATERIALS_1': { name: "Ekologiczne Materiały", icon: '🌿', description: "Wykorzystanie materiałów przyjaznych środowisku poprawia wizerunek i otwiera nowe rynki.", type: "wzmacnianie pozycji na rynku", cost: 250, initialCashCost: 2500, sector: 'Budowlany', constructionEffects: { costReduction: 0.02 }, applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.05, 'positive'); } },
    'BUILDING_SMART_CONSTRUCTION_1': { name: "Inteligentne Budownictwo", icon: '🤖', description: "Automatyzacja i planowanie budów: szybsze prace i mniej opóźnień na nowych kontraktach.", type: "wzmacnianie ceny i zysków", cost: 500, initialCashCost: 5000, sector: 'Budowlany', constructionEffects: { speedBonus: 0.05, delayReduction: 0.15 }, applyEffect: (stock) => { stock.financialHealth += 1.5; stock.volatilityFactor *= 0.95; } },
    'BUILDING_UNDERGROUND_1': { name: "Technologie Podziemne", icon: '⛏️', description: "Specjalizacja w budowie tuneli i infrastruktury podziemnej otwiera nowe kontrakty.", type: "wzmacnianie rozwoju", cost: 400, initialCashCost: 4000, sector: 'Budowlany', constructionEffects: { delayReduction: 0.10 }, applyEffect: (stock) => { stock.financialHealth += 1.2; } },
    'BUILDING_HIGH_RISE_1': { name: "Wieżowce",minResearchLevel: 2, icon: '🏙️', description: "Technologie budowy drapaczy chmur przyciągają prestiżowe zamówienia.", type: "wzmacnianie pozycji na rynku", cost: 800, initialCashCost: 8000, sector: 'Budowlany', constructionEffects: { speedBonus: 0.03 }, applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.15, 'positive'); } },
    'BUILDING_SEISMIC_1': { name: "Budownictwo Sejsmiczne", icon: '🌋', description: "Specjalizacja w budynkach odpornych na trzęsienia ziemi dla regionów zagrożonych.", type: "wzmacnianie rozwoju", cost: 350, initialCashCost: 3500, sector: 'Budowlany', constructionEffects: { delayReduction: 0.10 }, applyEffect: (stock) => { stock.financialHealth += 0.8; } },
    'BUILDING_RENOVATION_1': { name: "Renowacja Zabytków", icon: '🏛️', description: "Ekspertyza w odnawianiu historycznych budynków przyciąga państwowe zamówienia.", type: "wzmacnianie ceny i zysków", cost: 450, initialCashCost: 4500, sector: 'Budowlany', constructionEffects: { costReduction: 0.03 }, applyEffect: (stock) => { stock.financialHealth += 1.0; } },
    'BUILDING_ECO_BUILDINGS_1': { name: "Zielone Budynki",minResearchLevel: 2, icon: '🌱', description: "Specjalizacja w budynkach energooszczędnych i samowystarczalnych.", type: "wzmacnianie pozycji na rynku", cost: 600, initialCashCost: 6000, sector: 'Budowlany', constructionEffects: { costReduction: 0.02 }, applyEffect: (stock) => { applyPriceEffect(stock.symbol, 0.10, 'positive'); stock.financialHealth += 0.5; } },
    'BUILDING_MEGA_PROJECTS_1': { name: "Megaprojekty", icon: '🚀', description: "Umiejętność zarządzania ogromnymi projektami infrastrukturalnymi.", type: "wzmacnianie rozwoju", cost: 1000, initialCashCost: 10000, sector: 'Budowlany', constructionEffects: { speedBonus: 0.05, costReduction: 0.03, delayReduction: 0.15 }, applyEffect: (stock) => { stock.financialHealth += 2.0; } },
    'BUILDING_LOGISTICS_1': { name: "Logistyka Materiałów Budowlanych", icon: '🚚', description: "Zmniejsza koszty nowych budów o 2% i ryzyko opóźnień o 20%.", type: "wzmacnianie rozwoju", cost: 350, initialCashCost: 3500, sector: 'Budowlany', constructionEffects: { costReduction: 0.02, delayReduction: 0.20 }, applyEffect: (stock) => { stock.financialHealth += 0.3; } },
};

// === NOWA SEKCJA: INWESTYCJE BANKOWE ===

// Współczynnik przeliczenia minut na punkty badań
// Jeśli 1 minuta gry = 60000ms, a 1 punkt badań = 2500ms postępu,
// to 1 minuta = 60000 / 2500 = 24 punkty badań.
const BANK_INVESTMENT_POINT_EQUIVALENT_MINUTE = 24;

// Definicje inwestycji bankowych
const bankInvestments = {
    'BANK_ATM_EXPANSION': {
        id: 'BANK_ATM_EXPANSION', // Dodajemy ID dla spójności
        name: "Rozbudowa sieci bankomatów",
        description: "Zwiększa zasięg terytorialny banku i generuje niewielki, stały dochód z opłat.",
        baseCost: 200, // Bazowy koszt w punktach badań
        initialCashCost: 50000, // Koszt gotówkowy rozpoczęcia inwestycji
        increaseDurationPoints: BANK_INVESTMENT_POINT_EQUIVALENT_MINUTE, // Dodaje 1 minutę (w punktach) per poziom
        maxLevel: 10, // Opcjonalny limit powtórzeń
        applyEffect: (stock, bankData) => {
            // bankData to obiekt banku z commercialBanks
            bankData.cash -= 10000; // Koszt zakupu bankomatów z kasy banku
            stock.financialHealth += 0.1; // Mały, stały bonus do kondycji
            // Można dodać mechanizm małego pasywnego dochodu dla banku
            logEvent(`🏦 ${getBankLabel(stock)} inwestuje ${formatZl(bankInvestments.BANK_ATM_EXPANSION.initialCashCost, 0)} w rozbudowę sieci bankomatów.`);
        }
    },
    'BANK_FINTECH_PLATFORM': {
        id: 'BANK_FINTECH_PLATFORM',
        name: "Wdrożenie platformy FinTech",
        description: "Nowoczesna platforma online przyciąga nowych klientów i usprawnia operacje, potencjalnie zwiększając zyski.",
        baseCost: 400,
        initialCashCost: 150000,
        increaseDurationPoints: BANK_INVESTMENT_POINT_EQUIVALENT_MINUTE * 2, // Dodaje 2 minuty
        maxLevel: 5,
        applyEffect: (stock, bankData) => {
            bankData.cash -= 50000;
            stock.financialHealth += 0.3;
            stock.volatilityFactor *= 0.98; // Bardziej stabilne operacje
            applyPriceEffect(stock.symbol, 0.02, 'positive'); // Mały boost ceny akcji
            logEvent(`💻 ${getBankLabel(stock)} wdraża nowoczesną platformę FinTech kosztem ${formatZl(bankInvestments.BANK_FINTECH_PLATFORM.initialCashCost, 0)}.`);
        }
    },
    'BANK_NEW_BRANCHES': {
        id: 'BANK_NEW_BRANCHES',
        name: "Otwarcie nowych oddziałów",
        description: "Zwiększa obecność fizyczną banku, co może przyciągnąć więcej depozytów i klientów kredytowych, ale podnosi koszty stałe.",
        baseCost: 300,
        initialCashCost: 200000,
        increaseDurationPoints: BANK_INVESTMENT_POINT_EQUIVALENT_MINUTE * 1.5, // Dodaje 1.5 minuty
        maxLevel: 8,
        applyEffect: (stock, bankData) => {
            bankData.cash -= 80000;
            stock.financialHealth += 0.2; // Potencjał wzrostu
            // W przyszłości można dodać mechanizm zwiększający koszty operacyjne banku
            logEvent(`🏢 ${getBankLabel(stock)} otwiera nowe oddziały, inwestując ${formatZl(bankInvestments.BANK_NEW_BRANCHES.initialCashCost, 0)}.`);
        }
    },
    'BANK_MARKETING_CAMPAIGN': {
        id: 'BANK_MARKETING_CAMPAIGN',
        name: "Kampania marketingowa",
        description: "Zwiększa rozpoznawalność marki, co może przyciągnąć nowych klientów i zwiększyć wolumen depozytów.",
        baseCost: 150,
        initialCashCost: 75000,
        increaseDurationPoints: BANK_INVESTMENT_POINT_EQUIVALENT_MINUTE * 0.5, // Dodaje 30 sekund
        maxLevel: 15,
        applyEffect: (stock, bankData) => {
            bankData.cash -= 25000;
            applyPriceEffect(stock.symbol, 0.03, 'positive'); // Tymczasowy boost ceny akcji
            // W przyszłości można dodać tymczasowy bonus do przyciągania depozytów
            logEvent(`📣 ${getBankLabel(stock)} rozpoczyna kampanię marketingową za ${formatZl(bankInvestments.BANK_MARKETING_CAMPAIGN.initialCashCost, 0)}.`);
        }
    },
     'BANK_AI_RISK_ASSESSMENT': {
        id: 'BANK_AI_RISK_ASSESSMENT',
        name: "Wdrożenie AI do Oceny Ryzyka",
        description: "System AI analizuje ryzyko kredytowe dokładniej niż ludzie, zmniejszając straty na złych kredytach.",
        baseCost: 350,
        initialCashCost: 120000,
        increaseDurationPoints: BANK_INVESTMENT_POINT_EQUIVALENT_MINUTE * 1.5,
        maxLevel: 7,
        applyEffect: (stock, bankData) => {
            bankData.cash -= 40000;
            stock.financialHealth += 0.4; // Lepsze zarządzanie ryzykiem
            stock.volatilityFactor *= 0.96; // Bardziej stabilne wyniki
            // Można dodać mechanizm zmniejszający szansę na default kredytów udzielonych przez ten bank
            logEvent(`🤖 ${getBankLabel(stock)} inwestuje ${formatZl(bankInvestments.BANK_AI_RISK_ASSESSMENT.initialCashCost, 0)} w AI do oceny ryzyka kredytowego.`);
        }
    },
    'BANK_INVESTMENT_FUND': {
        id: 'BANK_INVESTMENT_FUND',
        name: "Uruchomienie Funduszu Inwestycyjnego",
        description: "Stworzenie nowego funduszu inwestycyjnego dla klientów generuje dodatkowe przychody z opłat za zarządzanie.",
        baseCost: 250,
        initialCashCost: 100000,
        increaseDurationPoints: BANK_INVESTMENT_POINT_EQUIVALENT_MINUTE,
        maxLevel: 12,
        applyEffect: (stock, bankData) => {
            bankData.cash -= 30000;
            stock.financialHealth += 0.25;
            applyPriceEffect(stock.symbol, 0.015, 'positive');
            // Można dodać mechanizm generowania pasywnego dochodu dla banku
            logEvent(`📈 ${getBankLabel(stock)} uruchamia nowy fundusz inwestycyjny, inwestując ${formatZl(bankInvestments.BANK_INVESTMENT_FUND.initialCashCost, 0)}.`);
        }
    }
};

// #################################################################################
// ## descriptions.js
// #################################################################################

// =================================================================================
// DESCRIPTIONS.JS - Silnik do proceduralnego generowania opisów spółek i prezesów
// Wersja poprawiona
// =================================================================================

// --- 1. PULE DANYCH ---
const maleFirstNames = ["Jan", "Piotr", "Krzysztof", "Marek", "Andrzej", "Tomasz", "Paweł", "Marcin", "Michał", "Adam", "Dariusz", "Grzegorz", "Stanisław", "Cezary", "Rafał", "Jacek", "Artur", "Sebastian", "Robert", "Mariusz", "Mateusz", "Wojciech", "Zbigniew", "Kamil"];
const femaleFirstNames = ["Anna", "Maria", "Katarzyna", "Elżbieta", "Małgorzata", "Agnieszka", "Barbara", "Ewa", "Joanna", "Magdalena", "Monika", "Grażyna", "Justyna", "Beata", "Izabela", "Karolina", "Aleksandra", "Patrycja", "Natalia", "Weronika"];
/** H29 (0.19.2a): imię i nazwisko z puli prezesów; forma żeńska nazwisk na -ski i -cki. Kolejność losowań jak w dawnych trzech kopiach. */
function drawPersonName() {
    const isFemale = Math.random() < 0.3;
    const firstName = isFemale ? getRandomElement(femaleFirstNames) : getRandomElement(maleFirstNames);
    let lastName = getRandomElement(ceoLastNames);
    if (isFemale && (lastName.endsWith('ski') || lastName.endsWith('cki'))) lastName = lastName.slice(0, -1) + 'a';
    return { isFemale, firstName, lastName, name: `${firstName} ${lastName}` };
}
const ceoLastNames = ["Kowalski", "Nowak", "Wiśniewski", "Dąbrowski", "Lewandowski", "Wójcik", "Kamiński", "Zieliński", "Szymański", "Woźniak", "Kozłowski", "Jankowski", "Mazur", "Kwiatkowski", "Wojciechowski", "Krawczyk", "Zając", "Król", "Walczak", "Stępień", "Górski", "Pawlak", "Michalski", "Sikora", "Ostrowski", "Baran", "Duda", "Piotrowski", "Grabowski"];
const companyDescriptors = { // składnia „X to … w sektorze Y”; bez słów o kursie, bo o kursie mówi podpowiedź
    leader: ["potentat", "numer jeden", "wyznacznik standardów", "hegemon", "dominator", "czołowy gracz", "pionier", "lider", "kluczowy gracz"],
    experienced: ["weteran", "wytrawny gracz", "ważny gracz", "firma z tradycjami", "sprawdzony partner", "doświadczony gracz", "uznana firma"],
    stable: ["solidny brand", "zaufana marka", "marka o ugruntowanej pozycji", "znana firma", "lokalny gracz", "rozpoznawalna marka"],
    renowned: ["prestiżowa marka", "symbol jakości", "ceniony brand", "uznana marka", "firma z renomą", "synonim niezawodności"],
    rookie: ["challenger", "nowicjusz", "debiutant", "wschodząca gwiazda", "młoda firma", "świeża siła", "ambitny gracz"],
    giant: ["kolos", "imperium biznesowe", "mocarstwo", "lewiatan", "rekin biznesu", "tytan", "gigant"]
};
const ceoQuotes = {
    positive: ["Jesteśmy na fali wznoszącej i nie zamierzamy zwalniać tempa.", "Nasze wyniki mówią same za siebie. Innowacja to klucz do naszego sukcesu.", "Z optymizmem patrzymy w przyszłość, planując dalszą ekspansję na rynki zagraniczne.", "Budujemy wartość dla naszych akcjonariuszy każdego dnia, konsekwentnie realizując strategię.", "Dzięki zaufaniu inwestorów i ciężkiej pracy całego zespołu osiągamy kolejne kamienie milowe.", "Nasza pozycja lidera jest niezagrożona, a my już wyznaczamy nowe, ambitne cele.", "Każdy kwartał przynosi rekordowe zyski. To najlepszy dowód na słuszność naszej obranej drogi.", "Technologia, którą rozwijamy, daje nam przewagę na lata. Konkurencja może tylko patrzeć.", "Nie tylko spełniamy prognozy, my je przekraczamy. To nowy standard w naszej firmie.", "Nasz model biznesowy udowodnił swoją skuteczność. Czas na skalowanie działalności."],
    neutral: ["Koncentrujemy się na stabilnym, organicznym wzroście i utrzymaniu rentowności.", "Rynek jest wymagający, ale dzięki efektywności operacyjnej utrzymujemy solidną pozycję.", "Naszym priorytetem jest optymalizacja procesów i długoterminowa satysfakcja klienta.", "Działamy zgodnie z przyjętym planem, adaptując się do zmian w otoczeniu biznesowym.", "Utrzymanie płynności i dyscyplina kosztowa to fundamenty naszej działalności w obecnym klimacie.", "Realizujemy nasze cele krok po kroku, stawiając na zrównoważony i przemyślany rozwój.", "Analizujemy trendy rynkowe, aby podejmować świadome i odpowiedzialne decyzje.", "Nasza siła leży w stabilności i przewidywalności, co cenią nasi partnerzy biznesowi."],
    negative: ["Przechodzimy przez okres głębokiej restrukturyzacji, która jest niezbędna dla przyszłości firmy.", "Wierzymy, że wkrótce uda nam się pokonać obecne trudności rynkowe i wrócić na ścieżkę wzrostu.", "Poszukujemy nowych dróg rozwoju w tym wymagającym otoczeniu, analizując każdy możliwy scenariusz.", "Sytuacja jest trudna, ale zarząd jest w pełni zdeterminowany, by odwrócić negatywny trend.", "Skupiamy się na odzyskaniu zaufania rynku i fundamentalnej poprawie wyników finansowych.", "Musimy podjąć trudne, czasem niepopularne decyzje, aby zapewnić firmie długoterminową stabilność.", "Czynniki zewnętrzne miały znaczący, negatywny wpływ na nasze ostatnie wyniki.", "Najbliższe kwartały będą dla nas prawdziwym testem. Prosimy inwestorów o cierpliwość."]
};
const startupVerbs = ["planuje", "zamierza", "chce", "przymierza się by", "ma ambicję", "celuje w to, by", "dąży do tego, aby", "przygotowuje się, by", "podejmuje próbę, by"];
const startupQuotes = ["Zmienimy zasady gry w tej branży, to obietnica.", "Nasz produkt to rewolucja, na którą wszyscy czekali. Potrzebujemy tylko paliwa rakietowego.", "Mamy technologię i zespół, które zostawią konkurencję daleko w tyle.", "To dopiero początek. Nasz potencjał jest nieograniczony, a apetyt na sukces jeszcze większy.", "Jesteśmy małym zespołem z wielkimi ambicjami i jeszcze większą determinacją.", "Szukamy odważnych inwestorów, którzy tak jak my wierzą w ten przełomowy projekt.", "Nie chcemy być kolejną firmą na rynku. Chcemy być rynkiem.", "Nasza wizja jest prosta: stworzyć produkt, bez którego wkrótce nikt nie będzie wyobrażał sobie życia.", "Konkurencja jeszcze nie wie, co nadchodzi. To nasza największa przewaga.", "Albo będziemy numerem jeden, albo nie będzie nas wcale. Nie ma innej opcji."];
// Hasła firm według poziomu giełdy: to, co spółka o sobie mówi, więc nie twierdzą niczego o jej danych.
const COMPANY_MOTTOS = {
    small: ['Małe kroki, duże nadzieje', 'Jeszcze o nas usłyszycie', 'Najpierw przetrwać, potem podbijać', 'Skromnie, ale z planem', 'Budżet mały, ambicje większe', 'Dziś parter, jutro piętro'],
    medium: ['Robimy swoje i pilnujemy marży', 'Bez fajerwerków, za to z raportem na czas', 'Dobra robota broni się sama', 'Solidnie i terminowo', 'Konkurencja niech się martwi', 'Klient płaci, klient ma rację'],
    large: ['Rynek nas zna, konkurencja też', 'Kiedy kichamy, indeks łapie katar', 'Duzi mogą więcej, ale i płacą więcej', 'Skala to nasz drugi zawód', 'Wyznaczamy kierunek, reszta nadąża', 'Nie gonimy rynku, to rynek wie, gdzie jesteśmy']
};
const researchInstituteDescriptions = ["Jesteśmy inkubatorem innowacji. Nie prowadzimy własnych badań komercyjnych, lecz analizujemy i syntetyzujemy postęp technologiczny całego rynku. Nasza wartość rośnie wraz z każdą nową technologią odkrytą przez inne firmy, a nasza obecność stymuluje rozwój sąsiadujących z nami przedsiębiorstw.", "Nasza misja to katalizowanie postępu. Działamy jako centrum analityczne, czerpiąc wartość z globalnego rozwoju technologicznego. Inwestorzy postrzegają nas jako barometr innowacyjności całej gospodarki, a bliska współpraca z nami to gwarancja przyspieszenia dla każdego działu R&D.", "Specjalizujemy się w metaanalizie i prognozowaniu trendów. Każdy sukces badawczy na rynku, niezależnie od sektora, jest cegiełką budującą naszą fundamentalną wartość. Firmy, które lokują się w naszym otoczeniu, zyskują unikalny dostęp do naszej wiedzy, co przyspiesza ich własne projekty.", "Działamy na styku nauki i biznesu, przekuwając odkrycia innych w czystą wartość kapitałową. Nasz model biznesowy opiera się na założeniu, że fala innowacji podnosi wszystkie łodzie - a nasza jest pierwszą, która to odczuwa. Stanowimy również centrum kompetencyjne dla firm w naszym sąsiedztwie.", "Nie tworzymy technologii – my ją udoskonalamy i standaryzujemy. Nasza wartość jest bezpośrednio powiązana z sumą innowacji na rynku. Jesteśmy jak papier lakmusowy postępu; im więcej dzieje się w laboratoriach na całym świecie, tym lepiej dla naszych akcjonariuszy.", "Postrzegamy postęp technologiczny jako ekosystem. Naszą rolą jest bycie jego centralnym hubem, który zyskuje na każdej udanej innowacji. Firmy współpracujące z nami otrzymują od nas wsparcie, które skraca ich cykle badawcze i pozwala szybciej komercjalizować odkrycia."];

// --- 2. LOGIKA GENERATORÓW ---

/** country: kraj spółki zagranicznej (pula ogólna bez cech narodowych; cechę narodową dokłada newForeignCeo). Bez kraju: pula ogólna + cechy polskie. */
const CEO_TRAIT_CONFLICTS = [['etyk', 'ignorant'], ['ekolog', 'konserwatysta'], ['jawny', 'oszczedny_w_slowach'], ['jawny', 'propagandysta'], ['oszczedny_w_slowach', 'propagandysta']];
const ceoTraitConflicts = (id, assigned) => CEO_TRAIT_CONFLICTS.some(pair => pair.includes(id) && assigned.some(t => t.id !== id && pair.includes(t.id)));
function assignCeoTraits(ceo, country = null) {
    // Sprawdzenie, czy baza danych cech jest dostępna
    if (typeof ceoTraits === 'undefined' || Object.keys(ceoTraits).length === 0) {
        console.error("Błąd: Baza danych `ceoTraits` jest niedostępna lub pusta!");
        ceo.traits = [];
        return;
    }

    const assignedTraits = [];
    const traitsPool = Object.keys(ceoTraits).map(id => ({ id, ...ceoTraits[id] })).filter(t => !t.country || (!country && t.country === 'PL')); // 0.18.0 R4 (Z6): cechy narodowe innych krajów tylko u ich prezesów

    // 1. Ustal, ile cech ma mieć CEO
    let numTraits = 1;
    if (ceo.age >= 55) { // Starsi, bardziej doświadczeni CEO mają więcej cech
        const roll = Math.random();
        if (roll < 0.1) numTraits = 3;      // 10% szans na 3 cechy
        else if (roll < 0.5) numTraits = 2; // 40% szans na 2 cechy
    } else if (ceo.age >= 40) {
        if (Math.random() < 0.3) numTraits = 2; // 30% szans na 2 cechy
    }

    // 2. Pętla losująca cechy
    for (let i = 0; i < numTraits; i++) {
        const roll = Math.random() * 100;
        let rarityToGet;

        // Ustal rzadkość cechy do wylosowania
        if (roll < 1.5) rarityToGet = 'exceptional'; // 1.5% szansy
        else if (roll < 8) rarityToGet = 'very_rare'; // 6.5% szansy
        else if (roll < 30) rarityToGet = 'rare';    // 22% szansy
        else rarityToGet = 'common';                // 70% szansy

        // Znajdź wszystkie dostępne cechy danej rzadkości, których CEO jeszcze nie ma
        const availableTraits = traitsPool.filter(trait =>
            trait.rarity === rarityToGet &&
            !assignedTraits.some(assigned => assigned.id === trait.id) && !ceoTraitConflicts(trait.id, assignedTraits)
        );

        // Jeśli są dostępne cechy, wylosuj jedną i dodaj
        if (availableTraits.length > 0) {
            const chosenTrait = getRandomElement(availableTraits);
            assignedTraits.push({
                id: chosenTrait.id,
                name: chosenTrait.name,
                rarity: chosenTrait.rarity
            });
        } else {
            // Jeśli w danej rzadkości nie ma już nic do wylosowania, spróbuj wylosować cokolwiek innego
            const fallbackTraits = traitsPool.filter(trait => trait.rarity !== 'hidden' && !assignedTraits.some(assigned => assigned.id === trait.id) && !ceoTraitConflicts(trait.id, assignedTraits));
            if (fallbackTraits.length > 0) {
                const chosenTrait = getRandomElement(fallbackTraits);
                assignedTraits.push({
                    id: chosenTrait.id,
                    name: chosenTrait.name,
                    rarity: chosenTrait.rarity
                });
            }
        }
    }

    ceo.traits = assignedTraits;
}

// 0.17.3 R0: id osoby; relacje i kontakty trzymają się osoby, nie spółki. Licznika nie ma w zapisie: odtwarza go ensureCeoIds.
let nextCeoId = 1;
function newCeoId() { return `c${nextCeoId++}`; }
/** Przy wczytaniu: prezesi ze starych zapisów dostają id, licznik startuje ponad wszystkimi użytymi. */
function ensureCeoIds() {
    const numberOf = id => Number(/^c(\d+)$/.exec(id || '')?.[1]) || 0;
    const used = [
        ...Object.keys(botRelations?.values || {}).filter(key => key.startsWith('ceo:')).map(key => key.slice(4)),
        ...(playerProfile?.contacts || []).map(contact => contact.id),
        ...stocks.flatMap(stock => [stock.ceo?.id, ...(stock.deputies || []).map(deputy => deputy.id)])
    ];
    nextCeoId = Math.max(nextCeoId, ...used.map(id => numberOf(id) + 1));
    const seen = new Set();
    for (const stock of stocks) {
        if (!stock.ceo) continue;
        if (!stock.ceo.id || seen.has(stock.ceo.id)) stock.ceo.id = newCeoId();
        seen.add(stock.ceo.id);
    }
}

function generateCEO(stock, isReplacement = false) {
    if (stock.ceo && typeof stock.ceo === 'object' && !isReplacement) return;

    const { isFemale, firstName, lastName } = drawPersonName();
    
    let age, tenure;
    if (stock.assetType === 'Startup') {
        age = getRandomIntInRange(20, 40);
    } else {
        age = getRandomIntInRange(40, 60);
    }

    if (isReplacement) {
        tenure = 0;
    } else {
        tenure = getRandomIntInRange(10 * 4, 20 * 4);
    }

    const newCeo = {
        id: newCeoId(),
        name: `${firstName} ${lastName}`,
        age: age,
        tenure: tenure,
        traits: []
    };

    assignCeoTraits(newCeo);
    
    stock.ceo = newCeo;
}


function replaceCeo(stock, newCeo = null) {
    const oldCeo = stock.ceo; // Zapisujemy starego CEO do późniejszej analizy
    const deputy = !newCeo && typeof pickDeputySuccessor === 'function' ? pickDeputySuccessor(stock) : null; // 0.17.3 R3: awans wiceprezesa
    if (deputy) newCeo = promoteDeputy(stock, deputy);
    else if (newCeo?.id && stock.deputies?.some(item => item.id === newCeo.id)) { const chosen = stock.deputies.find(item => item.id === newCeo.id); newCeo = promoteDeputy(stock, chosen); } // wiceprezes wybrany na walnym

    // Jeśli przekazano konkretnego kandydata (od gracza lub AI), powołaj go.
    if (newCeo) {
        newCeo.tenure = newCeo.keepTenure || 0; // Nowy prezes zaczyna z zerowym stażem w tej firmie (Stary wyga zachowuje staż ze spółki)
        delete newCeo.keepTenure;
        if (!newCeo.id) newCeo.id = newCeoId(); // podkupiony prezes zachowuje id, a z nim relację
        stock.ceo = newCeo;
    }
    // W przeciwnym razie (np. emerytura, losowe zdarzenie), wygeneruj nowego losowego prezesa.
    else {
        generateCEO(stock, true); // Używamy flagi 'isReplacement', aby wyzerować staż
    }

    if (typeof noteTiedStaffChange === 'function') noteTiedStaffChange(stock, oldCeo, stock.ceo); // 0.17.3 R1: wpis kadrowy
    if (typeof settleDeputiesAfterCeoChange === 'function') settleDeputiesAfterCeoChange(stock); // 0.17.3 R3

    // Sprawdź, czy nowy CEO ma cechę "Midas"
    if (stock.ceo && stock.ceo.traits && stock.ceo.traits.some(t => t.id === 'midas')) {
        stock.financialHealth += 3;
        if (stock.financialHealth > 5) stock.financialHealth = 5;
        applyPriceEffect(stock.symbol, 0.15, 'positive', 'company');
        logEvent(`✨ [CEO] Dotyk Midasa! Objęcie stanowiska przez nowego prezesa w ${stock.name} natychmiast poprawia finanse i kurs akcji!`, 'company');
    }

    // Sprawdź, czy stary CEO miał cechę "Kapitalista" i czy są akcje własne do sprzedania
    if (oldCeo && oldCeo.traits.some(t => t.id === 'kapitalista') && stock.treasuryShares > 0) {
        const soldShares = stock.treasuryShares;
        stock.treasuryShares = 0; // Akcje wracają na rynek
        applyPriceEffect(stock.symbol, -0.01, 'negative', 'company');
        logEvent(`[CEO] Po odejściu prezesa-kapitalisty, ${stock.name} sprzedaje ${formatInt(soldShares)} akcji własnych, co lekko obniża kurs.`, 'review');
    }
}

// 0.17.8: generator opisów (plany/plan_generator_opisow.md). Liczony na bieżąco, nie trafia do zapisu; warianty wybiera hash, bez losowania.
// Stałe opisy tylko dla spółek państwowych: zastępują działalność, podpowiedź i zdania ozdobne.
const COMPANY_DESCRIPTIONS = {
    PES: 'Narodowy koncern paliwowy ze stacjami w każdej gminie i wiecznie „przejściowymi” cenami. Kupuje ropę i sprzedaje paliwa, więc zarabia na marży rafineryjnej, a nie na samym poziomie ceny ropy.',
    NAG: 'Państwowa spółka wydobycia i importu gazu, z kontraktami długoterminowymi ze wschodu „do renegocjacji”. Przychody rosną razem z ceną gazu.',
    GRT: 'Narodowy armator z Gdańska; masowce tak pojemne jak nazwa. Zarabia, gdy rośnie fracht morski, a płaci za paliwo statków.',
    CFL: 'Państwowe cargo lotnicze; dostawa szybka, rachunek za paliwo jeszcze szybszy. Przychody idą za frachtem lotniczym.',
    PKC: 'Kolej towarowa; przepustowość zależy od torów. Przewozi węgiel i kontenery w głąb kraju.',
    ENG: 'Regionalny dostawca prądu z północy, z licznikiem, który nigdy się nie myli na niekorzyść firmy. Zależy od regulowanych taryf i ceny węgla.',
    TRN: 'Elektrownie węglowe z południa, które coraz głośniej mówią o transformacji. Marża zależy od ceny węgla i taryf, a kurs od polityki.',
    PUR: 'Państwowa spółka paliwa jądrowego, jeszcze przed pierwszym blokiem. Kurs idzie za ceną uranu i za kolejnymi zapowiedziami budowy elektrowni.',
    MLD: 'Państwowa kopalnia i huta miedzi, w której każdy nowy rząd obiecuje modernizację. Wynik idzie za ceną metali, a rachunki za prąd zjadają marżę.',
    NOC: 'Państwowy operator sieci i e-urzędów; działa, gdy akurat nie ma przerwy technicznej. Stałe kontrakty z państwem i wrażliwość na zmianę rządu.'
};

// does: po przecinku w 1. zdaniu, szeroko, bo to fraza zapasowa dla spółek bez podsektora; gen: dopełniacz do „w stronę …”; mood: zdania ozdobne o charakterze sektora.
const SECTOR_DESCRIPTION = {
    'Bankowość': { does: 'prowadzi konta, kredyty i lokaty', gen: 'bankowości', mood: ['W tej branży zaufanie buduje się latami, a traci w jeden weekend.', 'Tu każdy ruch stóp procentowych czuć od razu.'] },
    'Finanse': { does: 'zarządza kapitałem i udziałami w innych firmach', gen: 'finansów', mood: ['W tej branży najcenniejszym towarem jest zaufanie klientów.', 'Tu dobre lata szybko pokazują, kto naprawdę umie liczyć.'] },
    'Żywność': { does: 'dostarcza jedzenie i napoje klientom w całym kraju', gen: 'żywności', mood: ['Ludzie jedzą niezależnie od nastrojów na giełdzie.', 'Tu o wyniku często decydują ceny składników.'] },
    'Rybołówstwo': { does: 'łowi i przetwarza ryby', gen: 'rybołówstwa', mood: ['Morze nie czyta prognoz analityków.', 'W tej branży sezon potrafi zmienić wszystko.'] },
    'Alkohole': { does: 'produkuje trunki na każdą okazję', gen: 'alkoholi', mood: ['Na dobre i na złe klienci zwykle pozostają wierni marce.', 'W tej branży akcyza bywa groźniejsza od konkurencji.'] },
    'Dobra konsumpcyjne': { does: 'sprzedaje towary codziennego użytku', gen: 'dóbr konsumpcyjnych', mood: ['Wynik zależy tu od tego, ile klientom zostaje w portfelach.', 'W tej branży marka bywa warta więcej niż fabryka.'] },
    'Turystyka': { does: 'organizuje wyjazdy i wypoczynek', gen: 'turystyki', mood: ['Dobre lato potrafi odrobić cały rok.', 'W tej branży wszystko zależy od pogody i nastrojów podróżnych.'] },
    'Media': { does: 'dostarcza treści i sprzedaje reklamy', gen: 'mediów', mood: ['Uwaga widzów to tu główna waluta.', 'W tej branży przebój potrafi uratować cały sezon.'] },
    'Gaming': { does: 'tworzy i wydaje gry', gen: 'gier', mood: ['Jedna premiera potrafi przesądzić o całym roku.', 'Gracze wybaczają wiele, ale błędów na premierę już rzadko.'] },
    'Przemysł': { does: 'dostarcza towary i usługi innym firmom', gen: 'przemysłu', mood: ['Gdy gospodarka zwalnia, ta branża czuje to jako jedna z pierwszych.', 'Tu liczy się pełny portfel zamówień.'] },
    'Motoryzacja': { does: 'produkuje pojazdy i części', gen: 'motoryzacji', mood: ['Klienci odkładają zakup auta, gdy tylko robi się niepewnie.', 'W tej branży kolejne modele planuje się na lata naprzód.'] },
    'Chemia': { does: 'wytwarza surowce i półprodukty dla przemysłu', gen: 'chemii', mood: ['W tej branży dużo zależy od tego, co dzieje się z kosztem energii.', 'Mało kto widzi te produkty, ale korzysta z nich prawie każdy.'] },
    'Energia': { does: 'dostarcza energię firmom i domom', gen: 'energetyki', mood: ['Energia to branża, w której państwo zawsze ma coś do powiedzenia.', 'Inwestycje liczy się tu w dekadach, nie w kwartałach.'] },
    'Budowlany': { does: 'realizuje budowy dla firm i państwa', gen: 'budownictwa', mood: ['W tej branży wszystko zależy od przetargów i terminów.', 'Tu dobra koniunktura potrafi zapełnić portfel zleceń na lata.'] },
    'Transport i logistyka': { does: 'przewozi towary i ludzi', gen: 'logistyki', mood: ['Kiedy gospodarka przyspiesza, widać to najpierw w przewozach.', 'W tej branży liczy się każdy kilometr i każdy litr paliwa.'] },
    'Medycyna': { does: 'dostarcza leki i usługi dla pacjentów', gen: 'medycyny', mood: ['Popyt na zdrowie rzadko zależy od koniunktury.', 'W tej branży regulator ma często ostatnie słowo.'] },
    'Badania': { does: 'prowadzi prace badawcze na zlecenie', gen: 'badań', mood: ['Tu wyniki przychodzą po latach, a koszty od razu.', 'W tej branży jeden patent potrafi zmienić wszystko.'] },
    'Technologia': { does: 'dostarcza usługi i rozwiązania cyfrowe', gen: 'technologii', mood: ['W tej branży dzisiejszy lider jutro może być historią.', 'Tu rynek płaci głównie za przyszłość, nie za przeszłość.'] },
    'Nieruchomości': { does: 'buduje i wynajmuje powierzchnie', gen: 'nieruchomości', mood: ['W tej branży koszt kredytu znaczy tyle samo, co lokalizacja.', 'Tu czynsze płyną powoli, ale regularnie.'] },
    'Obronność': { does: 'produkuje sprzęt dla wojska i służb', gen: 'obronności', mood: ['Klient jest tu jeden, za to nie narzeka na brak budżetu.', 'W tej branży kontrakty zależą od polityki i napięć na świecie.'] },
    'Usługi': { does: 'obsługuje firmy i klientów indywidualnych', gen: 'usług', mood: ['W tej branży najważniejszym aktywem są ludzie.', 'Tu klient szybko odchodzi, gdy poczuje się zlekceważony.'] }
};
// Działalność dokładniejsza niż sektor; typ aktywa ma pierwszeństwo przed podsektorem.
const ASSET_TYPE_ACTIVITY = {
    REIT: 'wynajmuje nieruchomości i dzieli się czynszem z akcjonariuszami', DebtCollector: 'odzyskuje długi na zlecenie i na własny rachunek',
    PawnShop: 'pożycza pieniądze pod zastaw', Accounting: 'prowadzi księgi innym firmom'
};
const SUBSECTOR_ACTIVITY = {
    'Bank komercyjny': 'prowadzi konta, kredyty i lokaty', 'Bank inwestycyjny': 'obsługuje emisje i duże transakcje', 'Bank międzynarodowy': 'obsługuje klientów w kraju i za granicą',
    'Pożyczki konsumenckie': 'udziela drobnych pożyczek', 'Rynki kapitałowe': 'obsługuje inwestorów i transakcje giełdowe', 'Fintech': 'obsługuje klientów przez internet',
    'Rolnictwo': 'uprawia i skupuje płody rolne', 'Słodycze': 'produkuje słodycze', 'Herbata': 'sprzedaje herbatę', 'Piwowarstwo i napoje': 'warzy piwo i rozlewa napoje',
    'Robotyka': 'buduje roboty dla fabryk', 'Przemysł ciężki': 'wytwarza stal, beton, statki i ciężkie maszyny', 'Wydobycie': 'wydobywa surowce spod ziemi', 'Handel surowcami': 'handluje surowcami',
    'Energetyka jądrowa': 'rozwija energetykę jądrową', 'Energetyka węglowa': 'wytwarza prąd z węgla', 'Energetyka gazowa': 'wytwarza prąd z gazu', 'OZE': 'wytwarza prąd ze źródeł odnawialnych', 'Rafinerie': 'przerabia ropę na paliwa', 'Gaz': 'dostarcza gaz firmom i domom',
    'Logistyka': 'organizuje przewozy i magazyny', 'Lotnictwo': 'przewozi ludzi i ładunki samolotami', 'Morski': 'przewozi ładunki morzem', 'Lądowy': 'przewozi ładunki koleją i drogami',
    'Biotechnologia': 'rozwija nowe terapie w laboratoriach', 'Sprzęt medyczny': 'produkuje sprzęt dla lekarzy i pacjentów', 'Półprzewodniki': 'projektuje i produkuje układy scalone',
    'Sztuczna inteligencja': 'rozwija sztuczną inteligencję', 'Hutnictwo': 'wytapia stal z rudy żelaza i węgla', 'Maszyny': 'produkuje maszyny dla fabryk', 'Stocznie': 'buduje statki', 'Chemia polimerowa': 'wytwarza tworzywa i gumę z półproduktów ropy', 'Nawozy': 'produkuje nawozy z gazu i siarki', 'Farmacja': 'wytwarza substancje do leków', 'Przetwórstwo spożywcze': 'przetwarza zboże i produkty rolne na żywność', 'Leśnictwo': 'prowadzi wyręb i tartaki', 'Papiernie': 'produkuje papier i opakowania', 'Przemysł lotniczy': 'buduje samoloty', 'Baterie': 'produkuje ogniwa i baterie', 'Magazyny': 'buduje i wynajmuje magazyny', 'Drony': 'buduje drony', 'Telekomunikacja': 'prowadzi sieci telefoniczne i internetowe'
};
const COMMODITY_WORDS = { // dopełniacz; mianownik z czasownikiem
    gold: ['złota', 'złoto drożeje'], oil: ['ropy', 'ropa drożeje'], gas: ['gazu', 'gaz drożeje'], coal: ['węgla', 'węgiel drożeje'],
    iron: ['rudy żelaza', 'ruda żelaza drożeje'], copper: ['miedzi', 'miedź drożeje'], coffee: ['kawy', 'kawa drożeje'], grain: ['zboża', 'zboże drożeje'], uranium: ['uranu', 'uran drożeje']
};
const DESCRIPTION_RULES = { calmVol: 0.8, wildVol: 1.3, minInput: 0.15, minProduct: 0.3, noDebt: 0.02, highDebt: 0.33 };

/** Stały hash tekstu, wzór jak w getStockCommodityHedge. */
function descriptionHash(text) {
    const key = String(text);
    let h = 0;
    for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) % 99991;
    return h;
}
const pickByHash = (list, text) => list[descriptionHash(text) % list.length];

/** Mediana zmienności sektora ze spółek startowych: stała w całej grze, więc podpowiedź nie miga przy debiutach. */
let sectorVolMedians = null;
function getSectorVolMedian(sector) {
    if (!sectorVolMedians) {
        const bySector = {};
        for (const s of initialStocks) (bySector[getMainSector(s)] ||= []).push(s.volatilityFactor);
        const median = a => { const v = [...a].sort((x, y) => x - y), m = v.length >> 1; return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; };
        sectorVolMedians = Object.fromEntries(Object.entries(bySector).map(([k, v]) => [k, median(v)]));
    }
    return sectorVolMedians[sector] ?? null;
}
const getVolToSector = stock => stock.volatilityFactor / (getSectorVolMedian(getMainSector(stock)) || stock.volatilityFactor);
const getTopCommodity = map => Object.entries(map || {}).sort((a, b) => b[1] - a[1])[0] || [null, 0];
const getDebtRatio = stock => stock.balanceSheet?.assets > 0 ? (Number(stock.balanceSheet.liabilities) || 0) / stock.balanceSheet.assets : null; // jak kafelek „Zadłużenie”; banki mają depozyty poza bilansem
const getActivityPhrase = stock => ASSET_TYPE_ACTIVITY[stock.assetType] || SUBSECTOR_ACTIVITY[getMainSubsector(stock)] || SECTOR_DESCRIPTION[getMainSector(stock)]?.does || null;
const getSecondSector = stock => getStockSegments(stock).map(seg => seg.sector).find(sector => sector !== getMainSector(stock) && SECTOR_DESCRIPTION[sector]) || null;

// Każda podpowiedź czyta te same dane co silnik; pierwszy tekst to słowa zamiast liczb.
const DESCRIPTION_HINTS = [
    { id: 'calm', test: s => getVolToSector(s) <= DESCRIPTION_RULES.calmVol, text: () => ['Trzyma się stabilnie w sektorze, który lubi nerwowe ruchy.', 'Kurs chodzi spokojniej niż u większości sąsiadów z branży.'] },
    { id: 'wild', test: s => getVolToSector(s) >= DESCRIPTION_RULES.wildVol, text: () => ['Kurs potrafi zaskoczyć nawet w spokojnej branży.', 'Akcje ruszają się mocniej niż u większości sąsiadów z branży.'] },
    { id: 'direction', test: s => Boolean(getSecondSector(s)), text: s => [`Od lat planuje rozwój w stronę ${SECTOR_DESCRIPTION[getSecondSector(s)].gen}.`, `Coraz chętniej zerka w stronę ${SECTOR_DESCRIPTION[getSecondSector(s)].gen}.`] },
    { id: 'input', test: s => getTopCommodity(getStockCommodityProfile(s).input)[1] >= DESCRIPTION_RULES.minInput, text: s => { const w = COMMODITY_WORDS[getTopCommodity(getStockCommodityProfile(s).input)[0]][0]; return [`Uważnie patrzy na ceny ${w}.`, `Nerwowo śledzi notowania ${w}.`]; } },
    { id: 'product', test: s => getTopCommodity(getStockCommodityProfile(s).product)[1] >= DESCRIPTION_RULES.minProduct, text: s => { const w = COMMODITY_WORDS[getTopCommodity(getStockCommodityProfile(s).product)[0]][1]; return [`Lubi, gdy ${w}.`, `Najlepsze kwartały ma wtedy, gdy ${w}.`]; } },
    { id: 'dividend', test: s => ['Aggressive', 'Total'].includes(s.dividendPolicy), text: () => ['Chętnie dzieli się zyskiem z akcjonariuszami.', 'Akcjonariusze rzadko czekają tu na dywidendę z pustymi rękami.'] },
    { id: 'research', test: s => (s.research?.unlockedTechs?.length || 0) > 0, text: () => ['Mocno stawia na własne badania.', 'Własne laboratorium to jej oczko w głowie.'] },
    { id: 'noDebt', test: s => !s.isBankStock && getDebtRatio(s) !== null && getDebtRatio(s) <= DESCRIPTION_RULES.noDebt, text: () => ['Nie ma długów, więc banki rzadko o niej słyszą.', 'Radzi sobie bez kredytów.'] },
    { id: 'highDebt', test: s => !s.isBankStock && getDebtRatio(s) >= DESCRIPTION_RULES.highDebt, text: () => ['Sporą część majątku finansuje długiem.', 'Bank jest tu ważnym wspólnikiem, choć nie ma akcji.'] },
    { id: 'defensive', test: s => DEFENSIVE_SECTORS.includes(getMainSector(s)), text: () => ['Klienci wracają tu także w gorszych czasach.', 'Popyt nie znika tu nawet w recesji.'] }
];
const DESCRIPTION_FALLBACK = 'Na tle branży nie wyróżnia się na razie niczym szczególnym.';

/** Dokładnie 1 podpowiedź: spośród prawdziwych ta z najwyższym stałym numerem, więc nowa prawdziwa rzadko wypiera starą. */
function getDescriptionHint(stock) {
    const rank = hint => descriptionHash(`${stock.symbol}:${hint.id}`);
    const best = DESCRIPTION_HINTS.filter(hint => hint.test(stock)).sort((a, b) => rank(b) - rank(a))[0];
    return best ? { id: best.id, text: pickByHash(best.text(stock), stock.symbol) } : { id: 'fallback', text: DESCRIPTION_FALLBACK };
}

const getStockExchangeLevel = stock => exchanges[stock.exchange]?.level ?? 0;
function getCompanyDescriptor(stock) {
    const level = getStockExchangeLevel(stock);
    const pool = level >= 5 ? companyDescriptors.giant : level >= 3 ? companyDescriptors.leader
        : level === 2 ? companyDescriptors.experienced.concat(companyDescriptors.renowned) : level === 1 ? companyDescriptors.stable : companyDescriptors.rookie;
    return pickByHash(pool, `${stock.symbol}:${level}`);
}
function getCompanyMotto(stock) {
    const level = getStockExchangeLevel(stock);
    return pickByHash(level >= 4 ? COMPANY_MOTTOS.large : level >= 2 ? COMPANY_MOTTOS.medium : COMPANY_MOTTOS.small, stock.symbol);
}

/** Zdania opisu: [pozycja, ...środek, cytat]. */
function getDescriptionSentences(stock) {
    const sector = getMainSector(stock), info = SECTOR_DESCRIPTION[sector], activity = getActivityPhrase(stock);
    const fixed = stock.isStateOwned && COMPANY_DESCRIPTIONS[stock.symbol];
    const where = sector ? `w sektorze ${sector}` : 'w swojej branży';
    const position = `${stock.name} to ${getCompanyDescriptor(stock)} ${where}${!fixed && activity ? `, ${activity}` : ''}.`;
    const quotes = ceoQuotes.neutral.concat(ceoQuotes.positive);
    const quote = `„${pickByHash(quotes, `${stock.ceo.name}:${stock.symbol}`)}” — mówi prezes ${stock.ceo.name.split(' ').pop()}.`;
    if (fixed) return [position, fixed, quote];
    const middle = [getDescriptionHint(stock).text, `Hasło firmy: „${getCompanyMotto(stock)}”.`];
    if (info && descriptionHash(`${stock.symbol}:len`) % 2) middle.push(pickByHash(info.mood, stock.symbol));
    return [position, ...middle, quote];
}

function initializeDescriptionParts(stock) {
    generateCEO(stock);
}

function assembleDescription(stock) {
    if (stock.assetType === 'Startup') {
        if (!stock.ceo || !stock.ceo.name) generateCEO(stock);
        if (stock.description) return stock.description;

        const ceoName = stock.ceo.name;
        const verb = getRandomElement(startupVerbs);
        const sector = getMainSector(stock);

        const sentence1 = `${stock.name} ${verb} zrewolucjonizować rynek w kategorii ${sector}.`;
        const sentence2 = "Projekt zakłada stworzenie innowacyjnej platformy o globalnym potencjale, która ma przyciągnąć szerokie grono odbiorców.";
        const sentence3 = `Prezes ${ceoName} komentuje: '${getRandomElement(startupQuotes)}'`;
        
        stock.description = `${sentence1} ${sentence2} ${sentence3}`;
        return stock.description;
    } 
    else if (stock.assetType === 'ResearchInstitute') {
        return stock.description || INSTITUTE_DESCRIPTIONS[stock.symbol] || `${stock.name} to instytut badawczy. Zarabia na grantach i licencjach od technologii odblokowanych na rynku.`; // 0.14.2 P1
    } 
    else {
        if (!stock.ceo || !stock.ceo.name) {
            initializeDescriptionParts(stock);
            if (!stock.ceo || !stock.ceo.name) return "Brak danych do wygenerowania opisu.";
        }
        return getDescriptionSentences(stock).join(' ');
    }
}

function generateCeoCandidate(stock) {
    const { isFemale, firstName, lastName } = drawPersonName();
    
    const age = stock.assetType === 'Startup' ? getRandomIntInRange(20, 40) : getRandomIntInRange(40, 60);
    const tenure = getRandomIntInRange(5 * 4, 15 * 4); // Staż w kwartałach (5-15 lat doświadczenia)

    const candidate = {
        id: newCeoId(),
        name: `${firstName} ${lastName}`,
        age: age,
        tenure: tenure,
        traits: []
    };

    assignCeoTraits(candidate, stock?.kind === 'share' && stock.country ? stock.country : null); // spółka zagraniczna: pula ogólna (cecha narodowa w newForeignCeo)
    
    return candidate;
}

// #################################################################################
// ## companies.js
// #################################################################################


let currentCollateralAuction = null; // { stockSymbol, quantity, minPrice, endTime, bids: [] }
// Nowa globalna tablica na spółki miejskie (nienotowane na giełdzie)
let municipalCompanies = [];
let privateCompanies = [];
const MINIMUM_STARTUPS = 3; 
const TARGET_STARTUPS = 5;
let currentBankIPOOffer = null;
// cechy prezesów
// 0.19.1c Z9: przejrzystość prezesa — react: siła reakcji kursu na raport, spread: rozrzut oczekiwań, forecast: zawyżona prognoza. Bez wpływu na zyski.
const CEO_DISCLOSURE = { jawny: { react: 0.8, spread: 0.05 }, oszczedny_w_slowach: { spread: 0.15, hidden: true }, propagandysta: { react: 1.2, forecast: 1.15 } };
const getCeoDisclosureId = stock => stock?.ceo?.traits?.find(t => CEO_DISCLOSURE[t.id])?.id || null;
const getCeoDisclosure = stock => CEO_DISCLOSURE[getCeoDisclosureId(stock)] || {};

const ceoTraits = {
    jawny: { name: "Jawny", rarity: "common", color: "#a0a0a0", description: "Publikuje ocenę ESG i pełny raport. Mniejszy rozrzut oczekiwań przed wynikami." },
    oszczedny_w_slowach: { name: "Oszczędny w słowach", rarity: "common", color: "#a0a0a0", description: "Ukrywa ocenę ESG, w raporcie pokazuje tylko przychód i zysk." },
    propagandysta: { name: "Propagandysta", rarity: "common", color: "#a0a0a0", description: "Zawyża prognozy. Po wynikach kurs reaguje mocniej." },
    // === CECHY POSPOLITE (COMMON) ===
    wyjadacz: {
        name: "Wyjadacz",
        rarity: "common",
        color: "#a0a0a0",
        description: "Delikatnie zwiększa bazowy wzrost ceny akcji (+1%)."
    },
    hobbista: {
        name: "Hobbista",
        rarity: "common",
        color: "#a0a0a0",
        description: "Zwiększa wahania kursu akcji (+2% do volatilityFactor)."
    },
    tyran: {
        name: "Tyran",
        rarity: "common",
        color: "#a0a0a0",
        description: "Z powodu niskiego morale w firmie, bazowy wzrost ceny akcji jest spowolniony (-2%)."
    },
    rozrzutny: {
        name: "Rozrzutny",
        rarity: "common",
        color: "#a0a0a0",
        description: "Nieefektywne zarządzanie finansami spowalnia bazowy wzrost ceny akcji (-2%)."
    },
    glowa_w_chmurach: {
        name: "Głowa w chmurach",
        rarity: "common",
        color: "#a0a0a0",
        description: "Brak skupienia na detalach spowalnia postęp badań w firmie (-5%)."
    },
    niezdecydowany: {
        name: "Niezdecydowany",
        rarity: "common",
        color: "#a0a0a0",
        description: "Jego niezdecydowanie wprowadza chaos. Co kwartał istnieje 25% szans, że polityka dywidendowa firmy zostanie losowo zmieniona."
    },
    biurowy_dron: {
        name: "Biurowy Dron",
        rarity: "common",
        color: "#a0a0a0",
        description: "Skupiony na procesach, a nie na wynikach. Przyspiesza badania (+5%), ale spowalnia wzrost ceny akcji (-1%)."
    },
    ryzykant: {
        name: "Ryzykant",
        rarity: "common",
        color: "#a0a0a0",
        description: "Lubi grać va banque. Zwiększa zmienność akcji (+10%), ale wzmacnia też pozytywne zdarzenia losowe (+5%)."
    },
    ksiegowy: {
        name: "Księgowy",
        rarity: "common",
        color: "#a0a0a0",
        description: "Przedkłada stabilność nad innowacje. Obniża zmienność akcji (-5%), ale spowalnia też postęp badań (-5%)."
    },
    plotkarz: {
        name: "Plotkarz",
        rarity: "common",
        color: "#a0a0a0",
        description: "Jego gadulstwo sprawia, że firma mocniej reaguje na plotki. Wzmacnia efekty wszystkich zdarzeń firmowych o 10% (pozytywnych i negatywnych)."
    },

    janusz_biznesu: { // 0.16.3 G13b
        name: "Janusz biznesu",
        rarity: "rare",
        color: "#4caf50",
        fx: { growth: 0.01 }, country: 'PL',
        description: "Tnie koszty, gdzie się da: kurs rośnie o 1% szybciej, ale załoga jest mniej zadowolona (niższe zadowolenie pracowników)."
    },
    szwagier_w_ministerstwie: { // 0.16.3 G13b
        name: "Szwagier w ministerstwie",
        rarity: "rare",
        color: "#4caf50",
        fx: { growth: 0.015 }, country: 'PL',
        description: "Kontrakty państwowe same wpadają do firmy: kurs rośnie o 1,5% szybciej."
    },
    polak_potrafi: { // 0.16.3 G13b
        name: "Polak potrafi",
        rarity: "rare",
        color: "#4caf50",
        fx: { growth: 0.005, vol: 0.9 }, country: 'PL',
        description: "W kryzysie kombinuje i szybko się podnosi: zmienność niższa o 10%, wzrost +0,5%."
    },
    cwaniak: { // 0.16.3 G13b
        name: "Cwaniak",
        rarity: "rare",
        color: "#4caf50",
        fx: { growth: 0.03, vol: 1.1 }, country: 'PL',
        description: "Zysk rośnie szybciej (+3%), ale firma częściej wpada w aferę."
    },
    ordnung_muss_sein: { // 0.16.3 G13b
        name: "Ordnung muss sein",
        rarity: "rare",
        color: "#4caf50",
        fx: { vol: 0.85 }, country: 'DE',
        description: "Niemiecki porządek: zmienność akcji niższa o 15%."
    },
    ingenieur: { // 0.16.3 G13b
        name: "Ingenieur",
        rarity: "rare",
        color: "#4caf50",
        fx: { growth: 0.01 }, country: 'DE',
        description: "Inżynierska dokładność i badania: kurs rośnie o 1% szybciej."
    },
    lagom: { // 0.16.3 G13b
        name: "Lagom",
        rarity: "rare",
        color: "#4caf50",
        fx: { vol: 0.9 }, country: 'SE',
        description: "Szwedzki umiar w ryzyku: zmienność niższa o 10%."
    },
    fika: { // 0.16.3 G13b
        name: "Fika",
        rarity: "rare",
        color: "#4caf50",
        fx: { growth: 0.003 }, country: 'SE',
        description: "Kawa i ciasto z załogą: zadowolenie pracowników rośnie, kurs +0,3%."
    },
    tajemnica_bankowa: { // 0.16.3 G13b
        name: "Tajemnica bankowa",
        rarity: "rare",
        color: "#4caf50",
        fx: { vol: 0.9 }, country: 'CH',
        description: "Dyskrecja uspokaja inwestorów: zmienność niższa o 10%."
    },
    neutralnosc: { // 0.16.3 G13b
        name: "Neutralność",
        rarity: "rare",
        color: "#4caf50",
        fx: { vol: 0.85 }, country: 'CH',
        description: "Szwajcarska neutralność: odporność na kryzysy, zmienność niższa o 15%."
    },
    savoir_vivre: { // 0.16.3 G13b
        name: "Savoir-vivre",
        rarity: "rare",
        color: "#4caf50",
        fx: { growth: 0.015 }, country: 'FR',
        description: "Elegancja sprzedaje się dobrze: kurs rośnie o 1,5% szybciej."
    },
    greve_generale: { // 0.16.3 G13b
        name: "Grève générale",
        rarity: "rare",
        color: "#4caf50",
        fx: { vol: 1.05 }, country: 'FR',
        description: "Związkowcy mają mocny głos: znacznie częstsze związki zawodowe, zmienność +5%."
    },
    svejk: { // 0.16.3 G13b
        name: "Švejk",
        rarity: "rare",
        color: "#4caf50",
        fx: { growth: -0.01, vol: 0.8 }, country: 'CZ',
        description: "Przetrwa każdy kryzys, ale rośnie wolno: zmienność niższa o 20%, wzrost −1%."
    },
    piwny_dyplomata: { // 0.16.3 G13b
        name: "Piwny dyplomata",
        rarity: "rare",
        color: "#4caf50",
        fx: { growth: 0.005 }, country: 'CZ',
        description: "Załatwia sprawy przy piwie: kurs rośnie o 0,5% szybciej."
    },
    move_fast: { // 0.16.3 G13b
        name: "Move fast",
        rarity: "rare",
        color: "#4caf50",
        fx: { growth: 0.03, vol: 1.1 }, country: 'US',
        description: "Szybki wzrost kosztem stabilności: wzrost +3%, zmienność +10%."
    },
    shareholder_value: { // 0.16.3 G13b
        name: "Shareholder value",
        rarity: "rare",
        color: "#4caf50",
        fx: { growth: 0.015 }, country: 'US',
        description: "Wszystko dla akcjonariuszy (skup akcji własnych): kurs rośnie o 1,5% szybciej."
    },
    kaizen: { // 0.16.4 G19
        name: "Kaizen",
        rarity: "rare",
        color: "#4caf50",
        fx: { growth: 0.01 }, country: 'JP',
        description: "Ciągłe, drobne usprawnienia: marża rośnie stopniowo, kurs +1% szybciej."
    },
    keiretsu: { // 0.16.4 G19
        name: "Keiretsu",
        rarity: "rare",
        color: "#4caf50",
        fx: { growth: 0.005, vol: 0.95 }, country: 'JP',
        description: "Sieć kooperacji z innymi spółkami: zmienność niższa o 5%, kurs +0,5%."
    },
    plan_piecioletni: { // 0.16.4 G19
        name: "Plan pięcioletni",
        rarity: "rare",
        color: "#4caf50",
        fx: { growth: 0.02, vol: 0.9 }, country: 'CN',
        description: "Dotacje państwa: kurs rośnie o 2% szybciej, zmienność niższa o 10%."
    },
    kopiuj_wklej: { // 0.16.4 G19
        name: "Kopiuj-wklej",
        rarity: "rare",
        color: "#4caf50",
        fx: { growth: 0.025, vol: 1.15 }, country: 'CN',
        description: "Tańsze badania kosztem sankcji: kurs +2,5%, zmienność +15%."
    },
    jugaad: { // 0.16.4 G19
        name: "Jugaad",
        rarity: "rare",
        color: "#4caf50",
        fx: { growth: 0.015 }, country: 'IN',
        description: "Pomysłowe oszczędzanie: niższe koszty, kurs +1,5% szybciej."
    },
    outsourcing: { // 0.16.4 G19
        name: "Outsourcing",
        rarity: "rare",
        color: "#4caf50",
        fx: { growth: 0.01, vol: 1.05 }, country: 'IN',
        description: "Usługi dla całego świata: kurs +1%, zmienność +5%."
    },
    krzemowa_tarcza: { // 0.16.4 G19
        name: "Krzemowa tarcza",
        rarity: "rare",
        color: "#4caf50",
        fx: { vol: 0.85 }, country: 'TW',
        description: "Odporność geopolityczna: zmienność niższa o 15%."
    },
    pracoholik: { // 0.16.4 G19
        name: "Pracoholik",
        rarity: "rare",
        color: "#4caf50",
        fx: { growth: 0.015, vol: 1.05 }, country: 'TW',
        description: "Prezes nie wychodzi z biura: kurs +1,5%, zmienność +5%."
    },

    // === CECHY RZADKIE (RARE) ===
    pewniak: {
        name: "Pewniak",
        rarity: "rare",
        color: "#4caf50",
        description: "Utrzymuje stabilność firmy. Współczynnik zmienności (volatilityFactor) nigdy nie przekroczy 3.0 i nie spadnie poniżej 0.5."
    },
    prowiec: {
        name: "PRowiec",
        rarity: "rare",
        color: "#4caf50",
        description: "Mistrz public relations. Wzmacnia efekty pozytywnych zdarzeń losowych dla tej spółki o 3%."
    },
    doswiadczony: {
        name: "Doświadczony",
        rarity: "rare",
        color: "#4caf50",
        description: "Weteran biznesu. Osłabia negatywne zdarzenia o 15% i wzmacnia pozytywne o 1%."
    },
    filar_w_branzy: {
        name: "Filar w branży",
        rarity: "rare",
        color: "#4caf50",
        description: "Jego reputacja sprawia, że cena akcji rośnie o 1% szybciej niż średnia dla tego sektora."
    },
    reakcjonista: {
        name: "Reakcjonista",
        rarity: "rare",
        color: "#4caf50",
        description: "Pod jego rządami firma bardzo emocjonalnie reaguje na wiadomości. Efekty zdarzeń (pozytywnych i negatywnych) są o 10% silniejsze."
    },
    nieudacznik: {
        name: "Nieudacznik",
        rarity: "rare",
        color: "#f44336",
        description: "Kombinacja pecha i złych decyzji. Spowalnia wzrost ceny akcji o 5% i zwiększa jej wahania o 5%."
    },
    skompromitowany: {
        name: "Skompromitowany",
        rarity: "rare",
        color: "#f44336",
        description: "Ciągnie się za nim zła sława. Zwiększa szansę na negatywne, specyficzne dla firmy zdarzenie o 10%."
    },
    mistrz_marionetek: { // 0.15.1 M9
        name: "Mistrz marionetek",
        rarity: "rare",
        color: "#9c27b0",
        description: "Lubi kontrolować inne spółki: częściej zaczyna podkupywać akcje i dokupuje szybciej."
    },
    marionetka: { // 0.15.1 M9: nadawana przy przejęciu kontroli (nazwa: „Marionetka <spółka-matka>”)
        name: "Marionetka",
        rarity: "hidden",
        color: "#9e9e9e",
        description: "Prezes z nadania spółki-matki: na walnym głosuje tak, jak chce matka, i nie broni spółki przed nią."
    },
    oddany: {
        name: "Oddany",
        rarity: "rare",
        color: "#4caf50",
        description: "Lojalny firmie i jej pracownikom. Próba jego zwolnienia przez radę nadzorczą ma o 25% mniejszą szansę powodzenia."
    },
    skapiec: {
        name: "Skąpiec",
        rarity: "rare",
        color: "#f44336",
        description: "Nienawidzi dzielić się zyskiem. Blokuje wszelkie wypłaty dywidendy, niezależnie od polityki firmy. Kumulowany kapitał nieznacznie poprawia kondycję finansową (+0.25 co kwartał)."
    },
    szczodry: {
        name: "Szczodry",
        rarity: "rare",
        color: "#4caf50",
        description: "Uwielbia dzielić się zyskiem. Zwiększa kwotę wypłacanej dywidendy o 15% i ignoruje politykę 'Wzrostu'."
    },
    spec_od_kryzysu: {
        name: "Specjalista ds. Kryzysu",
        rarity: "rare",
        color: "#4caf50",
        description: "Gdy kondycja firmy spada poniżej zera, ma 20% szans w każdym kwartale na jej natychmiastowe ustabilizowanie do poziomu 0."
    },
    lowca_glow: {
        name: "Łowca Głów",
        rarity: "rare",
        color: "#4caf50",
        description: "Agresywnie rekrutuje talenty. Przyspiesza badania (+10%), ale jego metody zwiększają zmienność akcji (+15%)."
    },
    lojalista: {
        name: "Lojalista",
        rarity: "rare",
        color: "#4caf50",
        description: "Ma silne poczucie obowiązku państwowego. Jeśli prezesuje spółce państwowej, zwiększa jej odporność na negatywne zdarzenia o dodatkowe 20%."
    },

    // === CECHY BARDZO RZADKIE (VERY RARE) ===
    stoik: {
        name: "Stoik",
        rarity: "very_rare",
        color: "#2196f3",
        description: "Opoka spokoju. Permanentnie obniża zmienność akcji (volatilityFactor) o 40% i osłabia efekty wszystkich zdarzeń o 25%."
    },
    wizjoner: {
        name: "Wizjoner",
        rarity: "very_rare",
        color: "#2196f3",
        description: "Patrzy w przyszłość. Przyspiesza postęp badań o 10%, ale jego ryzykowne decyzje zwiększają zmienność akcji o 5%."
    },
    rekin: {
        name: "Rekin",
        rarity: "very_rare",
        color: "#2196f3",
        description: "Agresywny i skuteczny. Zwiększa bazowy wzrost ceny akcji o 5%."
    },
    kapitalista: {
        name: "Kapitalista",
        rarity: "very_rare",
        color: "#2196f3",
        description: "Wierzy w siłę kapitału. Spółka automatycznie skupuje niewielką liczbę swoich akcji co 4-7 minut, wspierając kurs."
    },
    geniusz_innowacji: {
        name: "Geniusz Innowacji",
        rarity: "very_rare",
        color: "#2196f3",
        description: "Jego umysł wyprzedza epokę. Drastycznie przyspiesza wszelkie prace badawczo-rozwojowe w firmie (+25%)."
    },
    ulubieniec_rzadu: {
        name: "Ulubieniec Rządu",
        rarity: "very_rare",
        color: "#2196f3",
        description: "Ma doskonałe kontakty w sferach rządowych. Jeśli prezesuje spółce państwowej, co kwartał ma 15% szans na otrzymanie pokaźnego grantu finansowego."
    },
    ekspansjonista: {
        name: "Ekspansjonista",
        rarity: "very_rare",
        color: "#2196f3",
        description: "Zawsze myśli o rozwoju. Co dwa kwartały zwiększa maksymalną liczbę akcji (maxShares) spółki o 1%, otwierając drogę do przyszłych emisji."
    },
    patron: {
        name: "Patron",
        rarity: "very_rare",
        color: "#2196f3",
        description: "Wspiera zdolnych inwestorów. Gracz otrzymuje o 10% więcej XP za zyskowne transakcje na akcjach tej spółki."
    },
    magik_finansowy: {
        name: "Magik Finansowy",
        rarity: "very_rare",
        color: "#2196f3",
        description: "Potrafi sprawić, że problemy znikają. Co kwartał ma 10% szans na całkowite wyzerowanie długu korporacyjnego spółki."
    },

    // === CECHY WYJĄTKOWE (EXCEPTIONAL) ===
    bogacz: {
        name: "Bogacz",
        rarity: "exceptional",
        color: "#ffc107",
        description: "Ma tak rozległe wpływy i prywatne środki, że jego firma nie może zbankrutować ani zostać znacjonalizowana."
    },
    legenda: {
        name: "Legenda",
        rarity: "exceptional",
        color: "#ffc107",
        description: "Ikona biznesu. Negatywne eventy są osłabione o 50%, pozytywne pojawiają się 5% częściej, a co 10 minut cena akcji otrzymuje stały bonus +3.5%."
    },
    czlowiek_z_ludu: {
        name: "Człowiek z Ludu",
        rarity: "exceptional",
        color: "#ffc107",
        description: "Jest tak lubiany i szanowany, że jego firma jest całkowicie odporna na negatywne zdarzenia losowe dotyczące bezpośrednio spółki (kategorii 'company')."
    },
    midas: {
        name: "Midas",
        rarity: "exceptional",
        color: "#ffc107",
        description: "Wszystko, czego dotknie, zamienia się w złoto. Przy objęciu stanowiska jednorazowo podnosi kondycję finansową firmy o +3 i cenę akcji o +15%."
    },
    tytan_przemyslu: {
        name: "Tytan Przemysłu",
        rarity: "exceptional",
        color: "#ffc107",
        description: "Jego imperium jest niewzruszone. Spółka jest całkowicie odporna na negatywne zdarzenia sektorowe i ogólnorynkowe."
    },
    wladca_marionetek: {
        name: "Władca Marionetek",
        rarity: "exceptional",
        color: "#ffc107",
        description: "Pociąga za sznurki w całej branży. Co kwartał ma 5% szans na wywołanie pozytywnego zdarzenia dla WŁASNEJ firmy."
    },
    imperator: {
        name: "Imperator",
        rarity: "exceptional",
        color: "#ffc107",
        description: "Jego władza jest absolutna. Spółka, której przewodzi, nie może zostać wrogo przejęta przez innego gracza lub AI."
    },
    // === 0.11 CIEMNA STREFA ===
    // 0.18.9 G3: cechy etyczne (pary wykluczające się: etyk–ignorant, ekolog–konserwatysta, CEO_TRAIT_CONFLICTS)
    etyk: { name: "Etyk", rarity: "common", color: "#a0a0a0", description: "Bez wyzysku i greenwashingu. Częściej zleca projekty społeczne i ładu korporacyjnego. Płace o 1% wyższe." },
    ignorant: { name: "Ignorant", rarity: "common", color: "#a0a0a0", description: "ESG go nie obchodzi: rzadko zleca ścieżkę ESG i projekty, pod presją chętniej udaje etykę." },
    ekolog: { name: "Ekolog", rarity: "common", color: "#a0a0a0", description: "Trzy razy częściej zleca ścieżkę ESG i projekty środowiskowe. Elektrownie buduje jako OZE." },
    konserwatysta: { name: "Konserwatysta", rarity: "common", color: "#a0a0a0", description: "Trzyma się węgla i gazu, rzadko zleca ścieżkę ESG. Kurs o 3% spokojniejszy." },
    sklonny_do_korupcji: {
        name: "Skłonny do korupcji",
        rarity: "common",
        color: "#a0a0a0",
        description: "Lubi „załatwiać” sprawy. Czasem podnosi korupcję w kraju, a spółka częściej trafia w afery."
    },
    chciwy: {
        name: "Chciwy",
        rarity: "rare",
        color: "#f44336",
        description: "Tnie koszty na ludziach: narzuca politykę kadrową „Wyzysk” (wyższa marża, ale strajki, odejścia i kontrole Inspekcji Pracy)."
    },
    lojalny_pracownikom: {
        name: "Przyjaciel załogi",
        rarity: "rare",
        color: "#4caf50",
        description: "Lojalny wobec pracowników: polityka kadrowa „Prospołeczna” — wyższe płace, wyższa wydajność, mniej związków i strajków."
    },
    skorumpowany: {
        name: "Skorumpowany",
        rarity: "rare",
        color: "#4caf50",
        description: "Bierze i daje. Co kwartał podnosi korupcję w kraju; spółka jest pierwszym celem śledztw i afer."
    },
    niezalezny: {
        name: "Niezależny",
        rarity: "rare",
        color: "#4caf50",
        description: "Nie da się go kupić. Spółka jest odporna na afery korupcyjne i wpływy mafii."
    },
    czlonek_mafii: {
        name: "Członek mafii",
        rarity: "hidden", // nadawana tylko przez mafię (mafia.js), nie losowana
        color: "#212121",
        description: "Ćwierć zysku spółki „znika” co kwartał. Policja może go zatrzymać."
    },
    emerytowany_policjant: {
        name: "Emerytowany policjant",
        rarity: "hidden", // tylko prezesi spółek zbrojeniowych (defense.js)
        color: "#1565c0",
        description: "Stare znajomości: korupcja w kraju spada szybciej, a wpływy mafii rosną wolniej."
    },
    general: {
        name: "Generał",
        rarity: "hidden",
        color: "#1565c0",
        description: "Wzmacnia walkę z mafią; korupcja na niego nie działa (spółka odporna na afery)."
    },
    byly_wojskowy: {
        name: "Były wojskowy",
        rarity: "hidden",
        color: "#1565c0",
        description: "Dyscyplina w zarządzie: spółka odporna na afery korupcyjne."
    }
};
// generowanie startupów
const startupSectors = [['Technologia'], ['Gaming'], ['Medycyna'], ['Media'], ['Energia'], ['Żywność'], ['Nieruchomości'], ['Chemia'], ['Przemysł'], ['Dobra konsumpcyjne'], ['Usługi'], ['Turystyka'], ['Bankowość'], ['Finanse Konsumenckie']];

const techPrefixes = ['Quantum', 'Cyber', 'Data', 'Nano', 'Aero', 'Geo'];
const techSuffixes = ['Leap', 'Verse', 'Solutions', 'Dynamics', 'Core'];
const gamingPrefixes = ['Pixel', 'Rogue', 'Iron', 'Grim', 'Mad', 'True', 'Good', 'Toxic', 'Giga'];
const gamingSuffixes = ['Punx', 'Tale', 'Forge', 'Horde', 'Quest', 'Id', 'Rats', 'Cache', 'Byte', 'Pro'];
const medPrefixes = ['Bio', 'Neuro', 'Vita', 'Cardio', 'Hema'];
const medSuffixes = ['Gen', 'Cure', 'Pulse', 'Labs', 'Health'];
const energyPrefixes = ['Eco', 'Hydro', 'Geo', 'Sun', 'Volt'];
const energySuffixes = ['Volt', 'Charge', 'Power', 'Grid', 'Source'];
const financePrefixes = ['Fin', 'Apex', 'Alpha', 'Quantum', 'Secure', 'Virtuo'];
const financeSuffixes = ['Vest', 'Trade', 'Trust', 'Cap', 'Fund'];
const foodPrefixes = ['Agro', 'Bio', 'Eko', 'Smak', 'Fresh', 'Poli'];
const foodSuffixes = ['Food', 'Farm', 'Pex', 'Pol', 'Vit', 'Garden'];
const realtyPrefixes = ['Bud', 'Dom', 'Pro', 'Euro', 'Poli', 'Global'];
const realtySuffixes = ['Dom', 'Bud', 'Invest', 'Estate', 'Plaza'];
const chemPrefixes = ['Chem', 'Poli', 'Anwil', 'Syntho', 'Nitro'];
const chemSuffixes = ['Plast', 'Chem', 'Tech', 'Novia', 'Corp'];
const industryPrefixes = ['Poli', 'Stal', 'Indu', 'Mega', 'Bud', 'Raw', 'Euro', 'Neo', 'Hard', 'Max', 'Daw'];
const industrySuffixes = ['Stal', 'Bud', 'Tech', 'Weld', 'Corp', 'System', 'Max', 'Ex', 'Pol'];
const consumerPrefixes = ['Neo', 'Poli', 'Comfort', 'Pro', 'Lux', 'Every'];
const consumerSuffixes = ['Lux', 'Plast', 'Dom', 'Produkt', 'Line', 'Day'];
const servicesPrefixes = ['Serwis', 'Pro', 'Pol', 'Euro', 'Global', 'Biz'];
const servicesSuffixes = ['Net', 'Com', 'Serv', 'Line', 'Team', 'Solutions'];
const tourismPrefixes = ['Poli', 'Travel', 'Euro', 'Sun', 'Go', 'Sky'];
const tourismSuffixes = ['Pol', 'Travel', 'Sun', 'Fly', 'Tour', 'Ways'];
const bankingPrefixes = ['Fin', 'Euro', 'Pol', 'Pro', 'Secure', 'Capital', 'Super', 'Mega', 'Giga', 'Star', 'Amber'];
const bankingSuffixes = ['Bank', 'Trust', 'Vest', 'Kapitał', 'Finance', 'Invest', 'Vabank', 'Parabank', 'Gold'];

// 0.14.2 P4: człony nazw dla KAŻDEGO sektora rejestru SECTORS (dawniej brakujące sektory dostawały „DejwCorp”).
const SECTOR_NAME_PARTS = {
    'Bankowość': { prefixes: bankingPrefixes, suffixes: bankingSuffixes },
    'Finanse': { prefixes: [...financePrefixes, 'Kredo', 'Monet'], suffixes: [...financeSuffixes, 'Pay', 'Pożyczka', 'Lend'] },
    'Żywność': { prefixes: foodPrefixes, suffixes: foodSuffixes },
    'Dobra konsumpcyjne': { prefixes: consumerPrefixes, suffixes: consumerSuffixes },
    'Turystyka': { prefixes: tourismPrefixes, suffixes: tourismSuffixes },
    'Media': { prefixes: ['Tele', 'Medi', 'Vizja', 'Echo', 'Kadr', 'Ekran', 'Fala'], suffixes: ['Vision', 'Press', 'Studio', 'Cast', 'Media', 'Info', 'Kanał'] },
    'Gaming': { prefixes: gamingPrefixes, suffixes: gamingSuffixes },
    'Przemysł': { prefixes: industryPrefixes, suffixes: industrySuffixes },
    'Chemia': { prefixes: [...chemPrefixes, 'Azo', 'Kwas'], suffixes: [...chemSuffixes, 'Lab', 'Polimer'] },
    'Energia': { prefixes: energyPrefixes, suffixes: energySuffixes },
    'Budowlany': { prefixes: ['Bud', 'Mur', 'Beton', 'Dach', 'Most', 'Fundament', 'Kran'], suffixes: ['Bud', 'Bet', 'Mix', 'Struktura', 'Montaż', 'Inwest', 'Projekt'] },
    'Transport i logistyka': { prefixes: ['Trans', 'Kargo', 'Spedo', 'Euro', 'Rail', 'Fast', 'Log'], suffixes: ['Trans', 'Cargo', 'Express', 'Logistics', 'Flota', 'Hub', 'Way'] },
    'Medycyna': { prefixes: medPrefixes, suffixes: medSuffixes },
    'Badania': { prefixes: ['Inno', 'Lab', 'Scien', 'Proto', 'Expe', 'Nova', 'Delta'], suffixes: ['Lab', 'Research', 'Tech', 'Instytut', 'Probe', 'Insight', 'Metric'] },
    'Technologia': { prefixes: [...techPrefixes, 'Byte', 'Cloud'], suffixes: [...techSuffixes, 'Soft', 'Logic'] },
    'Nieruchomości': { prefixes: realtyPrefixes, suffixes: realtySuffixes },
    'Motoryzacja': { prefixes: ['Auto', 'Moto', 'Silnik', 'Koła', 'Turbo', 'Felga', 'Pojazd'], suffixes: ['Motors', 'Auto', 'Drive', 'Moto', 'Cars', 'Wheels', 'Silnik'] },
    'Rybołówstwo': { prefixes: ['Ryb', 'Kuter', 'Połów', 'Morze', 'Sieć', 'Łosoś', 'Śledź'], suffixes: ['Fish', 'Połowy', 'Kutry', 'Marine', 'Trawl', 'Przetwórnia', 'Ryby'] },
    'Alkohole': { prefixes: ['Piwo', 'Słód', 'Chmiel', 'Gorzel', 'Browar', 'Wino', 'Destyl'], suffixes: ['Browar', 'Piwo', 'Spirits', 'Destylarnia', 'Brew', 'Winnica', 'Likier'] },
    'Obronność': { prefixes: ['Arma', 'Tarcza', 'Grom', 'Husar', 'Bastion', 'Stal', 'Orzeł'], suffixes: ['Def', 'Guard', 'Shield', 'Arms', 'Tech', 'Systemy', 'Ochrona'] },
    'Usługi': { prefixes: servicesPrefixes, suffixes: servicesSuffixes }
};
// Podsektory z własną mechaniką (0.14 T2) mają własne człony nazw.
const SUBSECTOR_NAME_PARTS = {
    'Biotechnologia': { prefixes: ['Gen', 'Bio', 'Cell', 'Helix', 'Immu'], suffixes: ['Thera', 'Gen', 'Cell', 'Bio', 'Medix'] },
    'Fintech': { prefixes: ['Pay', 'Coin', 'Smart', 'Ledger', 'Swift'], suffixes: ['Pay', 'Fin', 'Wallet', 'Tech', 'Flow'] },
    'Energetyka jądrowa': { prefixes: ['Atom', 'Nukle', 'Izo', 'Reakto', 'Uran'], suffixes: ['Atom', 'Energia', 'Power', 'Core', 'Reaktor'] }
};
const DEJWCORP_CHANCE = 0.01; // niespodzianka: najwyżej raz na grę
let usedCompanyNames = [];    // nazwy użyte w grze (także spółek usuniętych) — w zapisie
let dejwCorpUsed = false;

/** 0.14.2 P4: unikalna nazwa spółki dla sektora (i podsektora z własną mechaniką); „DejwCorp” najwyżej raz na grę (1%). */
function generateCompanyName(sector, subsector = null) {
    const taken = new Set([...usedCompanyNames, ...stocks.map(s => s.name)].map(name => String(name).toLowerCase()));
    const remember = name => { usedCompanyNames.push(name); return name; };
    if (!dejwCorpUsed && Math.random() < DEJWCORP_CHANCE && !taken.has('dejwcorp')) { dejwCorpUsed = true; return remember('DejwCorp'); }
    const parts = (subsector && SUBSECTOR_NAME_PARTS[subsector] && Math.random() < 0.7) ? SUBSECTOR_NAME_PARTS[subsector] : (SECTOR_NAME_PARTS[sector] || SECTOR_NAME_PARTS['Usługi']);
    for (let attempt = 0; attempt < 40; attempt++) {
        const prefix = getRandomElement(parts.prefixes), suffix = getRandomElement(parts.suffixes);
        if (prefix.toLowerCase() === suffix.toLowerCase()) continue;
        const name = `${prefix}${suffix}`;
        if (!taken.has(name.toLowerCase())) return remember(name);
    }
    const base = `${getRandomElement(parts.prefixes)}${getRandomElement(parts.suffixes)}`;
    let n = 2;
    while (taken.has(`${base} ${n}`.toLowerCase())) n++;
    return remember(`${base} ${n}`);
}


//cechy prezesów banku
const centralBankGovernorTraits = {
    // Polityka Monetarna
    jastrzab: { name: "Jastrząb", rarity: "rare", color: "#f44336", description: "Preferuje wyższe stopy procentowe, aby kontrolować inflację, nawet kosztem wzrostu gospodarczego." },
    golab: { name: "Gołąb", rarity: "rare", color: "#4caf50", description: "Skłania się ku niższym stopom procentowym, aby stymulować gospodarkę, ryzykując wyższą inflacją." },
    stabilizator: { name: "Stabilizator", rarity: "common", color: "#a0a0a0", description: "Dąży do utrzymania stabilnych stóp procentowych, unikając gwałtownych ruchów." },
    // Stosunek do Regulacji
    regulator: { name: "Regulator", rarity: "rare", color: "#ffc107", description: "Zwolennik ścisłego nadzoru nad bankami komercyjnymi, częściej podnosi wymogi rezerwowe." },
    deregulator: { name: "Deregulator", rarity: "rare", color: "#2196f3", description: "Uważa, że rynek sam się wyreguluje, skłonny do obniżania wymogów rezerwowych." },
    // Stosunek do Państwa
    etatysta: { name: "Etatysta", rarity: "very_rare", color: "#663399", description: "Silnie wspiera sektor państwowy, chętniej finansuje spółki Skarbu Państwa i rozważa nacjonalizację." },
    libertarianin: { name: "Libertarianin", rarity: "very_rare", color: "#000000", description: "Sceptyczny wobec interwencji państwa, rzadziej finansuje spółki państwowe, preferuje prywatyzację." },
    // Inne
    niezalezny: { name: "Niezależny Ekspert", rarity: "common", color: "#a0a0a0", description: "Podejmuje decyzje w oparciu o dane makroekonomiczne, mniej podatny na naciski." },
    partyjniak: { name: "Człowiek Partii", rarity: "rare", color: "#8B4513", description: "Jego decyzje są często podyktowane bieżącą polityką, co prowadzi do nieprzewidywalnych ruchów." }
};


const ALL_COMMERCIAL_BANKS_DEFINITIONS = [
    // Inwestycyjne (3 + 1)
    { id: 'inv1', name: 'Bank Spryciarski', type: BANK_TYPES.INVESTMENT, initialCapital: 5000000, reserveRatio: 0.1, baseInterestRateMargin: 0.01 },
    { id: 'inv2', name: 'Galeria Bankowa', type: BANK_TYPES.INVESTMENT, initialCapital: 4500000, reserveRatio: 0.1, baseInterestRateMargin: 0.012 },
    { id: 'inv3', name: 'Bank Kolekcjonerski RPK', type: BANK_TYPES.INVESTMENT, initialCapital: 4000000, reserveRatio: 0.1, baseInterestRateMargin: 0.009 },
    // --> NOWY: Bank Hipotezy jako Inwestycyjny <--
    { id: 'bhi', name: 'Bank Hipotezy', type: BANK_TYPES.INVESTMENT, initialCapital: 8000000, reserveRatio: 0.11, baseInterestRateMargin: 0.011, isActiveFromStart: true }, // Kapitał szacowany

    // Korporacyjne (3)
    { id: 'corp1', name: 'Syriusz Corp.', type: BANK_TYPES.CORPORATE, initialCapital: 7000000, reserveRatio: 0.15, baseInterestRateMargin: 0.015 },
    { id: 'corp2', name: 'Krupiewicz Group S.A.', type: BANK_TYPES.CORPORATE, initialCapital: 6500000, reserveRatio: 0.16, baseInterestRateMargin: 0.016 },
    { id: 'corp3', name: 'Biuro Pokrytego Investment Group', type: BANK_TYPES.CORPORATE, initialCapital: 6000000, reserveRatio: 0.14, baseInterestRateMargin: 0.014 },

    // Uniwersalny (2)
    { id: 'uni1', name: 'Bank Powszechny', type: BANK_TYPES.UNIVERSAL, initialCapital: 10000000, reserveRatio: 0.12, baseInterestRateMargin: 0.02 },
    { id: 'bpn', name: 'BPN BK', type: BANK_TYPES.UNIVERSAL, initialCapital: 6000000, reserveRatio: 0.13, baseInterestRateMargin: 0.021, isActiveFromStart: true }, // Kapitał szacowany

    // Międzynarodowy (2)
    { id: 'int1', name: 'Gildia Handlowa', type: BANK_TYPES.INTERNATIONAL, initialCapital: 15000000, reserveRatio: 0.1, baseInterestRateMargin: 0.018 },
    { id: 'bks', name: 'Bank Klasy Światowej', type: BANK_TYPES.INTERNATIONAL, initialCapital: 20000000, reserveRatio: 0.09, baseInterestRateMargin: 0.017, isActiveFromStart: true }, // Kapitał szacowany

    // Spółdzielczy (1)
    { id: 'coop1', name: 'Wiejski Bank Spółdzielczy', type: BANK_TYPES.COOPERATIVE, initialCapital: 2000000, reserveRatio: 0.18, baseInterestRateMargin: 0.025 },

    // Internetowy (1)
    { id: 'net1', name: 'EmBank', type: BANK_TYPES.INTERNET, initialCapital: 3000000, reserveRatio: 0.08, baseInterestRateMargin: 0.017 },

    // Hipoteczny (1)
    { id: 'mort1', name: 'Super Bank Hipoteczny', type: BANK_TYPES.MORTGAGE, initialCapital: 5000000, reserveRatio: 0.13, baseInterestRateMargin: 0.022 },
];

let commercialBanks = []; // Zainicjowane banki

const exchanges = {
    'JUNK': { name: 'Giełda Śmieciowa', nameAcc: 'Giełdę Śmieciową', level: 0, color: '#6c757d', minPrice: 0, maxPrice: 20, licenseCost: 0 },
    'BRONZE': { name: 'Giełda Brązowa', nameAcc: 'Giełdę Brązową', level: 1, color: '#cd7f32', minPrice: 20, maxPrice: 75, licenseCost: 20000 },
    'SILVER': { name: 'Giełda Srebrna', nameAcc: 'Giełdę Srebrną', level: 2, color: '#c0c0c0', minPrice: 75, maxPrice: 400, licenseCost: 125000 },
    'GOLD': { name: 'Giełda Złota', nameAcc: 'Giełdę Złotą', level: 3, color: '#ffd700', minPrice: 400, maxPrice: 800, licenseCost: 250000 }, // 0.18.0 R3 (Z1): próg Platynowej 1500 → 800 (split od 1000 zł trzymał kursy poniżej 1500; cel 5–10% spółek)
    'PLATINUM': { name: 'Giełda Platynowa', nameAcc: 'Giełdę Platynową', level: 4, color: '#e5e4e2', minPrice: 800, maxPrice: Infinity, licenseCost: 500000 },
    // Giełdy elitarne (etap E2): przydział wg rankingu kapitalizacji, nie ceny — finance.js
    'RUBY': { name: 'Giełda Rubinowa', nameAcc: 'Giełdę Rubinową', level: 5, color: '#c3112f', minPrice: Infinity, maxPrice: Infinity, licenseCost: 0, rankBased: true },
    'EMERALD': { name: 'Giełda Szmaragdowa', nameAcc: 'Giełdę Szmaragdową', level: 6, color: '#1f9d55', minPrice: Infinity, maxPrice: Infinity, licenseCost: 0, rankBased: true },
    'DIAMOND': { name: 'Giełda Diamentowa', nameAcc: 'Giełdę Diamentową', level: 7, color: '#6ec6ff', minPrice: Infinity, maxPrice: Infinity, licenseCost: 0, rankBased: true }
};

/** 0.18.0 R3: poziom giełdy z ceny akcji w złotych (Śmieciowa…Platynowa), wspólny dla spółek krajowych i obcych; elitarne przydziela ranking. */
function getPriceTierKey(pricePln) { return Object.keys(exchanges).find(k => !exchanges[k].rankBased && pricePln >= exchanges[k].minPrice && pricePln < exchanges[k].maxPrice) || 'PLATINUM'; }

const CORPORATE_PHASES = {
    GROWTH: 'Wzrost',
    STABILITY: 'Stabilność',
    DECLINE: 'Spadek',
    REORGANIZATION: 'Reorganizacja',
    GOLDEN_YEAR: 'Złoty Rok ✨', // Faza unikalna
    SHADOW_DESCENT: 'Zejście w Cień 👻', // Faza unikalna
    INNOVATION_PUSH: 'Impuls Innowacji 💡' // Faza unikalna
};

// 0.14.2 P8: co znaczy faza i co daje (dymek na znaczniku, hasło Akademii „Fazy rozwoju spółki”).
const CORPORATE_PHASE_INFO = {
    'Wzrost': { duration: 'do pogorszenia kondycji albo ok. 5 lat', text: 'Spółka rośnie: przychody +1,5 pp na kwartał ponad normę, kurs dostaje lekki wiatr w plecy, zmienność trochę wyższa.' },
    'Stabilność': { duration: 'bez limitu', text: 'Dojrzała spółka: przychody bez premii fazy, niższa zmienność kursu.' },
    'Spadek': { duration: 'do poprawy kondycji (szansa na reorganizację)', text: 'Przychody −1,5 pp na kwartał, kurs pod presją, większa zmienność, badania wolniej (−30%).' },
    'Reorganizacja': { duration: 'do kondycji ≥ 2 (stabilność) albo < −3 (spadek)', text: 'Plan naprawczy: przychody lekko w dół (−0,5 pp), najwyższa zmienność wśród faz zwykłych.' },
    'Złoty Rok ✨': { duration: '4 kwartały', text: 'Rzadki okres prosperity: przychody +3 pp na kwartał, kurs rośnie szybciej, zmienność niższa.' },
    'Zejście w Cień 👻': { duration: '3–6 kwartałów', text: 'Rzadki głęboki kryzys: przychody −4 pp na kwartał, silna presja na kurs, wysoka zmienność, badania wolniej.' },
    'Impuls Innowacji 💡': { duration: '4–8 kwartałów', text: 'Przełom badawczy: badania o 50% szybsze, przychody +0,5 pp na kwartał, kurs lekko w górę, zmienność wyższa.' }
};

function getCorporatePhaseTooltip(phase) {
    const info = CORPORATE_PHASE_INFO[phase];
    return info ? `${phase}: ${info.text} Czas trwania: ${info.duration}. Więcej: Akademia → „Fazy rozwoju spółki”.` : 'Faza cyklu spółki';
}

// --- Pula Spółek ---
const initialStocks = [
    // GIEŁDA ŚMIECIOWA (Poziom 0)
    {
    name: 'EcoLube', price: 5.00, volatilityFactor: 2.1, symbol: 'ECL', exchange: 'JUNK', totalShares: 1000, maxShares: 1000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
 lineHistory: [], playerTransactions: [], sector: ['Chemia'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
    name: 'Elektrownia SA', price: 15.00, volatilityFactor: 0.5, symbol: 'ESA', exchange: 'JUNK', totalShares: 1000, maxShares: 1000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Energia'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
    name: 'Konfiturex', price: 2.00, volatilityFactor: 4.5, symbol: 'KFX', exchange: 'JUNK', totalShares: 1000, maxShares: 1000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Żywność'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
    name: 'Miejskie Ziemniaki Sp. z o.o.', price: 1.50, volatilityFactor: 3.5, symbol: 'WZM', exchange: 'JUNK', totalShares: 1000, maxShares: 1000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Żywność'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
    name: 'Pikselowe Marzenia', price: 7.50, volatilityFactor: 3.8, symbol: 'PIX', exchange: 'JUNK', totalShares: 1000, maxShares: 1000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Technologia'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
    name: 'Błyskawiczna Proteza', price: 12.00, volatilityFactor: 3.2, symbol: 'BLP', exchange: 'JUNK', totalShares: 1000, maxShares: 1000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Medycyna'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
    name: 'Super Makarony', price: 18.00, volatilityFactor: 0.6, symbol: 'SUM', exchange: 'JUNK', totalShares: 1000, maxShares: 1000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Żywność'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },

    // RYNEK BRĄZOWY (Poziom 1)
    {
    name: 'Alicante Housing', price: 30.00, volatilityFactor: 0.8, symbol: 'ALI', exchange: 'BRONZE', totalShares: 10000, maxShares: 10000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], balanceSheet: {
        assets: 0,          // Aktywa (majątek firmy)
        liabilities: 0,     // Pasywa (głównie zadłużenie)
        shareCapital: 0,    // Kapitał zakładowy (wartość nominalna akcji)
        retainedEarnings: 0 // Zyski zatrzymane (skumulowane zyski/straty)
    },
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Nieruchomości'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
    name: 'Kopalnie Węgla', price: 35.00, volatilityFactor: 1.6, symbol: 'KWM', exchange: 'BRONZE', totalShares: 10000, maxShares: 10000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Przemysł'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
        name: 'BPN BK',
        price: 45.00, // Pozostawiamy cenę startową
        volatilityFactor: 0.6,
        symbol: 'BPN',
        exchange: 'BRONZE', // Pozostawiamy giełdę
        totalShares: 10000, maxShares: 10000, // Pozostawiamy akcje
        sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [],
        balanceSheet: { assets: 6000000, liabilities: 0, shareCapital: 600000, retainedEarnings: 5400000 }, // Ustawiamy bilans banku
        quarterlyEarnings: 0, lineHistory: [], playerTransactions: [],
        sector: ['Bankowość'], // T1a: bank komercyjny (podsektor z typu banku)
        financialHealth: 2, // Domyślna kondycja
        lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0,
        dividendPolicy: 'Balanced', // Domyślna polityka
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 45 * 10000, estimatedDividend: 0,
        bankAccountId: null, // Banki nie mają kont
        cash: 6000000, // Gotówka banku = kapitał
        isBankStock: true, // --> Dodana flaga <--
        bankData: { id: 'bpn', type: BANK_TYPES.UNIVERSAL } // --> Dodane dane banku <--
    },
    {
    name: 'WinPost', price: 20.00, volatilityFactor: 2.8, symbol: 'WIP', exchange: 'BRONZE', totalShares: 10000, maxShares: 10000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Technologia', 'Usługi'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
    name: 'Knor-FIX', price: 24.00, volatilityFactor: 1.0, symbol: 'FIX', exchange: 'BRONZE', totalShares: 10000, maxShares: 10000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Żywność'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
    name: 'Czysty Błysk', price: 30.00, volatilityFactor: 0.7, symbol: 'CZB', exchange: 'BRONZE', totalShares: 10000, maxShares: 10000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Usługi'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
    name: 'Drużyna Holding', price: 22.00, volatilityFactor: 1.1, symbol: 'DRH', exchange: 'BRONZE', totalShares: 8000, maxShares: 10000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Usługi'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
    name: 'Bałtyckie Rejsy', price: 45.00, volatilityFactor: 1.6, symbol: 'BAL', exchange: 'BRONZE', totalShares: 10000, maxShares: 10000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Turystyka'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
    name: 'Lek-Pol', price: 60.00, volatilityFactor: 1.1, symbol: 'LEK', exchange: 'BRONZE', totalShares: 10000, maxShares: 10000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Medycyna'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
        name: 'BurgerLand', price: 58.00, volatilityFactor: 1.4, symbol: 'BUL', exchange: 'BRONZE', totalShares: 10000, maxShares: 10000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Żywność'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
        name: 'Beretxol', price: 68.00, volatilityFactor: 1.1, symbol: 'BER', exchange: 'BRONZE', totalShares: 10000, maxShares: 10000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Przemysł'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },

    // GIEŁDA SREBRNA (Poziom 2) - Limit: 50,000
    {
    name: 'DVD Project Black', price: 64.0, volatilityFactor: 1.9, symbol: 'DPB', exchange: 'SILVER', totalShares: 50000, maxShares: 50000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Gaming'], origin: 'PL', financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null,
    cash: 0 
    },
    {
    name: 'WayPlay', price: 38.0, volatilityFactor: 2.4, symbol: 'WPY', exchange: 'SILVER', totalShares: 50000, maxShares: 50000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Gaming'], origin: 'PL', financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null,
    cash: 0 
    },
    {
        name: 'Bank Rolno-Spożywczy', price: 76.00, volatilityFactor: 1.8, symbol: 'BAZ', exchange: 'SILVER', totalShares: 50000, maxShares: 50000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Bankowość'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
        name: 'Krajoznawstwo Obce', price: 78.00, volatilityFactor: 2.5, symbol: 'KRO', exchange: 'SILVER', totalShares: 50000, maxShares: 50000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Turystyka'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
        name: 'Plandex', price: 99.00, volatilityFactor: 1.3, symbol: 'PLX', exchange: 'SILVER', totalShares: 50000, maxShares: 50000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Turystyka'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
        name: 'Gama Med Research', price: 78.00, volatilityFactor: 0.7, symbol: 'GUM', exchange: 'SILVER',
        totalShares: 42000, maxShares: 42000, sharesHeld: 0, sector: ['Badania'],
        financialHealth: 1, lastReport: 'neutral', isStateOwned: false, stateOwnershipPct: 0,
        assetType: 'ResearchInstitute',
        research: { isResearching: false, unlockedTechs: [] },
        researchUnlocks: {}, playerTransactions: [], priceAlerts: { buy: null, sell: null },
        candlestickHistory: [], lineHistory: [], currentCandle: null, dividendPolicy: 'Growth'
    },
    {
        name: 'Linapol', price: 114.00, volatilityFactor: 0.9, symbol: 'LIN', exchange: 'SILVER', totalShares: 50000, maxShares: 50000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Nieruchomości'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
        name: 'Betonex', price: 120.00, volatilityFactor: 1.0, symbol: 'BTX', exchange: 'SILVER', totalShares: 50000, maxShares: 50000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Przemysł', 'Nieruchomości'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
        name: 'VitaGen', price: 180.00, volatilityFactor: 2.2, symbol: 'VTG', exchange: 'SILVER', totalShares: 50000, maxShares: 50000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Medycyna', 'Technologia'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
        name: 'Cyber-Ochrona', price: 210.00, volatilityFactor: 1.9, symbol: 'CRO', exchange: 'SILVER', totalShares: 50000, maxShares: 50000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Usługi', 'Technologia'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
        name: 'Annesco', price: 298.00, volatilityFactor: 1.2, symbol: 'ANN', exchange: 'SILVER', totalShares: 50000, maxShares: 50000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Przemysł'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    { // 0.18.1 P1: nowa spółka (ogniwo łańcucha bez producenta w PL)
        name: 'Hutpol', price: 180.00, volatilityFactor: 1.2, symbol: 'HUT', exchange: 'SILVER', totalShares: 60000, maxShares: 60000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Przemysł'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    { // 0.18.1 P1: nowa spółka (ogniwo łańcucha bez producenta w PL)
        name: 'Motopol', price: 430.00, volatilityFactor: 1.2, symbol: 'MTP', exchange: 'GOLD', totalShares: 50000, maxShares: 50000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Motoryzacja'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    { // 0.18.2 G1–G2: nowa spółka (ogniwo łańcucha bez producenta w PL)
        name: 'Drzewpol', price: 64.00, volatilityFactor: 1.2, symbol: 'DRZ', exchange: 'BRONZE', totalShares: 80000, maxShares: 80000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Przemysł'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    { // 0.18.2 G1–G2: nowa spółka (ogniwo łańcucha bez producenta w PL)
        name: 'Ogniwa Polskie', price: 240.00, volatilityFactor: 1.2, symbol: 'OGP', exchange: 'SILVER', totalShares: 50000, maxShares: 50000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Chemia'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
        name: 'Meferox', price: 292.00, volatilityFactor: 1.7, symbol: 'MEF', exchange: 'SILVER', totalShares: 50000, maxShares: 50000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Energia', 'Chemia'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
     {
        name: 'Instytut Badań Stosowanych', price: 80.00, volatilityFactor: 0.5, symbol: 'IBS', exchange: 'SILVER',
        totalShares: 40000, maxShares: 40000, sharesHeld: 0, sector: ['Badania'],
        financialHealth: 2, lastReport: 'neutral', isStateOwned: false, stateOwnershipPct: 0,
        assetType: 'ResearchInstitute', // Specjalny typ do identyfikacji
        research: { isResearching: false, unlockedTechs: [] }, // Same nie badają
        researchUnlocks: {}, playerTransactions: [], priceAlerts: { buy: null, sell: null },
        candlestickHistory: [], lineHistory: [], currentCandle: null, dividendPolicy: 'Growth'
    },
    {
        name: 'Bank Hipotezy',
        price: 330.00, // Pozostawiamy cenę startową
        volatilityFactor: 0.8,
        symbol: 'BHI',
        exchange: 'SILVER', // Pozostawiamy giełdę
        totalShares: 50000, maxShares: 50000, // Pozostawiamy akcje
        sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [],
        balanceSheet: { assets: 8000000, liabilities: 0, shareCapital: 800000, retainedEarnings: 7200000 }, // Ustawiamy bilans banku
        quarterlyEarnings: 0, lineHistory: [], playerTransactions: [],
        sector: ['Bankowość'], // T1a: bank inwestycyjny (podsektor z typu banku)
        financialHealth: 2, // Domyślna kondycja
        lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0,
        dividendPolicy: 'Balanced', // Domyślna polityka
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 330 * 50000, estimatedDividend: 0,
        bankAccountId: null, // Banki nie mają kont
        cash: 8000000, // Gotówka banku = kapitał
        isBankStock: true, // --> Dodana flaga <--
        bankData: { id: 'bhi', type: BANK_TYPES.INVESTMENT } // --> Dodane dane banku <--
    },
    {
        name: 'Siarkobrzeg', price: 337.00, volatilityFactor: 1.4, symbol: 'SIK', exchange: 'SILVER', totalShares: 50000, maxShares: 50000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Chemia'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
        name: 'BlueBull', price: 150.00, volatilityFactor: 1.2, symbol: 'BLB', exchange: 'SILVER', totalShares: 50000, maxShares: 50000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Żywność'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
        name: 'Cyberfood Corp', price: 250.00, volatilityFactor: 1.8, symbol: 'CYF', exchange: 'SILVER', totalShares: 50000, maxShares: 50000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Żywność', 'Technologia'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    
    {
        name: 'Uniwersytet Nadmorski', price: 110.00, volatilityFactor: 0.6, symbol: 'UnG', exchange: 'SILVER',
        totalShares: 35000, maxShares: 35000, sharesHeld: 0, sector: ['Badania'],
        financialHealth: 1, lastReport: 'neutral', isStateOwned: false, stateOwnershipPct: 0,
        assetType: 'ResearchInstitute',
        research: { isResearching: false, unlockedTechs: [] },
        researchUnlocks: {}, playerTransactions: [], priceAlerts: { buy: null, sell: null },
        candlestickHistory: [], lineHistory: [], currentCandle: null, dividendPolicy: 'Growth'
    },
    

    // GIEŁDA ZŁOTA (Poziom 3)
    {
        name: 'WielkiWoltaż', price: 410.00, volatilityFactor: 0.9, symbol: 'WIW', exchange: 'GOLD', totalShares: 100000, maxShares: 100000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Energia'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
        name: 'Krawaciarze Inc.', price: 485.00, volatilityFactor: 0.7, symbol: 'KRA', exchange: 'GOLD', totalShares: 100000, maxShares: 100000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Przemysł', 'Usługi'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
        name: 'Sanitas Szpitale', price: 550.00, volatilityFactor: 0.6, symbol: 'SAN', exchange: 'GOLD', totalShares: 100000, maxShares: 100000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Medycyna'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
        name: 'Stocznia Morska', price: 777.00, volatilityFactor: 1.3, symbol: 'STM', exchange: 'GOLD', totalShares: 100000, maxShares: 100000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Przemysł'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
        name: 'Mieszkalnictwo Inwestycyjne',
        price: 0, volatilityFactor: 0.8, symbol: 'MIN', exchange: 'GOLD',
        totalShares: 100000, maxShares: 100000, sharesHeld: 0,
        sector: ['Finanse'], // Teraz głównym sektorem są Finanse
        financialHealth: 1, lastReport: 'brak', cash: 89000000, isTradeLocked: false,
        assetType: 'Holding', // <-- ZMIANA: Konwersja na fundusz
        holdingPortfolio: {}, // <-- NOWOŚĆ: Pusty portfel na start
        specializationSectors: ['Nieruchomości'], // <-- NOWOŚĆ: Specjalizacja w nieruchomościach
        priceHistory: [], balanceSheet: {
        assets: 0,          // Aktywa (majątek firmy)
        liabilities: 0,     // Pasywa (głównie zadłużenie)
        shareCapital: 0,    // Kapitał zakładowy (wartość nominalna akcji)
        retainedEarnings: 0 // Zyski zatrzymane (skumulowane zyski/straty)
    },
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) candlestickHistory: [], lineHistory: [], playerTransactions: [], priceAlerts: { buy: null, sell: null }
    },
    {
        name: 'SuperKonsumpcja!', price: 950.00, volatilityFactor: 1.1, symbol: 'SKP', exchange: 'GOLD', totalShares: 100000, maxShares: 100000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Dobra konsumpcyjne'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
        name: 'Bank Klasy Światowej',
        price: 1000.00, // Pozostawiamy cenę startową
        volatilityFactor: 0.3,
        symbol: 'BKS',
        exchange: 'GOLD', // Pozostawiamy giełdę
        totalShares: 100000, maxShares: 100000, // Pozostawiamy akcje
        sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [],
        balanceSheet: { assets: 20000000, liabilities: 0, shareCapital: 2000000, retainedEarnings: 18000000 }, // Ustawiamy bilans banku
        quarterlyEarnings: 0, lineHistory: [], playerTransactions: [],
        sector: ['Bankowość'], // T1a: bank międzynarodowy (podsektor z typu banku)
        financialHealth: 3, // Domyślna kondycja (lepsza)
        lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0,
        dividendPolicy: 'Balanced', // Domyślna polityka
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 1000 * 100000, estimatedDividend: 0,
        bankAccountId: null, // Banki nie mają kont
        cash: 20000000, // Gotówka banku = kapitał
        isBankStock: true, // --> Dodana flaga <--
        bankData: { id: 'bks', type: BANK_TYPES.INTERNATIONAL } // --> Dodane dane banku <--
    },

    // GIEŁDA PLATYNOWA (Poziom 4)
    {
        name: 'Universal Projects', price: 1525.00, volatilityFactor: 1.5, symbol: 'UNP', exchange: 'PLATINUM', totalShares: 1000000, maxShares: 1000000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Technologia'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
        name: 'Cortex Neural', price: 1850.00, volatilityFactor: 2.4, symbol: 'CTX', exchange: 'PLATINUM', totalShares: 1000000, maxShares: 1000000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Technologia'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
        name: 'KrzeUraFos4', price: 2300.00, volatilityFactor: 2.9, symbol: 'KUP', exchange: 'PLATINUM', totalShares: 1000000, maxShares: 1000000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Chemia'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
        name: 'Biurowce Obsługi Rachunkowej', price: 3000.00, volatilityFactor: 0.6, symbol: 'BOR', exchange: 'PLATINUM', totalShares: 1000000, maxShares: 1000000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], 
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], sector: ['Usługi', 'Nieruchomości'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    // GIEŁDY ELITARNE (od startu; przydział trzyma ranking kapitalizacji — finance.js)
    {
        name: 'Bałtycka Energia', price: 1900.00, volatilityFactor: 0.9, symbol: 'BEW', exchange: 'RUBY', totalShares: 1000000, maxShares: 1000000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [],
        quarterlyEarnings: 0,
        lineHistory: [], playerTransactions: [], sector: ['Energia'], financialHealth: 1, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'Balanced',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null,
        cash: 0
    },
    {
        name: 'Nova Robotics', price: 2000.00, volatilityFactor: 1.4, symbol: 'NRB', exchange: 'RUBY', totalShares: 1000000, maxShares: 1000000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [],
        quarterlyEarnings: 0,
        lineHistory: [], playerTransactions: [], sector: ['Technologia', 'Przemysł'], financialHealth: 1, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'Growth',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null,
        cash: 0
    },
    {
        name: 'Orzeł Telekom', price: 3600.00, volatilityFactor: 0.8, symbol: 'ORT', exchange: 'EMERALD', totalShares: 1000000, maxShares: 1000000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [],
        quarterlyEarnings: 0,
        lineHistory: [], playerTransactions: [], sector: ['Technologia', 'Usługi'], financialHealth: 1, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'Aggressive',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null,
        cash: 0
    },
    // --- NOWE SPÓŁKI: FINANSE KONSUMENCKIE ---
    {
        name: 'Wrona',
        price: 650.00, volatilityFactor: 1.8, symbol: 'WRN', exchange: 'GOLD',
        totalShares: 90000, maxShares: 100000, sharesHeld: 0,
        sector: ['Finanse'], segments: [{ sector: 'Finanse', subsector: 'Pożyczki konsumenckie', share: 1 }], // T1a: dawne Finanse Konsumenckie
        financialHealth: 2, lastReport: 'brak', cash: 5000000, // Potrzebuje dużo gotówki na start
        assetType: 'DebtCollector', // Unikalny typ dla logiki
        balanceSheet: { assets: 5000000, liabilities: 0, shareCapital: 50000, retainedEarnings: 450000 },
        quarterlyEarnings: 0, priceHistory: [], candlestickHistory: [], lineHistory: [], playerTransactions: [],
        dividendPolicy: 'Growth', dividendTimer: getRandomIntInRange(8*60*1000, 15*60*1000), estimatedDividend: 0,
        bankAccountId: null, isBankStock: false
    },
    {
        name: 'Lombardex S.A.',
        price: 65.00, volatilityFactor: 1.5, symbol: 'LOM', exchange: 'SILVER',
        totalShares: 35000, maxShares: 45000, sharesHeld: 0,
        sector: ['Finanse'], segments: [{ sector: 'Finanse', subsector: 'Pożyczki konsumenckie', share: 1 }], // T1a: dawne Finanse Konsumenckie
        financialHealth: 1, lastReport: 'brak', cash: 400000, // Też potrzebuje gotówki na pożyczki
        assetType: 'PawnShop', // Unikalny typ dla logiki
        balanceSheet: { assets: 400000, liabilities: 0, shareCapital: 40000, retainedEarnings: 360000 },
        quarterlyEarnings: 0, priceHistory: [], candlestickHistory: [], lineHistory: [], playerTransactions: [],
        holdingPortfolio: { 'WRN': { quantity: 8, purchasePrice: 620 } },
        dividendPolicy: 'Balanced', dividendTimer: getRandomIntInRange(8*60*1000, 15*60*1000), estimatedDividend: 0,
        bankAccountId: null, isBankStock: false
    },
    {
        name: 'Retax Biuro Obrachunkowe',
        price: 40.00, volatilityFactor: 0.8, symbol: 'TAX', exchange: 'BRONZE',
        totalShares: 20000, maxShares: 30000, sharesHeld: 0,
        sector: ['Finanse'], segments: [{ sector: 'Finanse', subsector: 'Pożyczki konsumenckie', share: 1 }], // T1a: dawne Finanse Konsumenckie
        financialHealth: 3, lastReport: 'brak', cash: 50000, // Stabilny biznes, nie wymaga dużo gotówki
        assetType: 'Accounting', // Unikalny typ dla logiki
        balanceSheet: { assets: 50000, liabilities: 0, shareCapital: 5000, retainedEarnings: 45000 },
        quarterlyEarnings: 0, priceHistory: [], candlestickHistory: [], lineHistory: [], playerTransactions: [],
        dividendPolicy: 'Balanced', dividendTimer: getRandomIntInRange(8*60*1000, 15*60*1000), estimatedDividend: 0,
        bankAccountId: null, isBankStock: false
    },
    // --- NOWE SPÓŁKI SKARBU PAŃSTWA ---

    {
        name: 'Puls Rynku S.A.',
        price: 110.00, volatilityFactor: 1.1, symbol: 'PULS', exchange: 'SILVER',
        totalShares: 30000, maxShares: 40000, sharesHeld: 0,
        sector: ['Media', 'Usługi'],
        financialHealth: 2, lastReport: 'brak', cash: 300000,
        assetType: 'Holding', // Traktujemy je jak Holdingi, aby mogły kupować akcje innych
        specializationSectors: ['Media'], // Flaga identyfikująca
        holdingPortfolio: {},
        balanceSheet: { assets: 300000, liabilities: 0, shareCapital: 30000, retainedEarnings: 270000 },
        quarterlyEarnings: 0, priceHistory: [], candlestickHistory: [], lineHistory: [], playerTransactions: [],
        dividendPolicy: 'Balanced', dividendTimer: getRandomIntInRange(8*60*1000, 15*60*1000), estimatedDividend: 0,
        bankAccountId: null, isBankStock: false,
        // Dane specyficzne dla mediów
        newspaperData: { 
            layout: 'layout1', // Inny wygląd (na przyszłość)
            eventLog: [], // Własny log zdarzeń
            adRevenuePerClick: 15.0 // Zysk za otwarcie gazety z reklamą
        },
        stance: 'neutral', // ('neutral', 'pro-player', 'anti-player')
        favors: {} // Obiekt firm, które kupiły przychylność (np. {'PLY': true})
    },
    {
        name: 'Flesz Giełdowy',
        price: 95.00, volatilityFactor: 1.3, symbol: 'FLESZ', exchange: 'SILVER',
        totalShares: 25000, maxShares: 35000, sharesHeld: 0,
        sector: ['Media', 'Usługi'],
        financialHealth: 1, lastReport: 'brak', cash: 200000,
        assetType: 'Holding', 
        specializationSectors: ['Media'],
        holdingPortfolio: {},
        balanceSheet: { assets: 200000, liabilities: 0, shareCapital: 20000, retainedEarnings: 180000 },
        quarterlyEarnings: 0, priceHistory: [], candlestickHistory: [], lineHistory: [], playerTransactions: [],
        dividendPolicy: 'Growth', dividendTimer: getRandomIntInRange(8*60*1000, 15*60*1000), estimatedDividend: 0,
        bankAccountId: null, isBankStock: false,
        newspaperData: { 
            layout: 'layout2',
            eventLog: [], 
            adRevenuePerClick: 10.0
        },
        stance: 'neutral',
        favors: {}
    },
    {
        name: 'Obserwator Finansowy',
        price: 120.00, volatilityFactor: 0.9, symbol: 'OBSER', exchange: 'SILVER',
        totalShares: 30000, maxShares: 40000, sharesHeld: 0,
        sector: ['Media', 'Usługi'],
        financialHealth: 3, lastReport: 'brak', cash: 400000,
        assetType: 'Holding', 
        specializationSectors: ['Media'],
        holdingPortfolio: {},
        balanceSheet: { assets: 400000, liabilities: 0, shareCapital: 40000, retainedEarnings: 360000 },
        quarterlyEarnings: 0, priceHistory: [], candlestickHistory: [], lineHistory: [], playerTransactions: [],
        dividendPolicy: 'Balanced', dividendTimer: getRandomIntInRange(8*60*1000, 15*60*1000), estimatedDividend: 0,
        bankAccountId: null, isBankStock: false,
        newspaperData: { 
            layout: 'layout3',
            eventLog: [], 
            adRevenuePerClick: 12.0
        },
        stance: 'neutral',
        favors: {}
    },
    
    // NOWY KOD (POPRAWIONY)
    {
        name: 'Bank Finansowania Projektów',
        price: 0, volatilityFactor: 0.4, symbol: 'BFP', exchange: 'SILVER',
        totalShares: 50000, maxShares: 60000, sharesHeld: 0,
        sector: ['Finanse'],
        financialHealth: 2, lastReport: 'brak', cash: 14000000, isTradeLocked: false,
        assetType: 'Holding',
        holdingPortfolio: {},
        specializationFilter: 'stateOwned',
        priceHistory: [], balanceSheet: {
        assets: 0,          // Aktywa (majątek firmy)
        liabilities: 0,     // Pasywa (głównie zadłużenie)
        shareCapital: 0,    // Kapitał zakładowy (wartość nominalna akcji)
        retainedEarnings: 0 // Zyski zatrzymane (skumulowane zyski/straty)
    },
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z)  candlestickHistory: [], lineHistory: [], playerTransactions: [], priceAlerts: { buy: null, sell: null },

        // --- DODANE LUB POPRAWIONE LINIE ---
        isStateOwned: true,           // Ustawienie flagi państwowej
        stateOwnershipPct: 0.75,      // Przykładowo 75% udziałów państwa
        eventResistance: 0.6,         // Odporność na zdarzenia (typowa dla spółek państwowych)
        stateOfferCooldownUntil: 0    // Timer dla ofert gracza
        // --- KONIEC POPRAWEK ---
    },
    {
    name: 'Energix Pomorze', price: 90.00, volatilityFactor: 0.6, symbol: 'ENG', exchange: 'SILVER', totalShares: 55000, maxShares: 65000, sharesHeld: 0, stateOfferCooldownUntil: 0, activePositiveBoostUntil: null, priceHistory: [], balanceSheet: {
        assets: 0,          // Aktywa (majątek firmy)
        liabilities: 0,     // Pasywa (głównie zadłużenie)
        shareCapital: 0,    // Kapitał zakładowy (wartość nominalna akcji)
        retainedEarnings: 0 // Zyski zatrzymane (skumulowane zyski/straty)
    },
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], playerTransactions: [], sector: ['Energia'], financialHealth: 1, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, isStateOwned: true, stateOwnershipPct: 0.60, eventResistance: 0.6, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
    name: 'Taurus Energia', price: 85.00, volatilityFactor: 0.7, symbol: 'TRN', exchange: 'SILVER', totalShares: 60000, maxShares: 70000, sharesHeld: 0, stateOfferCooldownUntil: 0, activePositiveBoostUntil: null, priceHistory: [], balanceSheet: {
        assets: 0,          // Aktywa (majątek firmy)
        liabilities: 0,     // Pasywa (głównie zadłużenie)
        shareCapital: 0,    // Kapitał zakładowy (wartość nominalna akcji)
        retainedEarnings: 0 // Zyski zatrzymane (skumulowane zyski/straty)
    },
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], playerTransactions: [], sector: ['Energia'], financialHealth: 1, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, isStateOwned: true, stateOwnershipPct: 0.55, eventResistance: 0.6, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
    name: 'Państwowy Uran', price: 420.00, volatilityFactor: 0.9, symbol: 'PUR', exchange: 'GOLD', totalShares: 80000, maxShares: 100000, sharesHeld: 0, stateOfferCooldownUntil: 0, activePositiveBoostUntil: null, priceHistory: [], balanceSheet: {
        assets: 0,          // Aktywa (majątek firmy)
        liabilities: 0,     // Pasywa (głównie zadłużenie)
        shareCapital: 0,    // Kapitał zakładowy (wartość nominalna akcji)
        retainedEarnings: 0 // Zyski zatrzymane (skumulowane zyski/straty)
    },
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], playerTransactions: [], sector: ['Przemysł', 'Energia'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, isStateOwned: true, stateOwnershipPct: 0.80, eventResistance: 0.7, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
    name: 'Miedź Ludowa', price: 450.00, volatilityFactor: 0.8, symbol: 'MLD', exchange: 'GOLD', totalShares: 90000, maxShares: 110000, sharesHeld: 0, stateOfferCooldownUntil: 0, activePositiveBoostUntil: null, priceHistory: [], balanceSheet: {
        assets: 0,          // Aktywa (majątek firmy)
        liabilities: 0,     // Pasywa (głównie zadłużenie)
        shareCapital: 0,    // Kapitał zakładowy (wartość nominalna akcji)
        retainedEarnings: 0 // Zyski zatrzymane (skumulowane zyski/straty)
    },
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], playerTransactions: [], sector: ['Przemysł'], financialHealth: 1, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, isStateOwned: true, stateOwnershipPct: 0.65, eventResistance: 0.7, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
    name: 'Narodowy Operator Cyfrowy', price: 510.00, volatilityFactor: 0.5, symbol: 'NOC', exchange: 'GOLD', totalShares: 100000, maxShares: 120000, stateOfferCooldownUntil: 0, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], balanceSheet: {
        assets: 0,          // Aktywa (majątek firmy)
        liabilities: 0,     // Pasywa (głównie zadłużenie)
        shareCapital: 0,    // Kapitał zakładowy (wartość nominalna akcji)
        retainedEarnings: 0 // Zyski zatrzymane (skumulowane zyski/straty)
    },
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) 
  lineHistory: [], playerTransactions: [], playerTransactions: [], sector: ['Technologia', 'Usługi'], financialHealth: 2, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, isStateOwned: true, stateOwnershipPct: 0.90, eventResistance: 0.8, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null, // <-- DODAJ TO
    cash: 0 
    },
    {
        name: 'Fundacja Przedsiębiorczości Miejskiej',
        price: 100.00, // Cena startowa
        volatilityFactor: 0.1, // Bardzo stabilna
        symbol: 'FPM',
        exchange: 'SILVER',
        totalShares: 100000, maxShares: 100000, sharesHeld: 0, insiderShares: 100000, // 100% akcji w rękach fundacji
        sector: ['Finanse'],
        financialHealth: 5, lastReport: 'brak', cash: 2000000,
        assetType: 'Holding', // Działa jak Holding
        holdingPortfolio: {},
        specializationSectors: ['Finanse'], // Specjalizacja (na razie pusta)
        balanceSheet: { assets: 2000000, liabilities: 0, shareCapital: 200000, retainedEarnings: 1800000 },
        quarterlyEarnings: 0, priceHistory: [], candlestickHistory: [], lineHistory: [], playerTransactions: [],
        
        isStateOwned: true,           // Traktujemy ją jako "państwową" dla mechaniki
        stateOwnershipPct: 1.0,       // Miasto posiada 100%
        canBeTraded: false,           // ===>>> GRACZ NIE MOŻE JEJ KUPIĆ/SPRZEDAĆ <<<===
        cannotGoBankrupt: true,       // Nie może zbankrutować
        
        dividendPolicy: 'None', dividendTimer: 999999999, estimatedDividend: 0,
        bankAccountId: null, isBankStock: false
    },

    // --- NOWE SPÓŁKI TYPU REIT ---
    {
        name: 'Global Real Estate Trust',
        price: 450.00, volatilityFactor: 0.2, symbol: 'GRET', exchange: 'GOLD',
    totalShares: 100000, maxShares: 100000, sharesHeld: 0, priceHistory: [], balanceSheet: {
        assets: 0,          // Aktywa (majątek firmy)
        liabilities: 0,     // Pasywa (głównie zadłużenie)
        shareCapital: 0,    // Kapitał zakładowy (wartość nominalna akcji)
        retainedEarnings: 0 // Zyski zatrzymane (skumulowane zyski/straty)
    },
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) candlestickHistory: [], priceAlerts: { buy: null, sell: null },
  lineHistory: [], playerTransactions: [], playerTransactions: [], sector: ['Nieruchomości'],
        financialHealth: 3, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, isStateOwned: false,
        assetType: 'REIT', dividendPerShare: 0.1, dividendTimer: 2 * 60 * 1000 // REIT-y mają własny, stały zegar i dywidendę na akcję
    },
    {
        name: 'Urban Office REIT',
        price: 520.00, volatilityFactor: 0.2, symbol: 'UOR', exchange: 'GOLD',
    totalShares: 80000, maxShares: 80000, sharesHeld: 0, priceHistory: [], balanceSheet: {
        assets: 0,          // Aktywa (majątek firmy)
        liabilities: 0,     // Pasywa (głównie zadłużenie)
        shareCapital: 0,    // Kapitał zakładowy (wartość nominalna akcji)
        retainedEarnings: 0 // Zyski zatrzymane (skumulowane zyski/straty)
    },
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) candlestickHistory: [], priceAlerts: { buy: null, sell: null },
  lineHistory: [], playerTransactions: [], playerTransactions: [], sector: ['Nieruchomości'],
        financialHealth: 2, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, isStateOwned: false,
        assetType: 'REIT', dividendPerShare: 0.15, dividendTimer: 2 * 60 * 1000
    },

    {
        name: 'Wynajem Szpitali',
        price: 1350.00, volatilityFactor: 0.18, symbol: 'HOR', exchange: 'PLATINUM',
    totalShares: 800000, maxShares: 1500000, sharesHeld: 0, priceHistory: [], balanceSheet: {
        assets: 0,          // Aktywa (majątek firmy)
        liabilities: 0,     // Pasywa (głównie zadłużenie)
        shareCapital: 0,    // Kapitał zakładowy (wartość nominalna akcji)
        retainedEarnings: 0 // Zyski zatrzymane (skumulowane zyski/straty)
    },
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) candlestickHistory: [], priceAlerts: { buy: null, sell: null },
  lineHistory: [], playerTransactions: [], playerTransactions: [], sector: ['Nieruchomości'],
        financialHealth: 3, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, isStateOwned: false,
        assetType: 'REIT', dividendPerShare: 0.2, dividendTimer: 2 * 60 * 1100
    },
    {
        name: 'Morskie REITy',
        price: 790.00, volatilityFactor: 0.25, symbol: 'REJS', exchange: 'GOLD',
    totalShares: 66000, maxShares: 150000, sharesHeld: 0, priceHistory: [], balanceSheet: {
        assets: 0,          // Aktywa (majątek firmy)
        liabilities: 0,     // Pasywa (głównie zadłużenie)
        shareCapital: 0,    // Kapitał zakładowy (wartość nominalna akcji)
        retainedEarnings: 0 // Zyski zatrzymane (skumulowane zyski/straty)
    },
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) candlestickHistory: [], priceAlerts: { buy: null, sell: null },
  lineHistory: [], playerTransactions: [], playerTransactions: [], sector: ['Nieruchomości'],
        financialHealth: 2, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, isStateOwned: false,
        assetType: 'REIT', dividendPerShare: 0.166, dividendTimer: 2 * 60 * 1000
    },

    {
        name: 'Heavy Metal Holding',
        price: 120.00, volatilityFactor: 0.5, symbol: 'HMH', exchange: 'SILVER',
        totalShares: 75000, maxShares: 75000, sharesHeld: 0, 
        sector: ['Finanse'], financialHealth: 2, lastReport: 'brak', cash: 9000000,
        assetType: 'Holding', // Specjalny typ spółki
        holdingPortfolio: {}, // Wewnętrzny portfel akcji
        specializationSectors: ['Energia', 'Chemia', 'Przemysł', 'Dobra konsumpcyjne'], // Specjalizacja
        priceHistory: [], balanceSheet: {
        assets: 0,          // Aktywa (majątek firmy)
        liabilities: 0,     // Pasywa (głównie zadłużenie)
        shareCapital: 0,    // Kapitał zakładowy (wartość nominalna akcji)
        retainedEarnings: 0 // Zyski zatrzymane (skumulowane zyski/straty)
    },
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) candlestickHistory: [], lineHistory: [], playerTransactions: [], priceAlerts: { buy: null, sell: null }
    },
    {
        name: 'Quick Business Finance',
        price: 150.00, volatilityFactor: 0.8, symbol: 'QBF', exchange: 'GOLD',
        totalShares: 90000, maxShares: 90000, sharesHeld: 0,
        sector: ['Finanse'], financialHealth: 2, lastReport: 'brak', cash: 13500000,
        assetType: 'Holding',
        holdingPortfolio: {},
        specializationSectors: ['Technologia', 'Bankowość', 'Usługi', 'Nieruchomości'],
        priceHistory: [], balanceSheet: {
        assets: 0,          // Aktywa (majątek firmy)
        liabilities: 0,     // Pasywa (głównie zadłużenie)
        shareCapital: 0,    // Kapitał zakładowy (wartość nominalna akcji)
        retainedEarnings: 0 // Zyski zatrzymane (skumulowane zyski/straty)
    },
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) candlestickHistory: [], lineHistory: [], playerTransactions: [], priceAlerts: { buy: null, sell: null }
    },
    {
        name: 'Holding Rekreacyjny',
        price: 135.00, volatilityFactor: 0.4, symbol: 'VSF', exchange: 'SILVER',
        totalShares: 80000, maxShares: 80000, sharesHeld: 0,
        sector: ['Finanse'], financialHealth: 2, lastReport: 'brak', cash: 10800000,
        assetType: 'Holding',
        holdingPortfolio: {},
        specializationSectors: ['Żywność', 'Turystyka', 'Medycyna', 'Gaming'],
        priceHistory: [], balanceSheet: {
        assets: 0,          // Aktywa (majątek firmy)
        liabilities: 0,     // Pasywa (głównie zadłużenie)
        shareCapital: 0,    // Kapitał zakładowy (wartość nominalna akcji)
        retainedEarnings: 0 // Zyski zatrzymane (skumulowane zyski/straty)
    },
    quarterlyEarnings: 0, // Zysk za ostatni kwartał (dla wskaźnika C/Z) candlestickHistory: [], lineHistory: [], playerTransactions: [], priceAlerts: { buy: null, sell: null }
    },
    // 0.17 S2: spółki surowcowe (plany/propozycja_spolek_0.17.md); profil surowcowy: COMMODITY_ASSIGNMENTS (commodities.js)
    {
    name: 'PetroState', price: 120.00, volatilityFactor: 0.8, symbol: 'PES', exchange: 'SILVER', totalShares: 10000000, maxShares: 10000000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], balanceSheet: {
        assets: 0, liabilities: 0, shareCapital: 0, retainedEarnings: 0
    },
    quarterlyEarnings: 0,
  lineHistory: [], playerTransactions: [], sector: ['Energia', 'Chemia'], financialHealth: 1, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, isStateOwned: true, stateOwnershipPct: 0.5, eventResistance: 0.6, dividendPolicy: 'Balanced',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null,
    cash: 0
    },
    {
    name: 'PING', price: 110.00, volatilityFactor: 1.0, symbol: 'PING', exchange: 'SILVER', totalShares: 60000, maxShares: 60000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], balanceSheet: {
        assets: 0, liabilities: 0, shareCapital: 0, retainedEarnings: 0
    },
    quarterlyEarnings: 0,
  lineHistory: [], playerTransactions: [], sector: ['Energia'], financialHealth: 1, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'Balanced',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null,
    cash: 0
    },
    {
    name: 'NatGaz', price: 55.00, volatilityFactor: 1.0, symbol: 'NAG', exchange: 'BRONZE', totalShares: 60000, maxShares: 60000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], balanceSheet: {
        assets: 0, liabilities: 0, shareCapital: 0, retainedEarnings: 0
    },
    quarterlyEarnings: 0,
  lineHistory: [], playerTransactions: [], sector: ['Energia'], financialHealth: 1, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, isStateOwned: true, stateOwnershipPct: 0.7, eventResistance: 0.6, dividendPolicy: 'Balanced',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null,
    cash: 0
    },
    {
    name: 'Złoty Stok', price: 14.00, volatilityFactor: 1.8, symbol: 'ZST', exchange: 'JUNK', totalShares: 20000, maxShares: 20000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], balanceSheet: {
        assets: 0, liabilities: 0, shareCapital: 0, retainedEarnings: 0
    },
    quarterlyEarnings: 0,
  lineHistory: [], playerTransactions: [], sector: ['Przemysł'], financialHealth: 0, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null,
    cash: 0
    },
    {
    name: 'Słodki Spichlerz', price: 32.00, volatilityFactor: 1.0, symbol: 'SLS', exchange: 'BRONZE', totalShares: 30000, maxShares: 30000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], balanceSheet: {
        assets: 0, liabilities: 0, shareCapital: 0, retainedEarnings: 0
    },
    quarterlyEarnings: 0,
  lineHistory: [], playerTransactions: [], sector: ['Żywność'], financialHealth: 1, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null,
    cash: 0
    },
    // 0.17 S4: spółki transportowe (plany/propozycja_spolek_0.17.md)
    {
    name: 'GrubyTransport', price: 48.00, volatilityFactor: 1.1, symbol: 'GRT', exchange: 'BRONZE', totalShares: 80000, maxShares: 80000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], balanceSheet: {
        assets: 0, liabilities: 0, shareCapital: 0, retainedEarnings: 0
    },
    quarterlyEarnings: 0,
  lineHistory: [], playerTransactions: [], sector: ['Transport i logistyka'], financialHealth: 1, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, isStateOwned: true, stateOwnershipPct: 0.6, eventResistance: 0.6, dividendPolicy: 'Balanced',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null,
    cash: 0
    },
    {
    name: 'CargoFLY', price: 26.00, volatilityFactor: 1.4, symbol: 'CFL', exchange: 'BRONZE', totalShares: 60000, maxShares: 60000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], balanceSheet: {
        assets: 0, liabilities: 0, shareCapital: 0, retainedEarnings: 0
    },
    quarterlyEarnings: 0,
  lineHistory: [], playerTransactions: [], sector: ['Transport i logistyka'], financialHealth: 1, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, isStateOwned: true, stateOwnershipPct: 0.6, eventResistance: 0.6, dividendPolicy: 'Balanced',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null,
    cash: 0
    },
    {
    name: 'PolKolej Cargo', price: 18.00, volatilityFactor: 1.0, symbol: 'PKC', exchange: 'JUNK', totalShares: 50000, maxShares: 50000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], balanceSheet: {
        assets: 0, liabilities: 0, shareCapital: 0, retainedEarnings: 0
    },
    quarterlyEarnings: 0,
  lineHistory: [], playerTransactions: [], sector: ['Transport i logistyka'], financialHealth: 1, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, isStateOwned: true, stateOwnershipPct: 0.5, eventResistance: 0.6, dividendPolicy: 'Balanced',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null,
    cash: 0
    },
    {
    name: 'Tir-Pol Spedycja', price: 40.00, volatilityFactor: 1.2, symbol: 'TIR', exchange: 'BRONZE', totalShares: 40000, maxShares: 40000, sharesHeld: 0, activePositiveBoostUntil: null, priceHistory: [], balanceSheet: {
        assets: 0, liabilities: 0, shareCapital: 0, retainedEarnings: 0
    },
    quarterlyEarnings: 0,
  lineHistory: [], playerTransactions: [], sector: ['Transport i logistyka'], financialHealth: 1, lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, stateOwnershipPct: 0, dividendPolicy: 'None',
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: 0, estimatedDividend: 0, bankAccountId: null,
    cash: 0
    }

];

const CONSTRUCTION_COMPANIES_DATA = [
    { name: 'Budimix', exchange: 'GOLD', price: 450, volatility: 0.8, sector: ['Budowlany'] },
    { name: 'DrogiStal', exchange: 'SILVER', price: 120, volatility: 1.1, sector: ['Budowlany', 'Przemysł'] },
    { name: 'BobBuild', exchange: 'BRONZE', price: 40, volatility: 1.5, sector: ['Budowlany'] },
    { name: 'Infrastrukturex', exchange: 'GOLD', price: 520, volatility: 0.7, sector: ['Budowlany'] },
    { name: 'Budipol', exchange: 'SILVER', price: 180, volatility: 0.9, sector: ['Budowlany'] },
    // Betonex już istnieje w initialStocks, zaktualizujemy go dynamicznie lub ręcznie
    { name: 'Bractwo Stali', exchange: 'PLATINUM', price: 1600, volatility: 0.6, sector: ['Budowlany', 'Przemysł'] },
    { name: 'Majsterbud', exchange: 'BRONZE', price: 25, volatility: 2.0, sector: ['Budowlany'] },
    { name: 'Giereklud', exchange: 'GOLD', price: 380, volatility: 0.5, sector: ['Budowlany'], isStateOwned: true, stateOwnershipPct: 1.0 }
];

// Rodzaje pozycji katalogu inwestycji:
//  construction — wymaga robót budowlanych (budowa, rozbudowa, modernizacja infrastruktury)
//  mixed        — etap budowlany (przetarg) + etap wyposażenia realizowany przez samą spółkę
//  equipment, software, marketing, training, organization, expansion — bez robót budowlanych
//                 (realizowane jako zwykłe inwestycje; w przyszłości zlecenia sektorowe)
const CONSTRUCTION_KINDS = ['construction', 'mixed'];

// Jawna klasyfikacja każdej pozycji — nie zgadujemy po nazwie.
// constructionShare — część kosztu przypadająca na roboty budowlane (dla 'mixed').
// requirements — minimalne wymagania wobec wykonawcy (doświadczenie, technologia).
const INVESTMENT_CLASSIFICATION = {
    marketing_campaign: { kind: 'marketing' },
    equipment_upgrade: { kind: 'equipment' },
    software_update: { kind: 'software' },
    new_branch: { kind: 'construction' },
    foreign_expansion: { kind: 'expansion' },
    employee_training: { kind: 'training' },

    new_factory: { kind: 'construction' },
    new_mine: { kind: 'construction', requirements: { minExperience: 15 } },

    server_room: { kind: 'mixed', constructionShare: 0.45 },
    chip_factory: { kind: 'mixed', constructionShare: 0.60, requirements: { minExperience: 20 } },
    software_development_center: { kind: 'organization' },

    research_lab: { kind: 'mixed', constructionShare: 0.50 },
    hospital: { kind: 'construction', requirements: { minExperience: 20 } },
    pharma_factory: { kind: 'mixed', constructionShare: 0.65 },

    energy_plant: { kind: 'construction', requirements: { minExperience: 20 } },
    wind_farm: { kind: 'construction' },
    solar_park: { kind: 'construction' },

    logistics_hub: { kind: 'construction' },
    distribution_center: { kind: 'construction' },
    warehouse_automation: { kind: 'mixed', constructionShare: 0.45 },

    office_building: { kind: 'construction' },
    warehouse: { kind: 'construction' },
    residential_complex: { kind: 'construction', requirements: { minExperience: 10 } },
    shopping_center: { kind: 'construction', requirements: { minExperience: 15 } },
    industrial_park: { kind: 'construction', requirements: { minExperience: 20 } },
    skyscraper: { kind: 'construction', requirements: { minExperience: 30, requiredTech: 'BUILDING_HIGH_RISE_1' } },

    game_studio: { kind: 'organization' },
    esports_arena: { kind: 'construction' },
    vr_development_lab: { kind: 'equipment' },
    mobile_game_studio: { kind: 'organization' },
    streaming_platform: { kind: 'software' },
    gaming_casino: { kind: 'construction' },

    hotel_chain: { kind: 'construction' },
    resort: { kind: 'construction', requirements: { minExperience: 10 } },
    theme_park: { kind: 'construction', requirements: { minExperience: 15 } },
    cruise_terminal: { kind: 'construction', requirements: { minExperience: 15 } },
    ski_resort: { kind: 'construction' },
    casino: { kind: 'construction' },

    food_processing_plant: { kind: 'mixed', constructionShare: 0.60 },
    dairy_farm: { kind: 'construction' },
    brewery: { kind: 'mixed', constructionShare: 0.55 },

    production_facility: { kind: 'construction' },
    textile_factory: { kind: 'mixed', constructionShare: 0.55 },
    electronics_assembly: { kind: 'equipment' },

    service_center: { kind: 'organization' },
    call_center: { kind: 'organization' },
    consulting_office: { kind: 'organization' },
    it_services_center: { kind: 'organization' },
    legal_services: { kind: 'organization' },
    accounting_firm: { kind: 'organization' },

    research_facility: { kind: 'construction', requirements: { minExperience: 10 } },
    innovation_lab: { kind: 'mixed', constructionShare: 0.40 },
    testing_center: { kind: 'mixed', constructionShare: 0.50 },
    biotech_lab: { kind: 'mixed', constructionShare: 0.40 },
    aerospace_research: { kind: 'construction', requirements: { minExperience: 20 } },
    materials_science_lab: { kind: 'mixed', constructionShare: 0.45 },

    bank_headquarters: { kind: 'construction', requirements: { minExperience: 15 } },
    data_center_finance: { kind: 'mixed', constructionShare: 0.45 },
    vault_building: { kind: 'construction' },

    financial_tower: { kind: 'construction', requirements: { minExperience: 25 } },
    trading_floor: { kind: 'equipment' },
    fintech_hub: { kind: 'software' },

    chemical_plant: { kind: 'construction', requirements: { minExperience: 15 } },
    refinery: { kind: 'construction', requirements: { minExperience: 20 } },
    rnd_lab_chemistry: { kind: 'mixed', constructionShare: 0.45 },

    tv_studio: { kind: 'mixed', constructionShare: 0.50 },
    broadcasting_center: { kind: 'construction' },
    cinema_complex: { kind: 'construction' },

    cargo_terminal: { kind: 'construction', requirements: { minExperience: 15 } },
    container_port: { kind: 'construction', requirements: { minExperience: 25 } },
    fuel_station_network: { kind: 'construction' }
};

const INVESTMENT_KIND_LABELS = {
    construction: 'Budowa (przetarg)',
    mixed: 'Budowa + wyposażenie',
    equipment: 'Sprzęt',
    software: 'Oprogramowanie',
    marketing: 'Marketing',
    training: 'Szkolenia',
    organization: 'Organizacja',
    expansion: 'Ekspansja',
    investment: 'Inwestycja'
};

const INVESTMENT_CATALOG = {
    'general': [
        { 
            id: 'marketing_campaign', 
            name: "Kampania Marketingowa", 
            cost: 100000, duration: 4, assetValue: 0, incomeBonus: 0.15, healthBonus: 0, minDevLevel: 1,
            maintenance: 0 // Marketing nie ma kosztów utrzymania po zakończeniu
        },
        { 
            id: 'equipment_upgrade', 
            name: "Modernizacja Sprzętu", 
            cost: 50000, duration: 2, assetValue: 30000, incomeBonus: 0.02, healthBonus: 0.5, minDevLevel: 1,
            maintenance: 500 // Serwisowanie sprzętu
        },
        { 
            id: 'software_update', 
            name: "Aktualizacja Systemów IT", 
            cost: 20000, duration: 1, assetValue: 0, incomeBonus: 0.01, healthBonus: 0.1, minDevLevel: 1,
            maintenance: 200 // Licencje
        },
        { 
            id: 'new_branch', 
            name: "Nowa Filia", 
            cost: 200000, duration: 12, assetValue: 150000, incomeBonus: 0.1, healthBonus: 0.2, minDevLevel: 2,
            maintenance: 2000 // Czynsz, media
        },
        { 
            id: 'foreign_expansion', 
            name: "Ekspansja Zagraniczna", 
            cost: 1000000, duration: 36, assetValue: 800000, incomeBonus: 0.25, healthBonus: 0, minDevLevel: 3,
            maintenance: 10000 // Biura zagraniczne
        },
        { 
            id: 'employee_training', 
            name: "Centrum Szkoleniowe", 
            cost: 150000, duration: 8, assetValue: 100000, incomeBonus: 0.03, healthBonus: 0.8, minDevLevel: 2,
            maintenance: 1000 
        }
    ],
    'Przemysł': [
        { id: 'new_factory', name: "Nowa Fabryka", cost: 800000, duration: 40, assetValue: 700000, incomeBonus: 0.2, healthBonus: 0.5, minDevLevel: 2, maintenance: 5000 },
        { id: 'new_mine', name: "Nowy Szyb Wydobywczy", cost: 1500000, duration: 50, assetValue: 1200000, incomeBonus: 0.3, healthBonus: 0.2, minDevLevel: 3, maintenance: 8000 }
    ],
    'Technologia': [
        { id: 'server_room', name: "Własna Serwerownia", cost: 400000, duration: 16, assetValue: 300000, incomeBonus: 0.15, healthBonus: 0.2, minDevLevel: 2, maintenance: 3000 }, // Prąd!
        { id: 'chip_factory', name: "Fabryka Chipów", cost: 1200000, duration: 50, assetValue: 1000000, incomeBonus: 0.25, healthBonus: 0.5, minDevLevel: 3, maintenance: 8000 },
        { id: 'software_development_center', name: "Centrum Rozwoju Oprogramowania", cost: 600000, duration: 25, assetValue: 500000, incomeBonus: 0.18, healthBonus: 0.3, minDevLevel: 2, maintenance: 4000 }
    ],
    'Medycyna': [
        { id: 'research_lab', name: "Laboratorium Badawcze", cost: 600000, duration: 20, assetValue: 500000, incomeBonus: 0.1, healthBonus: 1.5, minDevLevel: 2, maintenance: 4000 },
        { id: 'hospital', name: "Szpital", cost: 1500000, duration: 60, assetValue: 1200000, incomeBonus: 0.3, healthBonus: 2.0, minDevLevel: 4, maintenance: 10000 },
        { id: 'pharma_factory', name: "Fabryka Leków", cost: 1000000, duration: 40, assetValue: 800000, incomeBonus: 0.22, healthBonus: 1.0, minDevLevel: 3, maintenance: 6000 }
    ],
    'Energia': [
        { id: 'energy_plant', name: "Rozbudowa Elektrowni", requiresSector: 'Energia', cost: 1200000, duration: 30, assetValue: 1000000, incomeBonus: 0.18, healthBonus: 1.0, minDevLevel: 3, maintenance: 6000 },
        { id: 'wind_farm', name: "Farma Wiatrowa", cost: 800000, duration: 35, assetValue: 650000, incomeBonus: 0.15, healthBonus: 0.8, minDevLevel: 2, maintenance: 4000 },
        { id: 'solar_park', name: "Park Słoneczny", cost: 600000, duration: 25, assetValue: 500000, incomeBonus: 0.12, healthBonus: 0.6, minDevLevel: 2, maintenance: 3000 }
    ],
    'Budowlany': [
        { id: 'office_building', name: "Biurowiec", cost: 600000, duration: 30, assetValue: 500000, incomeBonus: 0.15, healthBonus: 0.4, minDevLevel: 2, maintenance: 3000 },
        { id: 'warehouse', name: "Hala Magazynowa", cost: 400000, duration: 20, assetValue: 350000, incomeBonus: 0.1, healthBonus: 0.2, minDevLevel: 1, maintenance: 2000 },
        { id: 'residential_complex', name: "Osiedle Mieszkaniowe", cost: 1000000, duration: 45, assetValue: 800000, incomeBonus: 0.2, healthBonus: 0.5, minDevLevel: 3, maintenance: 5000 },
        { id: 'shopping_center', name: "Centrum Handlowe", cost: 1500000, duration: 60, assetValue: 1200000, incomeBonus: 0.25, healthBonus: 0.6, minDevLevel: 4, maintenance: 8000 },
        { id: 'industrial_park', name: "Park Przemysłowy", cost: 2000000, duration: 80, assetValue: 1600000, incomeBonus: 0.3, healthBonus: 0.7, minDevLevel: 5, maintenance: 10000 },
        { id: 'skyscraper', name: "Wieżowiec", cost: 3000000, duration: 100, assetValue: 2400000, incomeBonus: 0.35, healthBonus: 0.8, minDevLevel: 6, maintenance: 15000 }
    ],
    'Gaming': [
        { id: 'game_studio', name: "Studio Gier", cost: 300000, duration: 12, assetValue: 250000, incomeBonus: 0.08, healthBonus: 0.5, minDevLevel: 1, maintenance: 1500 },
        { id: 'esports_arena', name: "Arena eSport", cost: 600000, duration: 25, assetValue: 480000, incomeBonus: 0.15, healthBonus: 0.3, minDevLevel: 2, maintenance: 3000 },
        { id: 'vr_development_lab', name: "Laboratorium VR", cost: 800000, duration: 35, assetValue: 640000, incomeBonus: 0.18, healthBonus: 0.4, minDevLevel: 3, maintenance: 4000 },
        { id: 'mobile_game_studio', name: "Studio Gier Mobilnych", cost: 400000, duration: 15, assetValue: 320000, incomeBonus: 0.1, healthBonus: 0.6, minDevLevel: 1, maintenance: 2000 },
        { id: 'streaming_platform', name: "Platforma Streamingowa", cost: 1000000, duration: 40, assetValue: 800000, incomeBonus: 0.22, healthBonus: 0.5, minDevLevel: 3, maintenance: 5000 },
        { id: 'gaming_casino', name: "Kasyno Gier", cost: 700000, duration: 30, assetValue: 550000, incomeBonus: 0.16, healthBonus: 0.35, minDevLevel: 2, maintenance: 3500 }
    ],
    'Turystyka': [
        { id: 'hotel_chain', name: "Łańcuch Hoteli", cost: 800000, duration: 35, assetValue: 600000, incomeBonus: 0.18, healthBonus: 0.4, minDevLevel: 2, maintenance: 4000 },
        { id: 'resort', name: "Kurort", cost: 1200000, duration: 50, assetValue: 900000, incomeBonus: 0.22, healthBonus: 0.5, minDevLevel: 3, maintenance: 6000 },
        { id: 'theme_park', name: "Park Rozrywki", cost: 2000000, duration: 70, assetValue: 1500000, incomeBonus: 0.3, healthBonus: 0.6, minDevLevel: 4, maintenance: 10000 },
        { id: 'cruise_terminal', name: "Terminal Promowy", cost: 1000000, duration: 40, assetValue: 800000, incomeBonus: 0.2, healthBonus: 0.45, minDevLevel: 3, maintenance: 5000 },
        { id: 'ski_resort', name: "Ośrodek Narciarski", cost: 900000, duration: 45, assetValue: 700000, incomeBonus: 0.19, healthBonus: 0.42, minDevLevel: 2, maintenance: 4500 },
        { id: 'casino', name: "Kasyno", cost: 600000, duration: 25, assetValue: 480000, incomeBonus: 0.14, healthBonus: 0.3, minDevLevel: 2, maintenance: 3000 }
    ],
    'Żywność': [
        { id: 'food_processing_plant', name: "Zakład Przetwórstwa Żywności", cost: 700000, duration: 28, assetValue: 550000, incomeBonus: 0.16, healthBonus: 0.3, minDevLevel: 2, maintenance: 3500 },
        { id: 'dairy_farm', name: "Farma Mleczna", cost: 500000, duration: 20, assetValue: 400000, incomeBonus: 0.14, healthBonus: 0.25, minDevLevel: 1, maintenance: 2500 },
        { id: 'brewery', name: "Browar", cost: 600000, duration: 25, assetValue: 480000, incomeBonus: 0.18, healthBonus: 0.35, minDevLevel: 2, maintenance: 3000 }
    ],
    'Dobra konsumpcyjne': [
        { id: 'production_facility', name: "Zakład Produkcyjny", cost: 500000, duration: 22, assetValue: 400000, incomeBonus: 0.12, healthBonus: 0.25, minDevLevel: 1, maintenance: 2500 },
        { id: 'textile_factory', name: "Fabryka Tekstyliów", cost: 400000, duration: 18, assetValue: 320000, incomeBonus: 0.1, healthBonus: 0.2, minDevLevel: 1, maintenance: 2000 },
        { id: 'electronics_assembly', name: "Linia Montażu Elektroniki", cost: 800000, duration: 30, assetValue: 640000, incomeBonus: 0.2, healthBonus: 0.4, minDevLevel: 2, maintenance: 4000 }
    ],
    'Usługi': [
        { id: 'service_center', name: "Centrum Usługowe", cost: 400000, duration: 18, assetValue: 300000, incomeBonus: 0.1, healthBonus: 0.2, minDevLevel: 1, maintenance: 2000 },
        { id: 'call_center', name: "Centrum Obsługi Klienta", cost: 300000, duration: 15, assetValue: 240000, incomeBonus: 0.08, healthBonus: 0.15, minDevLevel: 1, maintenance: 1500 },
        { id: 'consulting_office', name: "Biuro Konsultingowe", cost: 500000, duration: 20, assetValue: 400000, incomeBonus: 0.12, healthBonus: 0.25, minDevLevel: 2, maintenance: 2500 },
        { id: 'it_services_center', name: "Centrum Usług IT", cost: 600000, duration: 25, assetValue: 480000, incomeBonus: 0.14, healthBonus: 0.3, minDevLevel: 2, maintenance: 3000 },
        { id: 'legal_services', name: "Biuro Prawnicze", cost: 350000, duration: 16, assetValue: 280000, incomeBonus: 0.09, healthBonus: 0.18, minDevLevel: 1, maintenance: 1800 },
        { id: 'accounting_firm', name: "Firma Księgowa", cost: 250000, duration: 12, assetValue: 200000, incomeBonus: 0.07, healthBonus: 0.12, minDevLevel: 1, maintenance: 1300 }
    ],
    'Badania': [
        { id: 'research_facility', name: "Obiekt Badawczy", cost: 900000, duration: 40, assetValue: 700000, incomeBonus: 0.14, healthBonus: 1.0, minDevLevel: 3, maintenance: 4500 },
        { id: 'innovation_lab', name: "Laboratorium Innowacji", cost: 700000, duration: 30, assetValue: 550000, incomeBonus: 0.12, healthBonus: 0.8, minDevLevel: 2, maintenance: 3500 },
        { id: 'testing_center', name: "Centrum Testowe", cost: 500000, duration: 20, assetValue: 400000, incomeBonus: 0.1, healthBonus: 0.6, minDevLevel: 1, maintenance: 2500 },
        { id: 'biotech_lab', name: "Laboratorium Biotechnologiczne", cost: 1100000, duration: 45, assetValue: 850000, incomeBonus: 0.16, healthBonus: 1.2, minDevLevel: 3, maintenance: 5500 },
        { id: 'aerospace_research', name: "Centrum Badań Lotniczych", cost: 1500000, duration: 60, assetValue: 1200000, incomeBonus: 0.2, healthBonus: 1.5, minDevLevel: 4, maintenance: 7500 },
        { id: 'materials_science_lab', name: "Laboratorium Nauk Materiałowych", cost: 800000, duration: 35, assetValue: 650000, incomeBonus: 0.13, healthBonus: 0.9, minDevLevel: 2, maintenance: 4000 }
    ],
    'Bankowość': [
        { id: 'bank_headquarters', name: "Siedziba Banku", cost: 1800000, duration: 50, assetValue: 1500000, incomeBonus: 0.28, healthBonus: 0.8, minDevLevel: 4, maintenance: 12000 },
        { id: 'data_center_finance', name: "Centrum Danych Finansowych", cost: 1200000, duration: 35, assetValue: 900000, incomeBonus: 0.2, healthBonus: 0.6, minDevLevel: 3, maintenance: 7000 },
        { id: 'vault_building', name: "Budynk Sejfów", cost: 800000, duration: 25, assetValue: 600000, incomeBonus: 0.15, healthBonus: 0.4, minDevLevel: 2, maintenance: 5000 }
    ],
    'Finanse': [
        { id: 'financial_tower', name: "Wieża Finansowa", cost: 2000000, duration: 55, assetValue: 1700000, incomeBonus: 0.3, healthBonus: 0.85, minDevLevel: 4, maintenance: 13000 },
        { id: 'trading_floor', name: "Piętro Tradingowe", cost: 1500000, duration: 40, assetValue: 1200000, incomeBonus: 0.25, healthBonus: 0.7, minDevLevel: 3, maintenance: 9000 },
        { id: 'fintech_hub', name: "Hub FinTech", cost: 1000000, duration: 30, assetValue: 800000, incomeBonus: 0.2, healthBonus: 0.5, minDevLevel: 2, maintenance: 6000 }
    ],
    'Chemia': [
        { id: 'chemical_plant', name: "Zakład Chemiczny", cost: 1300000, duration: 45, assetValue: 1100000, incomeBonus: 0.24, healthBonus: 0.7, minDevLevel: 3, maintenance: 8000 },
        { id: 'refinery', name: "Rafineria", cost: 1800000, duration: 60, assetValue: 1500000, incomeBonus: 0.32, healthBonus: 0.9, minDevLevel: 4, maintenance: 11000 },
        { id: 'rnd_lab_chemistry', name: "Laboratorium R&D Chemiczne", cost: 900000, duration: 35, assetValue: 700000, incomeBonus: 0.18, healthBonus: 1.2, minDevLevel: 3, maintenance: 5000 }
    ],
    'Media': [
        { id: 'tv_studio', name: "Studio Telewizyjne", cost: 1400000, duration: 45, assetValue: 1100000, incomeBonus: 0.22, healthBonus: 0.6, minDevLevel: 3, maintenance: 8500 },
        { id: 'broadcasting_center', name: "Centrum Nadawcze", cost: 1000000, duration: 35, assetValue: 800000, incomeBonus: 0.18, healthBonus: 0.5, minDevLevel: 2, maintenance: 6000 },
        { id: 'cinema_complex', name: "Kompleks Kinowy", cost: 800000, duration: 28, assetValue: 650000, incomeBonus: 0.16, healthBonus: 0.4, minDevLevel: 2, maintenance: 4500 }
    ],
    'Transport i logistyka': [ // T1a: dawne katalogi Logistyka i Transport
        { id: 'logistics_hub', name: "Centrum Logistyczne", cost: 500000, duration: 24, assetValue: 400000, incomeBonus: 0.12, healthBonus: 0.3, minDevLevel: 2, maintenance: 2500 },
        { id: 'distribution_center', name: "Centrum Dystrybucyjne", cost: 700000, duration: 30, assetValue: 550000, incomeBonus: 0.16, healthBonus: 0.4, minDevLevel: 2, maintenance: 3500 },
        { id: 'warehouse_automation', name: "Automatyczna Hala Magazynowa", cost: 900000, duration: 40, assetValue: 700000, incomeBonus: 0.2, healthBonus: 0.5, minDevLevel: 3, maintenance: 4500 },
        { id: 'cargo_terminal', name: "Terminal Cargo", cost: 1100000, duration: 38, assetValue: 900000, incomeBonus: 0.2, healthBonus: 0.55, minDevLevel: 3, maintenance: 6500 },
        { id: 'container_port', name: "Port Kontenerowy", cost: 1600000, duration: 55, assetValue: 1300000, incomeBonus: 0.26, healthBonus: 0.75, minDevLevel: 4, maintenance: 9500 },
        { id: 'fuel_station_network', name: "Sieć Stacji Paliw", cost: 700000, duration: 22, assetValue: 550000, incomeBonus: 0.14, healthBonus: 0.35, minDevLevel: 2, maintenance: 4000 }
    ]
};

// Uzupełnienie pozycji katalogu: rodzaj, wymagania i jednolita jednostka czasu.
// Czas w katalogu jest wyrażony w DNIACH (budowy lub realizacji); 1 dzień = 1/7 tygodnia gry.
Object.values(INVESTMENT_CATALOG).forEach(category => {
    if (!Array.isArray(category)) return;

    category.forEach(item => {
        if (!item || typeof item !== 'object') return;
        const classification = INVESTMENT_CLASSIFICATION[item.id] || {};

        item.kind = classification.kind || item.kind || 'investment';
        item.type = item.kind;
        item.durationDays = Number(item.durationDays ?? item.duration) || 1;
        item.constructionShare = item.kind === 'mixed'
            ? Number(classification.constructionShare) || 0.5
            : (item.kind === 'construction' ? 1 : 0);
        item.requirements = classification.requirements || {};
        item.isConstructionProject = CONSTRUCTION_KINDS.includes(item.kind);
    });
});

function getCatalogEntryById(id) {
    if (!id) return null;
    for (const category of Object.values(INVESTMENT_CATALOG)) {
        const found = category.find(item => item.id === id);
        if (found) return found;
    }
    return null;
}

// 0.14.2 P6: inwestycje i technologie sektorowe tylko dla sektora głównego albo segmentu z udziałem ≥ 25%
// (dawniej każdy segment poboczny, nawet kilkuprocentowy, otwierał cały katalog sektora — np. elektrownię).
const SECTOR_CATALOG_MIN_SHARE = 0.25;

function getCatalogSectorsForCompany(company) {
    const segments = typeof getStockSegments === 'function' ? getStockSegments(company) : [];
    if (!segments.length) return Array.isArray(company?.sector) ? company.sector.slice(0, 1) : [];
    const main = getMainSector(company);
    return [...new Set(segments.filter(seg => seg.sector === main || seg.share >= SECTOR_CATALOG_MIN_SHARE).map(seg => seg.sector))];
}

/** Wymagania pozycji (requiresSector: sektor z ≥ 25%; requires.subsector / requires.orTech dla technologii). */
function meetsCatalogRequirements(company, item) {
    if (item?.requiresSector && !getCatalogSectorsForCompany(company).includes(item.requiresSector)) return false;
    const req = item?.requires;
    if (req && (req.subsector || req.orTech)) {
        const hasSub = req.subsector && getStockSegments(company).some(seg => seg.subsector === req.subsector);
        const hasTech = req.orTech && (company.research?.unlockedTechs || []).includes(req.orTech);
        if (!hasSub && !hasTech) return false;
    }
    return true;
}

/** Pozycje katalogu dostępne dla spółki: ogólne + sektor główny i segmenty ≥ 25% (0.14.2 P6), bez duplikatów. */
function getInvestmentCatalogForCompany(company) {
    const sectors = getCatalogSectorsForCompany(company);
    const seen = new Set();
    const result = [];

    for (const key of ['general', ...sectors]) {
        for (const item of INVESTMENT_CATALOG[key] || []) {
            if (seen.has(item.id) || !meetsCatalogRequirements(company, item)) continue;
            seen.add(item.id);
            result.push(item);
        }
    }

    return result;
}

/** Specyfikacja etapu budowlanego dla przetargu (null, jeśli pozycja nie wymaga robót budowlanych). */
function getConstructionSpec(id) {
    const item = getCatalogEntryById(id);
    if (!item || !CONSTRUCTION_KINDS.includes(item.kind)) return null;

    const share = item.constructionShare;
    const days = Math.max(1, Math.round(item.durationDays * (item.kind === 'mixed' ? Math.max(0.6, share) : 1)));

    return {
        id: item.id,
        name: item.kind === 'mixed' ? `${item.name} (etap budowlany)` : item.name,
        kind: item.kind,
        cost: Math.round(item.cost * share),
        catalogCost: item.cost,
        constructionShare: share,
        durationDays: days,
        duration: days,
        estimatedMarketValue: Math.round((Number(item.assetValue) || 0) * share),
        incomeBonus: item.kind === 'construction' ? Number(item.incomeBonus) || 0 : 0,
        maintenance: Math.round((Number(item.maintenance) || 0) * share),
        healthBonus: item.kind === 'construction' ? Number(item.healthBonus) || 0 : 0,
        minDevLevel: Number(item.minDevLevel) || 0,
        requirements: { ...(item.requirements || {}) }
    };
}

/**
 * Katalog budowlany dostępny dla konkretnej spółki — ta sama funkcja dla UI i dla AI.
 * Wymaganie to poziom działu rozwoju (nie kondycja finansowa).
 */
function getConstructionCatalogForCompany(company, options = {}) {
    const devLevel = Number(company?.departments?.development?.level) || 0;

    return getInvestmentCatalogForCompany(company)
        .filter(item => CONSTRUCTION_KINDS.includes(item.kind))
        .filter(item => options.ignoreLevel || devLevel >= (Number(item.minDevLevel) || 0));
}

// --- ETFy ---
const etfs = []; // ETF-y z portfelami tworzy initializeEtfs() (etf.js)



let specialists = [
    { id: 'spec1', name: 'Voltomax Systemy', specialty: 'technology', bonus: 0.1, contractsCompleted: 0, level: 1, cash: 101000 },
    { id: 'spec2', name: 'Hydronex Serwis', specialty: 'general', bonus: 0.08, contractsCompleted: 0, level: 1, cash: 80000 },
    { id: 'spec3', name: 'Linea Architekci', specialty: 'office', bonus: 0.12, contractsCompleted: 0, level: 1, cash: 120000 },
    { id: 'spec4', name: 'Inżynierowie Strukturalni', specialty: 'industrial', bonus: 0.15, contractsCompleted: 0, level: 1, cash: 150000 },
    { id: 'spec5', name: 'Konstruktorium S.A', specialty: 'residential', bonus: 0.09, contractsCompleted: 0, level: 1, cash: 90000 },
    { id: 'spec6', name: 'WiesBud', specialty: 'residential', bonus: 0.04, contractsCompleted: 0, level: 1, cash: 65000 },
    { id: 'spec7', name: 'Pomocex', specialty: 'office', bonus: 0.1, contractsCompleted: 0, level: 1, cash: 100000 }
];


// --- Funkcje Zarządzania Spółkami ---

function createBankFromDef(def, isActive = def.isActiveFromStart || false) {
    return {
        ...def,
        cash: def.initialCapital,
        reservesBC: 0,
        loanPortfolio: {},
        depositPortfolio: {},
        stockPortfolio: {},
        corporateClients: [],
        interestRateDeposit: 0,
        interestRateLoan: 0,
        isActive,
        startupInvestments: {} // Dodajmy pole na inwestycje startupowe
    };
}

function initializeCommercialBanks() {
    commercialBanks = ALL_COMMERCIAL_BANKS_DEFINITIONS.map(def => createBankFromDef(def));
}

// 0.16.11 K1: banki startowe kraju (mechanika banków komercyjnych: kredyty, depozyty, wypłacalność, ratunek, upadek). Kwoty w jednostkach gry (waluta konta × skala).
// Dodawane przy starcie z danego kraju (addCountryBanks), aktywne i notowane od pierwszego dnia; symbol giełdowy w polu `symbol`.
const COUNTRY_BANK_DEFS = {
    DE: [
        { id: 'de_cbk', symbol: 'CBK', name: 'Commerzbank-Kommerz', type: BANK_TYPES.CORPORATE, initialCapital: 6500000, reserveRatio: 0.15, baseInterestRateMargin: 0.015 },
        { id: 'de_spk', symbol: 'SPK', name: 'Sparkasse Sparsam', type: BANK_TYPES.UNIVERSAL, initialCapital: 9000000, reserveRatio: 0.12, baseInterestRateMargin: 0.019 },
        { id: 'de_vbk', symbol: 'VBK', name: 'Volksbank Vereinigt', type: BANK_TYPES.UNIVERSAL, initialCapital: 7000000, reserveRatio: 0.12, baseInterestRateMargin: 0.02 },
        { id: 'de_ibk', symbol: 'IBK', name: 'Investmentbank Isar', type: BANK_TYPES.INVESTMENT, initialCapital: 5500000, reserveRatio: 0.1, baseInterestRateMargin: 0.01 },
        { id: 'de_dgh', symbol: 'DGH', name: 'Deutsche Goldhaus', type: BANK_TYPES.INTERNATIONAL, initialCapital: 12000000, reserveRatio: 0.09, baseInterestRateMargin: 0.017 }
    ]
};
function addCountryBanks(country) {
    for (const def of COUNTRY_BANK_DEFS[country] || []) {
        if (commercialBanks.some(b => b.id === def.id)) continue;
        const bank = createBankFromDef(def, true);
        commercialBanks.push(bank);
        const stock = createBankStockObject(bank, 'SILVER');
        if (stock && !stocks.some(s => s.symbol === stock.symbol)) stocks.push(stock);
    }
}

function createBankStockObject(bank, exchangeLevel = 'SILVER') {
    if (!bank || !bank.isActive) return null;

    // Uproszczone obliczenie parametrów IPO na podstawie kapitału początkowego
    const ipoValuation = bank.initialCapital * getRandomInRange(1.05, 1.3); // Wycena 5-30% wyższa niż kapitał
    const ipoSharePrice = getRandomInRange(75, 150); // Cena akcji w typowym zakresie dla SILVER
    const ipoTotalShares = Math.floor(ipoValuation / ipoSharePrice);

    if (ipoTotalShares <= 0) {
        console.error(`[Bank IPO Init] Obliczona liczba akcji (${ipoTotalShares}) jest nieprawidłowa dla ${bank.name}.`);
        return null;
    }

    const symbol = getBankSymbol(bank);

    const newBankStock = {
        name: bank.name,
        symbol: symbol,
        price: ipoSharePrice,
        volatilityFactor: getRandomInRange(0.4, 1.2), // Banki są raczej stabilne
        exchange: exchangeLevel, // Debiut na określonej giełdzie
        totalShares: ipoTotalShares,
        maxShares: ipoTotalShares * 2, // Możliwość przyszłych emisji
        sharesHeld: 0, // Na starcie nikt nie ma akcji
        sector: ['Bankowość'], // Sektory (T1a: podsektor z typu banku)
        financialHealth: getRandomIntInRange(1, 3), // Startują ze zdrową kondycją
        balanceSheet: { // Uproszczony bilans na start
            assets: bank.cash,
            liabilities: bank.cash - bank.initialCapital, // Różnica jako zobowiązania (uproszczenie)
            shareCapital: bank.initialCapital * 0.1, // Kapitał zakładowy
            retainedEarnings: bank.initialCapital * 0.9 // Zyski zatrzymane
        },
        quarterlyEarnings: 0,
        bankAccountId: null, // Banki nie mają konta w innym banku
        cash: bank.cash, // Gotówka banku
        ceo: null, // Zostanie wygenerowany
        isBankStock: true, // Flaga oznaczająca akcje banku
        bankData: { id: bank.id, type: bank.type }, // Dane powiązane z obiektem banku
        // --- Dodaj standardowe pola, których może brakować ---
        priceHistory: [],
        candlestickHistory: [],
        lineHistory: [],
        currentCandle: null,
        playerTransactions: [],
        priceAlerts: { buy: null, sell: null },
        dividendPolicy: 'Balanced', // Domyślna polityka dywidendy dla banków
        dividendTimer: getRandomIntInRange(8 * 60 * 1000, 15 * 60 * 1000),
        lastQuarterValue: ipoValuation,
        estimatedDividend: 0,
        isTradeLocked: false,
        dividendCooldownUntil: 0,
        stateOwnershipPct: 0,
        isStateOwned: false,
        lastReport: 'brak',
        research: null, // Banki używają systemu inwestycji, nie R&D
        researchUnlocks: null
    };

    // Wygeneruj opis i CEO
    initializeDescriptionParts(newBankStock);
    generateCEO(newBankStock);
    console.log(`[createBankStockObject] Utworzono obiekt akcji dla banku ${bank.name}:`, newBankStock);
    return newBankStock;
}

/**
 * Faza i wiek spółki na start (0.15.0.1: także spółki z bilansem w definicji, z IPO, córki i stare zapisy —
 * wcześniej ok. połowa zwykłych spółek nie miała fazy i nigdy jej nie zmieniała).
 */
function assignInitialCorporatePhase(stock) {
    if (!Number.isFinite(stock.companyAge)) stock.companyAge = getRandomIntInRange(1, 5) + (exchanges[stock.exchange]?.level ?? 0) * 8;
    const health = Number(stock.financialHealth) || 0;
    if (stock.companyAge < 12 && health >= 1) stock.corporatePhase = CORPORATE_PHASES.GROWTH;
    else if (health <= -2) stock.corporatePhase = CORPORATE_PHASES.DECLINE;
    else stock.corporatePhase = CORPORATE_PHASES.STABILITY;
    stock.phaseTimer = 0;
}

function initializeBalanceSheetForStock(stock) {


    // Pomiń start-upy, REIT-y i inne specjalne typy
    if (stock.assetType || stock.isBankStock) { // Dodano isBankStock
        
        stock.balanceSheet = { assets: 0, liabilities: 0, shareCapital: 0, retainedEarnings: 0 };
        stock.quarterlyEarnings = 0;
        stock.cash = 0; // Inicjalizuj gotówkę na 0 dla typów specjalnych
        return;
    }

    if (stock.assetType || stock.isBankStock) {
        stock.balanceSheet = { assets: 0, liabilities: 0, shareCapital: 0, retainedEarnings: 0 };
        stock.cash = 0;
        return;
    }

    const marketCap = stock.price * stock.totalShares;
    const assets = marketCap * getRandomInRange(0.9, 1.5);
    
    // ZMIANA: Dług zależny od kondycji. Zdrowe firmy (Health > 1) mogą nie mieć długu.
    let liabilitiesRatio = 0;
    if (stock.financialHealth < 2) {
        // Słabe firmy mają dług (10% - 60%)
        liabilitiesRatio = getRandomInRange(0.1, 0.5) - (stock.financialHealth * 0.05);
    } else {
        // Dobre firmy mają mały dług lub wcale (0% - 30%)
        if (Math.random() < 0.75) {
            liabilitiesRatio = getRandomInRange(0.05, 0.3);
        } else {
            liabilitiesRatio = 0; // Brak długu
        }
    }
    
    // Zabezpieczenie, żeby dług nie był ujemny
    const liabilities = assets * Math.max(0, liabilitiesRatio);
    
    const equity = assets - liabilities;
    const shareCapital = equity * getRandomInRange(0.1, 0.2);
    const retainedEarnings = equity - shareCapital;

    stock.balanceSheet = {
        assets: assets,
        liabilities: liabilities,
        shareCapital: shareCapital,
        retainedEarnings: retainedEarnings
    };
    stock.quarterlyEarnings = 0;
    stock.cash = assets * getRandomInRange(0.01, 0.05);

    stock.companyAge = null;
    assignInitialCorporatePhase(stock);
    
    if (stock.bankAccountId) {
        const bank = commercialBanks.find(b => b.id === stock.bankAccountId);
        if (bank) bank.cash += stock.cash;
    }

}

/** Przegląd 2026-11-08: „Bank X”, ale bez podwójnego słowa, gdy nazwa zaczyna się od „Bank”. */
function getBankLabel(bank) { const name = String(bank?.name || ''); return /^bank\b/i.test(name) ? name : `Bank ${name}`; }
/** Nazwa giełdy w bierniku („wchodzi na Giełdę Złotą”). */
function getExchangeAcc(key) { return exchanges[key]?.nameAcc || exchanges[key]?.name || key; }
let stocks = JSON.parse(JSON.stringify(initialStocks)); // Inicjalizacja głównej tablicy

try {
    randomizeInitialShareCounts();
} catch (e) {
    console.error('[diag] Błąd podczas randomizeInitialShareCounts():', e);
}
function randomizeInitialShareCounts() {
    console.log("[START GRY] Randomizowanie liczby akcji...");
    stocks.forEach(stock => {
        const range = SHARE_LIMIT_RANGES[stock.exchange];
        if (range) {
            const randomShares = getRandomIntInRange(range.min, range.max);
            stock.totalShares = randomShares;
            stock.maxShares = randomShares;
            stock.sharesHeld = 0; // Upewniamy się, że na starcie nikt nie ma akcji
        }
    });
    syncSharesHeldWithInitialPortfolios();
}

/** Startowe portfele holdingów i instytucji (np. lombard) to akcje w obrocie — liczą się do sharesHeld. */
function syncSharesHeldWithInitialPortfolios() {
    for (const owner of stocks) {
        for (const [symbol, holding] of Object.entries(owner.holdingPortfolio || {})) {
            const stock = stocks.find(s => s.symbol === symbol);
            if (stock) stock.sharesHeld = (Number(stock.sharesHeld) || 0) + (Number(holding.quantity) || 0);
        }
    }
}



// =================================================================================
// FUNDAMENTY SPÓŁEK
// Zysk nie zależy od ceny akcji. Spółka ma przychody (kalibrowane raz na starcie tak, by
// wycena początkowa odpowiadała kapitalizacji), marżę EBITDA, amortyzację, odsetki i CIT.
// Co kwartał liczymy wskaźniki (EPS, C/Z, C/WK, sprzedaż i WK na akcję) oraz wartość godziwą,
// do której cena powoli wraca (economy.js → updateStockPrices).
// =================================================================================

const FUNDAMENTALS_HISTORY_QUARTERS = 8;

const PHASE_GROWTH_ADJUSTMENT = {
    [CORPORATE_PHASES.GROWTH]: 0.015,
    [CORPORATE_PHASES.STABILITY]: 0,
    [CORPORATE_PHASES.DECLINE]: -0.015, // 0.15.0.1: było −0,02 (najsłabsze spółki nieco łagodniej)
    [CORPORATE_PHASES.REORGANIZATION]: -0.005,
    [CORPORATE_PHASES.GOLDEN_YEAR]: 0.03,
    [CORPORATE_PHASES.SHADOW_DESCENT]: -0.04,
    [CORPORATE_PHASES.INNOVATION_PUSH]: 0.005
};

// 0.15 H1b: Jednorożce (hiper-wzrost z falami realizacji zysków) i Gasnące gwiazdy (schyłek z odbiciami ulgi)
const MARKET_STAR_TYPES = {
    UNICORN: 'unicorn',
    FADING_STAR: 'fading_star'
};

const MARKET_STAR_CONFIG = {
    minQuarter: 3, // start po pierwszych 2 kwartałach gry (Q3)
    minDuration: 6, // 6 kwartałów (1,5 roku)
    maxDuration: 8, // 8 kwartałów (2 lata)
    cooldownQuarters: 8, // spółka nie może ponownie dostać statusu przez 2 lata
    profitTakingDrop: -0.0035, // dryf na tik podczas realizacji zysków (~15-20% korekty)
    bounceLift: 0.003 // odbicie techniczne (+10-15%)
};

let marketStarsState = {
    history: []
};

function getMarketStarTooltip(stock) {
    if (!stock?.marketStar) return '';
    const star = stock.marketStar;
    if (star.type === MARKET_STAR_TYPES.UNICORN) {
        const inCorrection = (star.profitTakingTicksLeft || 0) > 0;
        return `🦄 Jednorożec (pozostało ${star.quartersLeft} kw.): Spółka w fazie hiper-ekspansji rynkowej (wzrost przychodów +5–7%/kw., premia wyceny). ${inCorrection ? '⚠️ Trwa fala realizacji zysków przez fundusze!' : 'Uwaga na okresowe fale realizacji zysków po dynamicznych rajdach.'}`;
    }
    if (star.type === MARKET_STAR_TYPES.FADING_STAR) {
        const inBounce = (star.bounceTicksLeft || 0) > 0;
        return `📉 Gasnąca gwiazda (pozostało ${star.quartersLeft} kw.): Dawny lider w powolnym schyłku rynkowym (kurczące się przychody i marże). ${inBounce ? '📈 Trwa techniczne odbicie ulgi (dead-cat bounce).' : 'Okresowo możliwe krótkie odbicia ulgi.'}`;
    }
    return '';
}

/** Spółki z pełnym modelem przychodów (bez typów specjalnych i banków). */
function hasRevenueModel(stock) {
    return Boolean(stock && !stock.assetType && !stock.isBankStock);
}

/**
 * Spółki, których cena jest kotwiczona w wartości godziwej.
 * Banki są wyłączone: ich bilans zawiera depozyty klientów (wartość księgowa wielokrotnie
 * przewyższa kapitalizację), a zysk to stały % aktywów — model banku do osobnej kalibracji.
 */
/**
 * 0.13.1 (B11): wycena do wyświetlenia dla spółek bez wyceny z zysków (holdingi, REIT-y, fundusze):
 * holding — NAV (gotówka + portfel po kursie − dług) na akcję; REIT — NAV albo stopa dywidendy 7% (co wyższe).
 * Nie zmienia kotwicy cen rynku (fundamentals.fairValue).
 */
function getAssetBasedFairValue(stock) {
    if (!stock) return null;
    const shares = Math.max(1, Number(stock.totalShares) || 1);
    const liabilities = Math.max(0, Number(stock.balanceSheet?.liabilities) || 0);
    if (stock.assetType === 'Holding') {
        let value = Math.max(0, Number(stock.cash) || 0);
        for (const [symbol, holding] of Object.entries(stock.holdingPortfolio || {})) value += (stocks.find(s => s.symbol === symbol)?.price || 0) * (Number(holding?.quantity) || 0);
        for (const [symbol, quantity] of Object.entries(stock.equityStakes || {})) value += (stocks.find(s => s.symbol === symbol)?.price || 0) * (Number(quantity) || 0);
        return Math.max(0, value - liabilities) / shares || null;
    }
    if (stock.assetType === 'REIT') {
        const nav = Math.max(0, (Number(stock.balanceSheet?.assets) || 0) - liabilities) / shares;
        const paymentsPerYear = stock.reit ? 4 : 4 * BASE_DELAYS.quarterly / 120000; // 0.15.5 B5: REIT płaci raz na kwartał (dawniej co 2 min gry)
        const income = (Number(stock.dividendPerShare) || 0) * paymentsPerYear / 0.07; // roczna dywidenda / 7%
        return Math.max(nav, income) || null;
    }
    const equity = (Number(stock.balanceSheet?.assets) || 0) - liabilities;
    return equity > 0 ? equity / shares : null;
}

/** Wartość godziwa do pokazania graczowi (z zysków albo z majątku). */
function getDisplayedFairValue(stock) {
    const fair = Number(stock?.fundamentals?.fairValue);
    return fair > 0 ? fair : getAssetBasedFairValue(stock);
}

// 0.14.2 P9: każdy typ spółki ma jawny model wartości godziwej (holdingi: kurs = NAV portfela, osobna ścieżka; startupy bez wyceny).
const VALUATION_ANCHOR_TYPES = ['ResearchInstitute', 'REIT', 'Accounting', 'DebtCollector', 'PawnShop'];
const FINANCE_SERVICE_TYPES = ['Accounting', 'DebtCollector', 'PawnShop'];
const SECTOR_ROE_FOR_PB = 0.10;         // C/WK sektora ≈ C/Z sektora × typowa rentowność kapitału (10%)
const REIT_PREMIUM_MAX = 0.20;          // REIT: NAV ± premia/dyskonto do 20% (z kondycji)
const LOSS_PB_FACTOR = 0.5;             // spółka ze stratą: max(C/WK × kapitał × 0,5; C/S × przychody × 0,3)
const LOSS_PS_FACTOR = 0.33;            // spółka ze stratą: podłoga wyceny z przychodów (było 0.3)
const LOSS_REVERSION_FACTOR = 0.88;     // przy stracie cena wraca do wartości godziwej (było 0.75, podniesione po kalibracji trendu 0.15)

function hasValuationAnchor(stock) {
    return Boolean(stock && (!stock.assetType || VALUATION_ANCHOR_TYPES.includes(stock.assetType))); // 0.14.2 P1/P9
}

/** C/WK sektora z jego C/Z (rejestr SECTORS nie ma osobnego C/WK). */
function getSectorPb(profile) {
    return Math.max(0.3, (Number(profile?.pe) || 14) * SECTOR_ROE_FOR_PB);
}

function getLoanRate() {
    return typeof LOAN_INTEREST_RATE === 'number' && Number.isFinite(LOAN_INTEREST_RATE) ? LOAN_INTEREST_RATE : 0.10;
}

function initializeFundamentals(stock, force = false) {
    if (!stock || (stock.fundamentals?.version === 1 && !force)) return stock?.fundamentals || null;

    const profile = getSectorProfile(stock);
    const shares = Math.max(1, Number(stock.totalShares) || 1);
    const marketCap = Math.max(0.01, Number(stock.price) || 0.01) * shares;
    const liabilities = Math.max(0, Number(stock.balanceSheet?.liabilities) || 0);
    assignCompanyIdiosyncrasy(stock);

    // Kalibracja: roczny zysk netto ≈ kapitalizacja / (C/Z sektora × luka wyceny spółki).
    // U3: luka wyceny sprawia, że na starcie są spółki tanie i drogie względem zysków.
    const netAnnual = stock.assetType === 'ResearchInstitute'
        ? getInstituteQuarterlyIncome() * 4 * (stock.sciGroup && typeof getSciGroupIncomeMult === 'function' ? getSciGroupIncomeMult(stock) : 1) // 0.14.2 P1: z licencji i grantów, nie z (być może kosmicznej) ceny
        : marketCap / (profile.pe * stock.valuationGap);
    const ebtAnnual = netAnnual / (1 - COMPANY_INCOME_TAX_RATE);
    const operatingMargin = Math.max(0.05, profile.margin * (1 + stock.marginAdj) - profile.da);
    const revenue = hasRevenueModel(stock)
        ? Math.max(1000, (ebtAnnual + liabilities * getLoanRate()) / operatingMargin / 4)
        : 0;
    const netQuarter = netAnnual / 4;

    stock.fundamentals = {
        version: 1,
        revenue,
        history: [],
        fairValue: Number(stock.price) || 0.01,
        expectedEps: netQuarter / shares
    };

    // Syntetyczna historia 4 kwartałów (z szumem), żeby EPS z 4 kwartałów istniał od startu.
    const noise = [0, 0, 0, 0].map(() => gaussianRandom() * 0.12);
    const mean = noise.reduce((a, b) => a + b, 0) / 4;
    for (let i = 0; i < 4; i++) {
        const factor = 1 + noise[i] - mean; // suma 4 kwartałów bez zmian
        stock.fundamentals.history.push({
            revenue: revenue * (1 + (noise[i] - mean) * 0.5),
            ebitda: revenue * profile.margin * (1 + stock.marginAdj) * factor,
            netIncome: netQuarter * factor,
            eps: netQuarter * factor / shares,
            synthetic: true
        });
    }

    updateFundamentalRatios(stock);
    return stock.fundamentals;
}

// 0.15 H1a: kalibracja trendu GIG do celu 8–10% rocznie (wzrost przychodów napędzany przez PKB, inflację, strukturę społeczną i strategię)
const SECTOR_GROWTH_FACTOR = 0.0;
const INFLATION_PASS_THROUGH = 0.15;   // inflacja w przychodach (było 0,3)

// B5: zatłoczony rynek (ponad ~100 spółek) — bez sztywnego limitu: więcej fuzji i przejęć,
// ostrzejsza konkurencja (niższe marże), łatwiejsze upadki najsłabszych i nieco mniej debiutów.
// 0.13.1 (D2): limit dotyczy spółek krajowych — bez spółek zależnych, startupów w inkubatorze i rynków internetowych
// (te mają własny limit na rynek). Powyżej limitu: rzadsze debiuty i nowe spółki z wydarzeń tylko przy wolnym miejscu,
// słabe spółki szybciej spadają i upadają, a startupy dostają mniejsze i droższe finansowanie.
const LISTING_SOFT_CAP = 120; // 0.18.4 A4: 100 → 120 (sufit 130, hamulec 120–130 jak dawniej 100–110)
const LISTING_HARD_CAP = 130;        // 0.18.4 A4: 110 → 130 (nowe podsektory dodają spółki)
const LISTING_PRESSURE_RANGE = LISTING_HARD_CAP - LISTING_SOFT_CAP;   // hamulec 100–110 (pełna presja przy suficie)
const LISTING_TOTAL_CAP = 180;       // 0.18.4 A4: 150 → 180
const AWAITING_LISTING_MAX_QUARTERS = 8; // startup bez miejsca na giełdzie czeka najwyżej 2 lata, potem zostaje przejęty

/**
 * 0.15.4 P6: losowa wielkość startowa gigantów (kapitalizacja ≥ 1 mld zł: ORT, BOR, KUP, NRB, BEW, CTX, UNP, HOR). Kolejność ich wielkości
 * na starcie była stała i po latach niemal zawsze decydowała o górnej trójce (Orzeł Telekom: 17–19% rynku od pierwszego kwartału).
 * Kurs przed kalibracją fundamentów mnożymy przez losowy czynnik 0,6–1,6 (log-normalny, σ = 0,3) — nowa gra, przed initializeFundamentals.
 */
// 0.15.4b: mnożniki startowe gigantów i drugiego szczebla (10 największych poniżej 1 mld zł). Pomiar G0/G2 (raporty/pomiar_giganci_0.15.4b.md): wariant C (0,6 / 2,5)
// i mocniejszy (0,35 / 6) NIE zmniejszyły dominacji ORT, więc domyślnie 1 / 1 (bez zmiany). Parametr `giants=g,s` w przebiegach (window.__GIANTS) zostaje do dalszych pomiarów.
const STARTING_GIANTS = { giantMult: 1, secondMult: 1, secondCount: 10 };
function getStartingGiantsSettings() {
    const raw = typeof window !== 'undefined' && window.__GIANTS ? String(window.__GIANTS).split(',').map(Number) : null;
    return raw && raw.length === 2 && raw.every(Number.isFinite) ? { ...STARTING_GIANTS, giantMult: raw[0], secondMult: raw[1] } : STARTING_GIANTS;
}

function randomizeStartingGiants(list = stocks) {
    const changed = [], cfg = getStartingGiantsSettings();
    const ordinary = list.filter(stock => !stock.assetType && !stock.isBankStock && !stock.marketOperator);
    const second = ordinary.filter(stock => stock.price * stock.totalShares < 1e9).sort((a, b) => b.price * b.totalShares - a.price * a.totalShares).slice(0, cfg.secondCount);
    for (const stock of ordinary) {
        let factor;
        if (stock.price * stock.totalShares >= 1e9) factor = cfg.giantMult * Math.max(0.6, Math.min(1.6, Math.exp(gaussianRandom() * 0.3)));
        else if (second.includes(stock)) factor = cfg.secondMult;
        else continue;
        stock.price *= factor;
        changed.push([stock.symbol, factor]);
    }
    return changed;
}

/** Spółka liczona do limitu spółek krajowych. */
function isCountedListedCompany(stock) {
    return Boolean(stock && !stock.assetType && !stock.isBankrupt && !stock.isSubsidiaryOf
        && !(typeof isInternetMarketStock === 'function' && isInternetMarketStock(stock))
        && !(typeof isEntryMarketStock === 'function' && isEntryMarketStock(stock)));
}

function getListedCompanyCount() {
    return stocks.filter(isCountedListedCompany).length;
}

/** Presja zatłoczenia: 0 do 100 spółek krajowych, liniowo do 1 przy 110 (twardy sufit). */
function getCrowdingPressure() {
    return Math.max(0, Math.min(1, (getListedCompanyCount() - LISTING_SOFT_CAP) / LISTING_PRESSURE_RANGE));
}

/** Mnożnik szans na debiut: ponad limitem do −70%. */
function getDebutFactor() {
    return 1 - 0.7 * getCrowdingPressure();
}

/** P1: każda nowa spółka krajowa (debiut startupu, zależna, bank, wydarzenie, przenosiny na rynek krajowy) tylko poniżej sufitu. */
function hasFreeListingSlot() {
    return getListedCompanyCount() < LISTING_HARD_CAP && hasFreeTotalListingSlot();
}

/** Zwykłe spółki do łącznego sufitu: bez stałych podmiotów (holdingi, REIT-y, instytuty, banki, Fundacja, operatorzy rynków) i startupów. */
function isOrdinaryCompany(stock) {
    return Boolean(stock && !stock.isBankrupt && !stock.assetType && !stock.isBankStock && !stock.marketOperator && stock.symbol !== 'FPF');
}

function getTotalCompanyCount() {
    return stocks.filter(isOrdinaryCompany).length;
}

/** P1: miejsce pod łącznym sufitem (także dla spółek zależnych i członków rynków internetowych). */
function hasFreeTotalListingSlot() {
    return getTotalCompanyCount() < LISTING_TOTAL_CAP;
}

/** P1: startup gotowy do debiutu, a giełda pełna — czeka w inkubatorze (stage 'awaitingListing'). */
function parkStartupForListing(startup, successMultiplier) {
    startup.stage = 'awaitingListing';
    startup.awaitingListing = { multiplier: successMultiplier, since: typeof macro === 'object' ? macro.quarter : 0 };
    logEvent(`⏳ ${startup.name} jest gotowy do debiutu, ale giełda jest pełna (${getListedCompanyCount()}/${LISTING_HARD_CAP} spółek) — czeka w inkubatorze na wolne miejsce.`, 'review');
}

/** P1: co kwartał — czekające startupy debiutują po kolei, gdy zwolni się miejsce; po 8 kwartałach przejmuje je inwestor. */
function processAwaitingListings() {
    const quarter = typeof macro === 'object' ? macro.quarter : 0;
    const waiting = stocks.filter(s => s.assetType === 'Startup' && s.stage === 'awaitingListing')
        .sort((a, b) => (a.awaitingListing?.since || 0) - (b.awaitingListing?.since || 0));
    for (const startup of waiting) {
        const info = startup.awaitingListing || { multiplier: 1.5, since: quarter };
        if (hasFreeListingSlot()) {
            startup.stage = 'finalized';
            delete startup.awaitingListing;
            logEvent(`🔔 Zwolniło się miejsce na giełdzie — ${startup.name} debiutuje po ${quarter - info.since} kw. oczekiwania.`, 'market');
            handleSuccessfulIPO(startup, info.multiplier);
        } else if (quarter - info.since >= AWAITING_LISTING_MAX_QUARTERS) {
            const payout = Math.min(2, Math.max(1.05, info.multiplier));
            logEvent(`🤝 ${startup.name} nie doczekał się miejsca na giełdzie — projekt przejmuje inwestor branżowy, udziałowcy dostają ${formatNumberPl((payout * 100 - 100), 0)}% ponad wkład.`, 'market');
            removeStartup(startup, 1, payout);
        }
    }
}

// 0.15.4 P5: polityka zaostrzania, gdy rynek krajowy jest zatłoczony. Luźne ok. 110 (111–115 w porządku) zostaje; powyżej:
// nowe debiuty już stoją (sufit 110), pełne wydzielenia przechodzą w carve-out (SPINOFF_DOMESTIC_LIMIT = 110), córki są wchłaniane szybciej,
// a powyżej 115 spółek krajowych państwo wymusza wycofanie najsłabszych z wykupem po kursie +10% (cel: nigdy > 125 dłużej niż 4 kw.).
const LISTING_DELIST_AT = 135; // 0.18.4 A4: 115 → 135 (cel: > 145 najwyżej 2 kw.)
const LISTING_DELIST_MAX_PER_QUARTER = 2;
const LISTING_DELIST_PREMIUM = 0.10;
const LISTING_DELIST_RANGE = 10;       // 115…125: pełna presja wchłonięć córek

/** Presja zaostrzania 0…1: od 110 spółek krajowych (do 125) oraz od 135 spółek łącznie (do 150). */
function getListingStrictness() {
    const domestic = (getListedCompanyCount() - LISTING_HARD_CAP) / (LISTING_DELIST_AT + LISTING_DELIST_RANGE - LISTING_HARD_CAP);
    const total = (getTotalCompanyCount() - (LISTING_TOTAL_CAP - 15)) / 15;
    return Math.max(0, Math.min(1, Math.max(domestic, total)));
}

/** Spółka, którą państwo może wycofać z giełdy: zwykła, słaba, bez fuzji/wezwania/córek, bez większościowego pakietu gracza. */
function isDelistCandidate(stock) {
    return hasListingMoveGuards(stock) && (Number(stock.financialHealth) || 0) <= 1;
}

/** 0.15.6 E1: spółka, której państwo może zmienić rynek albo wycofać z giełdy (nie państwowa, bank, operator; bez fuzji i córek; bez większościowego pakietu gracza). */
function hasListingMoveGuards(stock, anyMarket = false) {
    const listed = anyMarket ? Boolean(stock && !stock.assetType && !stock.isBankrupt && !stock.isSubsidiaryOf) : isCountedListedCompany(stock);
    if (!listed || stock.isStateOwned || stock.isBankStock || stock.marketOperator || stock.mafiaFront) return false;
    if (stock.mergerProcess || stock.tender || stock.spinoff || stock.stakeCampaign || (stock.subsidiaries?.length || 0) > 0) return false;
    if (stocks.some(other => other.isSubsidiaryOf === stock.symbol)) return false;
    return (playerPortfolio?.[stock.symbol]?.shares || 0) <= stock.totalShares * 0.5;
}

/** Kandydaci do wycofania, od najsłabszego: kondycja, potem kapitalizacja. */
function getDelistCandidates() {
    return stocks.filter(isDelistCandidate).sort((a, b) => ((Number(a.financialHealth) || 0) - (Number(b.financialHealth) || 0)) || (getMarketCapValue(a) - getMarketCapValue(b)));
}

/** Wycofanie z wykupem: posiadacze dostają gotówkę po kursie +10%, płaci spółka, resztę skarb państwa. Zwraca wypłaconą kwotę (null = odmowa: skarb nie wystarcza). */
function delistWithBuyout(stock, reason = null, premium = LISTING_DELIST_PREMIUM) {
    const offer = stock.price * (1 + premium);
    const cost = getTrackedHeldShares(stock) * offer;
    const fromCompany = Math.min(cost, Math.max(0, Number(stock.cash) || 0));
    const fromTreasury = cost - fromCompany;
    if (fromTreasury > Math.max(0, governmentTreasury)) return null;
    const heldByPlayer = (playerPortfolio?.[stock.symbol]?.shares || 0) > 0 || (playerWallet?.portfolio?.[stock.symbol]?.shares || 0) > 0;
    if (fromCompany > 0) { adjustCompanyCash(stock, -fromCompany); recordPayment(stock, 'external:akcjonariusze', fromCompany, 'Wykup akcji przy wycofaniu z giełdy'); }
    governmentTreasury -= fromTreasury;
    const paid = buyOutAllHolders(stock, offer);
    removeStockFromGame(stock.symbol);
    purgeSymbolHolders(stock.symbol);
    for (const ai of aiCompetitors) for (const loan of ai.loans || []) if (loan.collateral?.symbol === stock.symbol) loan.collateral = null; // zastaw rozliczony wykupem
    for (const bank of commercialBanks) for (const loans of Object.values(bank.loanPortfolio || {})) if (Array.isArray(loans)) for (const loan of loans) if (loan.collateral?.symbol === stock.symbol) loan.collateral = null;
    const text = `🚪 ${stock.name} (${stock.symbol}) ${reason || `znika z giełdy: rynek jest zatłoczony (${getListedCompanyCount()} spółek krajowych), a spółka należy do najsłabszych`}. Akcjonariusze dostają wykup po kursie +${Math.round(LISTING_DELIST_PREMIUM * 100)}% (${formatZl(offer)} za akcję).`;
    logEvent(text, 'market');
    if (typeof pushNews === 'function') pushNews(text, null);
    if (heldByPlayer && typeof addMail === 'function') addMail({ sender: 'PULS', subject: `🚪 ${stock.name}: wycofanie z giełdy`, body: `${text}\n\nTwoje akcje rozliczono po cenie wykupu, gotówka trafiła na konto.`, importance: 2 });
    if (typeof delistLog !== 'undefined') { delistLog.push({ symbol: stock.symbol, quarter: typeof macro === 'object' ? macro.quarter : 0, paid, fromTreasury }); if (delistLog.length > 60) delistLog.shift(); }
    return paid;
}
let delistLog = [];

/** Co kwartał: powyżej LISTING_DELIST_AT spółek krajowych wycofuje najsłabsze (najwyżej 2 na kwartał). */
function enforceListingLimitQuarterly() {
    let removed = 0;
    for (const stock of getDelistCandidates()) {
        if (removed >= LISTING_DELIST_MAX_PER_QUARTER || getListedCompanyCount() <= LISTING_DELIST_AT) break;
        try { if (delistWithBuyout(stock) !== null) removed++; } catch (error) { console.error(`[wycofanie] ${stock.symbol}:`, error); } // błąd jednej spółki nie zatrzymuje pętli kwartalnej
    }
    return removed;
}

/** D2: finansowanie startupów na nasyconym rynku — mniejsze wpłaty (do −50%) … */
function getStartupFundingFactor() {
    return 1 - 0.5 * getCrowdingPressure();
}

/** … i gorsze warunki udziałów dla inwestorów przy debiucie (do −30% akcji). */
function getStartupTermsFactor() {
    return 1 - 0.3 * getCrowdingPressure();
}

/** D2: co kwartał słabe spółki krajowe na nasyconym rynku tanieją szybciej (spadek na Giełdę Śmieciową). */
function applyCrowdingPressureToWeak() {
    const pressure = getCrowdingPressure();
    if (pressure <= 0) return 0;
    let hit = 0;
    for (const stock of stocks) {
        if (!isCountedListedCompany(stock) || stock.isStateOwned || stock.marketOperator || (Number(stock.financialHealth) || 0) >= -1) continue;
        applyPriceEffect(stock.symbol, -0.04 * pressure, 'negative', 'market');
        hit++;
    }
    return hit;
}

/** Ponad limitem: najmniejsze spółki (dolne 25% kapitalizacji) z kondycją ≤ −3 mogą upaść. */
let cullThresholdCache = { quarter: -1, cap: 0 };
function isCullCandidate(stock) {
    const pressure = getCrowdingPressure();
    if (stock.assetType || stock.isStateOwned || stock.isBankStock || stock.marketOperator || !isCountedListedCompany(stock) || (Number(stock.financialHealth) || 0) > -3 + 1.5 * pressure) return false;
    if (pressure <= 0) return false;
    const quarter = typeof macro === 'object' ? macro.quarter : 0;
    if (cullThresholdCache.quarter !== quarter) {
        const caps = stocks.filter(isCountedListedCompany).map(getMarketCapValue).sort((a, b) => a - b);
        cullThresholdCache = { quarter, cap: caps[Math.floor(caps.length * (0.25 + 0.15 * pressure))] || 0 };
    }
    return getMarketCapValue(stock) <= cullThresholdCache.cap;
}

/**
 * U3: cechy indywidualne spółki (raz, zapisywane w spółce):
 * marża ±30% profilu sektora, tempo wzrostu ±2,4 pkt proc. rocznie, luka wyceny 0,72–1,4 (C/Z względem sektora).
 */
function assignCompanyIdiosyncrasy(stock) {
    if (!Number.isFinite(stock.marginAdj)) stock.marginAdj = getRandomInRange(-0.3, 0.3);
    if (!Number.isFinite(stock.growthAdj)) stock.growthAdj = getRandomInRange(-0.006, 0.006);
    if (!Number.isFinite(stock.valuationGap)) stock.valuationGap = Math.exp(getRandomInRange(Math.log(0.72), Math.log(1.4)));
}

/** Wynik kwartału z modelu przychodów (bez zmian gotówki — to robi raport). */
function computeQuarterResults(stock) {
    const fundamentals = stock.fundamentals || initializeFundamentals(stock);
    const profile = getSectorProfile(stock);
    const health = Number(stock.financialHealth) || 0;
    const phaseAdj = PHASE_GROWTH_ADJUSTMENT[stock.corporatePhase] || 0;
    // 0.15 H1a: naturalna skala PKB (getGdpDriver ma mnożnik 1/0.55 = 1.82 dla wskaźników koniunktury, dla przychodów wracamy do realnego PKB)
    const gdp = getGdpDriver() * 0.55;

    // Cykl sektora i inflacja (nominalny wzrost przychodów) — macro.js
    const sectorAdj = typeof getSectorCycleAdj === 'function' ? getSectorCycleAdj(stock) : 0;
    const inflation = typeof macro === 'object' ? macro.inflation : 0.025;
    const projectAdj = (typeof getSpecialProjectGrowth === 'function' ? getSpecialProjectGrowth(stock) : 0) // bonusy projektów specjalnych
        + (typeof getMafiaFrontGrowth === 'function' ? getMafiaFrontGrowth(stock) : 0) // spółki-przykrywki rosną z wpływami mafii
        + (typeof getDefenseGrowthBonus === 'function' ? getDefenseGrowthBonus(stock) : 0); // zbrojeniówka: bonus od siły policji
    const societyAdj = (typeof getSocietyGrowthAdj === 'function' ? getSocietyGrowthAdj(stock) : 0) + getSubsectorGrowthAdj(stock) + getNicheGrowthAdj(stock) + getCooperationGrowthAdj(stock) + (typeof getCityGrowthAdj === 'function' ? getCityGrowthAdj(stock) : 0); // 0.19.2b G1: tagi miast biur (średnia zero); 0.13: popyt klas, niedobór specjalistów; T2: podsektory; T3: nisze; T5: kooperacje
    // 0.15 H1b: Wpływ ról rynkowych (Jednorożec 🦄 / Gasnąca gwiazda 📉)
    let starGrowthAdj = 0;
    let starMarginAdj = 0;
    if (stock.marketStar?.type === MARKET_STAR_TYPES.UNICORN) {
        starGrowthAdj = 0.05 + getRandomInRange(0.005, 0.02); // +5.5% do +7% wzrostu kwartalnie
        starMarginAdj = 0.02; // +2 pp marży
    } else if (stock.marketStar?.type === MARKET_STAR_TYPES.FADING_STAR) {
        starGrowthAdj = -0.035 - getRandomInRange(0.005, 0.015); // -4% do -5% spadku kwartalnie
        starMarginAdj = -0.025; // -2.5 pp marży
    }

    // 0.15 H1a: health * 0.0005 (było 0.004) zapobiega samonapędzającej się spirali wzrostu przychodów ze zdrowia
    const growth = profile.growth / 4 * SECTOR_GROWTH_FACTOR - getDominanceGrowthDrag(stock) + (Number(stock.growthAdj) || 0) + profile.beta * gdp + health * 0.0005 + phaseAdj + sectorAdj + projectAdj + societyAdj + starGrowthAdj + inflation / 4 * INFLATION_PASS_THROUGH + gaussianRandom() * 0.02;
    // T2 (Fintech): zakaz nowych klientów po kontroli KNF — wzrost przychodów 0 przez 2 kwartały.
    const growthCapped = isKnfGrowthBlocked(stock) ? Math.min(0, growth) : growth;
    fundamentals.revenue = Math.max(1000, fundamentals.revenue * (1 + Math.max(-0.25, Math.min(0.25, growthCapped))));

    // 0.13: strajk, epidemia, klęska — przychody tylko tego kwartału (baza przychodów bez zmian).
    const quarterFactor = (typeof getStrikeRevenueFactor === 'function' ? getStrikeRevenueFactor(stock) : 1) * (typeof getSocietyRevenueFactor === 'function' ? getSocietyRevenueFactor(stock) : 1) * consumeNicheRevenueFactor(stock) * getCooperationShockFactor(stock) * (typeof getCrisisRevenueFactor === 'function' ? getCrisisRevenueFactor(stock) : 1); // T3: sezon TV/Rozrywka; T5: strajk kooperanta (połowa szoku)
    const commodityAdj = typeof getCommodityResultAdj === 'function' ? getCommodityResultAdj(stock) : { revenueFactor: 1, marginAdj: 0 }; // 0.17 S2: produkt i wsad względem Ś8
    const baseRevenue = fundamentals.revenue;
    const revenue = baseRevenue * quarterFactor * commodityAdj.revenueFactor * (typeof getDefenseRevenueFactor === 'function' ? getDefenseRevenueFactor(stock, baseRevenue) : 1) * (stock.deputies ? getDeputyFactor(stock, 'revenue') : 1); // 0.17 S6: zamówienia obronne; 0.17.3 R3: Sprzedawca
    const lostRevenue = baseRevenue - revenue; // dźwignia operacyjna: 40% kosztów jest sztywnych w krótkim terminie
    const inflationSqueeze = Math.max(0, inflation - 0.04) * 0.5; // wysoka inflacja zjada marże
    // 0.13: marża = marża_0.12 + udział_kosztu_pracy × (1 − indeks); neutralnie (indeks 1,0) bez zmian.
    const laborAdj = typeof getLaborMarginAdj === 'function' ? getLaborMarginAdj(stock) : 0;
    const labor = revenue * (typeof getLaborShare === 'function' ? getLaborShare(stock) : 0) * (typeof getLaborCostIndex === 'function' ? getLaborCostIndex(stock) : 1);
    // 0.15 H1a: erozja konkurencyjna nadmiernych marż (stabilizacja trendu EPS do poziomu docelowego)
    // Renta ze zdrowia i strategii podlega erozji konkurencyjnej (powrót do marży profilu sektorowego).
    const baseMargin = profile.margin * (1 + (Number(stock.marginAdj) || 0)) + health * 0.008 + phaseAdj * 0.5 + profile.beta * gdp * (gdp < 0 ? 3 : 2) - inflationSqueeze - getCrowdingPressure() * 0.02 + getStrategyMarginAdj(stock) + starMarginAdj;
    const excessMargin = Math.max(0, baseMargin - profile.margin);
    const competitiveErosion = excessMargin * 0.35;
    const stabilizedBaseMargin = baseMargin - competitiveErosion;
    // 0.13: marża = marża_bazowa + udział_kosztu_pracy × (1 − indeks); neutralnie (indeks 1,0) bez zmian.
    const controller = stock.deputies ? (1 - getDeputyFactor(stock, 'costs')) * (1 - stabilizedBaseMargin) : 0; // 0.17.3 R3: Kontroler, koszty −0,5%
    const margin = Math.max(-0.4, Math.min(0.6, stabilizedBaseMargin + laborAdj + commodityAdj.marginAdj + controller + getSectorPolicyMarginAdj(stock) + (typeof getCityMarginAdj === 'function' ? getCityMarginAdj(stock) : 0))); // 0.19.1a A5: polityki sektorowe; 0.19.2b G1: tagi i polityki miast biur
    const fixedExpenses = typeof getStockFixedExpenses === 'function' ? getStockFixedExpenses(stock) : Math.max(0, Number(stock.fixedExpenses) || 0); // 0.19.2d BD1: + zmiana kosztu biur (najem, własność); 0.19.2c D0a: utrzymanie oddziałów nie jest już kosztem stałym (odjęte od dopłaty przychodu przy otwarciu)

    // Działające inwestycje: kwartalny zysk lub strata (investments.js).
    const investmentResult = typeof processOperatingInvestments === 'function' ? processOperatingInvestments(stock) : 0;
    const ebitda = baseRevenue * margin - lostRevenue * (margin + (1 - margin) * 0.4) - fixedExpenses + investmentResult;
    const depreciation = baseRevenue * profile.da;
    const interest = Math.max(0, Number(stock.balanceSheet?.liabilities) || 0) * getLoanRate() / 4;
    const ebt = ebitda - depreciation - interest;
    const tax = ebt > 0 ? ebt * (typeof getCompanyIncomeTaxRate === 'function' ? getCompanyIncomeTaxRate(stock) : COMPANY_INCOME_TAX_RATE) : 0;
    let netIncome = ebt - tax;

    // Spółki państwowe: Skarb Państwa pokrywa do 70% straty (dotacja).
    let subsidy = 0;
    if (stock.isStateOwned && netIncome < 0) {
        subsidy = takeFromTreasury(-netIncome * 0.7); // 0.19.1c S1: najwyżej tyle, ile jest w skarbie
        netIncome += subsidy;
    }

    governmentTreasury += tax;
    if (typeof society === 'object' && society?.budget) society.budget.citQuarter = (Number(society.budget.citQuarter) || 0) + tax;

    return { revenue, ebitda, margin, depreciation, interest, tax, subsidy, netIncome, investmentResult, labor };
}

/** Zapisuje kwartał w historii i przelicza wskaźniki. Zwraca niespodziankę EPS względem oczekiwań. */
function recordQuarterFundamentals(stock, quarter) {
    const fundamentals = stock.fundamentals || initializeFundamentals(stock);
    const shares = Math.max(1, Number(stock.totalShares) || 1);
    const eps = quarter.netIncome / shares;
    const expected = Number(fundamentals.expectedEps) || 0;

    fundamentals.history.push({
        revenue: quarter.revenue,
        ebitda: quarter.ebitda,
        netIncome: quarter.netIncome,
        eps,
        // N3: dane dla Księgowego (rachunek wyników, przepływy, należności); 0.13: koszt pracy
        depreciation: quarter.depreciation, interest: quarter.interest, tax: quarter.tax, labor: quarter.labor,
        ocf: quarter.ocf, receivables: quarter.receivables
    });
    if (fundamentals.history.length > FUNDAMENTALS_HISTORY_QUARTERS) fundamentals.history.shift();

    const profile = getSectorProfile(stock);
    fundamentals.expectedEps = eps * (1 + profile.growth / 4);
    fundamentals.lastEps = eps;

    updateFundamentalRatios(stock);

    if (Math.abs(expected) < 1e-9) return 0;
    return (eps - expected) / Math.abs(expected);
}

/** Rynkowa wartość pakietów w notowanych spółkach zależnych (zł). */
function getListedSubsidiaryStakeValue(stock) {
    let value = 0;
    for (const symbol of stock?.subsidiaries || []) {
        if (typeof symbol !== 'string') continue;
        const child = stocks.find(s => s.symbol === symbol);
        if (!child || child.isBankrupt || child.isSubsidiaryOf !== stock.symbol) continue;
        value += (Number(stock.equityStakes?.[symbol]) || 0) * (Number(child.price) || 0);
    }
    return value;
}

function updateFundamentalRatios(stock) {
    const fundamentals = stock?.fundamentals;
    if (!fundamentals) return null;

    const shares = Math.max(1, Number(stock.totalShares) || 1);
    const last4 = fundamentals.history.slice(-4);
    const sum = key => last4.reduce((total, quarter) => total + (Number(quarter[key]) || 0), 0);

    const equity = (Number(stock.balanceSheet?.assets) || 0) - (Number(stock.balanceSheet?.liabilities) || 0);
    const price = Math.max(0.01, Number(stock.price) || 0.01);

    fundamentals.revenueTtm = sum('revenue');
    fundamentals.ebitdaTtm = sum('ebitda');
    fundamentals.netIncomeTtm = sum('netIncome');
    fundamentals.epsTtm = fundamentals.netIncomeTtm / shares;
    fundamentals.salesPerShare = fundamentals.revenueTtm / shares;
    fundamentals.bookValuePerShare = equity / shares;
    fundamentals.peRatio = fundamentals.epsTtm > 0 ? price / fundamentals.epsTtm : null;
    fundamentals.pbRatio = fundamentals.bookValuePerShare > 0 ? price / fundamentals.bookValuePerShare : null;

    if (hasValuationAnchor(stock)) {
        const profile = getSectorProfile(stock);
        const healthPremium = 1 + Math.max(-0.3, Math.min(0.3, (Number(stock.financialHealth) || 0) * 0.03));
        const bvps = Math.max(0, fundamentals.bookValuePerShare);

        fundamentals.lossAnchor = false;
        if (stock.isBankStock) {
            // 0.14.2 P9: bank — C/WK sektora Bankowość × kapitał własny (depozyty są poza bilansem spółki-banku).
            fundamentals.fairValue = bvps > 0 ? getSectorPb(profile) * bvps * healthPremium : null;
        } else if (stock.assetType === 'REIT') {
            // 0.14.2 P9: REIT — NAV nieruchomości ± premia/dyskonto z kondycji; 0.15.5 B5: premia zależy też od stóp, cyklu i fazy rynku (reits.js).
            fundamentals.fairValue = stock.reit && typeof getReitFairValue === 'function' ? getReitFairValue(stock)
                : (bvps > 0 ? bvps * (1 + Math.max(-REIT_PREMIUM_MAX, Math.min(REIT_PREMIUM_MAX, (Number(stock.financialHealth) || 0) * 0.04))) : null);
        } else if (FINANCE_SERVICE_TYPES.includes(stock.assetType)) {
            // 0.14.2 P9: biuro rachunkowe, windykator, lombard — C/Z sektora Finanse z własnego zysku, podłoga C/WK 0,5.
            const financePe = SECTORS['Finanse']?.profile?.pe || 13;
            fundamentals.fairValue = Math.max(0.01, (Number(fundamentals.epsTtm) || 0) * financePe * healthPremium, bvps * 0.5);
        } else if (fundamentals.epsTtm > 0) {
            const earningsValue = fundamentals.epsTtm * profile.pe * getValuationMultiplier(stock) * healthPremium;
            fundamentals.fairValue = 0.75 * earningsValue + 0.25 * Math.min(bvps, earningsValue * 2); // B5: kotwica księgowa najwyżej 2× wartość z zysku
        } else {
            // 0.14.2 P9: strata — max(C/WK sektora × kapitał × 0,5; C/S sektora × przychody × 0,3); cena wraca wolniej.
            fundamentals.fairValue = Math.max(0.01, getSectorPb(profile) * bvps * LOSS_PB_FACTOR, (Number(profile.ps) || 1) * (fundamentals.salesPerShare || 0) * LOSS_PS_FACTOR);
            fundamentals.lossAnchor = true;
        }
        // T3: dyskonto konglomeratu — przez cel wyceny (kurs dochodzi do niego stopniowo, bez skoku w chwili decyzji).
        if (fundamentals.fairValue > 0) fundamentals.fairValue *= (1 - getConglomerateDiscount(stock)) * getTransferValuationFactor(stock); // T6: transfer zysku córki do matki
        // Decyzja 13 (diagnoza T4): pakiety w notowanych spółkach zależnych po kursie rynkowym (suma części). Bez tego matka
        // po carve-oucie (51–80% córki) była wyceniana tylko z własnego zysku i kurs zjeżdżał o wartość pakietu.
        const stakes = getListedSubsidiaryStakeValue(stock);
        if (stakes > 0 && fundamentals.fairValue > 0) fundamentals.fairValue += stakes / shares;
    } else {
        fundamentals.fairValue = null;
    }

    return fundamentals;
}

/** Kondycja finansowa podąża powoli za rentownością (obok wpływu zdarzeń). */
function updateHealthFromProfitability(stock, quarter) {
    if (!(quarter.revenue > 0)) return;
    const netMargin = quarter.netIncome / quarter.revenue;
    const target = Math.max(-5, Math.min(5, (netMargin - 0.06) * 30));
    const health = Number(stock.financialHealth) || 0;
    stock.financialHealth = Math.max(-5, Math.min(5, health + (target - health) * 0.1));
}

// =================================================================================
// STRUKTURA WŁASNOŚCI
// insiderShares — pakiet zarządu i pracowników (poza obrotem). Państwo: stateOwnershipPct.
// Jedno miejsce liczenia akcji dostępnych w obrocie: getAvailableShares.
// =================================================================================

function initializeOwnership(stock) {
    if (!stock || Number.isFinite(stock.insiderShares)) return;

    const privateCompany = !stock.assetType && !stock.isBankStock && !stock.isStateOwned;
    // Pakiety insiderów 15–40%: gracz i boty nadal mogą zdobyć większość (>50%) z wolnego obrotu.
    const wanted = privateCompany ? Math.floor((Number(stock.totalShares) || 0) * getRandomInRange(0.15, 0.40)) : 0;
    // Starszy zapis: pula insiderów powstaje z akcji jeszcze nieposiadanych — nie zabiera pakietów inwestorom.
    stock.insiderShares = 0;
    const held = stock.symbol ? getTrackedHeldShares(stock) : 0;
    stock.insiderShares = Math.max(0, Math.min(wanted, Math.floor(getFreeFloatShares(stock) - held)));
}

function getFreeFloatShares(stock) {
    return Math.max(0, getRawFreeFloatShares(stock));
}

/** Wolny obrót bez przycięcia do zera: ujemny, gdy insiderzy + akcje własne + pakiet państwa > wszystkie akcje. */
function getRawFreeFloatShares(stock) {
    const total = Math.max(0, Number(stock?.totalShares) || 0);
    const insiders = Math.max(0, Number(stock?.insiderShares) || 0);
    const treasury = Math.max(0, Number(stock?.treasuryShares) || 0);
    const state = Math.floor(total * Math.max(0, Number(stock?.stateOwnershipPct) || 0)); // pakiet państwa (także mniejszościowy) poza obrotem
    return total - insiders - treasury - state;
}

/** Akcje, które można dziś kupić na rynku (wolny obrót minus akcje posiadane przez inwestorów). */
function getAvailableShares(stock) {
    // Także faktyczni posiadacze: zaniżone sharesHeld nie może pozwolić kupić ponad wolny obrót.
    const tracked = stock?.symbol && Array.isArray(stocks) ? getTrackedHeldShares(stock) : 0;
    const held = Math.max(0, Number(stock?.sharesHeld) || 0, tracked);
    return Math.max(0, Math.floor(getFreeFloatShares(stock) - held));
}

// =================================================================================
// DYWIDENDY — strategia = stopa wypłaty z zysku netto kwartału
// Po raporcie zarząd ogłasza dywidendę; wypłata następuje po krótkim czasie (dividendTimer),
// z gotówki spółki. W dniu wypłaty cena spada o dywidendę na akcję.
// =================================================================================

const DIVIDEND_POLICIES = {
    Growth:     { label: 'Wzrost (0%)',      min: 0,    max: 0 },
    Balanced:   { label: 'Zachęta (1–10%)',  min: 0.01, max: 0.10 },
    Aggressive: { label: 'Wysoka (10–50%)',  min: 0.10, max: 0.50 },
    Total:      { label: 'Pełna (100%)',     min: 1.0,  max: 1.0 }
};

const DIVIDEND_POLICY_ORDER = ['Growth', 'Balanced', 'Aggressive', 'Total'];

function normalizeDividendPolicy(policy) {
    return DIVIDEND_POLICIES[policy] ? policy : 'Growth'; // 'None' i brak = Wzrost
}

function getDividendPolicyLabel(policy) {
    return DIVIDEND_POLICIES[normalizeDividendPolicy(policy)].label;
}

function setCompanyDividendPolicy(stock, policy) {
    stock.dividendPolicy = normalizeDividendPolicy(policy);
    const def = DIVIDEND_POLICIES[stock.dividendPolicy];
    stock.dividendPayoutRatio = def.min === def.max ? def.min : getRandomInRange(def.min, def.max);
}

function assignInitialDividendPolicies() {
    stocks.forEach(stock => {
        if (stock.assetType === 'REIT') return;
        if (stock.exchange === 'JUNK' || stock.assetType) {
            setCompanyDividendPolicy(stock, 'Growth');
        } else {
            setCompanyDividendPolicy(stock, getRandomElement(['Growth', 'Growth', 'Balanced', 'Balanced', 'Aggressive', 'Total'])); // „Pełna” rzadko (audyt A4)
        }
    });
    console.log('[START GRY] Przypisano początkowe polityki dywidendowe.');
}

function initializeDividendEstimates() {
    stocks.forEach(stock => {
        if (stock.assetType === 'REIT') {
            stock.estimatedDividend = stock.dividendPerShare;
            return;
        }
        if (!Number.isFinite(stock.dividendPayoutRatio)) setCompanyDividendPolicy(stock, stock.dividendPolicy);
        const eps = Number(stock.fundamentals?.expectedEps) || 0;
        stock.estimatedDividend = Math.max(0, eps * stock.dividendPayoutRatio);
        stock.dividendTimer = BASE_DELAYS.quarterly;
    });
}

/** Zarząd (AI) rzadko zmienia strategię wg cyklu, kondycji i gotówki — chyba że narzucił ją właściciel. */
function reviewDividendPolicy(stock) {
    if (stock.assetType || stock.dividendPolicyLockedByOwner || Math.random() > 0.08) return;

    const index = DIVIDEND_POLICY_ORDER.indexOf(normalizeDividendPolicy(stock.dividendPolicy));
    const health = Number(stock.financialHealth) || 0;
    let next = index;

    if ((economyCycle.phase === 'recession' || health < -1) && index > 0) next = index - 1;
    else if (DIVIDEND_POLICY_ORDER[index] === 'Total' && economyCycle.phase !== 'expansion' && Math.random() < 0.5) next = index - 1; // 100% wypłaty to wyjątek, nie norma
    else if ((economyCycle.phase === 'expansion' || economyCycle.phase === 'overheating') && health > 2 && index < 2) next = index + 1;
    else if (stock.corporatePhase === CORPORATE_PHASES.GROWTH && index > 0) next = 0;
    else if (getRatePressureOnDividend(stock) > 0 && index < 2) next = index + 1; // wysokie stopy: akcjonariusze chcą wypłat
    // Arystokrata pilnuje serii: nie obniża polityki bez recesji.
    if (stock.isDividendAristocrat && next < index && economyCycle.phase !== 'recession') next = index;

    if (next === index) return;
    const policy = DIVIDEND_POLICY_ORDER[next];
    if (typeof planCompanyMove === 'function' && planCompanyMove(stock, 'dividend', { policy })) return; // 0.17.3 R2: zapowiedź przed wykonaniem
    applyDividendPolicyChange(stock, policy);
}
function applyDividendPolicyChange(stock, policy) {
    setCompanyDividendPolicy(stock, policy);
    logEvent(`💼 Zarząd ${stock.name} zmienia strategię dywidendową na: ${getDividendPolicyLabel(stock.dividendPolicy)}.`, 'company');
    return true;
}

// 0.15.4 P3: minimalna dywidenda — większa z dwóch: 0,01 zł na akcję albo 0,1% kursu; poniżej spółka nie wypłaca (EcoLube płacił 0,0077 zł).
const MIN_DIVIDEND_PER_SHARE = 0.01;
const MIN_DIVIDEND_PRICE_PCT = 0.001;

function getMinDividendPerShare(stock) {
    return Math.max(MIN_DIVIDEND_PER_SHARE, (Number(stock?.price) || 0) * MIN_DIVIDEND_PRICE_PCT);
}

function isDividendTooSmall(stock, dividendPerShare) {
    return !(Number(dividendPerShare) >= getMinDividendPerShare(stock) - 1e-9);
}

/** Dywidenda specjalna na żądanie: do 4% kapitalizacji, z 80% gotówki spółki. */
function getForcedDividendAmount(stock) {
    return Math.min((stock.price * stock.totalShares) * 0.04, Math.max(0, Number(stock.cash) || 0) * 0.8);
}

/** Ogłoszenie dywidendy po raporcie (wypłata po dividendTimer). */
function declareQuarterDividend(stock, reportedNetIncome) {
    if (stock.assetType === 'REIT') return;

    stock.pendingDividend = null;
    stock.estimatedDividend = 0;
    stock.dividendTimer = BASE_DELAYS.quarterly;

    if (!Number.isFinite(stock.dividendPayoutRatio)) setCompanyDividendPolicy(stock, stock.dividendPolicy);

    if (stock.ceo?.traits?.some(t => t.id === 'skapiec')) return;

    let ratio = stock.dividendPayoutRatio;
    const isGenerous = stock.ceo?.traits?.some(t => t.id === 'szczodry');
    if (isGenerous) ratio = Math.min(1, Math.max(ratio, 0.05) * 1.15);

    if (!(ratio > 0) || !(reportedNetIncome > 0)) return;

    const available = Math.max(0, Number(stock.cash) || 0) * 0.8;
    const total = Math.min(reportedNetIncome * ratio, available);
    const shares = Math.max(1, Number(stock.totalShares) || 1);
    if (total <= 0) return;
    stock.dividendTooSmall = isDividendTooSmall(stock, total / shares); // opcjonalne pole zapisu: ostatnia dywidenda pominięta jako zbyt mała
    if (stock.dividendTooSmall) return;

    stock.pendingDividend = { total, dps: total / shares, declaredAt: Date.now() };
    stock.estimatedDividend = total / shares;
    stock.dividendTimer = getRandomIntInRange(30000, 90000);
}

/** Wypłata dywidendy: z gotówki spółki, cena spada o dywidendę na akcję. */
function payCompanyDividend(stock, dividendPerShare, purpose = 'Dywidenda') {
    const shares = Math.max(1, Number(stock.totalShares) || 1);
    const maxTotal = Math.max(0, Number(stock.cash) || 0);
    const total = Math.min(dividendPerShare * shares, maxTotal);
    if (!(total > 0) || isDividendTooSmall(stock, total / shares)) return 0; // 0.15.4 P3: brak wypłat poniżej progu

    const dps = total / shares;
    adjustCompanyCash(stock, -total);
    adjustBalanceSheet(stock, { assets: -total, retainedEarnings: -total });
    recordPayment(stock, 'external:akcjonariusze', total, purpose);

    stock.lastDividend = { dps, total, paidAt: Date.now(), yield: dps / Math.max(0.01, stock.price) };
    if (typeof addChartEvent === 'function') addChartEvent(stock, '✂️', `Odcięcie dywidendy: ${formatZl(dps, 2)}/akcję — kurs spada o mniej więcej tyle`);
    recordDividendPayment(stock, dps);
    payDividendToShareholders(stock, dps);
    return total;
}

function updateDividendTimers(deltaTime) {
    stocks.forEach(stock => {
        if (stock.isBankrupt) return;

        if (stock.assetType === 'REIT') {
            stock.dividendTimer -= deltaTime;
            if (stock.dividendTimer <= 0) {
                processReitDividend(stock);
                stock.dividendTimer = stock.reit ? BASE_DELAYS.quarterly : 2 * 60 * 1000; // 0.15.5 B5: wypłata raz na kwartał po raporcie
            }
            return;
        }

        if (!stock.pendingDividend) return;

        stock.dividendTimer -= deltaTime;
        if (stock.dividendTimer > 0) return;

        const declared = stock.pendingDividend;
        stock.pendingDividend = null;
        stock.estimatedDividend = 0;
        stock.dividendTimer = BASE_DELAYS.quarterly;
        payCompanyDividend(stock, declared.dps, 'Dywidenda kwartalna');
    });
}

/** Raport kwartalny: ujemny kapitał lub zła kondycja — ratunek albo bankructwo; true = spółka wypada z dalszego raportu. */
function resolveQuarterlyBankruptcy(stock) {
    const equity = stock.balanceSheet.assets - stock.balanceSheet.liabilities;
    if ((equity <= 0 || stock.financialHealth <= -5 || isCullCandidate(stock)) && !stock.isBankrupt) {
         let bankruptcyChance = 0.30 * (typeof getMarketFailureFactor === 'function' ? getMarketFailureFactor(stock) : 1); // 0.15.6: NH — większa szansa upadku
         if (typeof isProtectedMarketOperator === 'function' && isProtectedMarketOperator(stock)) {
             // D1 (decyzja 2): ratunek operatora rynku internetowego finansują spółki członkowskie z własnej gotówki,
             // proporcjonalnie do kapitalizacji. Pełny ratunek = brak upadku; niepełny — mniejsza ochrona i słabsza kondycja.
             const needed = Math.max(0, -equity) + getMarketCapValue(stock) * 0.05;
             const raised = fundMarketOperatorBailout(stock, needed);
             const coverage = needed > 0 ? raised / needed : 1;
             bankruptcyChance = coverage >= 1 ? 0 : 0.30 * (1 - coverage);
             stock.financialHealth = coverage >= 1 ? Math.max(stock.financialHealth, -1) : stock.financialHealth - 1;
         } else if (stock.ceo?.traits?.some(t => t.id === 'bogacz')) {
             bankruptcyChance = 0;
             logEvent(`[CEO] Prywatne środki i wpływy prezesa ratują ${stock.name} przed bankructwem!`);
             const bailout = Math.abs(equity) + (stock.price * stock.totalShares * 0.1);
             stock.balanceSheet.assets += bailout;
             stock.balanceSheet.retainedEarnings += bailout;
             stock.financialHealth = 1;
         } else if (stock.assetType === 'REIT' || stock.isBankStock) {
            bankruptcyChance = 0.05; // REITy i Banki rzadziej bankrutują
         }

         if (bankruptcyChance > 0 && Math.random() < bankruptcyChance) {
             if (typeof mafiaRescueFromBankruptcy === 'function' && mafiaRescueFromBankruptcy(stock)) return true; // „inwestor” w ostatniej chwili (mafia.js)
             noteGenealogy('bankrupt', null, stock);
             logEvent(`🔥 BANKRUCTWO! Spółka ${stock.name} (${stock.symbol}) ogłasza upadłość!`, 'review');
             if (typeof onAcademyEvent === 'function') onAcademyEvent('bankruptcy', stock); // przed usunięciem akcji gracza
             if (typeof onCooperationPartnerShock === 'function') onCooperationPartnerShock(stock, COOP_BANKRUPTCY_SHOCK, 'bankructwo'); // T5: kooperanci tracą kontrahenta
             removeStockFromGame(stock.symbol); 
             stock.isBankrupt = true;
             stock.timeOfDeath = Date.now();
             return true; 
         }
    }
    return false;
}

/** Raport kwartalny: reakcja kursu na niespodziankę EPS względem konsensusu. */
function reactToEarningsSurprise(stock, earningsSurprise, publishedEarnings) {
    let reportResult = 'neutral';
    let magnitude = 0;
    let eventMessage = '';
    const surprise = Math.max(-1, Math.min(1, earningsSurprise));
    stock.lastSurprise = surprise; // N2: wynik vs konsensus (karta spółki)
    stock.surpriseHistory = [...(stock.surpriseHistory || []), surprise].slice(-4); // N3: czerwona flaga „zawsze tuż nad konsensusem”

    if (publishedEarnings < 0) {
        // Spółka poniosła stratę w kwartale — brak sztucznego pompowania kursu
        if (surprise >= 0.15) {
            reportResult = 'neutral';
            magnitude = 0;
            eventMessage = `📊 RAPORT: ${stock.name} (${stock.symbol}) notuje stratę netto (${formatZl(publishedEarnings, 0)}), nieco mniejszą niż pesymistyczny konsensus.`;
        } else if (surprise <= -0.4) {
            reportResult = 'tragic';
            magnitude = -0.12;
            eventMessage = `📉 TRAGICZNY RAPORT! ${stock.name} (${stock.symbol}) notuje głęboką stratę (${formatZl(publishedEarnings, 0)}).`;
            if (typeof onAcademyEvent === 'function') onAcademyEvent('tragicReport', stock);
        } else {
            reportResult = 'bad';
            magnitude = -0.06;
            eventMessage = `📉 SŁABY RAPORT: ${stock.name} (${stock.symbol}) przynosi stratę netto (${formatZl(publishedEarnings, 0)}).`;
        }
    } else {
        if (surprise >= 0.5) {
            reportResult = 'excellent';
            eventMessage = `📈 DOSKONAŁY RAPORT! ${stock.name} (${stock.symbol}): zysk znacznie powyżej oczekiwań.`;
        } else if (surprise >= 0.15) {
            reportResult = 'good';
            eventMessage = `📈 DOBRY RAPORT: Wyniki ${stock.name} (${stock.symbol}) powyżej oczekiwań.`;
        } else if (surprise <= -0.5) {
            reportResult = 'tragic';
            eventMessage = `📉 TRAGICZNY RAPORT! ${stock.name} (${stock.symbol}) mocno rozczarowuje wynikami.`;
            if (typeof onAcademyEvent === 'function') onAcademyEvent('tragicReport', stock);
        } else if (surprise <= -0.15) {
            reportResult = 'bad';
            eventMessage = `📉 SŁABY RAPORT: ${stock.name} (${stock.symbol}) notuje wyniki poniżej prognoz.`;
        }

        if (reportResult !== 'neutral') {
            magnitude = Math.max(-0.12, Math.min(0.12, surprise * 0.12));
        }
    }
    magnitude *= getCeoDisclosure(stock).react || 1; // 0.19.1c Z9

    stock.lastReport = reportResult;
    if (reportResult !== 'neutral') {
        logEvent(eventMessage);
        applyPriceEffect(stock.symbol, magnitude, magnitude < 0 ? 'negative' : 'positive', 'review');
    }
    if (typeof addChartEvent === 'function' && Math.abs(surprise) >= 0.15) addChartEvent(stock, surprise > 0 ? '📈' : '📉', `Raport kwartalny: zysk ${surprise >= 0 ? '+' : ''}${formatNumberPl((surprise * 100), 0)}% vs konsensus`);
}

/** Raport kwartalny: zmienność kursu zależnie od kondycji finansowej. */
function updateVolatilityAfterReport(stock) {
    const baseVolatility = initialStocks.find(s => s.symbol === stock.symbol)?.volatilityFactor || stock.volatilityFactor;
    if (stock.financialHealth > 0) {
        stock.volatilityFactor = Math.max(baseVolatility * 0.8, stock.volatilityFactor * 0.95);
    } else if (stock.financialHealth < 0) {
        stock.volatilityFactor = Math.min(baseVolatility * 2.5, stock.volatilityFactor * 1.05);
    }
    if (typeof getEnergyPolicyStability === 'function') stock.volatilityFactor = Math.max(baseVolatility * 0.7, stock.volatilityFactor * getEnergyPolicyStability(stock)); // 0.17.2 E3
    if (stock.volatilityFactor < 0.1) stock.volatilityFactor = 0.1;
}

/** Raport kwartalny: podatek miejski od dodatniego zysku. */
function payCityTaxFromEarnings(stock) {
    if (stock.quarterlyEarnings > 0 && !stock.isBankrupt) {
        const hq = (typeof getStockHqCity === 'function' && getStockHqCity(stock)) || city; // 0.19.2b: podatek do budżetu miasta siedziby (H27)
        const cityTaxRate = typeof getCityTaxRate === 'function' ? getCityTaxRate(hq) : 0.005 + (city.mayor.taxModifier || 0); // 0.19.2a M13: 1% ± polityki miasta

        if (cityTaxRate > 0) {
             const cityTax = stock.quarterlyEarnings * cityTaxRate;
             if (stock.cash >= cityTax) {
                 adjustCompanyCash(stock, -cityTax);
                 adjustBalanceSheet(stock, { assets: -cityTax, retainedEarnings: -cityTax });
                 hq.budget += cityTax;
                 hq.corpYear = (Number(hq.corpYear) || 0) + cityTax; // 0.19.2a: karta miasta (podatek od spółek)
             }
             // Nie logujemy tego, żeby nie spamować
        }
    }
}

/** Raport kwartalny: wynik operacyjny spółki (typy specjalne, model przychodów, koszty stałe). */
const BANK_MARGIN_REF = 0.40;
function computeQuarterOperatingResult(stock, marketCap, totalUnlockedTechs) {
    let quarterlyEarnings = 0;
    // Dochód bazowy typów specjalnych (lombard, biuro rachunkowe). Spółki standardowe mają model przychodów.
    const baseQuarterlyIncome = 0;
    let quarterModel = null;   // wynik z modelu przychodów (spółki standardowe)
    let nonCashCosts = 0;      // amortyzacja: obniża wynik, ale nie gotówkę
    if (!stock.fundamentals) initializeFundamentals(stock);


    if (!stock.balanceSheet) {
         console.warn(`[REPORTS] ${stock.symbol} nie miał bilansu. Inicjalizuję pusty.`);
         stock.balanceSheet = { assets: 0, liabilities: 0, shareCapital: 0, retainedEarnings: 0 };
    }
    
    // --- Logika obliczania Zysku/Straty (główna) ---
    if (stock.assetType === 'REIT') {
        // 🏡 REITy (0.15.5 B5: portfel nieruchomości, najem × obłożenie, odsetki od długu, wypłata ≥ 80% — reits.js)
        if (typeof computeReitQuarter === 'function') {
            quarterlyEarnings = computeReitQuarter(stock);
        } else {
            const assetBase = stock.balanceSheet.assets > 0 ? stock.balanceSheet.assets : marketCap * 0.8;
            if (stock.balanceSheet.assets === 0) stock.balanceSheet.assets = assetBase;
            const rentalIncome = assetBase * 0.02; // 2%
            const maintenanceCosts = assetBase * 0.005; // 0.5%
            quarterlyEarnings = (rentalIncome - maintenanceCosts) * (1 + (stock.financialHealth / 50));
        }

    } else if (stock.assetType === 'Holding') {
        // 🏢 Holdingi
        const portfolioValue = Object.values(stock.holdingPortfolio).reduce((sum, holding) => {
            const ownedStock = stocks.find(s => s.symbol === Object.keys(stock.holdingPortfolio).find(key => stock.holdingPortfolio[key] === holding));
            return sum + (ownedStock ? ownedStock.price * holding.quantity : 0);
        }, 0);
        const managementFee = (stock.cash + portfolioValue) * 0.0025;
        const portfolioPerformance = portfolioValue * ((stock.financialHealth * 0.005) + getRandomInRange(-0.02, 0.02));
        quarterlyEarnings = managementFee + portfolioPerformance;

    } else if (stock.assetType === 'ResearchInstitute') {
        // 🧪 Instytuty
        quarterlyEarnings = getInstituteQuarterlyIncome(totalUnlockedTechs) * getRandomInRange(0.9, 1.1) * (stock.sciGroup && typeof getSciGroupIncomeMult === 'function' ? getSciGroupIncomeMult(stock) : 1); // 0.14.2 P1: granty + licencje; 0.19.2c D8: Grupa = suma instytucji + 10%
    
    // ===>>> NOWA LOGIKA DLA FINANSÓW KONSUMENCKICH <<<===
    } else if (stock.assetType === 'DebtCollector') {
        // WRONA zarabia na odsetkach od przejętych długów
        let totalInterestCollected = 0;
        // Sprawdź długi AI
        aiCompetitors.forEach(ai => {
            if (ai.loans) {
                ai.loans.forEach(loan => {
                    if (loan.collectorSymbol === stock.symbol) {
                        const weeklyInterest = loan.amount * (loan.interestRate / 52);
                        totalInterestCollected += weeklyInterest * 12;
                    }
                });
            }
        });
        quarterlyEarnings = totalInterestCollected * (1 + (stock.financialHealth / 10)); // Modyfikator kondycji
    

    } else if (stock.isBankStock) {
        // 🏦 Banki Komercyjne
        // Wynik = marża odsetkowa z księgi banku (finance.js); stary wzór tylko bez danych.
        const ledgerResult = typeof getBankQuarterlyEarnings === 'function' ? getBankQuarterlyEarnings(stock) : null;
        if (ledgerResult !== null) {
            quarterlyEarnings = ledgerResult > 0 ? ledgerResult * (1 + getSectorPolicyMarginAdj(stock) / BANK_MARGIN_REF) : ledgerResult; // 0.19.1a A5: podatek bankowy — −1 pp marży wzorcowej 40%
        } else {
            const loanIncome = stock.balanceSheet.assets * 0.01;
            const depositCosts = stock.balanceSheet.liabilities * 0.005;
            quarterlyEarnings = (loanIncome - depositCosts) * (1 + (stock.financialHealth / 10));
        }

    } else if (!stock.assetType) {
        // 🏭 Spółki standardowe i państwowe: model przychodów, kosztów, amortyzacji, odsetek i CIT.
        // Zysk nie zależy od ceny akcji.
        quarterModel = computeQuarterResults(stock);
        quarterlyEarnings = quarterModel.netIncome;
        nonCashCosts = quarterModel.depreciation;
    } else if (stock.assetType === 'PawnShop') {
        // LOMBARDEX (Na razie mały bazowy zysk + zysk ze sprzedaży)
        let profitFromSales = 0;
        if (stock.holdingPortfolio) {
            for (const symbol in stock.holdingPortfolio) {
                if (Math.random() < 0.5) { // 50% szans na sprzedaż w tym kwartale
                    const holding = stock.holdingPortfolio[symbol];
                    const targetStock = stocks.find(s => s.symbol === symbol);
                    if (targetStock) {
                        const proceeds = targetStock.price * holding.quantity;
                        const costBasis = holding.purchasePrice * holding.quantity;
                        profitFromSales += (proceeds - costBasis);
                        
                        stock.cash += proceeds; 
                        targetStock.sharesHeld -= holding.quantity; 
                        delete stock.holdingPortfolio[symbol]; 
                        
                        logEvent(`[LOMBARDEX] ${stock.name} sprzedał ${holding.quantity} akcji ${symbol} (zysk: ${formatZl(profitFromSales, 0)}).`, 'company');
                    }
                }
            }
        }
        quarterlyEarnings = profitFromSales + baseQuarterlyIncome + 5000; // Zysk ze sprzedaży + Baza + Stały bonus
    }
    else if (stock.assetType === 'Accounting') {
        // Zysk z prowizji (stock.quarterlyEarnings) był już zbierany co tydzień w chargeAccountingFee()
        // Dodajemy do niego tylko bazowy dochód
        quarterlyEarnings = stock.quarterlyEarnings + baseQuarterlyIncome;
        
        // WAŻNE: Resetujemy licznik zysków na następny kwartał
        stock.quarterlyEarnings = 0; 
    }
    // Koszty stałe z inwestycji: w modelu przychodów są już w EBITDA.
    if (stock.fixedExpenses && !quarterModel) {
        quarterlyEarnings -= stock.fixedExpenses;
    }
    return { quarterlyEarnings, quarterModel, nonCashCosts };
}

function processFinancialReports() {
    console.log("[RAPORTY KWARTALNE] Rozpoczęto przetwarzanie raportów finansowych...");

    // Zliczanie technologii (bez zmian)
    let totalUnlockedTechs = 0;
    stocks.forEach(s => {
        if (s.research && s.research.unlockedTechs) {
            totalUnlockedTechs += s.research.unlockedTechs.length;
        }
    });

    for (let i = stocks.length - 1; i >= 0; i--) {
        const stock = stocks[i];

        if (stock.assetType === 'Startup' || stock.isBankrupt) continue;

        const marketCap = stock.price * stock.totalShares;

        const { quarterlyEarnings, quarterModel, nonCashCosts } = computeQuarterOperatingResult(stock, marketCap, totalUnlockedTechs);

        // --- Wynik raportowany a przepływy gotówki ---
        // quarterlyEarnings to wynik operacyjny symulowany przez raport: wpływa na gotówkę teraz.
        // Koszty R&D, wynik kontraktów budowlanych, dochody z nieruchomości i koszty inwestycji
        // zostały rozliczone w gotówce i bilansie w chwili zdarzenia — raport tylko je pokazuje
        // i nie "wypłaca" ich drugi raz. Ponowny raport nie zobaczy tych samych pozycji.
        const operatingCashResult = quarterlyEarnings;
        const recognizedResearchExpense = recognizeResearchExpenses(stock);
        const periodResults = takePeriodResults(stock);
        const constructionResult = periodResults.constructionRevenue - periodResults.constructionCosts;
        const reportedQuarterlyEarnings = operatingCashResult - recognizedResearchExpense + periodResults.total;
        // N3: spółka-oszust publikuje zysk wyższy od prawdziwego (gotówka płynie z prawdziwego).
        const fraudEarnings = typeof getFraudInflation === 'function' ? getFraudInflation(stock, quarterModel, reportedQuarterlyEarnings) : 0;
        const fakeEarnings = fraudEarnings + (stock.shadyActs && !stock.assetType ? getShadyEarnings(stock, reportedQuarterlyEarnings) : 0); // 0.19.1a A12: + szara strefa (poza bilansem, księgowane są tylko oszustwa N3)
        const publishedEarnings = reportedQuarterlyEarnings + fakeEarnings;

        stock.quarterlyEarnings = publishedEarnings;
        stock.lastReportBreakdown = {
            reportedAt: Date.now(),
            operating: operatingCashResult,
            researchExpense: recognizedResearchExpense,
            constructionRevenue: periodResults.constructionRevenue,
            constructionCosts: periodResults.constructionCosts,
            propertyIncome: periodResults.propertyIncome,
            investmentExpense: periodResults.investmentExpense,
            otherIncome: periodResults.otherIncome,
            total: publishedEarnings
        };

        // Gotówka: zysk netto + amortyzacja (koszt niegotówkowy). Aktywa i kapitał: zysk netto.
        // 0.14.2 P10: strata większa niż gotówka (np. KFX startuje z gotówką 0) — kredyt przed obciążeniem, nie po nim.
        const preBorrowed = !stock.assetType && operatingCashResult + nonCashCosts < 0 ? ensureCompanyCash(stock, -(operatingCashResult + nonCashCosts), 'Kredyt na płynność po stracie') : 0;
        adjustCompanyCash(stock, operatingCashResult + nonCashCosts);
        adjustBalanceSheet(stock, { assets: operatingCashResult, retainedEarnings: operatingCashResult });
        // 0.15.5 B5: REIT wypłaca ≥ 80% zysku od razu po raporcie — zanim gotówka trafi na budowę czy spłatę długu.
        if (stock.assetType === 'REIT' && stock.reit && typeof processReitDividend === 'function') processReitDividend(stock);

        // Fundamenty kwartału (EPS z wyniku raportowanego: z R&D i kontraktami).
        const accounting = typeof recordAccountingQuarter === 'function' && quarterModel ? recordAccountingQuarter(stock, quarterModel, reportedQuarterlyEarnings, fraudEarnings) : null;
        const earningsSurprise = recordQuarterFundamentals(stock, {
            revenue: (quarterModel ? quarterModel.revenue : 0) + periodResults.constructionRevenue,
            ebitda: (quarterModel ? quarterModel.ebitda : reportedQuarterlyEarnings) + fakeEarnings,
            netIncome: publishedEarnings,
            depreciation: quarterModel?.depreciation, interest: quarterModel?.interest, tax: quarterModel?.tax, labor: quarterModel?.labor,
            ocf: accounting ? accounting.ocf : reportedQuarterlyEarnings + nonCashCosts,
            receivables: accounting?.receivables
        });
        if (quarterModel) {
            stock.lastReportBreakdown.revenue = quarterModel.revenue;
            stock.lastReportBreakdown.ebitda = quarterModel.ebitda;
            stock.lastReportBreakdown.depreciation = quarterModel.depreciation;
            stock.lastReportBreakdown.interest = quarterModel.interest;
            stock.lastReportBreakdown.tax = quarterModel.tax;
            stock.lastReportBreakdown.subsidy = quarterModel.subsidy;
            updateHealthFromProfitability(stock, quarterModel);
        }

        // Wynik kontraktów wpływa na ocenę kondycji spółki (ograniczony wpływ).
        if (constructionResult !== 0) {
            const scale = Math.max(50000, Math.abs(marketCap) * 0.02);
            const change = Math.max(-0.5, Math.min(0.5, constructionResult / scale));
            stock.financialHealth = Math.min(5, (Number(stock.financialHealth) || 0) + change);
        }

        // Transfer zysku do spółki-matki (0.14 T6: 30–70%, domyślnie 50%) — tylko z dodatniego wyniku i w granicach gotówki.
        transferSubsidiaryProfit(stock, reportedQuarterlyEarnings);

        // Finansowanie: decyzje na podstawie pełnego wyniku (z R&D i kontraktami).
        if (reportedQuarterlyEarnings < 0 && stock.assetType !== 'Holding' && !stock.isBankStock) {
            // Firma ze stratą zaciąga mały dług, aby zachować płynność (gotówka i dług rosną razem).
            const debtIncrease = Math.abs(reportedQuarterlyEarnings) * getRandomInRange(0.1, 0.4) - preBorrowed; // P10: kredyt sprzed obciążenia się wlicza
            if (debtIncrease > 0) borrowForCompany(stock, debtIncrease, 'Kredyt na płynność po stracie');
        } else if (reportedQuarterlyEarnings > 0 && stock.balanceSheet.liabilities > 0 && stock.cash > 0) {
            // Firma z zyskiem spłaca część długu.
            const debtRepayment = Math.min(stock.cash * 0.5, reportedQuarterlyEarnings * getRandomInRange(0.1, 0.3));
            repayCompanyDebt(stock, Math.min(debtRepayment, stock.balanceSheet.liabilities));
        }
        // P3: kredyt na płynność pokrywa tylko część straty — gdy gotówka i tak spadła poniżej zera, bank dokredytowuje
        // do zera z małym buforem (dług rośnie, kapitał bez zmian; o upadłości decyduje kapitał poniżej).
        coverNegativeCash(stock, reportedQuarterlyEarnings);

        // Logika bankructwa (bez zmian)
        if (resolveQuarterlyBankruptcy(stock)) continue;

        // Emisja obligacji ratunkowych (bez zmian)
        const canIssueRescue = stock.financialHealth <= -3 &&
                               stock.balanceSheet.liabilities > stock.balanceSheet.assets * 0.6 &&
                               !stock.assetType && !stock.isBankStock &&
                               (!stock.rescueActionCooldown || Date.now() > stock.rescueActionCooldown) &&
                               Math.random() < 0.25;
        if (canIssueRescue) {
            issueRescueBond(stock);
        }

        // Reakcja rynku na raport: niespodzianka EPS względem oczekiwań (nie progi kondycji).
        reactToEarningsSurprise(stock, earningsSurprise, publishedEarnings);

        // Dywidenda: zarząd może zmienić strategię, potem ogłasza wypłatę z zysku kwartału.
        reviewDividendPolicy(stock);
        declareQuarterDividend(stock, publishedEarnings); // oszust wypłaca dywidendę z „zysku na papierze”
        updateDividendStreak(stock); // seria wypłat i status arystokraty (dividends.js)

        // Aktualizacja zmienności (bez zmian)
        updateVolatilityAfterReport(stock);

        payCityTaxFromEarnings(stock);

    } // Koniec pętli for

    // Wartość godziwa po raportach (nowa faza cyklu i stopy mogły zmienić wyceny).
    stocks.forEach(stock => {
        if (!stock.isBankrupt && stock.fundamentals) updateFundamentalRatios(stock);
    });
    migrateValuationOutliers(); // 0.14.2 P9: rewizja zaraz po nowej wartości godziwej (bez kwartału „okna”)
    if (typeof processMarketStarsQuarterly === 'function') processMarketStarsQuarterly(); // 0.15 H1b: rotacja sztafety jednorożców i gasnących gwiazd

    displayStocks(getCurrentInputValues());
    displayPortfolio();
    console.log("[RAPORTY KWARTALNE] Przetwarzanie zakończone.");
    checkCompanyCounterActions();
}

function weightedRandomChoice(scoredItems) {
    if (!scoredItems || scoredItems.length === 0) return null;
    const totalScore = scoredItems.reduce((sum, item) => sum + item.score, 0);
    let r = Math.random() * totalScore;
    for (const item of scoredItems) {
        r -= item.score;
        if (r <= 0) return item.stock;
    }
    return scoredItems[scoredItems.length - 1].stock;
}

function selectUnicornCandidate(currentQ) {
    const eligible = stocks.filter(s => {
        if (s.assetType || s.isBankStock || s.isBankrupt || s.tradeHalted || s.price <= 1.0) return false;
        if (s.marketStar) return false;
        if (getCapitalizationShare(s) > DOMINANCE_UNICORN_MAX_SHARE) return false; // 0.15.4 P6: gigant nie zostaje Jednorożcem
        if (s.lastMarketStarQuarter && (currentQ - s.lastMarketStarQuarter) < MARKET_STAR_CONFIG.cooldownQuarters) return false;
        if ((Number(s.financialHealth) || 0) < 0) return false;
        if (s.fundamentals && (Number(s.fundamentals.netProfit) || 0) <= 0 && (Number(s.fundamentals.epsTtm) || 0) <= 0) return false; // jednorożcem nie może być spółka trwale generująca stratę (jak mock LOSS)
        return true;
    });
    if (eligible.length === 0) return null;

    const scored = eligible.map(s => {
        let score = 10;
        const mainSec = typeof getMainSector === 'function' ? getMainSector(s) : (s.sector?.[0] || '');
        if (['Technologia', 'Gaming', 'Medycyna', 'Finanse', 'Obronność'].includes(mainSec)) score += 25;
        const traits = (s.ceo?.traits || []).map(t => t.id);
        if (traits.includes('wizjoner')) score += 20;
        if (traits.includes('rekin')) score += 15;
        if (traits.includes('wyjadacz')) score += 10;
        if (s.isSubsidiaryOf) score += 10;
        if ((s.research?.unlockedTechs?.length || 0) > 0) score += 15;
        return { stock: s, score: Math.max(1, score) };
    });

    return weightedRandomChoice(scored);
}

function selectFadingStarCandidate(currentQ) {
    const eligible = stocks.filter(s => {
        if (s.assetType || s.isBankStock || s.isBankrupt || s.tradeHalted || s.isStateOwned) return false;
        if (s.marketStar) return false;
        if (s.lastMarketStarQuarter && (currentQ - s.lastMarketStarQuarter) < MARKET_STAR_CONFIG.cooldownQuarters) return false;
        if (s.fundamentals && s.fundamentals.lossAnchor) return false; // spółka z kotwicą straty ma własny dedykowany model
        return true;
    });
    if (eligible.length === 0) return null;

    // Preferencja dla spółek o większej kapitalizacji (ugruntowani liderzy tracący impet)
    const sortedByCap = [...eligible].sort((a, b) => (b.price * (b.totalShares || 1)) - (a.price * (a.totalShares || 1)));
    const pool = sortedByCap.slice(0, Math.max(5, Math.floor(sortedByCap.length * 0.6)));

    const scored = pool.map(s => {
        let score = 10;
        const mainSec = typeof getMainSector === 'function' ? getMainSector(s) : (s.sector?.[0] || '');
        if (['Przemysł', 'Chemia', 'Żywność', 'Media', 'Budowlany'].includes(mainSec)) score += 20;
        const traits = (s.ceo?.traits || []).map(t => t.id);
        if (traits.includes('biurowy_dron')) score += 20;
        if (traits.includes('rozrzutny')) score += 15;
        if (traits.includes('nieudacznik')) score += 25;
        if (traits.includes('tyran')) score += 10;
        if ((Number(s.financialHealth) || 0) <= 0) score += 15;
        return { stock: s, score: Math.max(1, score) };
    });

    return weightedRandomChoice(scored);
}

function processMarketStarsQuarterly() {
    const currentQ = typeof macro === 'object' && macro ? (Number(macro.quarter) || 0) : 0;
    if (currentQ < MARKET_STAR_CONFIG.minQuarter) return;

    // 1. Aktualizacja trwających ról i wygasanie
    for (const stock of stocks) {
        if (!stock.marketStar) continue;
        stock.marketStar.quartersLeft = (Number(stock.marketStar.quartersLeft) || 1) - 1;
        if (stock.marketStar.quartersLeft <= 0 || stock.isBankrupt) {
            const role = stock.marketStar.type;
            const duration = stock.marketStar.durationQuarters || 6;
            if (role === MARKET_STAR_TYPES.UNICORN && !stock.isBankrupt) {
                logEvent(`✨ ${stock.name} (${stock.symbol}) kończy ${duration}-kwartalny cykl hiper-wzrostu jako Jednorożec. Spółka wchodzi w fazę stabilizacji.`, 'market');
            } else if (role === MARKET_STAR_TYPES.FADING_STAR && !stock.isBankrupt) {
                logEvent(`📉 ${stock.name} (${stock.symbol}) kończy fazę głębokiego schyłku. Wycena spółki ustabilizowała się na nowym poziomie.`, 'market');
            }
            if (typeof marketStarsState === 'object' && marketStarsState) {
                marketStarsState.history = marketStarsState.history || [];
                marketStarsState.history.push({
                    symbol: stock.symbol,
                    name: stock.name,
                    type: role,
                    startQuarter: stock.marketStar.startQuarter,
                    endQuarter: currentQ
                });
            }
            stock.lastMarketStarQuarter = currentQ;
            delete stock.marketStar;
        }
    }

    // 2. Uzupełnianie sztafety do 1–2 aktywnych każdego typu
    const activeUnicorns = stocks.filter(s => s.marketStar?.type === MARKET_STAR_TYPES.UNICORN && !s.isBankrupt);
    const activeFading = stocks.filter(s => s.marketStar?.type === MARKET_STAR_TYPES.FADING_STAR && !s.isBankrupt);

    const targetUnicornCount = (activeUnicorns.length === 0) ? 1 : (activeUnicorns.length === 1 && Math.random() < 0.35) ? 2 : 1;
    if (activeUnicorns.length < targetUnicornCount) {
        const candidate = selectUnicornCandidate(currentQ);
        if (candidate) {
            const duration = getRandomIntInRange(MARKET_STAR_CONFIG.minDuration, MARKET_STAR_CONFIG.maxDuration);
            candidate.marketStar = {
                type: MARKET_STAR_TYPES.UNICORN,
                startQuarter: currentQ,
                durationQuarters: duration,
                quartersLeft: duration,
                anchorPrice: candidate.price,
                peakPrice: candidate.price,
                profitTakingTicksLeft: 0,
                correctionCooldown: 30,
                totalCycles: 0
            };
            logEvent(`🦄 [Nowy Jednorożec] ${candidate.name} (${candidate.symbol}) wkracza w fazę hiper-ekspansji rynkowej! Kurs i przychody zyskują silne wsparcie.`, 'market');
        }
    }

    const targetFadingCount = (activeFading.length === 0) ? 1 : (activeFading.length === 1 && Math.random() < 0.35) ? 2 : 1;
    if (activeFading.length < targetFadingCount) {
        const candidate = selectFadingStarCandidate(currentQ);
        if (candidate) {
            const duration = getRandomIntInRange(MARKET_STAR_CONFIG.minDuration, MARKET_STAR_CONFIG.maxDuration);
            candidate.marketStar = {
                type: MARKET_STAR_TYPES.FADING_STAR,
                startQuarter: currentQ,
                durationQuarters: duration,
                quartersLeft: duration,
                anchorPrice: candidate.price,
                troughPrice: candidate.price,
                bounceTicksLeft: 0,
                correctionCooldown: 30,
                totalCycles: 0
            };
            console.log(`[Gasnąca Gwiazda] ${candidate.name} (${candidate.symbol}) wkracza w fazę schyłkową.`); // bez komunikatu w grze — gracz ma to zobaczyć w danych
        }
    }
}

function processReitDividend(stock) {
    if (stock.sharesHeld === 0) return;

    // Logika wzrostu dywidendy dla REIT
    const roll = Math.random();
    if (roll > 0.81) { // 19% szans na wzrost
        stock.dividendPerShare += getRandomInRange(0.05, 0.5);
    } // w 81% przypadków zostaje bez zmian

    payDividendToShareholders(stock, stock.dividendPerShare);
}

/** Wypłata ceny za akcję wszystkim posiadaczom spółki-celu przejęcia (gracz, boty, holdingi, banki, ETF-y, fundusze, konto prywatne, pakiety spółek). 0.16.12 D3: wspólne dla przejęć krajowych i przejęć krajowego celu przez spółkę zagraniczną. */
function settleTargetHolders(target, pricePerShare, initiator = null) {
    // Gracz
    if (playerPortfolio[target.symbol]) {
        const holding = playerPortfolio[target.symbol];
        const grossGain = holding.shares * pricePerShare;
        playerCash += grossGain; // TODO: Obliczyć podatek
        logEvent(`💰 Otrzymujesz ${formatZl(grossGain, 2)} za akcje ${target.name} w ramach przejęcia.`, 'success');
    }
    // AI
    aiCompetitors.forEach(ai => {
        if (ai.portfolio[target.symbol]) {
            ai.cash += ai.portfolio[target.symbol].shares * pricePerShare;
        }
    });
    // Holdingi i Banki
    stocks.filter(s => s.assetType === 'Holding' && s.holdingPortfolio[target.symbol]).forEach(h => h.cash += (h.holdingPortfolio[target.symbol].quantity * pricePerShare));
    commercialBanks.filter(b => b.stockPortfolio[target.symbol]).forEach(b => b.cash += (b.stockPortfolio[target.symbol].shares * pricePerShare));
    settleEtfHoldings(target.symbol, pricePerShare); // pakiety ETF-ów (etf.js)
    // Fundusze botów, konto prywatne gracza i inne spółki z pakietami
    for (const manager of corporation?.managers || []) {
        const held = manager.fund?.portfolio?.[target.symbol]?.shares || 0;
        if (held > 0) { manager.fund.cash += held * pricePerShare; delete manager.fund.portfolio[target.symbol]; }
    }
    const walletHeld = playerWallet?.portfolio?.[target.symbol]?.shares || 0;
    if (walletHeld > 0) { playerWallet.cash += walletHeld * pricePerShare; delete playerWallet.portfolio[target.symbol]; }
    for (const owner of stocks) {
        const stake = owner !== initiator ? owner.equityStakes?.[target.symbol] || 0 : 0;
        if (stake > 0) adjustCompanyCash(owner, stake * pricePerShare);
        if (owner.equityStakes?.[target.symbol]) delete owner.equityStakes[target.symbol];
    }
}

function resolveMerger(stock1, stock2, process) {
    console.log(`[M&A Resolve] Finalizowanie procesu ${process.type} dla ${stock1.symbol} i ${stock2.symbol}...`);

    const initiator = stock1.symbol === process.initiatorSymbol ? stock1 : stock2;
    const target = stock1.symbol === process.initiatorSymbol ? stock2 : stock1;
    let successMessage = "";

    // Koszt "Zatrutej Pigułki" (bez zmian)
    let defenseCost = 0;
    if (process.defenseActive === 'poisonPill') {
        defenseCost = (target.price * target.totalShares) * 0.20;
        logEvent(`💊 ${initiator.name} musi zapłacić ${formatZl(defenseCost, 0)} za "odtrucie pigułki" w ${target.name}!`, 'review');
        process.costs += defenseCost;
    }
    
    const totalCost = process.offerDetails.totalCost + process.costs; // Całkowity koszt = oferta + koszty procesu + koszty obrony

    // --- Logika dla różnych typów ---
    switch (process.type) {
        case 'przejęcie':
        case 'influenceTakeover':
            
            // ===>>> NOWA LOGIKA FINANSOWANIA <<<===
            if (process.financing === 'cash') {
                // 1. Finansowanie Gotówką
                if (initiator.cash < totalCost) {
                    cancelMerger(initiator, "Brak wystarczających środków na finalizację przejęcia (koszty dodatkowe).");
                    cancelMerger(target, "Inicjator nie pokrył kosztów przejęcia.");
                    return;
                }
                initiator.cash -= totalCost;
                if (initiator.balanceSheet) initiator.balanceSheet.assets -= totalCost; // 0.15.1 M6: zapłata to wydatek gotówki
                logEvent(`💸 ${initiator.name} wydaje łącznie ${formatZl(totalCost, 0)} (z gotówki) na przejęcie ${target.name}.`, 'company');
            
            } else if (process.financing === 'lbo') {
                // 2. Finansowanie Długiem (LBO)
                const lenderBank = findBestLenderBank(initiator, totalCost);
                if (!lenderBank) {
                    cancelMerger(initiator, "Nie udało się zabezpieczyć finansowania LBO. Banki odrzuciły wniosek.");
                    cancelMerger(target, "Inicjatorowi nie udało się pozyskać finansowania LBO.");
                    return;
                }
                
                // Bank płaci (traci gotówkę), Inicjator zyskuje dług
                lenderBank.cash -= totalCost;
                if (initiator.balanceSheet) {
                    initiator.balanceSheet.liabilities += totalCost; // Dług dopisany do bilansu!
                }
                // Dodaj kredyt do portfela banku (śledzenie)
                if (!lenderBank.loanPortfolio[initiator.symbol]) lenderBank.loanPortfolio[initiator.symbol] = 0;
                lenderBank.loanPortfolio[initiator.symbol] += totalCost;
                
                logEvent(`🏦 ${initiator.name} finansuje przejęcie ${target.name} poprzez LBO (dług) w ${lenderBank.name} na kwotę ${formatZl(totalCost, 0)}!`, 'company');
            
            } else {
                console.error(`[M&A Resolve] Nieznany typ finansowania: ${process.financing}`);
                cancelMerger(initiator, "Błąd metody finansowania.");
                cancelMerger(target, "Błąd metody finansowania.");
                return;
            }
            // ===>>> KONIEC NOWEJ LOGIKI FINANSOWANIA <<<===


            // 3. Wypłata dla akcjonariuszy spółki-celu (0.16.12 D3: wspólna funkcja settleTargetHolders)
            const pricePerShare = process.offerDetails.buyoutPricePerShare;
            if (typeof noteTakeoverAchievements === 'function') noteTakeoverAchievements(process, target, pricePerShare); // 0.15.1 M7
            settleTargetHolders(target, pricePerShare, initiator);
            transferSpecialBonuses(target, initiator); // bonusy projektów specjalnych (projects.js)
            target.absorbedBy = initiator.symbol; // pakiety celu przechodzą na przejmującego

            // 4. Przeniesienie aktywów i pasywów (0.15.1 M6): wartość firmy = cena − aktywa netto celu;
            // kapitał przejmującego maleje tylko o koszty procesu (zysk zatrzymany celu nie jest dopisywany).
            if (initiator.balanceSheet && target.balanceSheet) {
                bookAcquisition(initiator, target, process.offerDetails.totalCost, process.costs || 0);
                initiator.cash += target.cash;
            }

            // 5. Obsługa CEO (Złoty Spadochron) (bez zmian)
            if (target.ceo?.traits?.some(t => t.id === 'goldenParachute')) {
                const parachuteCost = (target.price * target.totalShares) * 0.02; 
                if (initiator.cash >= parachuteCost) {
                    initiator.cash -= parachuteCost;
                    logEvent(`[CEO] Prezes ${target.name} odpala złoty spadochron! Koszt dla ${initiator.name}: ${formatZl(parachuteCost, 0)}.`, 'company');
                }
            }

            // 6. Aktualizacja spółki-matki (bez zmian)
            initiator.financialHealth = Math.max(-5, Math.min(5, ((initiator.financialHealth + target.financialHealth) / 2) + 0.5));
            (initiator.absorbedCompanies = initiator.absorbedCompanies || []).push({ symbol: target.symbol, name: target.name, date: Date.now() }); // 0.14.2 P3: wchłonięta, nie córka
            if (typeof mergeCityOffices === 'function') mergeCityOffices(initiator, target); // 0.19.2b G1a
            noteGenealogy('takeover', initiator, target, { note: `${formatZl(process.offerDetails.buyoutPricePerShare)} za akcję` });

            successMessage = `✅ Przejęcie zakończone! ${initiator.name} wchłonął ${target.name}.`;
            break;

        case 'fuzja':
            const initiatorValue = initiator.price * initiator.totalShares;
            const targetValue = target.price * target.totalShares;
            const totalNewValue = initiatorValue + targetValue;
            const exchangeRatio = (targetValue / totalNewValue) / target.totalShares; 
            const newSharesForTargetHolders = target.totalShares * exchangeRatio;
            const initiatorRatio = (initiatorValue / totalNewValue) / initiator.totalShares;
            const newSharesForInitiatorHolders = initiator.totalShares * initiatorRatio;
            const newTotalShares = newSharesForTargetHolders + newSharesForInitiatorHolders;

            const playerTargetShares = playerPortfolio[target.symbol]?.shares || 0;
            const playerInitiatorShares = playerPortfolio[initiator.symbol]?.shares || 0;
            const totalNewSharesForPlayer = (playerTargetShares * exchangeRatio) + (playerInitiatorShares * initiatorRatio);
            if (playerTargetShares > 0) delete playerPortfolio[target.symbol]; // wymiana opisana niżej w dzienniku (fuzja)
            if (totalNewSharesForPlayer > 0) {
                 playerPortfolio[initiator.symbol] = { shares: totalNewSharesForPlayer, avgPrice: totalNewValue / newTotalShares, assetType: 'stock' };
                 logEvent(`🔄 Twoje akcje ${target.symbol} i ${initiator.symbol} zostały wymienione na ${formatNumberPl(totalNewSharesForPlayer, 0)} akcji nowej spółki.`, 'review');
            }

            [...aiCompetitors, ...stocks.filter(s=>s.assetType==='Holding'), ...commercialBanks].forEach(entity => {
                const portfolio = entity.portfolio || entity.holdingPortfolio || entity.stockPortfolio;
                if (!portfolio) return;
                const targetShares = portfolio[target.symbol]?.shares || portfolio[target.symbol]?.quantity || 0;
                const initiatorShares = portfolio[initiator.symbol]?.shares || portfolio[initiator.symbol]?.quantity || 0;
                const totalNewShares = (targetShares * exchangeRatio) + (initiatorShares * initiatorRatio);
                if (targetShares > 0) delete portfolio[target.symbol];
                if (totalNewShares > 0) {
                    if(entity.portfolio) {
                         portfolio[initiator.symbol] = { shares: totalNewShares, avgPrice: totalNewValue / newTotalShares };
                    } else { 
                         portfolio[initiator.symbol] = { quantity: totalNewShares, purchasePrice: totalNewValue / newTotalShares };
                    }
                }
            });

            transferSpecialBonuses(target, initiator);
            if (typeof mergeCityOffices === 'function') mergeCityOffices(initiator, target); // 0.19.2b G1a
            target.absorbedBy = initiator.symbol;
            initiator.name = `${initiator.name.split(' ')[0]}-${target.name.split(' ')[0]} Group`;
            initiator.totalShares = newTotalShares;
            initiator.maxShares = newTotalShares * 1.5;
            initiator.price = totalNewValue / newTotalShares;
            if (initiator.balanceSheet && target.balanceSheet) {
                initiator.balanceSheet.assets += target.balanceSheet.assets;
                initiator.balanceSheet.liabilities += target.balanceSheet.liabilities;
                initiator.balanceSheet.retainedEarnings += target.balanceSheet.retainedEarnings;
                initiator.cash += target.cash;
            }
            ensureCompanyCash(initiator, process.costs, 'Kredyt na koszty fuzji'); // 0.14.2 P10: kredyt przed zapłatą
            initiator.cash -= process.costs;
            coverNegativeCash(initiator); // koszty fuzji ponad gotówkę — kredyt ratunkowy od razu (kandydat na PROL −30 231 z A1)
            initiator.financialHealth = Math.max(-5, Math.min(5, ((initiator.financialHealth + target.financialHealth) / 2) + 1.0));
            (initiator.absorbedCompanies = initiator.absorbedCompanies || []).push({ symbol: target.symbol, name: target.name, date: Date.now() }); // 0.14.2 P3: wchłonięta, nie córka

            if (target.ceo && target.financialHealth > initiator.financialHealth) {
                initiator.ceo = target.ceo;
            } 

            noteGenealogy('merger', initiator, target);
            successMessage = `✅ Fuzja zakończona! Powstaje ${initiator.name}.`;
            break;

        default:
            console.warn(`[M&A Resolve] Nieznany typ procesu: ${process.type}`);
            cancelMerger(stock1, "Nieobsługiwany typ procesu.");
            cancelMerger(stock2, "Nieobsługiwany typ procesu.");
            return;
    }

    // --- Finalizacja (bez zmian) ---
    removeStockFromGame(target.symbol);
    initiator.mergerProcess = null;
    initiator.mergerPartnerVisible = false;

    logEvent(successMessage, 'success');
    showToast(successMessage, 'success', 7000);

    displayStocks(getCurrentInputValues());
    displayPortfolio();
}

/**
 * Anuluje proces fuzji lub przejęcia.
 * @param {object} stock - Spółka, dla której anulujemy proces (druga zostanie znaleziona po partnerSymbol).
 * @param {string} reason - Powód anulowania.
 */
function cancelMerger(stock, reason) {
    if (!stock || !stock.mergerProcess) return;

    const partnerSymbol = stock.mergerProcess.partnerSymbol;
    const partnerStock = stocks.find(s => s.symbol === partnerSymbol);

    if (typeof onMergerArbitrageCancelled === 'function') onMergerArbitrageCancelled(stock); // 0.15.1 M1: kurs celu wraca
    logEvent(`❌ Proces M&A między ${stock.symbol} a ${partnerSymbol} został anulowany. Powód: ${reason}`, 'review');
    showToast(`Fuzja/Przejęcie ${stock.symbol}-${partnerSymbol} anulowane!`, 'error');

    // Resetuj stan w obu spółkach
    stock.mergerProcess = null;
    stock.mergerPartnerVisible = false;
    stock.isBeingMerged = false;
    stock.canBeTraded = true;

    if (partnerStock) {
        partnerStock.mergerProcess = null;
        partnerStock.mergerPartnerVisible = false;
        partnerStock.isBeingMerged = false;
        partnerStock.canBeTraded = true;
    }

    // Nałóż karę za nieudany proces (lekki spadek kondycji)
    stock.financialHealth -= 0.3;
    if (partnerStock) {
        partnerStock.financialHealth -= 0.3;
    }

    // Odśwież UI
    displayStocks(getCurrentInputValues());
}

// --- Startupy ---
function updateStartups(deltaTime) {
    const now = Date.now();
    for (let i = stocks.length - 1; i >= 0; i--) {
        const startup = stocks[i];
        if (startup.assetType !== 'Startup') continue;

        // Używamy instrukcji switch, aby zarządzać etapami życia start-upu
        switch (startup.stage) {
            case 'funding':
                // Etap zbierania funduszy (pasywne finansowanie wciąż działa)
                if (startup.currentFunding < startup.fundingGoal) {
                    // Drobni inwestorzy z zewnątrz: średnio ok. 0,1% celu na sekundę gry (~15 min do zebrania bez funduszu i botów).
                    let donation = 0;
                    const roll = Math.random();
                    if (roll < 0.02) { donation = startup.fundingGoal * getRandomInRange(0.01, 0.03); }
                    else if (roll < 0.30) { donation = startup.fundingGoal * getRandomInRange(0.001, 0.004); }
                    if (donation > 0) {
                        const before = startup.currentFunding;
                        startup.currentFunding = Math.min(startup.fundingGoal, startup.currentFunding + donation);
                        startup.unclaimedFunding = (Number(startup.unclaimedFunding) || 0) + (startup.currentFunding - before); // 0.14.1 R0: drobni inwestorzy bez roszczeń (wolny obrót po debiucie)
                    }
                }

                // Jeśli cel został osiągnięty, przechodzimy do etapu 'overfunding'
                if (startup.currentFunding >= startup.fundingGoal) {
                    startup.stage = 'overfunding';
                    startup.overfundingTimeLeft = 120000; // Ustawiamy timer na 2 minuty
                    logEvent(`[START-UP] ${startup.name} osiągnął cel finansowy! Rozpoczyna się 2-minutowy okres na dodatkowe inwestycje bonusowe.`, 'review');
                }
                break; // T0: inkubator rysuje część UI pętli (raz na wywołanie), nie każdy tik

            case 'overfunding':
                // Etap "dopłacania" po osiągnięciu celu
                startup.overfundingTimeLeft -= deltaTime; // Odliczamy czas
                
                if (startup.overfundingTimeLeft <= 0) {
                    // Jeśli czas minął, przechodzimy do etapu rozwoju
                    startup.stage = 'development';
                    logEvent(`[START-UP] Okres dodatkowych inwestycji dla ${startup.name} zakończył się...`, 'review');
                }
                break; // T0: inkubator rysuje część UI pętli (raz na wywołanie), nie każdy tik

            case 'development':
                // Wstrzymanie: niezapłacony koszt dodatkowy albo opóźnienie techniczne (prywatyzacja).
                if (startup.pendingExtraCost || (startup.developmentPausedUntil && Date.now() < startup.developmentPausedUntil)) break;
                if (startup.isPrivatized && !startup.complicationRolled && startup.developmentProgress > 50) {
                    startup.complicationRolled = true;
                    if (Math.random() < 0.35) { triggerPrivatizedStartupComplication(startup); break; }
                }
                // Etap rozwoju
                if (startup.developmentProgress < 100) {
                    const progressIncrease = (deltaTime / 1000) * 0.5 * (startup.operatorStartup ? OPERATOR_STARTUP_SLOWDOWN : 1); // operator rynku rozwija się wolno
                    startup.developmentProgress += progressIncrease;
                }

                // --- NOWY BLOK KODU DLA MINI-EVENTÓW ---
                // Sprawdź, czy gracz odblokował start-upy, czy to start-up gamingowy i czy wylosowano event
                if (isSkillUnlocked('startupInvestor') && startup.sector.includes('Gaming') && Math.random() < 0.005) {
                    triggerGamingStartupEvent(startup);
                }
                // --- KONIEC NOWEGO BLOKU ---

                if (startup.developmentProgress >= 100 && startup.stage === 'development') {
                    // NATYCHMIAST zmieniamy etap, aby ten blok kodu nie wykonał się ponownie
                    startup.stage = 'finalized'; 
                    startup.developmentProgress = 100;
                    finalizeStartup(startup); // Wywołujemy finał tylko RAZ
                }
                break;
            
            case 'financial_complications':
                startup.rescueTimeLeft -= deltaTime;

                // Logika wkładu AI (mała szansa w każdym cyklu)
                if (Math.random() < 0.02) {
                    const contributingAI = aiCompetitors.find(ai => ai.portfolio[startup.symbol] && Math.random() < 0.5);
                    if (contributingAI) {
                        const amount = Math.min(contributingAI.cash * 0.1, startup.rescueGoal - startup.rescueCurrent);
                        if (amount > 100) {
                            contributingAI.cash -= amount;
                            startup.rescueCurrent += amount;
                            const aiHolding = contributingAI.portfolio[startup.symbol];
                            aiHolding.investedAmount = (Number(aiHolding.investedAmount) || 0) + amount; // ratunek = inwestycja
                            logEvent(`[START-UP] ${contributingAI.name} dofinansowuje ${startup.name} kwotą ${formatZl(amount, 2)}!`);
                        }
                    }
                }

                if (checkStartupRescue(startup)) break; // zebrano kwotę ratunkową (także przez boty) → debiut
                if (startup.rescueTimeLeft <= 0 && startup.rescueCurrent < startup.rescueGoal) {
                    // Czas minął, a cel nie został osiągnięty -> KRYTYCZNA PORAŻKA
                    showToast(`Nie udało się uratować ${startup.name}! Firma upada.`, 'error', 5000);
                    logEvent(`[START-UP] 🔥 ${startup.name} nie zebrał na czas środków na ratunek.`, 'review');
                    removeStartup(startup, 0.05, 0.15); // Zwrot 5-15%
                }
                break;
        }

    }
}

function initializeResearchForStock(stock, options = {}) {
    if (!stock || stock.isBankrupt) return false;

    // Nie resetujemy już istniejącego systemu.
    if (stock.research && typeof stock.research === 'object') {
        return false;
    }

    const excludedTypes = [
        'Startup',
        'REIT',
        'ResearchInstitute'
    ];

    if (excludedTypes.includes(stock.assetType)) {
        stock.research = null;
        stock.researchUnlocks = null;
        return false;
    }

    // Banki nadal korzystają z własnego systemu inwestycji.
    if (stock.isBankStock) {
        const investmentIds = Object.keys(bankInvestments);

        if (investmentIds.length === 0) {
            stock.research = null;
            return false;
        }

        const firstId = getRandomElement(investmentIds);
        const investment = bankInvestments[firstId];
        const bank = commercialBanks.find(
            item => item.id === stock.bankData?.id
        );

        const cost = Number(investment.initialCashCost ?? 0);
        const requiredProgress = Number(investment.baseCost);

        if (
            !Number.isFinite(cost) ||
            cost < 0 ||
            !Number.isFinite(requiredProgress) ||
            requiredProgress <= 0
        ) {
            return false;
        }

        stock.research = {
            isInvestment: true,
            isResearching: false,
            currentInvestmentId: firstId,
            progress: 0,
            requiredProgress,
            completedInvestments: Object.fromEntries(
                investmentIds.map(id => [id, 0])
            ),
            investmentPaused: false,
            ledger: [],
            pendingQuarterlyExpense: 0
        };

        if (
            bank &&
            Number.isFinite(Number(bank.cash)) &&
            Number(bank.cash) >= cost
        ) {
            bank.cash = Number(bank.cash) - cost;
            stock.research.isResearching = true;

            logEvent(
                `${getBankLabel(stock)} rozpoczyna inwestycję ` +
                `„${investment.name}” za ${formatZl(cost, 2)}.`,
                'company'
            );
        } else {
            stock.research.investmentPaused = true;

            logEvent(
                `${getBankLabel(stock)} oczekuje na środki na inwestycję ` +
                `„${investment.name}”.`,
                'company'
            );
        }

        return true;
    }

    if (!Array.isArray(stock.sector)) return false;

    const specializations = [
        'wzmacnianie rozwoju',
        'wzmacnianie pozycji na rynku',
        'wzmacnianie ceny i zysków'
    ];

    const shouldResearch = typeof options.enabled === 'boolean'
        ? options.enabled
        : Math.random() > 0.10;

    const specialization = specializations.includes(options.specialization)
        ? options.specialization
        : getRandomElement(specializations);

    stock.research = {
        isInvestment: false,
        isResearching: false,
        specialization,
        researchSpeedMultiplier: 1,
        currentTech: null,
        progress: 0,
        unlockedTechs: [],
        researchPaused: false,
        choiceAvailableUntil: null,
        choiceRemainingGameMs: null,
        autoResearchEnabled: shouldResearch,
        autoRetryGameMs: null,
        ledger: [],
        pendingQuarterlyExpense: 0
    };

    const unlockDefaults = {
        canSeeSpecialization: false,
        canSeeResults: false,
        canFund: false,
        canInfluence: false,
        canInterfere: false
    };

    stock.researchUnlocks = {
        ...unlockDefaults,
        ...(stock.researchUnlocks || {})
    };

    if (!shouldResearch) return true;

    const available = getAvailableCompanyResearch(stock, true);

    if (available.length === 0) {
        stock.research.autoRetryGameMs = BASE_DELAYS.weekly;

        logEvent(
            `${stock.name}: R&D przygotowane, ale brak dostępnego ` +
            'badania, na które spółkę stać. Wybór zostanie ponowiony.',
            'company'
        );

        return true;
    }

    const isBuilder = stock.sector.includes('Budowlany');

    const preferred = isBuilder
        ? available.filter(
            id =>
                technologies[id].sector === 'Budowlany' &&
                technologies[id].constructionEffects
        )
        : [];

    const pool = preferred.length > 0 ? preferred : available;

    const firstId = (
        options.firstTechId &&
        available.includes(options.firstTechId)
    )
        ? options.firstTechId
        : getRandomElement(pool);

    const started = startCompanyResearch(stock, firstId);

    if (!started) {
        stock.research.autoRetryGameMs = BASE_DELAYS.weekly;
    }

    return true;
}

function buyStartupInsurance(symbol) {
    const holding = playerPortfolio[symbol];
    if (!holding || holding.assetType !== 'Startup') return;

    // Sprawdź warunki
    if (getSkillLevel('startupInvestor') < 4) {
        showToast("Musisz mieć 4 poziom 'Anioła Biznesu', aby wykupić ubezpieczenie.");
        return;
    }
    if (holding.isInsured) {
        showToast("Ta inwestycja jest już ubezpieczona.");
        return;
    }

    // Oblicz koszt ubezpieczenia (5% wartości inwestycji)
    // SCALONO: W Twojej wersji było `holding.shares * holding.avgPrice`, co nie ma sensu dla startupu.
    // Zmieniam na `holding.investedAmount`, co jest logiczne.
    const insuranceCost = holding.investedAmount * 0.05;

    if (playerCash < insuranceCost) {
        showToast(`Nie masz wystarczająco gotówki, aby wykupić ubezpieczenie! Potrzebujesz ${formatZl(insuranceCost, 2)}.`);
        return;
    }

    gameConfirm(`Czy na pewno chcesz wykupić ubezpieczenie dla inwestycji w ${symbol} za ${formatZl(insuranceCost, 2)}?`, () => {
        // Transakcja
        playerCash -= insuranceCost;
        holding.isInsured = true;

        logEvent(`🛡️ Wykupiono ubezpieczenie dla inwestycji w ${symbol} za ${formatZl(insuranceCost, 2)}.`, 'review');
        displayCash();
    });
}

/**
 * Uruchamia komplikację dla sprywatyzowanego start-upu, który w normalnych warunkach by upadł.
 * @param {object} startup Obiekt start-upu.
 */
function triggerPrivatizedStartupComplication(startup) {
    logEvent(`[Prywatyzacja] Wystąpiły nieprzewidziane problemy z projektem ${startup.name}...`, 'review');

    if (Math.random() < 0.5) {
        // Komplikacja: Dodatkowe koszty
        const extraCost = startup.fundingGoal * getRandomInRange(0.15, 0.30);
        startup.pendingExtraCost = extraCost;
        logEvent(`Projekt ${startup.name} wymaga dodatkowych ${formatZl(extraCost, 2)}! Prace zostały wstrzymane do czasu uregulowania płatności.`, 'review');
    } else {
        // Komplikacja: Opóźnienie
        const delaySeconds = getRandomIntInRange(45, 90);
        startup.developmentPausedUntil = Date.now() + (delaySeconds * 1000);
        logEvent(`Prace nad ${startup.name} zostały opóźnione o ${delaySeconds} sekund z powodu problemów technicznych.`, 'review');
    }
}

function generateNewStartup(preferredSector = null, exact = false) { // exact: sektor także spoza listy startupów (spin-off uczelni)
    let name;
    let sector = exact ? [preferredSector] : preferredSector && preferredSector !== 'Bankowość' ? startupSectors.find(x => x[0] === preferredSector) : null; // 0.16.9: debiut w miejsce przejętej spółki — ten sam sektor
    const sectorPool = typeof getStartupSectorPool === 'function' ? getStartupSectorPool(startupSectors) : startupSectors; // 0.19.1a A10: program sektora ministerstwa
    while (!sector || sector[0] === 'Bankowość') {
        sector = getRandomElement(sectorPool);
    } // Losuj ponownie, jeśli wylosowano Bankowość
    // 0.14.2 P4: nazwa i symbol dopiero po sektorze z rejestru i podsektorze (niżej).
    let symbol = null;


    let successChance = getRandomInRange(0.50, 0.75); // Bazowa szansa na sukces: 50-75%
    let isScam = false;
    let isWhiteCrow = false;
    let fundingGoal = Math.round(getRandomIntInRange(5000, 40000) * (1 + 0.5 * getCrowdingPressure()) / 500) * 500; // skala funduszu gracza (etap F2); D2: nasycony rynek = trudniejszy cel

    // --- LOGIKA SPECJALNYCH PRZYPADKÓW ---
    const specialRoll = Math.random();

    if (specialRoll < 0.02) { // 2% szans na "białego kruka"
        isWhiteCrow = true;
        successChance = 1;

        fundingGoal *= 1.3; // "Białe kruki" mają wyższe cele
    } else if (specialRoll < 0.12) { // 10% szans na oszustwo (przedział od 2% do 12%)
        isScam = true;
        successChance = 0;
    }

    // Specjalna zasada dla firm gamingowych - większe ryzyko
    if (sector.includes('Gaming') && !isWhiteCrow) {
        successChance *= 0.7; // Obniżamy szansę na sukces o 30%
    }

    const newStartup = {
        name: name,
        symbol: symbol,
        exchange: 'INCUBATOR',
        price: getRandomInRange(0.5, 2.5),
        totalShares: 100000, maxShares: 100000, sharesHeld: 0, priceHistory: [], // Zysk za ostatni kwartał (dla wskaźnika C/Z) candlestickHistory: [], priceAlerts: { buy: null, sell: null },
        lineHistory: [], playerTransactions: [], playerTransactions: [],
        sector: [...sector], // kopia (lista startowa jest współdzielona)
        financialHealth: 0,
        volatilityFactor: getRandomInRange(2.5, 4.5),
        dividendPolicy: 'None',
        assetType: 'Startup',
        fundingGoal: Math.round(fundingGoal),
        currentFunding: 0,
        developmentProgress: 0,
        successChance: successChance,
        isScam: isScam,
        isWhiteCrow: isWhiteCrow,
        stage: 'funding',
        ipoPriceBonus: 0,
        marketBehavior: null,
        overfundingEndTime: 0,
        investors: {}
    };

    ensureStockSegments(newStartup); // T1a: sektory z rejestru (np. dawne „Finanse Konsumenckie”)
    assignRandomSubsector(newStartup); // T2: część startupów dostaje podsektor (Fintech ×2)
    newStartup.name = generateCompanyName(getMainSector(newStartup), getMainSubsector(newStartup)); // 0.14.2 P4
    symbol = newStartup.name.normalize('NFD').replace(/[^A-Za-z]/g, '').toUpperCase();
    symbol = (symbol.substring(0, 3) + symbol.charAt(Math.floor(symbol.length / 2))) || 'NEWS';
    while (stocks.some(s => s.symbol === symbol)) symbol += 'X';
    newStartup.symbol = symbol;
    return newStartup;
}

function maintainStartupCount() {
    const currentStartups = stocks.filter(s => s.assetType === 'Startup').length;

    // Funkcja działa tylko wtedy, gdy liczba start-upów spadnie PONIŻEJ minimum
    if (currentStartups < MINIMUM_STARTUPS) {
        const startupsToAdd = Math.round((TARGET_STARTUPS - currentStartups) * getDebutFactor()); // B5: ponad limitem spółek mniej startupów
        if (startupsToAdd <= 0) return;
        console.log(`[INKUBATOR] Liczba start-upów (${currentStartups}) spadła poniżej minimum. Dodawanie ${startupsToAdd} nowych...`);

        for (let i = 0; i < startupsToAdd; i++) {
            const newStartup = generateNewStartup();
            if (typeof grantStartup === 'function') grantStartup(newStartup); // 0.19.1a A10: tylko Inkubator
            stocks.push(newStartup);
            logEvent(`[INKUBATOR] Na rynku pojawił się nowy, obiecujący start-up: ${newStartup.name}!`, 'market');
        }
    }
}

function acceptStartupOffer(symbol, amount, offerType, offerValue) {
    const startup = stocks.find(s => s.symbol === symbol);
    if (!startup || startup.assetType !== 'Startup' || startup.stage !== 'funding') {
        showToast("Niestety, ta oferta jest już nieaktualna!");
        return;
    }
    if (!canFundInvestInStartups(amount)) return; // limit startupów funduszu

    if (playerCash < amount) {
        showToast("Nie masz wystarczająco gotówki, aby dokonać tej inwestycji!");
        return;
    }

    let finalAmount = amount;
    let successChanceBonus = (amount / startup.fundingGoal) * 0.05; // Standardowy bonus
    let logMessage = `Przyjęto ofertę od ${startup.name} i zainwestowano ${formatZl(amount, 2)}.`;

    // Zastosuj bonusy z oferty
    switch (offerType) {
        case 'DISCOUNT':
            const discountedCost = amount * (1 - offerValue);
            if (playerCash < discountedCost) {
                showToast(`Nie masz wystarczająco gotówki! Koszt po zniżce to ${formatZl(discountedCost, 2)}.`);
                return;
            }
            playerCash -= discountedCost;
            finalAmount = amount; // Inwestowana kwota pozostaje ta sama, płacisz mniej
            logMessage += ` Otrzymano ${offerValue * 100}% zniżki!`;
            break;
        case 'BONUS_SHARES':
            playerCash -= amount;
            finalAmount = amount * (1 + offerValue); // Wartość inwestycji jest wirtualnie powiększona
            logMessage += ` Otrzymano ${offerValue * 100}% bonusowych udziałów!`;
            break;
        case 'SUCCESS_BOOST':
            playerCash -= amount;
            finalAmount = amount;
            startup.successChance += offerValue; // Dodajemy stały bonus do szansy na sukces
            if (startup.successChance > 1) startup.successChance = 1;
            logMessage += ` Szansa na sukces projektu wzrosła o ${offerValue * 100}%!`;
            break;
        default:
             playerCash -= amount;
             break;
    }
    
    // Zaktualizuj dane start-upu
    startup.currentFunding += finalAmount;
    startup.successChance += successChanceBonus;
    if (startup.successChance > 1) startup.successChance = 1;

    // Zaktualizuj portfel gracza
    if (playerPortfolio[symbol]) {
        playerPortfolio[symbol].investedAmount += finalAmount;
    } else {
        playerPortfolio[symbol] = { investedAmount: finalAmount, assetType: 'Startup', isInsured: false };
    }
    
    const playerName = "Ty (Gracz)";
    startup.investors[playerName] = (startup.investors[playerName] || 0) + finalAmount;
    
    logEvent(logMessage, 'review');

    // Zamknij modal i odśwież widok
    document.getElementById('startup-offer-modal').style.display = 'none';
    displayCash();
    displayPortfolio();
    displayStartups(getCurrentStartupInputValues());
}

function updateStartupAutoInvestTimers(deltaTime) {
    for (const symbol in playerStartupAutoInvest) {
        const settings = playerStartupAutoInvest[symbol];
        
        if (settings.isEnabled) {
            settings.timer -= deltaTime;

            if (settings.timer <= 0) {
                const startup = stocks.find(s => s.symbol === symbol);
                // Sprawdź, czy inwestycja jest nadal możliwa
                if (startup && (startup.stage === 'funding' || startup.stage === 'overfunding')) {
                    if (canFundInvestInStartups(settings.amount, true)) {
                        investInStartup(symbol, settings.amount);
                        logEvent(`[AUTO-STARTUP] Automatycznie zainwestowano ${formatZl(settings.amount, 2)} w ${startup.name}.`);
                    } else {
                        settings.isEnabled = false; // Wyłącz, jeśli brak środków
                        logEvent(`[AUTO-STARTUP] Brak środków! Auto-inwestowanie w ${startup.name} zostało wyłączone.`, 'review');
                        showToast(`Brak środków! Auto-inwestowanie w ${startup.name} wyłączone.`, 'error');
                    }
                } else {
                    settings.isEnabled = false; // Wyłącz, jeśli start-up nie przyjmuje już wpłat
                    logEvent(`[AUTO-STARTUP] Start-up ${symbol} nie przyjmuje już inwestycji. Auto-inwestowanie wyłączone.`, 'review');
                }
                
                settings.timer = settings.interval; // Zresetuj timer
            }
        }
    }
}

/**
 * Gracz opłaca dodatkowy koszt komplikacji w sprywatyzowanym start-upie.
 * @param {string} symbol Symbol start-upu.
 */
function payExtraStartupCost(symbol) {
    const startup = stocks.find(s => s.symbol === symbol);
    if (!startup || !startup.pendingExtraCost) return;

    const cost = startup.pendingExtraCost;

    if (playerCash < cost) {
        showToast(`Nie masz wystarczająco gotówki, aby pokryć dodatkowe koszty (${formatZl(cost, 2)}).`);
        return;
    }
    playerCash -= cost;
    startup.pendingExtraCost = null; // Usuń blokadę kosztową
    startup.developmentProgress += 1; // Daj mały "kopniak", aby wznowić postęp

    logEvent(`Zapłacono dodatkowe ${formatZl(cost, 2)}, aby wznowić prace nad ${startup.name}.`, 'review');

    displayCash();
    displayStartups(getCurrentStartupInputValues());
}

/**
 * Inicjalizuje system reputacji dla wszystkich spółek na starcie gry.
 */
function initializeReputation() {
    const allEntities = ['player', ...aiCompetitors.map(ai => ai.id)];
    stocks.forEach(stock => {
        if (stock.assetType === 'Startup') return; // Reputacja nie dotyczy startupów

        stock.reputation = {};
        allEntities.forEach(id => {

            // --- POPRAWKA: Uwzględnienie Charyzmy Lvl 2 ---
            let baseRep = 0;
            // Jeśli jednostka to gracz i ma odblokowany Lvl 2 Charyzmy, jego startowa reputacja to 10.
            if (id === 'player' && getSkillLevel('charisma') >= 2) {
                baseRep = 10;
            }
            stock.reputation[id] = baseRep; // Początkowa reputacja
            // --- KONIEC POPRAWKI ---
        });
    });
    console.log("[SYSTEM] Zainicjalizowano system reputacji.");
}

function initializeAnalyticalProperties(stock) {
    const stabilityOptions = ["Bardzo Stabilny", "Stabilny", "Niestabilny", "Wewnętrzne tarcia", "Chaos"];
    const strategyOptions = ["Agresywna ekspansja", "Cięcia kosztów", "Kampania marketingowa", "Skup akcji własnych", "Inwestycje w R&D", "Poszukiwanie celu do przejęcia"];

    stock.analytical = {
        stability: getRandomElement(stabilityOptions),
        strategy: getRandomElement(strategyOptions),
        ceoCompetence: getRandomIntInRange(-5, 5)
    };
}

function updateAnalyticalProperties() {
    console.log("[Analityka] Aktualizowanie ukrytych danych korporacyjnych...");
    const stabilityOptions = ["Bardzo Stabilny", "Stabilny", "Niestabilny", "Wewnętrzne tarcia", "Chaos"];
    const strategyOptions = ["Agresywna ekspansja", "Cięcia kosztów", "Kampania marketingowa", "Skup akcji własnych", "Inwestycje w R&D", "Poszukiwanie celu do przejęcia"];

    stocks.forEach(stock => {
        if (stock.analytical && Math.random() < 0.25) { // 25% szans na zmianę w kwartale
            if (Math.random() < 0.5) {
                stock.analytical.strategy = getRandomElement(strategyOptions);
            } else {
                stock.analytical.stability = getRandomElement(stabilityOptions);
            }
        }
    });
}

function initializeHoldingPortfolios() {
    const holdingCompanies = stocks.filter(s => s.assetType === 'Holding');
    const regularStocks = stocks.filter(s => !s.assetType);

    holdingCompanies.forEach(holding => {
        let potentialTargets;
        if (holding.specializationFilter === 'stateOwned') {
            potentialTargets = regularStocks.filter(target => target.isStateOwned);
        } else {
            potentialTargets = regularStocks.filter(target =>
                target.sector && target.sector.some(sector => holding.specializationSectors.includes(sector))
            );
        }

        const numberOfInvestments = getRandomIntInRange(1, 3);

        for (let i = 0; i < numberOfInvestments; i++) {
            if (potentialTargets.length === 0) break;
            const targetIndex = Math.floor(Math.random() * potentialTargets.length);
            const targetStock = potentialTargets.splice(targetIndex, 1)[0];

            if (targetStock) {
                const quantity = getRandomIntInRange(1, 10);
                const cost = quantity * targetStock.price;
                const availableShares = getAvailableShares(targetStock);

                if (quantity <= availableShares && holding.cash >= cost) {
                    holding.cash -= cost;
                    // ZAPISUJEMY OBIEKT Z DANYMI, A NIE TYLKO LICZBĘ
                    const existing = holding.holdingPortfolio[targetStock.symbol];
                    holding.holdingPortfolio[targetStock.symbol] = existing
                        ? { quantity: existing.quantity + quantity, purchasePrice: (existing.purchasePrice * existing.quantity + cost) / (existing.quantity + quantity) }
                        : { quantity, purchasePrice: targetStock.price };
                    targetStock.sharesHeld += quantity;
                }
            }
        }
    });
    console.log("[SYSTEM] Zainicjalizowano portfele startowe dla spółek finansowych.");
}
function initializeCityCompanies() {
    // 1. Wyczyść stare dane
    municipalCompanies = [];
    privateCompanies = [];
    
    // 2. Stwórz spółki miejskie
   const municipalNames = [
        { name: "Oczyszczalnia Ścieków 'Woda Czysta'", type: 'Usługi', budget: 50000 },
        { name: "Drogi i Zieleń Miejska", type: 'Przemysł', budget: 30000 },
        { name: "Sortownia Odpadów 'EkoGdańsk'", type: 'Usługi', budget: 40000 },
        { name: "Elektrociepłownia Miejska", type: 'Energia', budget: 150000 },
        { name: "Stadion Miejski", type: 'Turystyka', budget: 10000 },
        { name: "Szpital Miejski", type: 'Medycyna', budget: 80000 },
        { name: "Dom Kultury", type: 'Usługi', budget: 5000 },
        { name: "Wodociągi Miejskie", type: 'Usługi', budget: 60000 },
        { name: "Kantor Miejski", type: 'Usługi', budget: 20000, kantor: true }, // 0.16.1: wymienia waluty po własnych kursach, nigdy nie wchodzi na giełdę
        ...(typeof MUNICIPAL_CAPITAL_EXTRA !== 'undefined' ? MUNICIPAL_CAPITAL_EXTRA : []) // 0.19.2d BD5
    ];

    // 0.15.4 P7: na giełdę może wejść tylko część spółek miejskich (3–5 z 8, czyli 38–63%); pozostałe zostają w rękach miasta na zawsze
    const listing = new Set([...municipalNames.keys()].filter(i => !municipalNames[i].kantor).sort(() => Math.random() - 0.5).slice(0, getRandomIntInRange(3, 5)));
    municipalNames.forEach((comp, index) => {
        municipalCompanies.push({
            willList: listing.has(index),
            ...(comp.kantor ? { kantor: true } : {}),
            id: `mun_${comp.name.substring(0, 3).toUpperCase()}`,
            name: comp.name,
            type: comp.type,
            budget: comp.budget,
            baseIncome: comp.budget * 0.1,
            ...getMunicipalMeta(comp) // 0.19.2d BD5: zakres, udział w pokryciu, finansowanie obligacjami
        });
    });

    // 3. Stwórz firmy prywatne
    const fpf = stocks.find(s => s.symbol === 'FPF'); // Znajdź Fundację
    for (let i = 0; i < 5; i++) { // Stwórz 5 firm prywatnych na start
        const newPrivateCompany = {
            id: `priv_${Date.now() + i}`,
            name: `Prywatna Inicjatywa #${i + 1}`, // TODO: Lepszy generator nazw
            value: getRandomIntInRange(10000, 50000),
            developmentProgress: 0,
            cityOwnership: getRandomInRange(0.01, 0.99) // Udział Fundacji (miasta)
        };
        privateCompanies.push(newPrivateCompany);
        
        // Fundacja przejmuje udziały
        if (fpf && fpf.holdingPortfolio) {
            // Symulujemy udziały jako specjalny wpis w portfolio holdingu
            fpf.holdingPortfolio[newPrivateCompany.id] = {
                quantity: newPrivateCompany.cityOwnership * 100, // Zapiszemy procent jako "ilość"
                purchasePrice: newPrivateCompany.value / 100 // Zapiszemy wartość 1%
            };
        }
    }
    console.log("[MIASTO] Zainicjowano spółki miejskie i firmy prywatne.");
}

function updateHoldingCompanies() {
    const holdingCompanies = stocks.filter(s => s.assetType === 'Holding');

    holdingCompanies.forEach(holding => {
        if (Math.random() < 0.05) { 
            runHoldingCompanyAI(holding);
        }

        let portfolioValue = 0;
        for (const symbol in holding.holdingPortfolio) {
            const ownedStock = stocks.find(s => s.symbol === symbol);
            const holdingData = holding.holdingPortfolio[symbol]; // Pobieramy cały obiekt
            if (ownedStock && holdingData) {
                portfolioValue += ownedStock.price * holdingData.quantity; // Mnożymy przez .quantity
            }
        }

        const totalAssetValue = holding.cash + portfolioValue;

        if (holding.totalShares > 0) {
            const navPerShare = totalAssetValue / holding.totalShares;
           holding.price = Math.max(0.01, (holding.price * 0.5) + (navPerShare * 0.5)); 
        // Możesz eksperymentować z proporcjami, np. 0.6 + 0.4 dla wolniejszych zmian
        }

        // Logika aktualizacji wykresów (pozostaje bez zmian)
        const now = gameChartClock; // 0.15.4 P2: oś czasu wykresów = zegar gry
        if (!holding.currentCandle || !holding.candlestickHistory) {
            holding.candlestickHistory = [];
            holding.lineHistory = [];
            holding.currentCandle = { time: now, open: holding.price, high: holding.price, low: holding.price, close: holding.price };
        }

        holding.lineHistory.push({ time: now, price: holding.price });
        if (holding.lineHistory.length > (15 * 60)) {
            holding.lineHistory.shift();
        }

        const candle = holding.currentCandle;
        candle.close = holding.price;
        if (holding.price > candle.high) candle.high = holding.price;
        if (holding.price < candle.low) candle.low = holding.price;

        if (now - candle.time >= CANDLE_INTERVAL) {
            holding.candlestickHistory.push(candle);
            if (holding.candlestickHistory.length > (15 * 4)) {
                holding.candlestickHistory.shift();
            }
            holding.currentCandle = { time: now, open: holding.price, high: holding.price, low: holding.price, close: holding.price };
        }
    });
}

    function updateCorporatePhase(stock) {
    // Pomiń typy specjalne i bankrutów
    if (stock.assetType || stock.isBankStock || stock.isBankrupt) return;
    if (!stock.corporatePhase) assignInitialCorporatePhase(stock);

    stock.companyAge++; // Firma starzeje się o kwartał

    // Obsługa faz tymczasowych (Złoty Rok, Zejście w Cień, Impuls Innowacji)
    if (stock.phaseTimer && stock.phaseTimer > 0) {
        stock.phaseTimer--; // Odliczanie czasu trwania fazy
        if (stock.phaseTimer <= 0) {
            // Faza tymczasowa się skończyła, wróć do fazy bazowej
            const previousPhase = stock.previousPhase || CORPORATE_PHASES.STABILITY; // Wróć do poprzedniej lub domyślnej
            logEvent(`⏳ Faza "${stock.corporatePhase}" dla ${stock.name} dobiegła końca. Powrót do fazy "${previousPhase}".`);
            stock.corporatePhase = previousPhase;
            stock.previousPhase = null; // Wyczyść zapamiętaną fazę
            // Tutaj można dodać jednorazowy efekt po zakończeniu fazy, np. lekka korekta ceny
        }
        return; // Jeśli jesteśmy w fazie tymczasowej, nie zmieniamy jej jeszcze
    }

    const currentPhase = stock.corporatePhase;
    const health = stock.financialHealth;
    const age = stock.companyAge;
    let nextPhase = currentPhase; // Domyślnie zostajemy w tej samej fazie
    let transitionReason = ""; // Opis powodu zmiany

    // Sprawdzenie szansy na unikalne fazy (przed standardowymi przejściami)
    const uniquePhaseRoll = Math.random();
    if (uniquePhaseRoll < 0.02 && (currentPhase === CORPORATE_PHASES.GROWTH || currentPhase === CORPORATE_PHASES.STABILITY || currentPhase === CORPORATE_PHASES.REORGANIZATION)) {
        // 2% szansy na Złoty Rok
        nextPhase = CORPORATE_PHASES.GOLDEN_YEAR;
        stock.phaseTimer = 4; // Faza trwa 4 kwartały (1 rok)
        transitionReason = "niespodziewanego okresu prosperity";
    } else if (uniquePhaseRoll < 0.04 && (currentPhase === CORPORATE_PHASES.DECLINE || currentPhase === CORPORATE_PHASES.REORGANIZATION)) {
        // 2% szansy na Zejście w Cień (jeśli już jest źle)
        nextPhase = CORPORATE_PHASES.SHADOW_DESCENT;
        stock.phaseTimer = getRandomIntInRange(3, 6); // Faza trwa 3-6 kwartałów
        transitionReason = "pogłębiającego się kryzysu";
    } else if (uniquePhaseRoll < 0.07 && (currentPhase === CORPORATE_PHASES.GROWTH || currentPhase === CORPORATE_PHASES.REORGANIZATION)) {
        // 3% szansy na Impuls Innowacji (szczególnie w fazie wzrostu lub reorganizacji)
        nextPhase = CORPORATE_PHASES.INNOVATION_PUSH;
        stock.phaseTimer = getRandomIntInRange(4, 8); // Faza trwa 4-8 kwartałów
        transitionReason = "skupienia na badaniach i rozwoju";
    }

    // Jeśli nie wylosowano fazy unikalnej, sprawdź standardowe przejścia
    if (nextPhase === currentPhase) {
        switch (currentPhase) {
            case CORPORATE_PHASES.GROWTH:
                if (health <= 0 || age > 20) { // Słabe wyniki lub starzenie się
                    nextPhase = CORPORATE_PHASES.STABILITY;
                    transitionReason = health <= 0 ? "spowolnienia rozwoju" : "osiągnięcia dojrzałości";
                } else if (health < -2) { // Nagłe załamanie
                    nextPhase = CORPORATE_PHASES.DECLINE;
                    transitionReason = "gwałtownego pogorszenia wyników";
                }
                break;
            case CORPORATE_PHASES.STABILITY:
                if (health >= 3 && age < 30 && Math.random() < 0.1) { // Dobre wyniki i młody wiek - szansa na powrót do wzrostu
                    nextPhase = CORPORATE_PHASES.GROWTH;
                    transitionReason = "nowego impulsu rozwojowego";
                } else if (health < -1) { // Pogorszenie wyników
                    nextPhase = CORPORATE_PHASES.DECLINE;
                    transitionReason = "pogarszającej się rentowności";
                } else if (health <= 1 && age > 40 && Math.random() < 0.05) { // Starzenie się i przeciętne wyniki
                     nextPhase = CORPORATE_PHASES.DECLINE;
                     transitionReason = "utraty konkurencyjności";
                }
                break;
            case CORPORATE_PHASES.DECLINE:
                if (health <= -5) { // Bardzo źle - ryzyko bankructwa (obsługiwane w processFinancialReports)
                    // Pozostaje w Decline, ale może wejść w Reorganizację po evencie ratunkowym
                } else if (health >= 0 && Math.random() < 0.3) { // Lekka poprawa - szansa na Reorganizację (0.15.0.1: było 20%)
                    nextPhase = CORPORATE_PHASES.REORGANIZATION;
                    transitionReason = "próby restrukturyzacji";
                }
                break;
            case CORPORATE_PHASES.REORGANIZATION:
                if (health >= 2) { // Udana reorganizacja
                    nextPhase = CORPORATE_PHASES.STABILITY;
                    transitionReason = "udanej restrukturyzacji i stabilizacji";
                } else if (health < -3) { // Porażka reorganizacji
                    nextPhase = CORPORATE_PHASES.DECLINE;
                    transitionReason = "niepowodzenia planu naprawczego";
                }
                // Jeśli health jest neutralne, pozostaje w Reorganization
                break;
        }
    }

    // Zastosuj zmianę fazy, jeśli nastąpiła
    if (nextPhase !== currentPhase) {
        // Zapisz poprzednią fazę bazową, jeśli wchodzimy w fazę tymczasową
        if (stock.phaseTimer > 0 && currentPhase !== CORPORATE_PHASES.GOLDEN_YEAR && currentPhase !== CORPORATE_PHASES.SHADOW_DESCENT && currentPhase !== CORPORATE_PHASES.INNOVATION_PUSH) {
            stock.previousPhase = currentPhase;
        } else if (stock.phaseTimer === 0) { // Wychodzimy z fazy tymczasowej lub normalna zmiana
             stock.previousPhase = null;
        }

        stock.corporatePhase = nextPhase;
        logEvent(`🏢 Spółka ${stock.name} wchodzi w fazę "${nextPhase}" z powodu ${transitionReason}.`, 'company');

        // Można dodać jednorazowy efekt przy zmianie fazy, np. mały boost/spadek ceny
        if (nextPhase === CORPORATE_PHASES.GROWTH) applyPriceEffect(stock.symbol, 0.02, 'positive');
        else if (nextPhase === CORPORATE_PHASES.DECLINE) applyPriceEffect(stock.symbol, -0.03, 'negative');
        else if (nextPhase === CORPORATE_PHASES.GOLDEN_YEAR) applyPriceEffect(stock.symbol, 0.05, 'positive');
        else if (nextPhase === CORPORATE_PHASES.SHADOW_DESCENT) applyPriceEffect(stock.symbol, -0.04, 'negative');
    }
}

/**
 * Spółka próbuje osłabić pozycję dominującego udziałowca z negatywną reputacją.
 * @param {object} stock - Obiekt spółki.
 * @param {string} dominantEntityId - ID gracza lub AI, którego pozycję trzeba osłabić.
 */
function triggerCompanyCounterAction(stock, dominantEntityId) {
    const sharesToIssue = Math.floor(stock.totalShares * 0.05); // Emisja 5% nowych akcji
    const discountPrice = stock.price * (1 - getRandomInRange(0.10, 0.20)); // Cena ze zniżką 10-20%

    logEvent(`🚨 ${stock.name} próbuje osłabić Twoją dominację, emitując ${sharesToIssue} nowych akcji ze zniżką dla konkurencji!`, 'review');

    // Zwiększamy pule akcji
    stock.totalShares += sharesToIssue;
    stock.maxShares += sharesToIssue;
    
    // Logika oferowania akcji konkurencji (w tym przypadku botom)
    const potentialBuyers = aiCompetitors.filter(ai => ai.id !== dominantEntityId);
    let sharesSold = 0;

    potentialBuyers.forEach(ai => {
        const sharesToOffer = Math.floor(sharesToIssue / potentialBuyers.length);
        const cost = sharesToOffer * discountPrice;

        let acceptanceChance = 0.2; // Bazowa szansa
        if (ai.cash > cost * 2) acceptanceChance += 0.3;
        if (ai.portfolio[stock.symbol]) acceptanceChance += 0.4; // Chętniej dokupią, jeśli już mają

        if (Math.random() < acceptanceChance) {
            aiBuyStock(ai, stock.symbol, sharesToOffer);
            sharesSold += sharesToOffer;
        }
    });
    
    if (sharesSold > 0) {
        logEvent(`Konkurencja nabyła ${sharesSold} akcji ${stock.name} po obniżonej cenie.`);
    }
}

function checkCompanyCounterActions() {
    stocks.forEach(stock => {
        if (stock.assetType === 'Startup' || stock.isBankrupt) return;

        for (const entityId in stock.reputation) {
            const rep = stock.reputation[entityId];
            
            // Sprawdź, czy reputacja jest negatywna
            if (rep < REPUTATION_LEVELS.NEGATIVE) {
                let holding;
                if (entityId === 'player') {
                    holding = playerPortfolio[stock.symbol];
                } else {
                    const ai = aiCompetitors.find(a => a.id === entityId);
                    holding = ai?.portfolio[stock.symbol];
                }
                
                // Sprawdź, czy dana jednostka ma ponad 50% udziałów
                if (holding && (holding.shares / stock.totalShares) > 0.5) {
                    
                    // Uruchom akcję z 25% szansą w każdym cyklu
                    if (Math.random() < 0.25) {
                        triggerCompanyCounterAction(stock, entityId);
                    }
                    return; // Tylko jedna akcja na spółkę na cykl
                }
            }
        }
    });
}

function detectFinancialAnomaly(stock) {
    const anomalyReportElement = document.getElementById('financial-anomaly-report');
    if (!anomalyReportElement) return; // Upewnij się, że element istnieje
    anomalyReportElement.innerHTML = ''; // Wyczyść poprzedni raport

    // SCALONO: Zmieniono 'accountant' na 'financialAnalyst' (pasując do Twojej definicji umiejętności)
    // Zakładam, że chcesz to podpiąć pod 'financialAnalyst' lub dodać 'accountant' do obiektu 'skills'
    // Na razie używam 'financialAnalyst'
    if (getSkillLevel('financialAnalyst') < 3 || Math.random() > 0.15) {
        // Nie wykryto anomalii (lub brak umiejętności)
        return;
    }

    // Wykryto anomalię!
    if (Math.random() < 0.5) {
        // ANOMALIA NEGATYWNA (np. ukryte koszty, ryzyko kary)
        const possibleNegativeOutcomes = [
            { text: "Wykryto nieprawidłowości w rozliczeniach! Może to prowadzić do drobnej kary finansowej.", effect: () => { stock.financialHealth -= 0.2; applyPriceEffect(stock.symbol, -0.01, 'negative'); } },
            { text: "Znaleziono dowody na nieefektywne zarządzanie zapasami. Wpłynie to negatywnie na najbliższe wyniki.", effect: () => { stock.financialHealth -= 0.1; } },
            { text: "Twoja analiza wskazuje na potencjalne ryzyko sporu prawnego, co niepokoi rynek.", effect: () => { applyPriceEffect(stock.symbol, -0.02, 'negative'); } }
        ];
        const outcome = getRandomElement(possibleNegativeOutcomes);
        anomalyReportElement.innerHTML = `<span class="text-down">🚨 Wykryto Anomalię! ${outcome.text}</span>`;
        logEvent(`[Księgowy] Wykryto negatywną anomalię w finansach ${stock.name}!`, 'review');
        outcome.effect(); // Zastosuj negatywny efekt
        showToast(`Wykryto anomalię w ${stock.name}!`, 'warning');

    } else {
        // ANOMALIA POZYTYWNA (np. niedoszacowane aktywa, potencjał oszczędności)
        const possiblePositiveOutcomes = [
            { text: "Odkryto niedoszacowane aktywa w bilansie! Spółka może być warta więcej niż sądzono.", effect: () => { applyPriceEffect(stock.symbol, 0.015, 'positive'); } },
            { text: "Twoja analiza wskazuje na możliwość znacznych oszczędności kosztów operacyjnych.", effect: () => { stock.financialHealth += 0.15; } },
            { text: "Zidentyfikowano potencjalne źródło dodatkowych przychodów, wcześniej pomijane przez zarząd.", effect: () => { stock.financialHealth += 0.1; applyPriceEffect(stock.symbol, 0.01, 'positive'); } }
        ];
        const outcome = getRandomElement(possiblePositiveOutcomes);
        anomalyReportElement.innerHTML = `<span class="text-up">💡 Wykryto Potencjał! ${outcome.text}</span>`;
        logEvent(`[Księgowy] Wykryto pozytywną anomalię (potencjał) w finansach ${stock.name}!`, 'review');
        outcome.effect(); // Zastosuj pozytywny efekt
        showToast(`Wykryto potencjał w ${stock.name}!`, 'success');
    }
    // Po zastosowaniu efektu, odśwież modal finansowy, aby pokazać ewentualne zmiany
    openFinancialDetailsModal(stock.symbol);
}

// setDividendPolicy: zob. player.js (jedna implementacja).

function executeForcedDividend(stock) {
    if (Date.now() < stock.dividendCooldownUntil) {
        return false; // Nie można jeszcze wymusić dywidendy
    }

    // Specjalna dywidenda: do 4% kapitalizacji, ale tylko z gotówki spółki; nie poniżej progu minimalnej dywidendy.
    const dividendTotalAmount = getForcedDividendAmount(stock);
    if (!(dividendTotalAmount > 0) || isDividendTooSmall(stock, dividendTotalAmount / stock.totalShares)) return false;

    payCompanyDividend(stock, dividendTotalAmount / stock.totalShares, 'Dywidenda specjalna');

    // Ustawiamy cooldown
    stock.dividendCooldownUntil = Date.now() + (BASE_DELAYS.quarterly / 2); // Cooldown na pół kwartału
    
    // Zmniejszamy kondycję finansową, bo to obciąża firmę
    stock.financialHealth -= 0.5;

    return true; // Sukces
}

function forceDividend(symbol) {
    const stock = stocks.find(s => s.symbol === symbol);
    if (!stock) return;

    if (executeForcedDividend(stock)) {
        logEvent(`👑 Na Twój wniosek, zarząd ${stock.name} wypłaca specjalną dywidendę!`, 'review');
        showToast("Dywidenda została wypłacona!", 'success');

        // --- POCZĄTEK POPRAWKI: Uwzględnienie Charyzmy Lvl 1 i 4 ---
        // Działanie gracza (wymuszenie dywidendy) ma mniejszy negatywny skutek dla reputacji
        let repLoss = -15;
        // SCALONO: (Używamy 'charisma' jak w definicji umiejętności)
        const charismaLevel = getSkillLevel('charisma');

        if (charismaLevel >= 4) {
            repLoss *= 0.50; // Lvl 4: 50% redukcji
        } else if (charismaLevel >= 1) {
            repLoss *= 0.85; // Lvl 1-3: 15% redukcji
        }
        changeReputation('player', symbol, repLoss);
        // --- KONIEC POPRAWKI ---
        onPlayerForcedDividend(stock); // relacje z botami-akcjonariuszami (relations.js)

        openManagementModal(symbol); // Odśwież widok modala
    } else {
        showToast("Nie można jeszcze zażądać kolejnej dywidendy.", 'warning');
    }
}

/**
 * Inicjuje proces fuzji lub przejęcia między dwoma spółkami.
 * @param {object} initiatorStock - Spółka inicjująca proces.
 * @param {object} targetStock - Spółka będąca celem procesu.
 * @param {'fuzja' | 'przejęcie'} type - Typ procesu M&A.
 * @param {string} financing - Metoda finansowania ('cash', 'stockSwap', 'lbo').
 * @param {number} [offerPremium=0.25] - Premia oferowana ponad cenę rynkową (tylko dla 'przejęcie').
 */
/** Kwartały przejęcia wg miejsca celu w rankingu kapitalizacji: 3 + 4 × p² (mediana 4 kw., największe 7 kw.). */
function getTakeoverQuarters(target) {
    const caps = stocks.filter(s => !s.assetType && !s.isBankrupt).map(getMarketCapValue).sort((a, b) => a - b);
    const cap = getMarketCapValue(target);
    const p = caps.length > 1 ? caps.filter(c => c < cap).length / (caps.length - 1) : 0.5;
    return Math.max(3, Math.min(7, 3 + Math.round(4 * p * p)));
}

function initiateMergerProcess(initiatorStock, targetStock, type, financing = 'cash', offerPremium = 0.25, options = {}) {
    // Walidacje
    if (!initiatorStock || !targetStock || initiatorStock === targetStock) {
        console.error("[M&A Init] Błąd: Nieprawidłowe spółki.");
        return false;
    }
    if (initiatorStock.mergerProcess || targetStock.mergerProcess) {
        showToast("Anulowano: Jedna ze spółek jest już w trakcie innego procesu M&A.", 'warning');
        return false;
    }
    if (targetStock.isSubsidiaryOf) {
        showToast("Anulowano: Nie można przejąć spółki zależnej.", 'warning');
        return false;
    }
    if (targetStock.grantLockUntil > macro.quarter && typeof canFundControlAgm === 'function' && canFundControlAgm(initiatorStock)) { // 0.19.1a A10
        showToast(`Anulowano: ${targetStock.name} dostała dotację ministerstwa i do ${formatQuarterDate(targetStock.grantLockUntil)} nie może przejść do Twojej spółki.`, 'warning');
        return false;
    }
    if (targetStock.isBankrupt || initiatorStock.isBankrupt) {
        showToast("Anulowano: Nie można przeprowadzać operacji na bankrutach.", 'warning');
        return false;
    }

    // Walidacja finansowania
    let buyoutPricePerShare = 0;
    let totalCost = 0;

    if (type === 'przejęcie') {
        buyoutPricePerShare = targetStock.price * (1 + offerPremium);
        totalCost = buyoutPricePerShare * targetStock.totalShares;
        if (financing === 'cash' && initiatorStock.cash < totalCost) {
            showToast(`Anulowano: ${initiatorStock.name} nie ma wystarczająco gotówki (${formatZl(totalCost, 0)}) na przejęcie.`, 'error');
            return false;
        }
        if (financing === 'lbo') {
            const lbo = validateLbo(initiatorStock, targetStock, totalCost);
            if (!lbo.ok) {
                showToast(`Anulowano wykup lewarowany: ${lbo.reason}.`, 'error');
                return false;
            }
        }
    }

    console.log(`[M&A Init] Rozpoczęto proces: ${initiatorStock.symbol} -> ${targetStock.symbol} (Typ: ${type})`);

    // 0.15.1 (decyzja użytkownika): długość przejęcia wg wielkości celu — najmniejsze 3 kw., największe 7 kw.
    const startStage = type === 'przejęcie' ? 7 - getTakeoverQuarters(targetStock) : 1;
    const processData = {
        type: type,
        stage: startStage,
        progress: 0,
        partnerSymbol: targetStock.symbol,
        initiatorSymbol: initiatorStock.symbol,
        complications: 0,
        costs: 0,
        statusMessage: `Etap ${Math.max(1, startStage)}: ${startStage <= 1 ? 'wstępne rozmowy' : 'rozmowy i finansowanie'} (${type})…`,
        decisionRequired: null,
        defenseActive: null,
        financing: financing,
        offerDetails: { // Zapisujemy szczegóły oferty
            premium: offerPremium,
            buyoutPricePerShare: buyoutPricePerShare,
            totalCost: totalCost
            // Dla fuzji można tu zapisać 'exchangeRatio'
        }
    };

    // Ustaw obiekt procesu w obu spółkach
    initiatorStock.mergerProcess = { ...processData };
    targetStock.mergerProcess = { ...processData, partnerSymbol: initiatorStock.symbol };

    logEvent(`🤝 Rozpoczynają się rozmowy o ${type} między ${initiatorStock.name} a ${targetStock.name}!`, 'market');
    showToast(`Rozpoczęto rozmowy o ${type} ${initiatorStock.symbol} z ${targetStock.symbol}!`, 'default');

    // Obrony, decyzja funduszu (≥ 20%), zarząd (ma.js)
    if (type === 'przejęcie') onTakeoverStarted(initiatorStock, targetStock, options);
    if (typeof announceMergerArbitrage === 'function') announceMergerArbitrage(initiatorStock, targetStock); // 0.15.1 M1

    displayStocks(getCurrentInputValues());
    return true;
}

function triggerMergerMiniEvent(stock1, stock2, process) {
    const isPositive = Math.random() < 0.5; // 50% szans na pozytywny event

    if (isPositive) {
        // --- Ukryte Złoto ---
        const effects = [
            { desc: "odkryto nieoczekiwane synergie operacyjne!", costChange: -500, progressChange: 5, healthChange: 0.1 },
            { desc: "znaleziono sposób na optymalizację podatkową połączonej firmy!", costChange: -1000, progressChange: 0, healthChange: 0.05 },
            { desc: "kluczowy pracownik konkurencji przechodzi do jednej ze spółek!", costChange: 0, progressChange: 0, healthChange: 0.15 }
        ];
        const effect = getRandomElement(effects);
        process.costs = Math.max(0, process.costs + effect.costChange);
        process.progress += effect.progressChange;
        stock1.financialHealth += effect.healthChange;
        stock2.financialHealth += effect.healthChange;
        process.statusMessage = `✨ Ukryte złoto: ${effect.desc}`;
        logEvent(`[M&A] ✨ ${stock1.symbol} <-> ${stock2.symbol}: ${effect.desc}`, 'review');
    } else {
        // --- Trup w Szafie ---
        const effects = [
            { desc: "ujawniono nieznane wcześniej zobowiązania jednej ze spółek!", costChange: 1500, progressChange: -5, healthChange: -0.1 },
            { desc: "kluczowi menedżerowie ogłaszają odejście w proteście przeciw fuzji!", costChange: 500, progressChange: -10, healthChange: -0.05 },
            { desc: "pojawiają się problemy z integracją systemów IT!", costChange: 800, progressChange: -8, healthChange: 0 }
        ];
        const effect = getRandomElement(effects);
        process.costs += effect.costChange;
        process.progress = Math.max(0, process.progress + effect.progressChange);
        stock1.financialHealth += effect.healthChange;
        stock2.financialHealth += effect.healthChange;
        process.statusMessage = `💀 Trup w szafie: ${effect.desc}`;
        logEvent(`[M&A] 💀 ${stock1.symbol} <-> ${stock2.symbol}: ${effect.desc}`, 'review');
    }
    // Aktualizuj proces w obu spółkach (bo 'process' to referencja do obiektu jednej z nich)
    const partner = stock1.symbol === process.initiatorSymbol ? stock2 : stock1;
    if (partner.mergerProcess) {
        Object.assign(partner.mergerProcess, process); // Nadpisz dane w procesie partnera
    }
}

function checkAntitrust(stock1, stock2) {
    if (typeof isUnderAntitrustBan === 'function' && (isUnderAntitrustBan(stock1) || isUnderAntitrustBan(stock2))) { // 0.15.6 E5: zakaz przejęć po interwencji urzędu
        logEvent(`⚖️ Urząd Antymonopolowy odmawia zgody na połączenie ${stock1.name} i ${stock2.name}: spółka objęta zakazem przejęć.`, 'state');
        return true;
    }
    // 1. Sprawdź, czy urząd w ogóle analizuje tę sprawę
    if (Math.random() > antitrustOffice.analysisCapacity) {
        console.log(`[Antymonopol] Urząd nie zainteresował się fuzją ${stock1.symbol} i ${stock2.symbol}.`);
        return false; // Urząd nie podjął analizy
    }

    console.log(`[Antymonopol] Urząd analizuje potencjalną fuzję ${stock1.symbol} i ${stock2.symbol}...`);
    logEvent(`⚖️ Urząd Antymonopolowy przygląda się planom połączenia ${stock1.name} i ${stock2.name}...`, 'state');

    // 2. Oblicz potencjalny udział rynkowy połączonej firmy (uproszczony)
    const combinedMarketCap = (stock1.price * stock1.totalShares) + (stock2.price * stock2.totalShares);
    const commonSectors = stock1.sector.filter(s => stock2.sector.includes(s)); // Znajdź wspólne sektory
    let potentialMarketShare = 0;

    if (commonSectors.length > 0) {
        // Oblicz całkowitą kapitalizację we wspólnym sektorze (głównym)
        const sector = commonSectors[0];
        const sectorTotalMarketCap = stocks
            .filter(s => !s.assetType && !s.isBankrupt && s.sector.includes(sector))
            .reduce((sum, s) => sum + (s.price * s.totalShares), 0);

        if (sectorTotalMarketCap > 0) {
            potentialMarketShare = combinedMarketCap / sectorTotalMarketCap;
        }
    } else {
        // Jeśli brak wspólnych sektorów (fuzja konglomeratowa), ryzyko monopolu jest niskie
        potentialMarketShare = 0.1; // Przykładowo niskie ryzyko
    }

    // 3. Określ próg blokady (np. 40% udziału w rynku)
    const blockThreshold = typeof getMergerBlockThreshold === 'function' ? getMergerBlockThreshold() : typeof getAntitrustLevel === 'function' ? getAntitrustLevel().block : 0.40; // ustawa antymonopolowa × poziom urzędu (0.15.6 E5)
    const shouldBlock = potentialMarketShare >= blockThreshold;

    // 4. Losuj decyzję urzędu (uwzględniając jego dokładność)
    let blockDecision = false;
    if (shouldBlock) {
        // Jeśli udział przekracza próg, jest szansa na blokadę (zależna od accuracy)
        blockDecision = Math.random() < antitrustOffice.accuracy;
    } else {
        // Jeśli udział jest niski, jest mała szansa na BŁĘDNĄ blokadę (1 - accuracy)
        blockDecision = Math.random() < (1 - antitrustOffice.accuracy) * 0.1; // Mała szansa na błąd
    }

    // 5. Zastosuj i zwróć decyzję
    if (blockDecision) {
        logEvent(`⚖️ BLOKADA! Urząd Antymonopolowy blokuje połączenie ${stock1.name} i ${stock2.name} z powodu ryzyka monopolu!`, 'state');
        showToast(`Urząd Antymonopolowy zablokował fuzję ${stock1.symbol}-${stock2.symbol}!`, 'error');
        // TODO: Opcjonalnie: Można nałożyć karę finansową na inicjatora
        return true; // Fuzja zablokowana
    } else {
        console.log(`[Antymonopol] Urząd zezwolił na połączenie ${stock1.symbol} i ${stock2.symbol}.`);
        logEvent(`⚖️ Urząd Antymonopolowy nie widzi przeciwwskazań dla połączenia ${stock1.name} i ${stock2.name}.`, 'state');
        return false; // Fuzja dozwolona
    }
}

// operacje bankowe

function runDebtCollectorAI() {
    const collectors = stocks.filter(s => s.assetType === 'DebtCollector' && !s.isBankrupt && s.cash > 10000); // Musi mieć gotówkę
    if (collectors.length === 0) return;

    // Zbierz wszystkie potencjalne długi (tylko bankowe z problemami)
    const potentialDebts = [];
    
    // Długi AI
    aiCompetitors.forEach(ai => {
        if (ai.loans) {
            ai.loans.forEach(loan => {
                if (loan.bankId && (loan.missedPayments || 0) > 0) {
                    potentialDebts.push({ entity: ai, loan: loan });
                }
            });
        }
    });

    if (potentialDebts.length === 0) return; // Brak długów do przejęcia

    // Każdy windykator próbuje złożyć ofertę
    collectors.forEach(collector => {
        if (Math.random() < 0.40) { 
            const targetDebtInfo = getRandomElement(potentialDebts);
            const loan = targetDebtInfo.loan;

            const now = Date.now();
            if (loan.offerCooldown && now < loan.offerCooldown) {
                return;
            }

            // Windykator kupuje trudny dług z dyskontem 60% (płaci bankowi 40% wartości)
            const takeoverCost = Math.round(loan.amount * 0.40);
            if (collector.cash >= takeoverCost) {
                createDebtTakeoverOffer(collector, targetDebtInfo.entity, loan, takeoverCost);
            }
        }
    });
}

function createDebtTakeoverOffer(collectorStock, targetEntity, loan, takeoverCost = null) {
    const newInterestRate = loan.interestRate * 1.5; // Przykładowo: 50% wyższe oprocentowanie
    const offerCooldownTime = BASE_DELAYS.quarterly / currentSpeedMultiplier; // Cooldown na kwartał

    loan.offerCooldown = Date.now() + offerCooldownTime; // Ustaw cooldown, aby nie spamować

    if (targetEntity === 'player') return; // gracz nie ma prywatnych kredytów (fundusz: finance.js)
    aiDecideOnDebtOffer(targetEntity, collectorStock, loan, newInterestRate, takeoverCost);
}

function runPawnShopAI() {
    const pawnShops = stocks.filter(s => s.assetType === 'PawnShop' && !s.isBankrupt && s.cash > 50000); // Musi mieć gotówkę na pożyczki
    if (pawnShops.length === 0) return;

    // Zbierz potencjalnych klientów (Gracz i AI, którzy mają kłopoty LUB cenne akcje)
    const potentialClients = [];
    
    // Klienci: tylko boty (zastaw funduszu gracza: finance.js)
    aiCompetitors.forEach(ai => {
        const aiNetWorth = calculateNetWorth(ai);
        const aiCashRatio = ai.cash / aiNetWorth;
        const aiHasDebt = ai.loans && ai.loans.some(l => (l.missedPayments || 0) > 0);
        if (aiHasDebt || aiCashRatio < 0.03) { // prawdziwe zaległości lub brak gotówki
            for (const symbol in ai.portfolio) {
                const holding = ai.portfolio[symbol];
                if (holding.shares > 0 && !holding.assetType && !holding.lockedShares) {
                    const stock = stocks.find(s => s.symbol === symbol);
                    if (stock && stock.price * holding.shares > 1000) {
                        potentialClients.push({ entity: ai, stockToPawn: stock, holding: holding });
                        break; 
                    }
                }
            }
        }
    });

    if (potentialClients.length === 0) return; // Brak celów

    // Każdy lombard składa jedną ofertę
    pawnShops.forEach(pawnShop => {
        if (Math.random() < 0.05) { // Niska szansa (5%) na ofertę w tygodniu
            const targetClient = getRandomElement(potentialClients);
            const loanAmount = (targetClient.stockToPawn.price * targetClient.holding.shares) * 0.4; // Pożyczka 40% wartości akcji
            
            if (pawnShop.cash >= loanAmount) {
                createPawnLoanOffer(pawnShop, targetClient.entity, targetClient.stockToPawn, targetClient.holding, loanAmount);
            }
        }
    });
}

function createPawnLoanOffer(pawnShop, targetEntity, stockToPawn, holding, loanAmount) {
    // Lombardy mają bardzo wysokie oprocentowanie
    const newInterestRate = 0.25; // 25% rocznie (stałe)
    const durationWeeks = 12; // 12 tygodni (kwartał) na spłatę

    // Zastawiamy wszystkie posiadane akcje danej spółki (uproszczenie)
    const quantity = holding.shares;
    
    // Ustaw cooldown na ofercie dla tej konkretnej spółki w portfelu
    const now = Date.now();
    const offerCooldownTime = BASE_DELAYS.quarterly / currentSpeedMultiplier;
    // Potrzebujemy miejsca do zapisania cooldownu - użyjmy obiektu stockToPawn
    if (!stockToPawn.pawnOfferCooldown) stockToPawn.pawnOfferCooldown = {};
    const entityId = (targetEntity === 'player') ? 'player' : targetEntity.id;
    
    if (stockToPawn.pawnOfferCooldown[entityId] && now < stockToPawn.pawnOfferCooldown[entityId]) {
        return; // Pomiń, ten cel jest na cooldownie
    }
    stockToPawn.pawnOfferCooldown[entityId] = now + offerCooldownTime;


    if (targetEntity === 'player') return;
    aiDecideOnPawnOffer(targetEntity, pawnShop, stockToPawn, quantity, loanAmount, newInterestRate, durationWeeks);
}

/**
 * Rozpoczyna aukcję na akcje przejęte z niespłaconej hipoteki.
 * @param {string} originalOwnerId - Kto stracił akcje ('player' lub ID bota)
 * @param {string} symbol - Symbol licytowanych akcji.
 * @param {number} quantity - Liczba akcji na aukcji.
 */
function startCollateralAuction(originalOwnerId, symbol, quantity) {
    if (currentCollateralAuction) return; // Już trwa inna aukcja

    const stock = stocks.find(s => s.symbol === symbol);
    if (!stock) return;

    const auctionDurationMinutes = 3;
    const auctionEndTime = getAuctionNow() + auctionDurationMinutes * 60 * 1000;
    const minPrice = stock.price * 0.7; // Cena minimalna 70% wartości rynkowej

    currentCollateralAuction = {
        stockSymbol: symbol,
        quantityAvailable: quantity,
        minPrice: minPrice,
        endTime: auctionEndTime,
        bids: [] // { bidderId, quantity, price }
    };

    // Usuń akcje z portfela dłużnika
    if (originalOwnerId === 'player') {
        if (playerPortfolio[symbol]) {
            // SCALONO: Sprawdzamy 'lockedShares' i odejmujemy od nich, a potem od zwykłych akcji
            const holding = playerPortfolio[symbol];
            if (holding.lockedShares >= quantity) {
                holding.lockedShares -= quantity;
            } else {
                const remainingToSeize = quantity - (holding.lockedShares || 0);
                holding.lockedShares = 0;
                holding.shares -= remainingToSeize; // Odejmij resztę z wolnych akcji
            }
            if (holding.shares <= 0) delete playerPortfolio[symbol];
            if (typeof notePlayerPositionLoss === 'function') notePlayerPositionLoss(symbol, quantity, 'licytacja akcji z zastawu (niespłacona pożyczka)');
        }
    } else {
        const ai = aiCompetitors.find(a => a.id === originalOwnerId);
        if (ai && ai.portfolio[symbol]) {
             // SCALONO: Logika 'lockedShares' dla AI
             const holding = ai.portfolio[symbol];
             if (holding.lockedShares >= quantity) {
                holding.lockedShares -= quantity;
             } else {
                const remainingToSeize = quantity - (holding.lockedShares || 0);
                holding.lockedShares = 0;
                holding.shares -= remainingToSeize;
             }
             if (ai.portfolio[symbol].shares <= 0) delete ai.portfolio[symbol];
        }
    }
    // UWAGA: Te akcje formalnie "znikają" na czas aukcji. Zostaną dodane do zwycięzcy.

    logEvent(` AUKCJA AKCJI! ${quantity} szt. ${symbol} trafia na licytację (cena min. ${formatZl(minPrice, 2)}). Aukcja trwa ${auctionDurationMinutes} min.`, 'warning');
    showToast(` AUKCJA AKCJI ${symbol}! Sprawdź Bank Centralny.`, 'warning', 10000);

    // Zaplanuj rozstrzygnięcie
    const delay = auctionEndTime - Date.now();
    // SCALONO: Twoja wersja miała 'setTimeout', ale w 'main.js' jest pętla sprawdzająca.
    // Usuwam 'setTimeout', aby polegać na pętli z 'main.js' (która sprawdza `currentCollateralAuction.endTime`)
    // setTimeout(resolveCollateralAuction, delay); 

    if (document.getElementById('bank-modal')?.style.display === 'block') openBankModal();
}

function placeCollateralBid(bidder, quantity, price) {
    if (!currentCollateralAuction || getAuctionNow() > currentCollateralAuction.endTime) {
        if (bidder === 'player') showToast("Aukcja akcji nie jest aktywna.");
        return false;
    }
    if (isNaN(quantity) || quantity <= 0 || quantity > currentCollateralAuction.quantityAvailable ||
        isNaN(price) || price < currentCollateralAuction.minPrice) {
        if (bidder === 'player') showToast(`Wprowadź poprawną ilość (max ${currentCollateralAuction.quantityAvailable}) i cenę (min ${formatZl(currentCollateralAuction.minPrice, 2)}).`);
        return false;
    }

    const bidderId = (bidder === 'player') ? 'player' : bidder.id;
    const bidderCash = (bidder === 'player') ? playerCash : bidder.cash;
    const totalCost = quantity * price;

    if (bidderCash < totalCost) {
        if (bidder === 'player') showToast("Nie masz wystarczająco środków na złożenie tej oferty.");
        return false;
    }

    currentCollateralAuction.bids.push({ bidderId, quantity, price });

    if (bidder === 'player') {
        logEvent(`Złożono ofertę zakupu ${quantity} akcji ${currentCollateralAuction.stockSymbol} po ${formatZl(price, 2)}.`, 'review');
        showToast("Oferta na akcje złożona!", 'success');
        openBankModal();
    } else {
        console.log(`[AI] ${bidder.name} złożył ofertę na ${quantity} akcji ${currentCollateralAuction.stockSymbol} po ${formatZl(price, 2)}.`);
    }
    return true;
}

function resolveCollateralAuction() {
    if (!currentCollateralAuction) return;
    const { stockSymbol, bids } = currentCollateralAuction;
    let remainingQuantity = currentCollateralAuction.quantityAvailable;
    const stock = stocks.find(s => s.symbol === stockSymbol); // Potrzebne do aktualizacji portfela

    logEvent(`🔔 Aukcja akcji ${stockSymbol} zakończona! Rozpoczyna się alokacja.`, 'market');
    bids.sort((a, b) => b.price - a.price); // Najwyższa cena pierwsza

    for (const bid of bids) {
        if (remainingQuantity <= 0) break;
        const quantityToAllocate = Math.min(bid.quantity, remainingQuantity);
        const totalCost = quantityToAllocate * bid.price;

        let bidderObject = (bid.bidderId === 'player') ? 'player' : aiCompetitors.find(ai => ai.id === bid.bidderId);
        if (!bidderObject) continue;
        const bidderCash = (bidderObject === 'player') ? playerCash : bidderObject.cash;

        if (bidderCash >= totalCost) {
            // Pobierz kasę
            if (bidderObject === 'player') playerCash -= totalCost;
            else bidderObject.cash -= totalCost;

            // Dodaj akcje do portfela zwycięzcy
            const targetPortfolio = (bidderObject === 'player') ? playerPortfolio : bidderObject.portfolio;
            if (targetPortfolio[stockSymbol]) {
                const holding = targetPortfolio[stockSymbol];
                const oldVal = holding.avgPrice * holding.shares;
                holding.shares += quantityToAllocate;
                holding.avgPrice = (oldVal + totalCost) / holding.shares;
            } else {
                targetPortfolio[stockSymbol] = { shares: quantityToAllocate, avgPrice: bid.price };
            }

            remainingQuantity -= quantityToAllocate;

            // Informacje
            if (bid.bidderId === 'player') {
                logEvent(`✅ Wygrałeś ${quantityToAllocate} akcji ${stockSymbol} na aukcji po cenie ${formatZl(bid.price, 2)}!`, 'success');
                displayCash(); displayPortfolio();
            } else {
                console.log(`[AI] ${bidderObject.name} wygrał ${quantityToAllocate} akcji ${stockSymbol} po ${formatZl(bid.price, 2)}.`);
            }

            // Pieniądze z aukcji trafiają do banku hipotecznego (uproszczone - na razie do BC)
            centralBank.funds += totalCost;

        } else if (bid.bidderId === 'player') {
            logEvent(`⚠️ Twoja oferta na akcje ${stockSymbol} została odrzucona (brak środków)!`, 'error');
        }
    }
    
    // SCALONO: Logika dla niesprzedanych akcji (jeśli jakieś zostały)
    if (remainingQuantity > 0) {
        logEvent(`Aukcja ${stockSymbol} zakończona. ${remainingQuantity} akcji nie znalazło nabywcy i przepada.`);
        // Te akcje po prostu znikają z rynku (nie są dodawane do nikogo).
    }

    currentCollateralAuction = null;
    logEvent("Alokacja akcji z aukcji zakończona.", 'market');
    if (document.getElementById('bank-modal')?.style.display === 'block') openBankModal();
}

function issueRescueBond(stock) {
    // Oblicz, ile kapitału potrzeba (np. 30% obecnego długu)
    const capitalNeeded = stock.balanceSheet.liabilities * 0.3;
    if (capitalNeeded <= 0) return; // Nie emituj, jeśli nie ma długu lub potrzeba 0

    const faceValue = 1000;
    const quantityToIssue = Math.ceil(capitalNeeded / faceValue);
    if (quantityToIssue <= 0) return;

    // Wyższe oprocentowanie i ryzyko zależne od kondycji
    const baseInterest = 0.08; // Wyższa baza niż normalnie
    const healthPenaltyInterest = Math.abs(stock.financialHealth) * 0.015; // +1.5% za każdy pkt poniżej 0
    const volatilityRiskBonus = stock.volatilityFactor * 0.05; // Ryzyko rośnie ze zmiennością
    const finalInterest = baseInterest + healthPenaltyInterest;
    const finalRisk = Math.min(0.9, 0.3 + Math.abs(stock.financialHealth) * 0.1 + volatilityRiskBonus); // Ryzyko 30%-90%

    const duration = getRandomIntInRange(15, 35); // Krótszy/Średni termin

    const newBondOffer = {
        id: `res_bond_${stock.symbol}_${Date.now()}`,
        issuerName: `${stock.name} (Ratunkowa)`, // Oznacz nazwę
        issuerSymbol: stock.symbol, // ---> WAŻNE: Dodaj symbol emitenta <---
        type: 'Korporacyjna Ratunkowa 🆘', // Oznacz typ
        interestRate: finalInterest,
        durationMinutes: duration,
        risk: finalRisk,
        faceValue: faceValue,
        available: quantityToIssue,
        isRescueBond: true // ---> Dodaj flagę <---
    };

    activeBonds.push(newBondOffer);
    logEvent(`🆘 Emisja Ratunkowa Obligacji! ${stock.name} emituje ${quantityToIssue} obligacji (${formatNumberPl((finalInterest * 100), 1)}%, Ryzyko: ${formatNumberPl((finalRisk * 100), 0)}%) by pokryć długi!`, 'market');
    showToast(`🆘 ${stock.name} emituje obligacje ratunkowe!`, 'warning');

    // Zapobiegaj natychmiastowej kolejnej emisji (np. cooldown na kwartał)
    stock.rescueActionCooldown = Date.now() + BASE_DELAYS.quarterly / currentSpeedMultiplier;

    // Odśwież widok rynku obligacji, jeśli otwarty
    if (document.getElementById('bank-modal')?.style.display === 'block' && document.getElementById('bank-content-bonds')?.style.display === 'block') {
        if (typeof renderBondMarketInBank === 'function') renderBondMarketInBank();
    }
}

function sellSharesToInvestmentBank(bankId, symbol, quantity) {
    const bank = commercialBanks.find(b => b.id === bankId);
    const stock = stocks.find(s => s.symbol === symbol);
    const holding = playerPortfolio[symbol];

    // SCALONO: Dodano sprawdzenie `holding.lockedShares`
    const availableShares = holding ? holding.shares - (holding.lockedShares || 0) : 0;
    if (!bank || bank.type !== BANK_TYPES.INVESTMENT || !stock || !holding || availableShares < quantity) {
        showToast("Wystąpił błąd podczas sprzedaży (sprawdź, czy masz wystarczająco *dostępnych* akcji).");
        return;
    }

    // Cena odkupu: 95% ceny rynkowej, obniżona dla słabych spółek
    let priceMultiplier = 0.95;
    if (stock.financialHealth < 0) priceMultiplier -= 0.05;
    if (stock.financialHealth < -2) priceMultiplier -= 0.05;
    const purchasePrice = stock.price * priceMultiplier;
    const totalCostForBank = purchasePrice * quantity;

    if (bank.cash < totalCostForBank) {
        showToast(`${getBankLabel(bank)} nie ma wystarczająco gotówki, aby odkupić te akcje.`);
        return;
    }

    // Transakcja
    bank.cash -= totalCostForBank;
    playerCash += totalCostForBank;

    // Aktualizacja portfela gracza
    holding.shares -= quantity;
    if (holding.shares <= 0) {
        delete playerPortfolio[symbol];
    }

    // Aktualizacja portfela banku
    if (bank.stockPortfolio[symbol]) {
        const bankHolding = bank.stockPortfolio[symbol];
        const oldTotalValue = bankHolding.avgPrice * bankHolding.shares;
        const newTotalValue = oldTotalValue + totalCostForBank;
        bankHolding.shares += quantity;
        bankHolding.avgPrice = newTotalValue / bankHolding.shares;
    } else {
        bank.stockPortfolio[symbol] = { shares: quantity, avgPrice: purchasePrice };
    }

    logEvent(`Sprzedałeś ${quantity} akcji ${symbol} bankowi ${bank.name} po ${formatZl(purchasePrice, 2)}.`, 'review');
    displayCash();
    displayPortfolio();
}

function buySharesFromInvestmentBank(bankId, symbol) {
    const bank = commercialBanks.find(b => b.id === bankId);
    const stock = stocks.find(s => s.symbol === symbol);
    const bankHolding = bank?.stockPortfolio[symbol];
    const inputElement = document.getElementById(`buy-from-bank-${bankId}-${symbol}`);
    const quantity = inputElement ? inputElement.valueAsNumber : 0;

    if (!bank || !stock || !bankHolding || bankHolding.shares < quantity || isNaN(quantity) || quantity <= 0) {
        showToast("Nie można zrealizować tej transakcji (sprawdź ilość lub dostępność).");
        return;
    }

    const sellPrice = stock.price * 1.10; // Cena z marżą +10%
    const totalCost = sellPrice * quantity;

    if (playerCash < totalCost) {
        showToast("Nie masz wystarczająco gotówki.");
        return;
    }

    // Transakcja
    playerCash -= totalCost;
    bank.cash += totalCost;

    // Aktualizacja portfela banku
    bankHolding.shares -= quantity;
    if (bankHolding.shares <= 0) {
        delete bank.stockPortfolio[symbol];
    }

    // Aktualizacja portfela gracza
    if (playerPortfolio[symbol]) {
        const playerHolding = playerPortfolio[symbol];
        const oldTotalValue = playerHolding.avgPrice * playerHolding.shares;
        const newTotalValue = oldTotalValue + totalCost;
        playerHolding.shares += quantity;
        playerHolding.avgPrice = newTotalValue / playerHolding.shares;
    } else {
        playerPortfolio[symbol] = { shares: quantity, avgPrice: sellPrice };
    }

    logEvent(`Kupiłeś ${quantity} akcji ${symbol} od banku ${bank.name} po ${formatZl(sellPrice, 2)}.`, 'review');
    displayCash();
    displayPortfolio();
    renderCommercialBanksList(); // Odśwież listę banków, bo zmieniła się dostępność akcji
}

function checkMortgageDefaults() {
    const now = Date.now();
    let auctionStartedThisCycle = false; // Flaga, aby uruchomić max jedną aukcję na cykl

    // --- 👇 ZAKTUALIZOWANA LOGIKA: Sprawdź hipoteki AI 👇 ---
    if (!auctionStartedThisCycle) { // Sprawdzaj AI tylko, jeśli gracz nie stracił akcji w tym cyklu
        for (const ai of aiCompetitors) { // Pętla po wszystkich botach
            if (!ai.loans || ai.loans.length === 0) continue; // Pomiń AI bez pożyczek

            for (let i = ai.loans.length - 1; i >= 0; i--) { // Pętla po pożyczkach bota
                const loan = ai.loans[i];
                // Sprawdź, czy to hipoteka, termin minął i nie jest spłacona
                if (loan.collateral && now >= loan.maturityDate && loan.amount > 0.01) {
                    logEvent(`⏰ ${ai.name} nie spłacił hipoteki pod zastaw ${loan.collateral.quantity} ${loan.collateral.symbol}! Akcje trafiają na aukcję.`, 'market');

                    // Uruchom aukcję (funkcja sama usunie akcje z portfela AI)
                    startCollateralAuction(ai.id, loan.collateral.symbol, loan.collateral.quantity);

                    // Usuń niespłaconą pożyczkę z listy AI
                    ai.loans.splice(i, 1);

                    // Znajdź i usuń pożyczkę z portfela banku
                    const bank = commercialBanks.find(b => b.id === loan.bankId);
                     if (bank && bank.loanPortfolio[ai.id]) { // Użyj ID bota
                        const bankLoanIndex = bank.loanPortfolio[ai.id].findIndex(bl => bl.id === loan.id);
                        if (bankLoanIndex !== -1) {
                            bank.loanPortfolio[ai.id].splice(bankLoanIndex, 1);
                        }
                    }

                    auctionStartedThisCycle = true; // Uruchomiono aukcję
                    break; // Tylko jedna aukcja AI na cykl dla danego bota
                }
            }
            if (auctionStartedThisCycle) break; // Przerwij zewnętrzną pętlę AI, jeśli uruchomiono aukcję
        }
    }
    // --- 👆 KONIEC ZAKTUALIZOWANEJ LOGIKI 👆 ---
}

/**
 * Zmienia bank komercyjny przypisany do spółki.
 * @param {string} symbol - Symbol spółki.
 * @param {string} newBankId - ID nowego banku.
 */
function changeCompanyBank(symbol, newBankId) {
    const stock = stocks.find(s => s.symbol === symbol);
    const newBank = commercialBanks.find(b => b.id === newBankId && b.isActive);

    // Walidacja (bez zmian)
    if (!stock || stock.assetType) { console.error("..."); return; }
    if (!newBank) { showToast("Wybrany bank jest nieaktywny lub nie istnieje."); return; }
    if (stock.bankAccountId === newBankId) { showToast(`Spółka ${stock.name} już korzysta z usług banku ${newBank.name}.`); return; }

    const oldBankId = stock.bankAccountId;
    const oldBank = commercialBanks.find(b => b.id === oldBankId);

    // --- 👇 NOWA LOGIKA TRANSFERU 👇 ---
    // 1. Transfer gotówki spółki
    const cashToTransfer = stock.cash;
    if (oldBank) {
        oldBank.cash -= cashToTransfer; // Zmniejsz gotówkę starego banku
    }
    newBank.cash += cashToTransfer; // Zwiększ gotówkę nowego banku
    // `stock.cash` pozostaje bez zmian

    // 2. Transfer kredytów spółki (jeśli istnieją)
    let transferredLoanAmount = 0;
    if (oldBank && oldBank.loanPortfolio[symbol]) {
        transferredLoanAmount = oldBank.loanPortfolio[symbol];
        // Przenieś kredyt do nowego banku
        newBank.loanPortfolio[symbol] = (newBank.loanPortfolio[symbol] || 0) + transferredLoanAmount;
        // Usuń kredyt ze starego banku
        delete oldBank.loanPortfolio[symbol];

        // Symulacja przepływu środków między bankami (nowy bank "spłaca" stary)
        oldBank.cash += transferredLoanAmount; // Stary bank odzyskuje środki
        newBank.cash -= transferredLoanAmount; // Nowy bank wydaje środki na przejęcie kredytu
        logEvent(` Kredyt spółki ${symbol} (${formatZl(transferredLoanAmount, 0)}) został przeniesiony do ${newBank.name}.`);
    }
    // --- 👆 KONIEC NOWEJ LOGIKI TRANSFERU 👆 ---

    // Aktualizacja przypisania banku i list klientów (bez zmian)
    if (oldBank) {
        const clientIndex = oldBank.corporateClients.indexOf(symbol);
        if (clientIndex > -1) oldBank.corporateClients.splice(clientIndex, 1);
    }
    stock.bankAccountId = newBankId;
    if (!newBank.corporateClients.includes(symbol)) {
        newBank.corporateClients.push(symbol);
    }

    logEvent(`🏦 Spółka ${stock.name} przenosi swój rachunek (saldo: ${formatZl(cashToTransfer, 0)}${transferredLoanAmount > 0 ? `, kredyt: ${formatZl(transferredLoanAmount, 0)}` : ''}) do banku ${newBank.name}.`, 'review');
    showToast(`Rachunek ${stock.name} przeniesiony do ${newBank.name}.`, 'success');

    // Odśwież widok panelu zarządzania (bez zmian)
    if (document.getElementById('management-modal')?.style.display === 'block' && document.getElementById('management-modal').dataset.currentSymbol === symbol) {
        openManagementModal(symbol);
    }
}

function applyTechnology(company, techId) {
    const research = company?.research;
    const tech = technologies[techId];

    if (
        !company ||
        company.isBankrupt ||
        !research ||
        research.isInvestment ||
        !tech ||
        research.currentTech !== techId ||
        !research.isResearching
    ) {
        return false;
    }

    const progress = Number(research.progress);
    const required = Number(tech.cost);

    if (
        !Number.isFinite(progress) ||
        !Number.isFinite(required) ||
        required <= 0 ||
        progress < required
    ) {
        return false;
    }

    if (!Array.isArray(research.unlockedTechs)) {
        research.unlockedTechs = [];
    }

    if (research.unlockedTechs.includes(techId)) {
        research.currentTech = null;
        research.progress = 0;
        research.isResearching = false;
        research.researchPaused = false;
        research.choiceAvailableUntil = null;
        research.choiceRemainingGameMs = null;
        return false;
    }

    if (typeof tech.applyEffect === 'function') {
        tech.applyEffect(company);
    }

    research.unlockedTechs.push(techId);
    research.currentTech = null;
    research.progress = 0;
    research.isResearching = false;
    research.researchPaused = false;
    research.choiceAvailableUntil = null;
    research.choiceRemainingGameMs = null;

    logEvent(
        `${company.name} ukończyła badanie „${tech.name}”.`,
        'company'
    );

    const available = getAvailableCompanyResearch(company);

    if (available.length === 0) {
        logEvent(
            `${company.name}: brak kolejnych dostępnych badań ` +
            'w obecnej specjalizacji.',
            'company'
        );

        return true;
    }

    if (company.researchUnlocks?.canInterfere) {
        research.choiceRemainingGameMs = 15000;

        // Pole pozostaje sygnałem dla dotychczasowych elementów UI.
        research.choiceAvailableUntil = Date.now() + 15000;
        research.isResearching = true;

        logEvent(
            `${company.name} czeka na wybór kolejnego badania. ` +
            'Czas decyzji: 15 sekund symulacji.',
            'company'
        );
    } else {
        const affordable = getAvailableCompanyResearch(company, true);

        if (affordable.length > 0) {
            startCompanyResearch(
                company,
                getRandomElement(affordable)
            );
        } else {
            logEvent(
                `${company.name}: brak środków na kolejne badanie.`,
                'company'
            );
        }
    }

    return true;
}
// Funkcja pomocnicza do rozpoczynania kolejnej inwestycji bankowej
function startNextBankInvestment(stock, nextInvestmentId, bankData) {
    const nextInvestment = bankInvestments[nextInvestmentId];
    const completedCount = stock.research.completedInvestments[nextInvestmentId] || 0;
    const requiredProgress = nextInvestment.baseCost + (completedCount * nextInvestment.increaseDurationPoints);
    const initialCashCost = nextInvestment.initialCashCost || 0;

    stock.research.currentInvestmentId = nextInvestmentId;
    stock.research.progress = 0;
    stock.research.requiredProgress = requiredProgress; // Zapisz wymagany postęp dla tej realizacji
    stock.research.investmentPaused = false; // Resetuj pauzę

    // Sprawdź, czy bank stać na rozpoczęcie
    if (bankData.cash >= initialCashCost) {
        bankData.cash -= initialCashCost;
        stock.research.isResearching = true;
        if(initialCashCost > 0) logEvent(`💸 ${getBankLabel(stock)} rozpoczyna kolejną inwestycję: "${nextInvestment.name}" (Poziom ${completedCount + 1}) kosztem ${formatZl(initialCashCost, 0)}. Czas: ${Math.round(requiredProgress / BANK_INVESTMENT_POINT_EQUIVALENT_MINUTE)} min.`);
        else logEvent(`▶️ ${getBankLabel(stock)} rozpoczyna kolejną inwestycję: "${nextInvestment.name}" (Poziom ${completedCount + 1}). Czas: ${Math.round(requiredProgress / BANK_INVESTMENT_POINT_EQUIVALENT_MINUTE)} min.`);
    } else {
        stock.research.isResearching = false;
        stock.research.investmentPaused = true; // Zapauzuj
        logEvent(`⏸️ ${getBankLabel(stock)} chciał rozpocząć inwestycję "${nextInvestment.name}", ale brakuje środków (${formatZl(initialCashCost, 0)}). Inwestycje wstrzymane.`);
    }
}

function applyBankInvestmentEffect(stock, completedInvestmentId) {
    const investment = bankInvestments[completedInvestmentId];
    const bankData = commercialBanks.find(b => b.id === stock.bankData.id);

    if (!investment || !bankData) {
        console.error(`Błąd przy aplikowaniu efektu inwestycji ${completedInvestmentId} dla ${stock.symbol}`);
        stock.research.isResearching = false; // Zatrzymaj proces w razie błędu
        return;
    }

    // 1. Zastosuj efekt ukończonej inwestycji
    investment.applyEffect(stock, bankData);

    // 2. Zaktualizuj licznik ukończonych
    stock.research.completedInvestments[completedInvestmentId]++;
    const currentLevel = stock.research.completedInvestments[completedInvestmentId];
    logEvent(`✅ ${getBankLabel(stock)} zakończył inwestycję "${investment.name}" (Poziom ${currentLevel}).`);

    // 3. Sprawdź, czy osiągnięto maksymalny poziom
    if (investment.maxLevel && currentLevel >= investment.maxLevel) {
        logEvent(`ℹ️ ${getBankLabel(stock)} osiągnął maksymalny poziom inwestycji "${investment.name}".`);
        // Wybierz inną inwestycję (która nie jest na max poziomie)
        const availableInvestmentIds = Object.keys(bankInvestments).filter(id => {
            const inv = bankInvestments[id];
            const completedCount = stock.research.completedInvestments[id] || 0;
            return !inv.maxLevel || completedCount < inv.maxLevel;
        });
        if (availableInvestmentIds.length === 0) {
            logEvent(`🎉 ${getBankLabel(stock)} zrealizował wszystkie dostępne inwestycje!`);
            stock.research.isResearching = false;
            stock.research.currentInvestmentId = null;
            return;
        }
        const nextInvestmentId = getRandomElement(availableInvestmentIds);
        startNextBankInvestment(stock, nextInvestmentId, bankData);

    } else {
        // 4. Wybierz losowo następną inwestycję (może być ta sama)
        const availableInvestmentIds = Object.keys(bankInvestments).filter(id => {
            const inv = bankInvestments[id];
            const completedCount = stock.research.completedInvestments[id] || 0;
            return !inv.maxLevel || completedCount < inv.maxLevel; // Tylko te, które nie są na max poziomie
        });
         if (availableInvestmentIds.length === 0) { // Na wszelki wypadek
            logEvent(`🎉 ${getBankLabel(stock)} zrealizował wszystkie dostępne inwestycje!`);
            stock.research.isResearching = false;
            stock.research.currentInvestmentId = null;
            return;
        }
        const nextInvestmentId = getRandomElement(availableInvestmentIds);
        startNextBankInvestment(stock, nextInvestmentId, bankData);
    }
}

function updateResearchProgress(deltaTime) {
    const researchPoints = deltaTime / 2500; // Ilość punktów postępu w tym cyklu

    stocks.forEach(stock => {
        // Pomiń, jeśli spółka nie ma systemu badań/inwestycji lub nie jest aktywny
        if (!stock.research || !stock.research.isResearching) return;

        // --- Logika dla Inwestycji Bankowych ---
        if (stock.research.isInvestment) {
            if (stock.research.currentInvestmentId) {
                // Dodaj punkty postępu
                stock.research.progress += researchPoints; // Banki na razie bez mnożników prędkości

                // Sprawdź, czy inwestycja została ukończona
                if (stock.research.progress >= stock.research.requiredProgress) {
                    applyBankInvestmentEffect(stock, stock.research.currentInvestmentId);
                }
            }
        }
        // --- Logika dla Standardowego R&D ---
        else {
            if (stock.research.currentTech) {
                let baseSpeedMultiplier = stock.research.researchSpeedMultiplier || 1.0;
                let ceoMultiplier = 1.0;
                if (stock.ceo && stock.ceo.traits) {
                    if (stock.ceo.traits.some(t => t.id === 'wizjoner')) ceoMultiplier *= 1.10;
                    if (stock.ceo.traits.some(t => t.id === 'glowa_w_chmurach')) ceoMultiplier *= 0.95;
                    if (stock.ceo.traits.some(t => t.id === 'geniusz_innowacji')) ceoMultiplier *= 1.25;
                    if (stock.ceo.traits.some(t => t.id === 'biurowy_dron')) ceoMultiplier *= 1.05;
                    if (stock.ceo.traits.some(t => t.id === 'ksiegowy')) ceoMultiplier *= 0.95;
                    if (stock.ceo.traits.some(t => t.id === 'lowca_glow')) ceoMultiplier *= 1.10;
                }
                if (stock.departments?.research?.level >= 3) { // 0.19.1b: spółka bez działu badań zatrzymywała grę
            baseSpeedMultiplier *= 1.10; // +10% prędkości
                }

                let phaseMultiplier = 1.0;
                if (stock.corporatePhase === CORPORATE_PHASES.INNOVATION_PUSH) {
                    phaseMultiplier = 1.5; // +50% prędkości badań
                } else if (stock.corporatePhase === CORPORATE_PHASES.DECLINE || stock.corporatePhase === CORPORATE_PHASES.SHADOW_DESCENT) {
                     phaseMultiplier = 0.7; // -30% prędkości w fazie spadku
                }

                // Dodaj punkty postępu
                stock.research.progress += researchPoints * getScienceResearchFactor() * (typeof getFacultyResearchFactor === 'function' ? getFacultyResearchFactor(stock) : 1) * (typeof getOfficeResearchFactor === 'function' ? getOfficeResearchFactor(stock) : 1) * baseSpeedMultiplier * ceoMultiplier * phaseMultiplier * (stock.deputies ? getDeputyFactor(stock, 'research') : 1) * (stock.partyCeo && isPartyCeo(stock, 'tech') ? PARTY_CEO_RULES.research : 1); // 0.17.3 R3: Inżynier

                // Sprawdź, czy badanie zostało ukończone
                const currentTechCost = technologies[stock.research.currentTech]?.cost;
                if (currentTechCost && stock.research.progress >= currentTechCost) {
                    logEvent(`💡 PRZEŁOM! ${stock.name} zakończył badania nad technologią: "${technologies[stock.research.currentTech].name}"!`);
                    applyTechnology(stock, stock.research.currentTech); // Wywołaj starą funkcję
                }
            }
        }
    });
}

function checkResearchChoiceTimers(deltaTime = 0) {
    const delta = Number(deltaTime);

    if (!Number.isFinite(delta) || delta < 0) return;

    for (const company of stocks) {
        const research = company.research;

        if (!research || research.isInvestment) continue;

        if (company.isBankrupt) {
            research.choiceAvailableUntil = null;
            research.choiceRemainingGameMs = null;
            continue;
        }

        if (research.currentTech || !research.choiceAvailableUntil) {
            research.choiceRemainingGameMs = null;
            continue;
        }

        // Starsza, aktywna decyzja otrzymuje pełne 15 s symulacji.
        if (
            !Number.isFinite(research.choiceRemainingGameMs) ||
            research.choiceRemainingGameMs < 0
        ) {
            research.choiceRemainingGameMs = 15000;
        }

        if (isGamePaused) continue;

        research.choiceRemainingGameMs = Math.max(
            0,
            research.choiceRemainingGameMs - delta
        );

        if (research.choiceRemainingGameMs > 0) continue;

        research.choiceAvailableUntil = null;
        research.choiceRemainingGameMs = null;
        research.isResearching = false;

        const available = getAvailableCompanyResearch(company, true);

        if (available.length > 0) {
            startCompanyResearch(
                company,
                getRandomElement(available)
            );
        } else {
            logEvent(
                `${company.name}: czas wyboru minął, ale brak ` +
                'dostępnego badania, na które spółkę stać.',
                'company'
            );
        }
    }
}

function updateResearchInstitutes() {
    // 1. Policz wszystkie technologie odblokowane przez inne firmy
    const totalTechsByType = {
        'wzmacnianie rozwoju': 0,
        'wzmacnianie pozycji na rynku': 0,
        'wzmacnianie ceny i zysków': 0
    };
    
    stocks.filter(s =>
            s.assetType !== 'ResearchInstitute' && // Nie licz instytutów
            s.research &&                           // Upewnij się, że obiekt research istnieje
            s.research.unlockedTechs &&             // Upewnij się, że tablica unlockedTechs istnieje
            s.research.unlockedTechs.length > 0     // Dopiero teraz sprawdź długość
          )
          .forEach(s => {
              s.research.unlockedTechs.forEach(techId => {
                  const tech = technologies[techId];
                  // Sprawdź, czy technologia istnieje i ma poprawny typ
                  if (tech && totalTechsByType.hasOwnProperty(tech.type)) {
                      totalTechsByType[tech.type]++;
                  }
              });
          });

    // 2. Znajdź instytuty badawcze
    const researchInstitutes = stocks.filter(s => s.assetType === 'ResearchInstitute');
    
    // 3. Zastosuj bonusy do każdego instytutu
    researchInstitutes.forEach(stock => {
        let healthBonus = 0;
        let volatilityModifier = 1.0;

        // 0.14.2 P1: technologie zysków nie ruszają już kursu bezpośrednio — podnoszą zysk z licencji (raport kwartalny),
        // a kurs dochodzi do wartości godziwej jak u każdej spółki.

        // Bonus do kondycji za technologie rozwoju
        healthBonus += totalTechsByType['wzmacnianie rozwoju'] * 0.02;

        // Bonus do stabilności (niższa zmienność) za technologie pozycji na rynku
        const marketPositionTechs = totalTechsByType['wzmacnianie pozycji na rynku'];
        volatilityModifier = Math.max(0.5, volatilityModifier - marketPositionTechs * 0.005); // -0.5% za każdą taką tech., najwyżej −50%
        
        // Zastosuj efekty: procentowy dryf ceny i stałe (nieskładane) modyfikatory.
        stock.financialHealth = Math.min(5, stock.financialHealth + healthBonus * 0.01);
        if (!Number.isFinite(stock.baseVolatilityFactor)) stock.baseVolatilityFactor = stock.volatilityFactor;
        stock.volatilityFactor = Math.max(0.1, stock.baseVolatilityFactor * volatilityModifier);
    });
}

// =================================================================================
// 0.14.2 P1: INSTYTUTY — ZYSK Z GRANTÓW I LICENCJI, WYCENA Z ZYSKÓW, RZADKA KONKURENCJA
// =================================================================================

const INSTITUTE_GRANT_INCOME = 30000;     // granty i zlecenia badawcze na kwartał (bez technologii na rynku)
const INSTITUTE_LICENCE_SCALE = 25000;    // licencje: 25 tys. PLN × √(technologie rynku) na kwartał (decyzja użytkownika: wzrost malejący, nie liniowy)
const INSTITUTE_COMPETITION_QUARTER_CHANCE = 1 / 6; // średnio raz na 1,5 roku gry (6 kwartałów)
const INSTITUTE_DESCRIPTIONS = {
    GUM: 'Gama Med Research to prywatny instytut badań medycznych. Prowadzi badania kliniczne na zlecenie spółek farmaceutycznych i biotechnologicznych, a z patentów sprzedaje licencje. Zarabia na grantach oraz na opłatach licencyjnych od technologii wdrażanych na rynku, więc rośnie razem z innowacyjnością całej gospodarki.',
    IBS: 'Instytut Badań Stosowanych przenosi wyniki nauki do przemysłu: projektuje prototypy, testuje materiały i certyfikuje rozwiązania dla spółek produkcyjnych i energetycznych. Przychody to zlecenia badawcze, granty i licencje od technologii, które spółki odblokowują na rynku. Spokojny, mało zmienny walor dla cierpliwych inwestorów.',
    UnG: 'Uniwersytet Nadmorski — spółka celowa uczelni, która komercjalizuje badania wydziałów: od chemii i biologii po informatykę. Utrzymuje się z grantów, programów badawczych i licencji na technologie wykorzystywane przez spółki giełdowe. Wycena zależy od tego, jak dużo nowych technologii pojawia się na rynku.'
};

/** Liczba technologii odblokowanych na całym rynku (podstawa licencji instytutów). */
function countMarketTechs() {
    return stocks.reduce((sum, s) => sum + (s.research?.unlockedTechs?.length || 0), 0);
}

/** Zysk kwartalny instytutu: granty + licencje od technologii rynku. */
function getInstituteQuarterlyIncome(techs = countMarketTechs()) {
    return INSTITUTE_GRANT_INCOME + Math.sqrt(Math.max(0, Number(techs) || 0)) * INSTITUTE_LICENCE_SCALE;
}

/** Co kwartał, rzadko: konkurencja instytutów — ruch kursu ±10–20%, tylko wpis w dzienniku (bez dymku). */
function maybeInstituteCompetitionEvent() {
    const institutes = stocks.filter(s => s.assetType === 'ResearchInstitute' && !s.isBankrupt);
    if (institutes.length < 2 || Math.random() >= INSTITUTE_COMPETITION_QUARTER_CHANCE) return null;
    const stock = getRandomElement(institutes);
    const up = Math.random() < 0.5;
    const change = getRandomInRange(0.10, 0.20) * (up ? 1 : -1);
    applyPriceEffect(stock.symbol, change, 'neutral');
    logEvent(up
        ? `🧪 Konkurencja instytutów: ${stock.name} wygrywa duży grant badawczy — kurs ${formatNumberPl((change * 100), 0)}%.`
        : `🧪 Konkurencja instytutów: ${stock.name} przegrywa spór patentowy z innym instytutem — kurs ${formatNumberPl((change * 100), 0)}%.`, 'market');
    return { symbol: stock.symbol, change };
}

/** 0.14.2 P9: migracja (wczytanie) — każda spółka z kotwicą wyceny: cena > 10× wartości godziwej → jednorazowa rewizja z wpisem. */
function migrateValuationOutliers() {
    const fixed = [];
    for (const stock of stocks) {
        if (stock.isBankrupt || stock.assetType === 'ResearchInstitute' || !hasValuationAnchor(stock) || !stock.fundamentals) continue; // instytuty: migrateResearchInstituteValuation
        updateFundamentalRatios(stock);
        const fair = Number(stock.fundamentals.fairValue);
        if (!(fair > 0) || !(stock.price > fair * 10)) continue;
        const old = stock.price;
        stock.price = fair;
        if (stock.currentCandle) Object.assign(stock.currentCandle, { close: fair, high: Math.max(stock.currentCandle.high, fair), low: Math.min(stock.currentCandle.low, fair) });
        updateFundamentalRatios(stock);
        fixed.push(stock.symbol);
        const owned = (typeof playerPortfolio === 'object' && playerPortfolio?.[stock.symbol]?.shares > 0) || (typeof playerWallet === 'object' && playerWallet?.portfolio?.[stock.symbol]?.shares > 0);
        logEvent(`📐 Rewizja wyceny: ${stock.name} — kurs ${formatZl(old, 2)} → ${formatZl(fair, 2)} (wartość godziwa z modelu ${stock.isBankStock ? 'banku: C/WK × kapitał' : stock.assetType === 'REIT' ? 'REIT: NAV' : stock.assetType ? 'usług finansowych: C/Z z podłogą C/WK' : 'spółki ze stratą: kapitał i przychody'}, 0.14.2).${owned ? ' Twoje akcje tracą nienależny zysk.' : ''}`, 'review');
    }
    return fixed;
}

/** Migracja (wczytanie, nowa gra): wycena instytutów z modelu zysku; kosmiczna cena (> 10× wartości godziwej) → jednorazowa rewizja. */
function migrateResearchInstituteValuation() {
    const fixed = [];
    for (const stock of stocks) {
        if (stock.research) stock.research.researchSpeedMultiplier = 1; // dawny bonus „sąsiada w tablicy”
        if (stock.assetType !== 'ResearchInstitute' || stock.isBankrupt) continue;
        if (!stock.balanceSheet) stock.balanceSheet = { assets: 0, liabilities: 0, shareCapital: 0, retainedEarnings: 0 };
        if (!stock.fundamentals?.instituteModel) {
            initializeFundamentals(stock, true);
            stock.fundamentals.instituteModel = true;
        }
        updateFundamentalRatios(stock);
        const fair = Number(stock.fundamentals.fairValue);
        if (fair > 0 && stock.price > fair * 10) {
            const old = stock.price;
            stock.price = fair;
            if (stock.currentCandle) Object.assign(stock.currentCandle, { close: fair, high: Math.max(stock.currentCandle.high, fair), low: Math.min(stock.currentCandle.low, fair) });
            updateFundamentalRatios(stock);
            fixed.push(stock.symbol);
            const owned = (typeof playerPortfolio === 'object' && playerPortfolio?.[stock.symbol]?.shares > 0) || (typeof playerWallet === 'object' && playerWallet?.portfolio?.[stock.symbol]?.shares > 0);
            logEvent(`🧪 Rewizja wyceny instytutu: ${stock.name} — kurs ${formatZl(old, 0)} → ${formatZl(fair, 2)} (wartość z zysków: granty i licencje). Poprzedni wzrost wynikał z błędu wyceny (0.14.2).${owned ? ' Twoje akcje tracą nienależny zysk.' : ''}`, 'review');
        }
    }
    return fixed;
}

function unlockResearchTier(symbol, tierName, cost) {
    const stock = stocks.find(s => s.symbol === symbol);
    let finalCost = cost;
    const playerRep = stock.reputation['player'];

    if (playerRep < REPUTATION_LEVELS.NEGATIVE) finalCost *= 1.10; // 10% drożej
    else if (playerRep >= REPUTATION_LEVELS.POSITIVE) finalCost *= 0.98; // 2% taniej
    if (!stock || playerCash < cost) {
        showToast("Za mało gotówki, aby odblokować ten poziom!", 'error');
        return;
    }
    if (stock.researchUnlocks[tierName]) {
        showToast("Ten poziom jest już odblokowany.", 'default');
        return;
    }

    playerCash -= cost;
    stock.researchUnlocks[tierName] = true;
    
    showToast("Dostęp odblokowany!", 'success');
    logEvent(`🔬 Odblokowałeś nowy poziom dostępu do R&D w ${stock.name}.`);

    displayCash();
    openResearchModal(symbol); // Odśwież widok panelu badań
}

function fundResearch(symbol) {
    const stock = stocks.find(s => s.symbol === symbol);
    const amountInput = document.getElementById('rd-funding-amount');
    const amount = amountInput.valueAsNumber;

    if (!stock || !amount || amount <= 0) {
        showToast("Wpisz poprawną kwotę.");
        return;
    }
    if (playerCash < amount) {
        showToast("Nie masz wystarczająco gotówki!");
        return;
    }

    if (!stock.research || stock.research.isInvestment || !stock.research.currentTech) {
        showToast("Spółka nie prowadzi teraz badania, które można sfinansować.");
        return;
    }

    playerCash -= amount;
    stock.research.progress += amount; // 1 PLN = 1 punkt postępu
    // Gracz płaci za zewnętrzne prace badawcze — środki opuszczają model (jawnie oznaczone).
    recordPayment('player', 'external:uslugi_badawcze', amount, `Finansowanie badań w ${stock.name}`);
    
    showToast(`Sfinansowano badania w ${stock.name} kwotą ${formatZl(amount, 2)}!`, 'success');
    logEvent(`🔬 Przyspieszono badania w ${stock.name} o ${amount} punktów.`);

    displayCash();
    openResearchModal(symbol); // Odśwież widok
    openManagementModal(symbol); // Odśwież też główny panel, by zaktualizować pasek
    amountInput.value = '';
}

function changeResearchSpecialization(symbol) {
    const company = stocks.find(stock => stock.symbol === symbol);
    const select = document.getElementById('rd-specialization-select');
    const research = company?.research;

    if (
        !company ||
        !research ||
        research.isInvestment ||
        !company.researchUnlocks?.canInfluence ||
        !select
    ) {
        return false;
    }

    if (research.currentTech) {
        showToast(
            'Najpierw ukończ obecne badanie. Zmiana kierunku nie może go porzucić.',
            'warning'
        );
        return false;
    }

    const allowed = [
        'wzmacnianie rozwoju',
        'wzmacnianie pozycji na rynku',
        'wzmacnianie ceny i zysków'
    ];

    const selected = select.value;

    if (
        !allowed.includes(selected) ||
        selected === research.specialization
    ) {
        return false;
    }

    research.specialization = selected;
    research.progress = 0;
    research.choiceAvailableUntil = null;
    research.isResearching = false;
    research.researchPaused = false;

    const affordable = getAvailableCompanyResearch(company, true);

    if (affordable.length > 0) {
        startCompanyResearch(
            company,
            getRandomElement(affordable)
        );
    }

    logEvent(
        `${company.name} zmienia kierunek badań na „${selected}”.`,
        'company'
    );

    openResearchModal(symbol);
    updateConstructionSectorUI();

    return true;
}

function processCeoActions(deltaTime) {
    stocks.forEach(stock => {
        if (!stock.ceo || !stock.ceo.traits) return;

        stock.ceo.traits.forEach(trait => {
            if (!stock.ceo.timers) stock.ceo.timers = {};

            // --- POCZĄTEK ZMIAN DLA CECHY KAPITALISTA ---
            if (trait.id === 'kapitalista') {
                if (stock.ceo.timers.buyback === undefined) {
                    stock.ceo.timers.buyback = getRandomIntInRange(4 * 60 * 1000, 7 * 60 * 1000);
                }
                // 0.17.3 R2: skup działa na liczniku, więc plan to prognoza z licznika; zdarzenie nie przesuwa się w czasie
                if (typeof planCompanyMove === 'function' && stock.ceo.timers.buyback <= BASE_DELAYS.weekly * WEEKS_PER_QUARTER) planCompanyMove(stock, 'buyback', null, macro.quarter + 1);
                stock.ceo.timers.buyback -= deltaTime;

                if (stock.ceo.timers.buyback <= 0) {
                    const sharesToBuy = Math.floor(stock.totalShares * 0.001); // Skup 0.1% akcji
                    const availableSharesOnMarket = getAvailableShares(stock);

                    if (sharesToBuy > 0 && sharesToBuy <= availableSharesOnMarket) {
                        // Inicjalizuj 'treasuryShares', jeśli nie istnieje
                        if (!stock.treasuryShares) stock.treasuryShares = 0;
                        
                        // Zamiast niszczyć akcje, dodajemy je do puli akcji własnych spółki
                        stock.treasuryShares += sharesToBuy;
                        
                        logEvent(`📈 [Kapitalista] Zarząd ${stock.name} ogłasza skup akcji własnych w celu podniesienia wartości dla akcjonariuszy!`, 'company');
                        if (stock.plannedMove?.type === 'buyback') { delete stock.plannedMove; if (typeof resolveTiedTips === 'function') resolveTiedTips(stock); }
                    }
                    stock.ceo.timers.buyback = getRandomIntInRange(4 * 60 * 1000, 7 * 60 * 1000); // Reset timera
                }
            }
            // --- KONIEC ZMIAN DLA CECHY KAPITALISTA ---

            if (trait.id === 'legenda') {
                if (stock.ceo.timers.legendBoost === undefined) {
                    stock.ceo.timers.legendBoost = 10 * 60 * 1000;
                }
                stock.ceo.timers.legendBoost -= deltaTime;

                if (stock.ceo.timers.legendBoost <= 0) {
                    applyPriceEffect(stock.symbol, 0.035, 'positive', 'review');
                    logEvent(`🏆 [Legenda] Charyzma prezesa ${stock.name} znów przyciąga inwestorów!`, 'company');
                    stock.ceo.timers.legendBoost = 10 * 60 * 1000; // Reset timera
                }
            }
        });
    });
}

function initiateCeoChange(symbol) {
    const stock = stocks.find(s => s.symbol === symbol);
    const playerShares = playerPortfolio[symbol]?.shares || 0;
    const ownershipPct = (playerShares / stock.totalShares) * 100;

    if (ownershipPct <= 50) {
        showToast("Musisz posiadać ponad 50% akcji, aby zainicjować zmianę prezesa!", 'error');
        return;
    }

    // Generujemy 3 kandydatów
    const deputies = (stock.deputies || []).slice(0, 2); // 0.17.3 R3: wiceprezesi na liście kandydatów
    const candidates = [...deputies, ...Array.from({ length: 3 - deputies.length }, () => generateCeoCandidate(stock))];
    
    // Obliczamy szansę na sukces
    const baseChance = 0.50;
    const bonusChance = (ownershipPct - 50) * 0.01;
    const successChance = Math.min(1.0, baseChance + bonusChance); // Ogranicz do 100%

    // Zapisujemy kandydatów tymczasowo w obiekcie spółki
    stock.ceoCandidates = candidates;
    
    openCeoChoiceModal(symbol, candidates, successChance);
}


function confirmCeoChange(symbol, candidateIndex) {
    const stock = stocks.find(s => s.symbol === symbol);
    if (!stock || !stock.ceoCandidates) return;

    const chosenCandidate = stock.ceoCandidates[candidateIndex];
    document.getElementById('ceo-choice-modal').style.display = 'none'; // Zamknij modal

    // --- POCZĄTEK POPRAWEK ---

    // 1. Oblicz i pobierz koszt operacji (5% wartości rynkowej)
    const marketCap = stock.price * stock.totalShares;
    const operationCost = marketCap * 0.05;

    // 2. Sprawdź, czy gracza stać NA TEN MOMENT
    // (Mógł wydać pieniądze, gdy okno wyboru było otwarte)
    if (playerCash < operationCost) {
        showToast("Brak środków! Nie stać Cię na przeprowadzenie operacji zmiany prezesa.", 'error');

        // Ustawiamy cooldown mimo wszystko, bo próba została podjęta i nie powiodła się
        stock.ceo.fireCooldown = Date.now() + (BASE_DELAYS.quarterly * 2 / currentSpeedMultiplier);
        delete stock.ceoCandidates;
        openManagementModal(symbol); // Odśwież widok
        return; // Zakończ funkcję
    }

    playerCash -= operationCost;
    displayCash(); // Natychmiast zaktualizuj gotówkę
    logEvent(`💸 Pobrano ${formatZl(operationCost, 2)} za próbę zwołania walnego zgromadzenia w ${stock.name}.`, 'review');


    const playerShares = playerPortfolio[symbol]?.shares || 0;
    const ownershipPct = (playerShares / stock.totalShares) * 100;
    const baseChance = 0.50;
    const bonusChance = (ownershipPct - 50) * 0.01;
    const successChance = Math.min(1.0, baseChance + bonusChance);
    if (typeof noteCeoRelationLoss === 'function') noteCeoRelationLoss(stock, CEO_RELATION_RULES.dismissalLoss, 'próba odwołania prezesa'); // 0.17.3

    if (Math.random() < successChance) {
        
        const oldCeo = stock.ceo; // Zapisujemy cały obiekt starego CEO
        replaceCeo(stock, chosenCandidate); // Przekazujemy wybranego kandydata
        logEvent(`👑 Zmiana warty w ${stock.name}! Po Twojej interwencji powołano nowego prezesa.`, 'review');
        showToast(`Sukces! W ${stock.name} powołano nowego prezesa.`, 'success');

       
        changeReputation('player', symbol, -10); // -10 za udaną "intrygę"

    } else {
        
        logEvent(`👑 Twoja próba powołania nowego prezesa w ${stock.name} nie powiodła się. Rada nadzorcza odrzuciła kandydaturę.`, 'review');
        showToast("Porażka! Rada nadzorcza zablokowała Twoją decyzję.", 'error');

        
        changeReputation('player', symbol, -25); // -25 za nieudaną próbę (wygląda to źle)
    }

    
    stock.ceo.fireCooldown = Date.now() + (BASE_DELAYS.quarterly * 2 / currentSpeedMultiplier);
    delete stock.ceoCandidates;
    openManagementModal(symbol); // Odśwież widok
}


function updateCeoTenureAndAge() {
    stocks.forEach(stock => {
        // Sprawdzamy tylko aktywne spółki z prezesami
        if (stock.ceo && !stock.isBankrupt && !stock.assetType) {
            
            // 1. Podstawowe starzenie prezesa
            stock.ceo.age += 1;
            stock.ceo.tenure += 4; // Dodajemy 4 kwartały do stażu
            
            // 2. NOWOŚĆ: Logika przejścia na emeryturę (start od 65 lat)
            if (stock.ceo.age >= 65) {
                // Szansa rośnie z każdym rokiem (65 lat = 15%, 66 lat = 30%, 70 lat = 90%)
                const retirementChance = (stock.ceo.age - 64) * 0.15; 
                
                if (Math.random() < retirementChance) {
                    logEvent(`👴 Prezes ${stock.ceo.name} (${stock.name}) przeszedł na zasłużoną emeryturę w wieku ${stock.ceo.age} lat.`, 'company');
                    
                    // Powołanie nowej osoby na miejsce starego prezesa
                    if (typeof generateCEO === 'function') {
                        generateCEO(stock);
                    }
                }
            }
        }
    });
}

// =================================================================================
// 0.15.1 M10: DZIENNIK RODOWY SPÓŁEK (mapa przejęć, córek i usamodzielnień — tryb deweloperski)
// =================================================================================

const GENEALOGY_LIMIT = 600;
let genealogyLog = [];
const GENEALOGY_KINDS = {
    subsidiary: 'zakłada córkę', spinoff: 'wydziela (spin-off)', carveout: 'wydziela córkę (carve-out)', independent: 'usamodzielnienie',
    controlSold: 'sprzedaż pakietu kontrolnego', absorbed: 'wchłonięcie', takeover: 'przejęcie', merger: 'fuzja', bankrupt: 'bankructwo',
    stake: 'pakiet', rename: 'zmiana nazwy'
};

/** Zdarzenie rodowe: rodzic (albo kupujący) → dziecko, z kwartałem i opcjonalnym udziałem. */
function noteGenealogy(kind, parent, child, extra = {}) {
    const name = s => (typeof s === 'string' ? stocks.find(x => x.symbol === s)?.name : s?.name) || null;
    const sym = s => (typeof s === 'string' ? s : s?.symbol) || null;
    genealogyLog.push({ q: typeof macro === 'object' ? macro.quarter : 0, kind, parent: sym(parent), parentName: name(parent), child: sym(child), childName: name(child), ...extra });
    if (genealogyLog.length > GENEALOGY_LIMIT) genealogyLog.splice(0, genealogyLog.length - GENEALOGY_LIMIT);
}

/** Drzewo rodowe jako wcięta lista tekstu (korzenie: spółki, które nigdy nie były dzieckiem w dzienniku). */
function buildGenealogyTree() {
    const edgeKinds = new Set(['subsidiary', 'spinoff', 'carveout', 'controlSold', 'absorbed', 'takeover', 'merger', 'stake']);
    const children = {}, names = {}, isChild = new Set(), notes = {};
    for (const e of genealogyLog) {
        if (e.parent) names[e.parent] = e.parentName || names[e.parent];
        if (e.child) names[e.child] = e.childName || names[e.child];
        if (e.child) (notes[e.child] = notes[e.child] || []).push(`kw. ${e.q}: ${GENEALOGY_KINDS[e.kind] || e.kind}${e.parent && !edgeKinds.has(e.kind) ? ` (${e.parent})` : ''}${e.pct ? ` ${Math.round(e.pct * 100)}%` : ''}${e.note ? ` — ${e.note}` : ''}`);
        if (!edgeKinds.has(e.kind) || !e.parent || !e.child) continue;
        (children[e.parent] = children[e.parent] || []);
        if (!children[e.parent].some(c => c.child === e.child)) children[e.parent].push({ child: e.child, kind: e.kind, q: e.q });
        isChild.add(e.child);
    }
    const status = sym => { const s = stocks.find(x => x.symbol === sym); return !s ? 'poza grą' : s.delisted === 'absorbed' ? 'wchłonięta' : s.isBankrupt ? 'upadła' : s.isSubsidiaryOf ? `córka ${s.isSubsidiaryOf}` : 'samodzielna'; };
    const lines = [];
    const walk = (sym, depth, via, seen) => {
        lines.push(`${'    '.repeat(depth)}${depth ? '└ ' : ''}${names[sym] || sym} (${sym}) [${status(sym)}]${via ? ` ← ${GENEALOGY_KINDS[via.kind]} kw. ${via.q}` : ''}`);
        for (const n of (notes[sym] || []).slice(-4)) lines.push(`${'    '.repeat(depth + 1)}· ${n}`);
        if (seen.has(sym)) return;
        seen.add(sym);
        for (const c of children[sym] || []) walk(c.child, depth + 1, c, seen);
    };
    const roots = Object.keys(children).filter(sym => !isChild.has(sym)).sort((a, b) => (children[b]?.length || 0) - (children[a]?.length || 0));
    for (const root of roots) walk(root, 0, null, new Set());
    const orphans = Object.keys(notes).filter(sym => !children[sym] && !isChild.has(sym));
    if (orphans.length) { lines.push('', 'Inne zdarzenia:'); for (const sym of orphans) { lines.push(`${names[sym] || sym} (${sym}) [${status(sym)}]`); for (const n of notes[sym].slice(-3)) lines.push(`    · ${n}`); } }
    return lines.length ? lines.join('\n') : 'Dziennik rodowy jest pusty — jeszcze nie było przejęć, córek ani wydzieleń.';
}

function renderGenealogyDebug() {
    const box = document.getElementById('debug-genealogy');
    if (box) box.textContent = buildGenealogyTree();
}

function makeSubsidiary(parentStock, childStock) {
    if (!parentStock || !childStock || childStock.isSubsidiaryOf) {
        console.warn(`[makeSubsidiary] Błąd: Nie można utworzyć zależności dla ${parentStock?.symbol} -> ${childStock?.symbol}`);
        return; // Zabezpieczenie przed błędami lub ponownym ustawieniem
    }

    // Ustaw flagę zależności
    childStock.isSubsidiaryOf = parentStock.symbol;
    noteGenealogy('subsidiary', parentStock, childStock);

    // Dodaj do listy spółek zależnych rodzica (jeśli lista nie istnieje, stwórz ją)
    if (!parentStock.subsidiaries) {
        parentStock.subsidiaries = [];
    }
    // Upewnij się, że nie dodajemy duplikatu
    if (!parentStock.subsidiaries.includes(childStock.symbol)) {
        parentStock.subsidiaries.push(childStock.symbol);
    }

    // Zresetuj proces fuzji/przejęcia, jeśli jakiś był aktywny (na wypadek, gdyby to był wynik wpływu)
    childStock.mergerProcess = null;
    parentStock.mergerProcess = null; // Zresetuj też rodzica na wszelki wypadek

    // Zaloguj zdarzenie
    logEvent(`🏢 Spółka ${childStock.name} (${childStock.symbol}) stała się spółką zależną od ${parentStock.name} (${parentStock.symbol}) z powodu dominującego wpływu!`, 'review');
    showToast(`${childStock.name} jest teraz zależna od ${parentStock.name}!`, 'warning');

    // Opcjonalnie: Można tutaj dodać natychmiastowe efekty, np.
    // - Lekki boost dla ceny parentStock
    // - Lekki spadek zmienności childStock (większa stabilność pod kontrolą)
    applyPriceEffect(parentStock.symbol, 0.02, 'positive'); // +2% dla rodzica
    childStock.volatilityFactor *= 0.9; // Spółka zależna staje się stabilniejsza

    // Odśwież UI, aby pokazać zmiany (np. wcięcie w tabeli)
    displayStocks(getCurrentInputValues());
    // Jeśli modal zarządzania jest otwarty dla którejś z tych spółek, odśwież go
    if (document.getElementById('management-modal')?.style.display === 'block') {
         const currentSymbol = document.getElementById('management-modal').dataset.currentSymbol;
         if(currentSymbol === parentStock.symbol || currentSymbol === childStock.symbol) {
             openManagementModal(currentSymbol);
         }
    }
     // Odśwież też opis, jeśli jest otwarty
    if (document.getElementById('description-modal')?.style.display === 'block') {
        const currentSymbol = typeof companyCardView !== 'undefined' ? companyCardView.symbol : null;
         if(currentSymbol === parentStock.symbol || currentSymbol === childStock.symbol) {
             openDescriptionModal(currentSymbol);
         }
    }
}

function updateInfluence() {
    // 1. Filtruj aktywne, niezależne spółki, które mają system wpływów
    const regularStocks = stocks.filter(s => s.influence && !s.isSubsidiaryOf);

    // 2. Oblicz wywierany wpływ (tylko od aktywnych)
    regularStocks.forEach(sourceStock => {
        sourceStock.influence.exerted = {}; // Resetuj wywierany wpływ
        const sourceMarketCap = sourceStock.price * sourceStock.totalShares;

        // Wpływ jest wywierany na WSZYSTKIE spółki (nawet zależne, ale nie na siebie)
        stocks.filter(s => s.influence && s.symbol !== sourceStock.symbol).forEach(targetStock => {
            const targetMarketCap = targetStock.price * targetStock.totalShares;
            let currentInfluence = 0;

            // 1. Wpływ rozmiaru
            if (sourceMarketCap > targetMarketCap) {
                currentInfluence += (sourceMarketCap / targetMarketCap - 1) * 2;
            }
            // 2. Wpływ kondycji
            currentInfluence += (sourceStock.financialHealth - targetStock.financialHealth) * 0.5;

            // 3. Wpływ posiadanych akcji (Holdingi)
            if (sourceStock.assetType === 'Holding' && sourceStock.holdingPortfolio[targetStock.symbol]) {
                const sharesHeld = sourceStock.holdingPortfolio[targetStock.symbol].quantity;
                const ownershipPct = (sharesHeld / targetStock.totalShares) * 100;
                currentInfluence += ownershipPct * 0.5;
            }
            
            // 4. Cechy CEO
            if (sourceStock.ceo?.traits?.some(t => t.id === 'rekin')) {
                currentInfluence *= 1.1;
            }

            // Ograniczenie i zapis
            currentInfluence = Math.max(0, Math.round(currentInfluence));
            if (currentInfluence > 0) {
                sourceStock.influence.exerted[targetStock.symbol] = currentInfluence;
            }
        });
    });

    // 3. Agreguj otrzymywany wpływ dla WSZYSTKICH spółek (nawet zależnych)
    stocks.filter(s => s.influence).forEach(targetStock => {
        targetStock.influence.received = {};
        targetStock.influence.totalReceived = 0;
        // Sprawdź wpływ od wszystkich regularnych (niezależnych) spółek
        regularStocks.forEach(sourceStock => {
            if (sourceStock.influence.exerted[targetStock.symbol]) {
                const received = sourceStock.influence.exerted[targetStock.symbol];
                targetStock.influence.received[sourceStock.symbol] = received;
                targetStock.influence.totalReceived += received;
            }
        });
    });
}

/** 0.19.2d BD5: zakres i udział spółki miejskiej w pokryciu „Komunalne”, część finansuje się obligacjami komunalnymi. */
function getMunicipalMeta(comp) {
    const key = typeof MUNICIPAL_SCOPES === 'object' ? Object.keys(MUNICIPAL_SCOPES).find(k => comp.name.includes(k)) : null;
    return { scope: comp.scope || (key ? MUNICIPAL_SCOPES[key][0] : 'usługi komunalne'), cov: comp.cov ?? (key ? MUNICIPAL_SCOPES[key][1] : 2), ...(!comp.kantor && Math.random() < 0.35 ? { bonds: +(getLoanRate() + 0.01).toFixed(3) } : {}) };
}
/** 0.19.2d BD5: spółki miejskie w miastach poza Stolicą (wojewódzkie 2–4, powiatowe 1), także w miastach otwartych później. */
function ensureMunicipalCompanies() {
    if (typeof MUNICIPAL_TIER_TEMPLATES !== 'object' || typeof getOpenCities !== 'function') return;
    for (const c of getOpenCities()) {
        if (c === city || c.munInit) continue;
        c.munInit = true;
        const list = MUNICIPAL_TIER_TEMPLATES[c.tier] || [], n = c.tier === 2 ? getRandomIntInRange(2, Math.min(4, list.length)) : list.length;
        for (const t of list.slice(0, n)) {
            const name = t.name.replace('{c}', c.name);
            if (municipalCompanies.some(m => m.name === name) || stocks.some(s => s.name === name)) continue;
            municipalCompanies.push({ willList: Math.random() < 0.3, id: `mun_${c.id}_${t.name.slice(0, 3).toUpperCase()}`, name, type: t.type, budget: t.budget, baseIncome: t.budget * 0.1, city: c.id, ...getMunicipalMeta(t) });
        }
    }
}
/** Debiut spółki miejskiej: zapowiedź 2 kw. wcześniej (Giełda Brązowa), w granicach miękkiego limitu spółek. */
function processMunicipalDebuts() {
    for (const m of [...municipalCompanies]) if (m.debutQ != null && macro.quarter >= m.debutQ) { if (getListedCompanyCount() < LISTING_SOFT_CAP) listMunicipalCompany(m); else m.debutQ = null; }
}
function runMunicipalCompanyLogic() {
    if (Math.random() > 0.20) { // 20% szans rocznie na IPO
        return;
    }
    if (getListedCompanyCount() >= LISTING_SOFT_CAP) return; // 0.19.2d BD5: debiuty w granicach LISTING_SOFT_CAP
    const targetCompany = getRandomElement(municipalCompanies.filter(company => company.willList !== false && !company.kantor && company.debutQ == null)); // starsze zapisy bez znacznika: wszystkie mogą wejść
    if (!targetCompany) return;
    targetCompany.debutQ = (Number(macro?.quarter) || 0) + 2; // 0.19.2d BD5: zapowiedź debiutu
}
function listMunicipalCompany(targetCompany) {

    // Spółka wchodzi na giełdę
    logEvent(`🎉 IPO SPÓŁKI MIEJSKIEJ! ${targetCompany.name} wchodzi na Giełdę Brązową!`, 'success');

    const cityOwnershipPct = getRandomInRange(0.51, 0.95); // Miasto trzyma 51-95%
    const totalShares = getRandomIntInRange(20000, 50000);
    const initialPrice = (targetCompany.budget + targetCompany.baseIncome * 5) / totalShares; // Prosta wycena

    const newStock = {
        name: targetCompany.name,
        price: Math.max(10, initialPrice), // Cena min. 10 PLN
        volatilityFactor: getRandomInRange(0.2, 0.5), // Bardzo stabilne
        symbol: targetCompany.id,
        isMunicipal: true, // spółka miejska — miasto może dofinansowywać jej inwestycje
        hq: typeof getMunicipalCityId === 'function' ? getMunicipalCityId(targetCompany) : undefined, // 0.19.2d BD5: działa tylko w swoim mieście
        exchange: 'BRONZE', market: 'NH', marketSinceQ: typeof macro === 'object' ? macro.quarter : 0, // 0.15.6 E4: spółki miejskie debiutują na NewHorizons

        totalShares: totalShares,
        maxShares: totalShares * 2,
        sharesHeld: 0, insiderShares: 0, // pakiet miasta (stateOwnershipPct) jest poza wolnym obrotem — nie liczy się do sharesHeld
        sector: targetCompany.power ? ['Energia'] : ['Usługi', 'Nieruchomości'], // Uogólniony sektor, 0.17.2: miejska spółka energetyczna
        ...(targetCompany.power ? { power: targetCompany.power } : {}),
        financialHealth: 5, // Bardzo zdrowe
        lastReport: 'good',
        cash: targetCompany.budget,
        assetType: 'Municipal', // Nowy typ
        balanceSheet: { assets: targetCompany.budget * 2, liabilities: targetCompany.budget, shareCapital: totalShares * 10, retainedEarnings: 0 },
        quarterlyEarnings: targetCompany.baseIncome / 4,
        priceHistory: [], candlestickHistory: [], lineHistory: [], playerTransactions: [],
        
        isStateOwned: true, // Używamy tej flagi do oznaczenia własności publicznej (miejskiej)
        stateOwnershipPct: cityOwnershipPct,
        canBeTraded: true,
        cannotGoBankrupt: true, // Nigdy nie bankrutują
        
        dividendPolicy: Math.random() < 0.5 ? 'None' : 'Balanced', // 50/50
        dividendTimer: getRandomIntInRange(8*60*1000, 15*60*1000),
        estimatedDividend: 0,
        bankAccountId: null, 
        isBankStock: false
    };
    
    // Zainicjuj bilans, CEO itp.
    initializeBalanceSheetForStock(newStock); // Mimo że ma assetType, chcemy CEO itp.
    initializeDescriptionParts(newStock);
    generateCEO(newStock);
    
    stocks.push(newStock);
    if (typeof initializeFundamentals === 'function') initializeFundamentals(newStock, true); // U3: pełne wskaźniki (C/Z itd.) od debiutu

    // Usuń z listy spółek miejskich
    const index = municipalCompanies.findIndex(c => c.id === targetCompany.id);
    if (index > -1) municipalCompanies.splice(index, 1);
}

function runPrivateCompanyLogic() {
    privateCompanies.forEach(company => {
        company.developmentProgress += getRandomInRange(1, 5); // Powolny postęp co kwartał

        if (company.developmentProgress >= 100) {
            // Firma dojrzała - podejmuje decyzję
            company.developmentProgress = 0; // Reset
            const decision = Math.random();

            if (decision < 0.2) { // 20% szans na IPO
                logEvent(`📈 Firma prywatna ${company.name} decyduje się na wejście na Giełdę Brązową!`, 'market');
                // TODO: Logika IPO podobna do `runMunicipalCompanyLogic`, ale:
                // 1. Tworzy zwykłą spółkę (bez `cannotGoBankrupt`).
                // 2. Fundacja (FPF) otrzymuje `cityOwnership` procent akcji.
                // 3. Reszta akcji trafia na rynek.
            } else if (decision < 0.4) { // 20% szans na wejście do inkubatora
                logEvent(`🚀 Firma prywatna ${company.name} wchodzi do inkubatora jako startup!`, 'market');
                // TODO: Logika tworzenia `Startupu` na bazie `company.value`.
            } else {
                // 60% szans - pozostaje prywatna, ale rośnie
                company.value *= 1.2; // Wartość rośnie o 20%
                city.infrastructureLevel += 0.01; // Stały, mały bonus do infrastruktury
            }
        }
    });
}

function changeReputation(entityId, stockSymbol, change) {
    const stock = stocks.find(s => s.symbol === stockSymbol);
    if (!stock || !stock.reputation || stock.reputation[entityId] === undefined) return;

    let finalChange = change;

    // Jeśli relacje są przyjacielskie, kara jest mniejsza
    if (change < 0 && stock.reputation[entityId] >= REPUTATION_LEVELS.POSITIVE) {
        finalChange *= 0.8; // Zmniejszenie kary o 20%
    }

    stock.reputation[entityId] += finalChange;

    // Ograniczenie reputacji do przedziału -100 do 100
    if (stock.reputation[entityId] > 100) stock.reputation[entityId] = 100;
    if (stock.reputation[entityId] < -100) stock.reputation[entityId] = -100;

    // --- NOWY BLOK: Charyzma Lvl 2 i Lvl 5 (Egzekwowanie podłogi reputacji) ---
    if (entityId === 'player') {
        const charismaLevel = getSkillLevel('charisma');
        let reputationFloor = -100; // Domyślna podłoga

        const holding = playerPortfolio[stockSymbol];

        // Lvl 5: Jeśli masz 70%+, podłoga = 0 (ma wyższy priorytet)
        if (charismaLevel >= 5 && holding && (holding.shares / stock.totalShares) > 0.70) {
            reputationFloor = 0;
        }
        // Lvl 2: W przeciwnym razie, jeśli masz Lvl 2+, podłoga = 10
        else if (charismaLevel >= 2) {
            reputationFloor = 10;
        }

        // Zastosuj obliczoną podłogę
        if (stock.reputation[entityId] < reputationFloor) {
            stock.reputation[entityId] = reputationFloor;
        }
    }
    // --- KONIEC NOWEGO BLOKU ---

    console.log(`[REPUTACJA] Relacje ${entityId} z ${stockSymbol} zmieniły się o ${finalChange.toFixed(1)} i wynoszą teraz ${stock.reputation[entityId].toFixed(1)}`);
}

function applyPriceEffect(stockSymbol, percentageChange, eventType, eventCategory = 'company') {
    const stock = stocks.find(s => s.symbol === stockSymbol);
    if (!stock) return;
    if (percentageChange < 0 && eventCategory === 'company' && stock.deputies) percentageChange *= getDeputyFactor(stock, 'resistance'); // 0.17.3 R3: Prawnik

    // ===>>> NOWY BLOK: TARCZA PR (PR SHIELD CHECK) <<<===
    if (percentageChange < 0 && stock.prShieldExpiry && Date.now() < stock.prShieldExpiry) {
        logEvent(`🛡️ Tarcza PR (artykuł sponsorowany) ochroniła ${stock.name} przed negatywnym zdarzeniem!`, 'review');
        showToast(`Pozytywny PR ochronił ${stock.name} przed negatywnym eventem!`, 'success');
        
        // Opcjonalnie: Tarcza zużywa się po jednej obronie
        // stock.prShieldExpiry = null; 
        
        return; // ZATRZYMAJ negatywny efekt
    }

    if (
        percentageChange < 0 &&
        eventCategory === 'company' &&
        stock.ceo?.traits?.some(t => t.id === 'czlowiek_z_ludu')
    ) {
        logEvent(`🛡️ [Człowiek z Ludu] Reputacja prezesa ${stock.name} ochroniła firmę przed negatywnymi skutkami zdarzenia!`);
        return; 
    }
    if (
        percentageChange < 0 &&
        (eventCategory === 'market' || eventCategory === 'sector') &&
        stock.ceo?.traits?.some(t => t.id === 'tytan_przemyslu')
    ) {
        logEvent(`🛡️ [Tytan Przemysłu] Niewzruszona pozycja ${stock.name} na rynku uchroniła ją przed negatywnym zdarzeniem!`);
        return; 
    }

    // --- Sekcja 2: Obliczanie modyfikatorów ---
    const oldPrice = stock.price;
    let finalPercentageChange = percentageChange;

    // Modyfikatory wynikające z cech CEO
    if (stock.ceo && stock.ceo.traits) {
        stock.ceo.traits.forEach(trait => {
            switch (trait.id) {
                case 'prowiec':
                    if (finalPercentageChange > 0) finalPercentageChange *= 1.03;
                    break;
                case 'doswiadczony':
                    if (finalPercentageChange > 0) finalPercentageChange *= 1.01;
                    else finalPercentageChange *= 0.85;
                    break;
                case 'reakcjonista':
                    finalPercentageChange *= 1.10;
                    break;
                case 'stoik':
                    finalPercentageChange *= 0.75;
                    break;
                case 'legenda':
                    if (finalPercentageChange < 0) finalPercentageChange *= 0.50;
                    break;
                case 'ryzykant':
                    if (finalPercentageChange > 0) finalPercentageChange *= 1.05;
                    break;
                case 'plotkarz':
                    if (eventCategory === 'company') finalPercentageChange *= 1.10;
                    break;
            }
        });
    }

    // Modyfikatory dla negatywnych zdarzeń (spółki państwowe, umiejętności gracza)
    if (finalPercentageChange < 0) {
        let totalResistance = 0;
        if (stock.isStateOwned && stock.eventResistance > 0) {
            totalResistance += stock.eventResistance;
        }
        if (stock.isStateOwned && stock.ceo?.traits?.some(t => t.id === 'lojalista')) {
            totalResistance += 0.20;
        }
        if (totalResistance > 0) {
            finalPercentageChange *= (1 - Math.min(1, totalResistance));
        }

        // Umiejętność gracza "Żelazne Nerwy"
        const nervesLevel = getSkillLevel('ironNerves');
        if (nervesLevel > 0) {
            let nervesModifier = 1.0;
            switch (nervesLevel) {
                case 1: nervesModifier = 0.95; break;
                case 2: nervesModifier = 0.88; break;
                case 3: nervesModifier = 0.80; break;
            }
            finalPercentageChange *= nervesModifier;
        }

        // Umiejętność gracza "Charyzma"
        const charismaLevel = getSkillLevel('charisma'); 
        if (charismaLevel > 0) {
            let charismaModifier = 1.0;
            if (charismaLevel >= 4) { // Poziom 4 (stara nazwa) -> teraz Lvl 3+
                charismaModifier = 0.50; // 50% redukcji
            } else if (charismaLevel >= 1) {
                charismaModifier = 0.85; // 15% redukcji
            }
            finalPercentageChange *= charismaModifier;
        }
    }

    // --- Sekcja 3: Zastosowanie finalnej zmiany ceny ---
    stock.price *= (1 + finalPercentageChange);
    if (stock.price < 0.01) {
        stock.price = 0.01;
    }

    // Każde zdarzenie lekko zwiększa zmienność — najwyżej do 2× zmienności bazowej (bez narastania w nieskończoność).
    if (!Number.isFinite(stock.baseVolatilityFactor)) stock.baseVolatilityFactor = stock.volatilityFactor;
    stock.volatilityFactor = Math.min(stock.baseVolatilityFactor * 2, stock.volatilityFactor * 1.05);

    console.log(`Efekt cenowy dla ${stock.name}: ${oldPrice.toFixed(2)} -> ${stock.price.toFixed(2)} (finalna zmiana: ${(finalPercentageChange * 100).toFixed(2)}%)`);
}

function checkForPotentialMA() {
    const potentialInitiators = [
        ...aiCompetitors.filter(ai => ai.cash > 50000 && ai.personality !== 'market_maker'), 
        ...stocks.filter(s => s.assetType === 'Holding' && s.cash > 100000), 
        ...commercialBanks.filter(b => b.type === BANK_TYPES.INVESTMENT && b.isActive && b.cash > 1000000)
    ];
    const potentialTargets = stocks.filter(s =>
        !s.assetType && !s.isBankrupt && !s.mergerProcess && !s.isSubsidiaryOf && exchanges[s.exchange].level < 3
    );
    if (potentialInitiators.length === 0 || potentialTargets.length === 0) return;

    const initiator = getRandomElement(potentialInitiators);
    const initiatorObject = (initiator.id ? initiator : { id: initiator.symbol, name: initiator.name, cash: initiator.cash, portfolio: initiator.holdingPortfolio || initiator.stockPortfolio });

    // --- Ustalenie strategii (logika bez zmian) ---
    let checkChance = 0.05; 
    let preferredType = 'przejęcie';
    // ===>>> ZMIANA 1: Domyślne finansowanie <<<===
    let preferredFinancing = 'cash'; // Domyślnie gotówka
    let targetFilter = (target) => target.financialHealth < 0; 

    if (initiator.personality) { 
        // Cele wg charakteru bota: agresywni — tanie i słabe, spokojni — rentowne z dywidendą, wieloryb — duże.
        switch (initiator.personality) {
            case 'reckless':
            case 'yolo_trader':
                checkChance = 0.08;
                targetFilter = target => target.financialHealth < 0;
                break;
            case 'calm':
            case 'dividend_chaser':
                checkChance = 0.03;
                targetFilter = target => target.financialHealth >= 1 && (target.lastDividend?.yield || 0) > 0;
                break;
            case 'whale':
                checkChance = 0.06;
                targetFilter = target => target.price * target.totalShares > 50e6;
                break;
            case 'pro_investor':
                checkChance = 0.05;
                targetFilter = target => target.fundamentals?.fairValue > target.price * 1.2;
                break;
            default:
                break;
        }
    } else if (initiator.assetType === 'Holding') {
        checkChance = 0.10;
        targetFilter = (target) => (target.sector || []).some(s => (initiator.specializationSectors || initiator.sector || []).includes(s));
    } else if (initiator.type === BANK_TYPES.INVESTMENT) {
        checkChance = 0.12;
        preferredType = 'fuzja'; 
        preferredFinancing = 'stockSwap'; 
        targetFilter = (target) => target.financialHealth >= 1; 
    }

    if (Math.random() > checkChance * (1 + 2 * getCrowdingPressure())) return; // B5: zatłoczony rynek sprzyja konsolidacji

    // --- Wybór celu (logika bez zmian) ---
    const eligibleTargets = potentialTargets.filter(target =>
        target.symbol !== initiatorObject.id && targetFilter(target)
    );
    if (eligibleTargets.length === 0) return;
    
    const targetStock = getRandomElement(eligibleTargets);
    
    // ===>>> ZMIANA 2: Sprawdzenie finansowania dla AI <<<===
    if (preferredType === 'przejęcie') {
        const offerPremium = getRandomInRange(0.15, 0.35);
        const totalCost = (targetStock.price * (1 + offerPremium)) * targetStock.totalShares;

        // Sprawdź, czy inicjatora stać na gotówkę
        if (initiatorObject.cash < totalCost) {
            // Nie stać na gotówkę. Sprawdź, czy może wziąć LBO.
            const initiatorStock = stocks.find(s => s.symbol === initiatorObject.id); // Potrzebny obiekt stock dla financialHealth
            const initiatorHealth = initiatorStock ? initiatorStock.financialHealth : (initiator.personality ? 2 : 0); // Uproszczenie dla AI

            if (initiatorHealth >= 0) { // Jeśli ma co najmniej neutralną kondycję
                preferredFinancing = 'lbo'; // Zdecyduj się na LBO
                console.log(`[M&A AI] ${initiatorObject.name} nie ma gotówki, spróbuje LBO na ${targetStock.symbol}.`);
            } else {
                // Nie stać go na gotówkę i jest w złej kondycji - odpuść
                console.log(`[M&A AI] ${initiatorObject.name} odpuszcza przejęcie ${targetStock.symbol} (brak środków i zła kondycja na LBO).`);
                return; // Zakończ
            }
        }
    }
    // ===>>> KONIEC ZMIANY 2 <<<===


    // Finalna szansa na zainicjowanie procesu
    let ceoModifier = 1.0;
    const initiatorStock = stocks.find(s => s.symbol === initiatorObject.id); 
    if (initiatorStock && initiatorStock.ceo?.traits?.some(t => t.id === 'ekspansjonista')) {
        ceoModifier = 2.0; 
    }

    if (Math.random() < 0.5 * ceoModifier) {
        console.log(`[M&A AI] ${initiatorObject.name} (${initiatorObject.id}) inicjuje ${preferredType} celu ${targetStock.symbol} (Finansowanie: ${preferredFinancing})!`);
        
        let finalInitiatorStock = initiatorStock;
        if (initiator.personality) {
             const controlledStockSymbol = Object.keys(initiator.portfolio).find(sym => {
                 const stock = stocks.find(s => s.symbol === sym);
                 return stock && !stock.assetType && (initiator.portfolio[sym].shares / stock.totalShares > 0.5);
             });
             finalInitiatorStock = stocks.find(s => s.symbol === controlledStockSymbol);
        }
        
        if (finalInitiatorStock) {
            // Przekaż wybraną metodę finansowania
            const premium = getRandomInRange(0.15, 0.35);
            if (typeof planCompanyMove === 'function' && planCompanyMove(finalInitiatorStock, 'takeover', { target: targetStock.symbol, targetSector: getMainSector(targetStock), kind: preferredType, financing: preferredFinancing, premium })) return; // 0.17.3 R2
            initiateMergerProcess(finalInitiatorStock, targetStock, preferredType, preferredFinancing, premium);
        }
    }
}

function reviewCompanyPlacements() {
    console.log(`[PRZEGLĄD RYNKU] Uruchomiono cykliczny przegląd...`);
    let promotionOccurred = false;

    stocks.forEach(stock => {
        if (stock.assetType === 'REIT' || stock.assetType === 'Startup' || stock.isBankrupt) {
            return;
        }

        const currentExchangeKey = stock.exchange;
        const currentLevel = exchanges[currentExchangeKey].level;
        const correctExchangeKey = decideTierChange(stock); // 0.18.7 E0a: poziom z wielkości, płynności, zysku i oceny (bez kursu), zmiana po 2 kw.
        if (!correctExchangeKey || correctExchangeKey === currentExchangeKey) return;

        promotionOccurred = true;
        const newExchange = exchanges[correctExchangeKey];

        stock.exchange = correctExchangeKey;

        let message = '';
        
        // --- KLUCZOWA POPRAWKA JEST TUTAJ ---
        // Zamiast wywoływać starą, nieistniejącą funkcję...
        // ...wywołujemy nową, która regeneruje części składowe opisu.
        initializeDescriptionParts(stock); 
        // --- KONIEC POPRAWKI ---

        if (newExchange.level > currentLevel) { // Logika dla AWANSU
            message = ''; // 0.18.7 E0c: wiadomość i efekt kursu w noteTierChange
            
            const newLimitRange = SHARE_LIMIT_RANGES[correctExchangeKey];
            if (newLimitRange) stock.maxShares = getRandomIntInRange(newLimitRange.min, newLimitRange.max);

            if (currentLevel === 0) {
                setCompanyDividendPolicy(stock, getRandomElement(['Growth', 'Growth', 'Balanced', 'Balanced', 'Aggressive', 'Total'])); // „Pełna” rzadko (audyt A4)
                message += ` Spółka ustala swoją politykę dywidendową na: ${getDividendPolicyLabel(stock.dividendPolicy)}.`;
            } else if (Math.random() < 0.25) {
                const oldPolicy = stock.dividendPolicy;
                if (!stock.dividendPolicyLockedByOwner) setCompanyDividendPolicy(stock, getRandomElement(DIVIDEND_POLICY_ORDER));
                if (oldPolicy !== stock.dividendPolicy) {
                    message += ` Zarząd rewiduje strategię i zmienia politykę dywidendową na: ${getDividendPolicyLabel(stock.dividendPolicy)}!`;
                }
            }
        } else { // Logika dla SPADKU
            message = '';

            const newLimitRange = SHARE_LIMIT_RANGES[correctExchangeKey];
            if (newLimitRange) stock.maxShares = getRandomIntInRange(newLimitRange.min, newLimitRange.max);
        }

        if (typeof noteTierChange === 'function') noteTierChange(stock, currentExchangeKey, correctExchangeKey, message); else logEvent(message, 'review');
    });
    if (typeof flushTierEvents === 'function') flushTierEvents();

    if (promotionOccurred) {
        displayStocks(getCurrentInputValues());
        checkPlayerTierUpgrade();
    }
}

function cleanupBankruptStocks(speedMultiplier) {
    const oneMinuteInGame = 60000 / speedMultiplier;
    const now = Date.now();

    // stocks.filter tworzy nową tablicę, więc musimy nadpisać starą
    const originalCount = stocks.length;
    const removed = [];
    stocks = stocks.filter(stock => {
        if (!stock.isBankrupt) {
            return true; // Zostawiamy aktywne spółki
        }
        // Jeśli spółka jest bankrutem, sprawdzamy, czy minął już czas
        if ((now - stock.timeOfDeath) < oneMinuteInGame) return true;
        removed.push(stock);
        return false;
    });
    // P3: usunięta spółka nie zostawia „duchów” — ani swoich pakietów, ani cudzych pakietów swoich akcji (symbol może wrócić).
    for (const stock of removed) { releaseCompanyStakes(stock); purgeSymbolHolders(stock.symbol); }

    if (stocks.length < originalCount) {
        console.log("Usunięto zbankrutowane spółki z listy.");
    }
}

function finalizeStartup(startup) {
    const symbol = startup.symbol;
    logEvent(`[START-UP] Nadszedł dzień sądu dla ${startup.name}!`, 'review');

    // D1: startup operatora rynku internetowego ma gwarancję debiutu.
    if (startup.operatorStartup) {
        startup.isScam = false;
        startup.successChance = Math.max(startup.successChance || 0, 1);
    }

    // Scenariusz oszustwa jest sprawdzany na samym początku
    if (startup.isScam) {
        showToast(`OSZUSTWO! Start-up ${startup.name} okazał się piramidą finansową!`, 'error', 5000);
        removeStartup(startup, 0, 0); // Utrata 100%
        return; // Zakończ funkcję
    }

    // KROK 1: Obliczamy ostateczną szansę i wykonujemy rzut kostką
    let finalSuccessChance = startup.successChance + (typeof getProgramSuccessBonus === 'function' ? getProgramSuccessBonus(startup) : 0) + getScienceStartupBonus(); // 0.19.1a A10: program sektora +10 pp
    if (getSkillLevel('startupInvestor') >= 2 && playerPortfolio[symbol]) {
        finalSuccessChance += 0.05;
    }
    // 0.15 H3: startupy z sektora bańki debiutują 2x częściej
    if (typeof isCompanyInSectorBubble === 'function' && isCompanyInSectorBubble(startup)) {
        finalSuccessChance = Math.min(0.95, finalSuccessChance * 2.0);
    }
    const roll = Math.random();

    // 0.15 H5 Okno IPO: przy wskaźniku strachu < 25 startup z 60% szansą przekłada debiut o <= 2 kw.
    const regime = typeof getMarketRegime === 'function' ? getMarketRegime('home') : null;
    const sentimentVal = regime?.sentiment ?? 50;
    if (sentimentVal < 25 && Math.random() < 0.60 && !startup.operatorStartup) {
        logEvent(`❄️ [Okno IPO] Ze względu na mroźny sentyment giełdowy (Strach: ${sentimentVal}), ${startup.name} odkłada debiut na lepsze czasy.`, 'market');
        parkStartupForListing(startup, getRandomInRange(1.2, 2.5));
        return;
    }

    // KROK 2: Rozbudowana logika sprawdzania wyników
    if (roll > finalSuccessChance) {
        // --- GAŁĄŹ PORAŻKI ---
        if (finalSuccessChance > 0.40 && roll < finalSuccessChance + 0.15) {
            // Scenariusz "O WŁOS": losujemy między Opóźnieniem a Komplikacjami
            if (Math.random() < 0.5) {
                // --- WYNIK: OPÓŹNIENIE ---
                showToast(`Opóźnienie... ${startup.name} potrzebuje więcej czasu.`, 'warning', 4000);
                logEvent(`[START-UP] ⏳ Niewiele brakowało! Projekt ${startup.name} wraca do fazy rozwoju.`, 'review');
                startup.stage = 'development';
                startup.developmentProgress = 50; // Cofamy postęp do 50%
                startup.fundingGoal *= 1.15; // Koszty rosną o 15% na poprawki
                startup.successChance -= 0.10; // Szansa na sukces przy następnej próbie jest niższa
                logEvent(`Cel finansowy ${startup.name} wzrósł do ${formatZl(startup.fundingGoal, 0)}!`);
            } else {
                // --- WYNIK: KOMPLIKACJE FINANSOWE ---
                showToast(`Komplikacje! ${startup.name} potrzebuje natychmiastowego dofinansowania!`, 'warning', 5000);
                logEvent(`[START-UP] 💸 ${startup.name} napotkał problemy finansowe na ostatniej prostej!`, 'review');
                startup.stage = 'financial_complications';
                startup.rescueGoal = getRandomIntInRange(1000, 10000);
                startup.rescueCurrent = 0;
                startup.rescueTimeLeft = 120000; // 2 minuty na zebranie środków
            }
        } else {
            // Scenariusz "DOTKLIWA PORAŻKA": losujemy między 3 typami porażki
            const failureRoll = Math.random();
            if (failureRoll < 0.50) {
                // --- WYNIK: PORAŻKA (50% szans) ---
                showToast(`Porażka. ${startup.name} nie wchodzi na giełdę.`, 'error', 4000);
                logEvent(`[START-UP] 📉 Projekt ${startup.name} upadł, ale udało się odzyskać część środków.`, 'review');
                removeStartup(startup, 0.5, 0.7); // Zwrot 50-70%
            } else if (failureRoll < 0.85) {
                // --- WYNIK: KRYTYCZNA PORAŻKA (35% szans) ---
                showToast(`Krytyczna porażka! Prawie cała inwestycja w ${startup.name} przepadła.`, 'error', 5000);
                logEvent(`[START-UP] 🔥 Projekt ${startup.name} zakończył się dotkliwą porażką finansową.`, 'review');
                removeStartup(startup, 0.05, 0.15); // Zwrot 5-15%
            } else {
                // --- WYNIK: BANKRUCTWO (15% szans) ---
                showToast(`BANKRUCTWO! Inwestycja w ${startup.name} stracona w 100%.`, 'error', 5000);
                logEvent(`[START-UP] 💥 Totalne bankructwo ${startup.name}! Inwestorzy tracą wszystko.`, 'review');
                removeStartup(startup, 0, 0); // Zwrot 0%
            }
        }
    } else {
        // --- GAŁĄŹ SUKCESU ---
        let successMultiplier, successType, toastType;

        if (startup.isPrivatized) {
            // --- WYNIK DLA START-UPU SPRYWATYZOWANEGO ---
            successMultiplier = getRandomInRange(1.1, 2.5); // Znacznie niższy, ale gwarantowany zysk
            successType = 'Prywatyzacja Zakończona Sukcesem';
            toastType = 'default';
        } else if (roll < 0.10) { // Zmniejszamy szansę na krytyczny sukces
            // --- WYNIK: KRYTYCZNY SUKCES (NERF) ---
            successMultiplier = getRandomInRange(8, 12); // Było 15-30
            successType = 'Krytyczny Sukces';
            toastType = 'success';
        } else if (roll < finalSuccessChance * 0.5) {
            // --- WYNIK: CICHY SUKCES (NERF) ---
            successMultiplier = getRandomInRange(3, 7); // Było 5-15
            successType = 'Cichy Sukces';
            toastType = 'success';
        } else {
            // --- WYNIK: DEBIUT BEZ ECHA (NERF) ---
            successMultiplier = getRandomInRange(1.1, 2.8); // Było 1-5
            successType = 'Debiut bez Echa';
            toastType = 'default';
        }

        showToast(`${successType}! ${startup.name} wchodzi na giełdę!`, toastType, 4000);
        logEvent(`[IPO] ${successType} dla ${startup.name}! Mnożnik wyceny: x${formatNumberPl(successMultiplier, 1)}`, 'review');

        // 0.18.4 A3: w bessie słaba emisja jest wycofywana (startup czeka w kolejce i próbuje w kolejnym kwartale)
        if (typeof shouldWithdrawIpo === 'function' && shouldWithdrawIpo(startup)) { parkStartupForListing(startup, successMultiplier); if (typeof ipoStats === 'object') ipoStats.withdrawn++; logEvent(`IPO ${startup.name} wycofane: bessa i słaby popyt na emisję. Spółka spróbuje w kolejnym kwartale.`, 'market'); return; }
        // Wywołanie funkcji pomocniczej, która zajmie się całym procesem IPO; 0.18.6 O7: najpierw 3 tygodnie zapisów
        if (!(typeof openIpoOffer === 'function' && openIpoOffer(startup, successMultiplier))) handleSuccessfulIPO(startup, successMultiplier);
    }
    displayStartups(getCurrentStartupInputValues());
}

function processBankStartupSponsorship() {
    const activeBanks = commercialBanks.filter(b => b.isActive && (b.type === BANK_TYPES.INVESTMENT || b.type === BANK_TYPES.UNIVERSAL));
    if (activeBanks.length === 0) return;

    const potentialStartups = stocks.filter(s => s.assetType === 'Startup' && s.stage === 'funding' && !s.isPrivatized && !s.isScamDetected);
    if (potentialStartups.length === 0) return;

    activeBanks.forEach(bank => {
        // Niska szansa (np. 2%) w każdym cyklu tygodniowym na próbę sponsorowania
        if (Math.random() < 0.02 && bank.cash > 50000) { // Bank musi mieć trochę gotówki
            const targetStartup = getRandomElement(potentialStartups);
            const investmentAmount = Math.round(Math.min(getRandomIntInRange(5000, 20000) * getStartupFundingFactor(), Math.max(0, targetStartup.fundingGoal - targetStartup.currentFunding))); // Kwota sponsorowania (D2: mniej na nasyconym rynku, B6: do celu)
            if (!(investmentAmount >= 100)) return;

            if (bank.cash >= investmentAmount) {
                bank.cash -= investmentAmount;
                targetStartup.currentFunding += investmentAmount;

                // Bank pojawia się na liście fundatorów
                targetStartup.investors[bank.name] = (targetStartup.investors[bank.name] || 0) + investmentAmount;

                // Bank otrzymuje "prawo do udziałów" (zapisujemy kwotę)
                if (!bank.startupInvestments) bank.startupInvestments = {};
                bank.startupInvestments[targetStartup.symbol] = (bank.startupInvestments[targetStartup.symbol] || 0) + investmentAmount;

                // Zwiększ szansę na sukces startupu
                const successChanceBonus = (investmentAmount / targetStartup.fundingGoal) * 0.03; // Mniejszy bonus niż od gracza/AI
                targetStartup.successChance += successChanceBonus;
                if (targetStartup.successChance > 1) targetStartup.successChance = 1;

                // Zwiększ szansę na wrogie przejęcie w przyszłości (jeśli wejdzie na giełdę)
                if (!targetStartup.acquisitionTargetChance) targetStartup.acquisitionTargetChance = 0;
                targetStartup.acquisitionTargetChance += 0.05; // +5% szansy

                logEvent(`🏦 ${getBankLabel(bank)} sponsoruje startup ${targetStartup.name} kwotą ${formatZl(investmentAmount, 0)}!`, 'market');
                
                // Odśwież widok startupów, jeśli otwarty
                if (document.getElementById('startup-incubator-panel').style.display === 'block') {
                    displayStartups(getCurrentStartupInputValues());
                }
            }
        }
    });
}

function executePawnLoan(targetEntity, pawnShop, targetStock, quantity, loanAmount, newInterestRate, durationWeeks) {
    const entityId = (targetEntity === 'player') ? 'player' : targetEntity.id;
    const portfolio = (targetEntity === 'player') ? playerPortfolio : targetEntity.portfolio;
    const holding = portfolio[targetStock.symbol];

    // 1. Sprawdź, czy akcje są nadal dostępne (nie zostały sprzedane)
    const availableShares = holding.shares - (holding.lockedShares || 0);
    if (availableShares < quantity) {
        if (targetEntity === 'player') showToast("Transakcja anulowana. Sprzedałeś akcje, zanim oferta została przyjęta.", 'error');
        return;
    }

    // 2. Transakcja: Lombard płaci, Dłużnik dostaje gotówkę
    pawnShop.cash -= loanAmount;
    if (targetEntity === 'player') playerCash += loanAmount;
    else targetEntity.cash += loanAmount;

    // 3. Stwórz nowy dług lombardowy dla dłużnika
    const maturityDate = Date.now() + (durationWeeks * BASE_DELAYS.weekly / currentSpeedMultiplier);
    const totalRepaymentAmount = loanAmount * (1 + (newInterestRate * (durationWeeks / 52))); // Całkowita kwota do spłaty (kapitał + odsetki)

    const newLoan = {
        id: `pawn_${Date.now()}_${entityId}`,
        bankId: null, // To nie jest kredyt bankowy
        bankName: pawnShop.name, // Wierzyciel
        collectorSymbol: pawnShop.symbol, // Używamy tego pola do identyfikacji
        initialAmount: loanAmount,
        amount: totalRepaymentAmount, // Całkowita kwota do spłaty
        interestRate: newInterestRate,
        weeklyPayment: totalRepaymentAmount, // Cała kwota jest płatna na koniec
        maturityDate: maturityDate,
        collateral: { symbol: targetStock.symbol, quantity: quantity },
        isPawnLoan: true // Specjalna flaga
    };

    if (!targetEntity.loans) targetEntity.loans = [];
    targetEntity.loans.push(newLoan);

    // 4. Zablokuj akcje dłużnika
    if (!holding.lockedShares) holding.lockedShares = 0;
    holding.lockedShares += quantity;

    logEvent(`💰 ${pawnShop.name} udzielił pożyczki ${formatZl(loanAmount, 2)} pod zastaw ${quantity} akcji ${targetStock.symbol}. Termin spłaty: ${durationWeeks} tyg.`, 'review');
    
    if (targetEntity === 'player') {
        showToast("Otrzymano gotówkę z lombardu! Akcje zostały zablokowane.", 'success');
        displayCash();
        displayPortfolio();
    }
}

function executeDebtTransfer(collectorStock, targetEntity, loan, newInterestRate, takeoverCost = null) {
    const paymentToBank = takeoverCost ? Math.min(collectorStock.cash, takeoverCost) : Math.round(loan.amount * 0.40);
    // 1. Collector (WRONA) płaci bankowi zdyskontowaną cenę
    collectorStock.cash -= paymentToBank;
    collectorStock.balanceSheet.assets += loan.amount; // Dług staje się aktywem windykatora

    // 2. Bank otrzymuje pieniądze i zamyka kredyt
    const bank = commercialBanks.find(b => b.id === loan.bankId);
    if (bank) {
        bank.cash += loan.amount;
        // Usuń kredyt z portfolio banku
        const portfolioKey = (targetEntity === 'player') ? 'player' : targetEntity.id;
        if (bank.loanPortfolio[portfolioKey]) {
            const loanIndex = bank.loanPortfolio[portfolioKey].findIndex(l => l.id === loan.id);
            if (loanIndex > -1) {
                bank.loanPortfolio[portfolioKey].splice(loanIndex, 1);
            }
        }
    }

    // 3. Dłużnik (Gracz/AI) ma zmodyfikowany dług
    loan.bankId = null; // Już nie jest dłużny bankowi
    loan.bankName = collectorStock.name; // Nowy wierzyciel
    loan.collectorSymbol = collectorStock.symbol; // Symbol wierzyciela (dla płatności)
    loan.interestRate = newInterestRate; // NOWE, WYŻSZE OPROCENTOWANIE
    loan.missedPayments = 0; // Windykator daje "czystą kartę"
    // Przelicz ratę
    const loanDurationWeeks = Math.round((loan.maturityDate - Date.now()) / (BASE_DELAYS.weekly / currentSpeedMultiplier));
    const weeklyRate = loan.interestRate / 52;
    if (loanDurationWeeks > 0 && weeklyRate > 0) {
        loan.weeklyPayment = loan.amount * (weeklyRate * Math.pow(1 + weeklyRate, loanDurationWeeks)) / (Math.pow(1 + weeklyRate, loanDurationWeeks) - 1);
    } else {
        loan.weeklyPayment = loan.amount * 0.05; // Awaryjna rata
    }

    const entityName = (targetEntity === 'player') ? "Twój" : `Bota ${targetEntity.name}`;
    logEvent(`🔔 ${collectorStock.name} przejął ${entityName} dług w wysokości ${formatZl(loan.amount, 2)}. Nowe oprocentowanie: ${formatNumberPl((newInterestRate * 100), 1)}%.`, 'review');

}

function findBestLenderBank(initiator, loanAmount) {
    // Banki korporacyjne i uniwersalne są najlepsze do LBO
    const potentialLenders = commercialBanks.filter(b =>
        b.isActive &&
        (b.type === BANK_TYPES.CORPORATE || b.type === BANK_TYPES.UNIVERSAL) &&
        b.cash > loanAmount * 1.5 // Bank musi mieć nadwyżkę gotówki
    );

    if (potentialLenders.length === 0) {
        console.warn(`[LBO] Brak banków z wystarczającą płynnością (${loanAmount.toFixed(0)}) dla ${initiator.symbol}.`);
        return null; // Brak chętnych banków
    }

    // Prosta logika: wybierz bank z największą ilością gotówki
    potentialLenders.sort((a, b) => b.cash - a.cash);
    const lender = potentialLenders[0];

    // Sprawdź kondycję biorącego kredyt
    if (initiator.financialHealth < -1) {
        console.log(`[LBO] Bank ${lender.name} odrzucił wniosek ${initiator.symbol} o LBO z powodu złej kondycji finansowej.`);
        return null; // Bank odrzuca zbyt ryzykownego klienta
    }
    
    console.log(`[LBO] Bank ${lender.name} zgodził się sfinansować LBO dla ${initiator.symbol}.`);
    return lender;
}

function removeStockFromGame(symbol) {
    releaseCompanyStakes(stocks.find(s => s.symbol === symbol)); // pakiety usuwanej spółki (audyt A1)
    // 1. Usuń z głównej listy `stocks`
    const index = stocks.findIndex(s => s.symbol === symbol);
    if (index > -1) {
        stocks.splice(index, 1);
    }

    // 2. Usuń z portfela gracza
    if (playerPortfolio[symbol]) {
        if (typeof notePlayerPositionLoss === 'function') notePlayerPositionLoss(symbol, playerPortfolio[symbol].shares, 'bankructwo spółki — akcje są bezwartościowe');
        delete playerPortfolio[symbol];
    }

    // 3. Usuń z portfeli AI
    aiCompetitors.forEach(ai => {
        if (ai.portfolio[symbol]) {
            delete ai.portfolio[symbol];
        }
    });

    // 4. Usuń z portfeli Holdingów
    stocks.forEach(s => {
        if (s.assetType === 'Holding' && s.holdingPortfolio[symbol]) {
            delete s.holdingPortfolio[symbol];
        }
    });

    // 5. Usuń z portfeli Banków Inwestycyjnych
    commercialBanks.forEach(bank => {
        if (bank.stockPortfolio[symbol]) {
            delete bank.stockPortfolio[symbol];
        }
    });

    if (typeof settleEtfHoldings === 'function') settleEtfHoldings(symbol, 0); // ETF-y tracą pakiet (bankructwo)
    purgeSymbolHolders(symbol); // P3: pakiety spółek, funduszy botów i portfela prywatnego

    console.log(`[M&A] Spółka ${symbol} została całkowicie usunięta z gry.`);
}

/**
 * P3: usuwa wszystkie pozycje w akcjach o danym symbolu (spółka zniknęła z gry). Bez tego symbol użyty ponownie
 * (nowy startup, nowa spółka zależna) dziedziczy „duchy posiadaczy” — akcje w obrocie ≠ posiadacze.
 */
function purgeSymbolHolders(symbol) {
    if (!symbol) return;
    for (const owner of stocks) {
        if (owner.equityStakes && symbol in owner.equityStakes) delete owner.equityStakes[symbol];
        if (owner.holdingPortfolio && symbol in owner.holdingPortfolio) delete owner.holdingPortfolio[symbol];
    }
    for (const manager of corporation?.managers || []) if (manager.fund?.portfolio?.[symbol]) delete manager.fund.portfolio[symbol];
    for (const ai of aiCompetitors) if (ai.portfolio?.[symbol]) delete ai.portfolio[symbol];
    for (const bank of commercialBanks) if (bank.stockPortfolio?.[symbol]) delete bank.stockPortfolio[symbol];
    if (playerWallet?.portfolio?.[symbol]) delete playerWallet.portfolio[symbol];
    if (typeof etfs !== 'undefined') for (const etf of etfs) if (etf.holdings && symbol in etf.holdings) delete etf.holdings[symbol];
}


// TO NA SAMYM DOLE

if (typeof window !== 'undefined') {
    try {
        if (typeof generateNewStartup === 'function') {
            window.generateNewStartup = generateNewStartup;
        } else {
            console.warn('[diag] generateNewStartup nie jest funkcją w tej chwili, nie przypisano do window.');
        }
    } catch (e) {
        console.warn('[diag] Nie udało się przypisać generateNewStartup do window:', e);
    }
}

if (typeof window !== 'undefined') {
    try {
        if (typeof initializeDividendEstimates === 'function') {
            window.initializeDividendEstimates = initializeDividendEstimates;
        } else {
            console.warn('[diag] initializeDividendEstimates nie jest funkcją w tej chwili, nie przypisano do window.');
        }
    } catch (e) {
        console.warn('[diag] Nie udało się przypisać initializeDividendEstimates do window:', e);
    }
}

function initializeConstructionCompanies() {
    CONSTRUCTION_COMPANIES_DATA.forEach(data => {
        const tempSymbol = data.name.substring(0, 3).toUpperCase() + 'B';
        const existing = stocks.find(s => s.symbol === tempSymbol || s.name === data.name);
        
        if (existing) {
            if (!existing.sector.includes('Budowlany')) existing.sector.push('Budowlany');
            if (!existing.constructionStats) {
                existing.constructionStats = { experience: getRandomIntInRange(10, 80), currentProjects: 0, wonTenders: 0 };
                updateConstructionCapacity(existing);
            }
            if (!existing.departments) initializeDepartments(existing);
            if (!existing.bankAccountId) assignBankToCompany(existing);
            return;
        }

        // ZMIANA: Losowa liczba akcji zamiast MAX
        const range = SHARE_LIMIT_RANGES[data.exchange];
        const totalShares = getRandomIntInRange(range.min, range.max);

        // ZMIANA: Losowa polityka dywidendowa
        const policies = ['Balanced', 'Aggressive', 'Growth', 'Total'];
        const randomPolicy = getRandomElement(policies);

        const newStock = {
            name: data.name,
            symbol: tempSymbol, 
            price: data.price,
            volatilityFactor: data.volatility,
            exchange: data.exchange,
            totalShares: totalShares,
            maxShares: totalShares, // Na start max = total
            sharesHeld: 0, // pakiet państwa liczony osobno (stateOwnershipPct), poza wolnym obrotem
            sector: data.sector,
            financialHealth: 1,
            // Bilans startowy
            balanceSheet: { assets: data.price * totalShares, liabilities: 0, shareCapital: data.price * totalShares * 0.1, retainedEarnings: data.price * totalShares * 0.9 },
            quarterlyEarnings: 0,
            cash: data.price * totalShares * 0.05, 
            priceHistory: [], candlestickHistory: [], lineHistory: [], playerTransactions: [],
            isStateOwned: data.isStateOwned || false,
            stateOwnershipPct: data.stateOwnershipPct || 0,
            dividendPolicy: randomPolicy, // Zastosowanie losowej polityki
            dividendTimer: getRandomIntInRange(60000, 120000),
            
            constructionStats: {
                experience: getRandomIntInRange(0, 50),
                currentProjects: 0,
                wonTenders: 0
            }
        };
        
        initializeDescriptionParts(newStock);
        generateCEO(newStock);
        initializeDepartments(newStock);
        assignBankToCompany(newStock);
        initializeReputation(newStock);
        
        stocks.push(newStock);
    });
    console.log("[COMPANIES] Sektor budowlany zainicjalizowany (z losowością).");
}

// --- FUNKCJE LOGIKI DZIAŁÓW I INWESTYCJI (Wklej na dole companies.js) ---

function initializeDepartments(stock) {
    // Pomiń typy specjalne, one nie mają działów
    if (stock.assetType || stock.isBankStock) return;

    stock.departments = {
        research: { level: getRandomIntInRange(0, 1) },
        development: { level: getRandomIntInRange(0, 1) },
        economy: { level: getRandomIntInRange(0, 1) }
    };
    stock.activeInvestments = [];
}

function runCorporateLogic() {
    stocks.forEach(stock => {
        if (stock.assetType || stock.isBankrupt || stock.isBankStock) return;

        // Autonaprawa działów
        if (!stock.departments?.economy || !stock.departments.research || !stock.departments.development) initializeDepartments(stock); // córki dostają kopię działów matki — pustą, gdy matka ich jeszcze nie miała
        if (!stock.departments) return;
        if (!Array.isArray(stock.activeInvestments)) stock.activeInvestments = [];

        // --- 1. Dział Ekonomii ---
        // Lvl 2: Optymalizacja Bankowa (szukanie lepszego oprocentowania)
        if (stock.departments.economy.level >= 2 && Math.random() < 0.02) {
            optimizeBankChoice(stock);
        }

        // --- 2. Dział Rozwoju ---
        if (stock.departments.development.level >= 1) {
            if (countCompanyInvestmentOrders(stock) < stock.departments.development.level) {
                // AI decyduje o inwestycji, jeśli ma nadmiar gotówki
                if (stock.cash > 150000 && Math.random() < 0.03 * getCycleInvestmentAppetite()) {
                    startRandomInvestment(stock);
                }
            }
            processActiveInvestments(stock);
        }

        // --- 3. Dział Badań ---
        // Logika (bonus prędkości i odblokowanie Tier 2) jest sprawdzana w updateResearchProgress i applyTechnology
    });
}

// ============================================
// INWESTYCJE SPÓŁEK — JEDNA ŚCIEŻKA REALIZACJI
// construction / mixed  -> przetarg budowlany (gameCore.js)
// pozostałe rodzaje     -> inwestycja wewnętrzna (activeInvestments)
// ============================================

/** Liczba zamówień spółki w toku: inwestycje wewnętrzne + przetargi + budowy jako zamawiający. */
function countCompanyInvestmentOrders(stock) {
    const key = getEntityKey(stock);
    const internal = Array.isArray(stock.activeInvestments) ? stock.activeInvestments.length : 0;
    const tenders = activeTenders.filter(tender =>
        ['open', 'closed'].includes(tender.status) && getEntityKey(tender.clientCompany) === key
    ).length;
    const projects = constructionProjects.filter(project =>
        !project.settled && getEntityKey(project.tender?.clientCompany) === key
    ).length;

    return internal + tenders + projects;
}

function getInvestmentCostForCompany(stock, investment) {
    const level = Number(stock?.departments?.development?.level) || 0;
    return level >= 3 ? investment.cost * 0.9 : investment.cost;
}

/** Czy spółka może zapłacić kwotę z gotówki lub kredytu (bez wykonywania operacji). */
function canFinanceAmount(stock, amount) {
    const value = Number(amount);
    if (!(value > 0)) return true;

    const cash = Math.max(0, Number(stock?.cash) || 0);
    if (cash >= value) return true;

    const sheet = stock?.balanceSheet;
    if (!sheet) return false;

    const shortfall = value - cash;
    const assets = Math.max(1, Number(sheet.assets) || 0);
    if (typeof canBankExtendCredit === 'function' && !canBankExtendCredit(stock, shortfall)) return false; // 0.15.5 B4: limit koncentracji
    return ((Number(sheet.liabilities) || 0) + shortfall) / (assets + shortfall) < 0.7;
}

/**
 * Zapewnia spółce gotówkę na wydatek: brakującą kwotę pożycza w swoim banku
 * (gotówka i zobowiązania rosną razem). Niczego nie wydaje.
 */
function financeInvestment(stock, amount) {
    const value = Number(amount);
    if (!stock || !Number.isFinite(value)) return false;
    if (value <= 0) return true;

    const cash = Math.max(0, Number(stock.cash) || 0);
    if (cash >= value) return true;
    if (!canFinanceAmount(stock, value)) return false;

    borrowForCompany(stock, value - cash, 'Kredyt inwestycyjny');
    return true;
}

/** Kredyt z banku spółki: gotówka, aktywa i zobowiązania rosną o tę samą kwotę. */
function borrowForCompany(stock, amount, purpose = 'Kredyt') {
    const value = Number(amount);
    if (!stock || !(value > 0)) return 0;

    const bank = getCompanyBank(stock);
    if (bank) bank.cash = (Number(bank.cash) || 0) - value; // bank wypłaca kredyt ze swoich środków

    adjustCompanyCash(stock, value);
    adjustBalanceSheet(stock, { assets: value, liabilities: value });
    recordPayment(bank ? bank.id : 'external:bank_credit', stock, value, purpose);
    if (typeof noteBankExposure === 'function') noteBankExposure(stock, value); // 0.15.5 B4

    return value;
}

/** 0.14.2 P10: przed wydatkiem — brakującą część kredytem, żeby gotówka nie zeszła poniżej zera nawet na chwilę. Zwraca kredyt. */
function ensureCompanyCash(stock, amount, purpose = 'Kredyt na pokrycie wydatku') {
    const shortfall = Number(amount) - Math.max(0, Number(stock?.cash) || 0);
    if (!stock || !(shortfall > 0)) return 0;
    return borrowForCompany(stock, shortfall + 1, purpose);
}

/** 0.14.2 P10: koszt decyzji strategii (rozszerzenie, podsektor, nisza, pivot) — brak gotówki pokrywa kredyt przed zapłatą. */
function payStrategyCost(stock, cost, recipient, purpose) {
    ensureCompanyCash(stock, cost, `Kredyt: ${purpose}`);
    adjustCompanyCash(stock, -cost);
    if (typeof recordPayment === 'function') recordPayment(stock, recipient, cost, purpose);
}

/** P3: kredyt ratunkowy — gotówka spółki wraca do zera z buforem 5% straty kwartału. Zwraca kwotę kredytu. */
function coverNegativeCash(stock, quarterResult = 0) {
    if (!stock || stock.assetType || !(Number(stock.cash) < 0)) return 0;
    return borrowForCompany(stock, -Number(stock.cash) + Math.abs(Math.min(0, Number(quarterResult) || 0)) * 0.05 + 1, 'Kredyt ratunkowy na pokrycie ujemnej gotówki');
}

/** Spłata długu: gotówka, aktywa i zobowiązania maleją o tę samą kwotę. */
function repayCompanyDebt(stock, amount) {
    const value = Math.min(Number(amount) || 0, Math.max(0, Number(stock?.cash) || 0), Math.max(0, Number(stock?.balanceSheet?.liabilities) || 0));
    if (!(value > 0)) return 0;

    adjustCompanyCash(stock, -value);
    const bank = getCompanyBank(stock);
    if (bank) bank.cash = (Number(bank.cash) || 0) + value;

    adjustBalanceSheet(stock, { assets: -value, liabilities: -value });
    recordPayment(stock, bank ? bank.id : 'external:bank_credit', value, 'Spłata długu');
    if (typeof noteBankExposure === 'function') noteBankExposure(stock, -value); // 0.15.5 B4

    return value;
}

function hasCompanyInvestmentInProgress(stock, investmentId) {
    if ((stock.activeInvestments || []).some(inv => inv.id === investmentId)) return true;
    return typeof hasOpenConstructionOrder === 'function' && hasOpenConstructionOrder(stock, investmentId);
}

/**
 * Jedyny punkt startu inwestycji spółki (AI i decyzje właściciela).
 * @returns {{ok: boolean, message: string}}
 */
function startCompanyInvestment(stock, investmentId, source = 'ai') {
    const investment = getCatalogEntryById(investmentId);
    const fail = message => ({ ok: false, message });

    if (!stock || stock.isBankrupt || !investment) return fail('Nieznana inwestycja.');
    if (!getInvestmentCatalogForCompany(stock).some(item => item.id === investment.id)) {
        return fail('Ta inwestycja nie jest dostępna dla tej spółki.');
    }
    if (!Array.isArray(stock.activeInvestments)) stock.activeInvestments = [];

    const level = Number(stock.departments?.development?.level) || 0;
    if (level < investment.minDevLevel) return fail(`Wymagany poziom działu rozwoju: ${investment.minDevLevel}.`);
    if (countCompanyInvestmentOrders(stock) >= Math.max(1, level)) {
        return fail(`Osiągnięto limit jednoczesnych inwestycji (${Math.max(1, level)}).`);
    }
    if (hasCompanyInvestmentInProgress(stock, investment.id)) return fail('Ta inwestycja jest już w toku.');

    if (CONSTRUCTION_KINDS.includes(investment.kind)) {
        const spec = getConstructionSpec(investment.id);
        const budget = spec.cost * (source === 'owner' ? 1.3 : getRandomInRange(1.2, 1.45));
        const weights = source === 'owner' ? {} : randomTenderWeights(stock);
        const tenderId = requestConstructionTender(stock, investment, budget, weights);

        if (!tenderId) return fail('Nie udało się ogłosić przetargu (limit przetargów, brak finansowania lub zamówienie w toku).');

        logEvent(`🏗️ ${stock.name} ogłasza przetarg na ${spec.name}.`, 'company');
        return { ok: true, message: `Ogłoszono przetarg na: ${spec.name}` };
    }

    const cost = getInvestmentCostForCompany(stock, investment);
    if (!financeInvestment(stock, cost)) return fail(`Brak środków i zdolności kredytowej (koszt: ${formatZl(cost, 0)}).`);

    startInternalInvestment(stock, investment, cost);
    return { ok: true, message: `Rozpoczęto projekt: ${investment.name}` };
}

function startInternalInvestment(stock, investment, cost, options = {}) {
    // Wydatek: gotówka -> inwestycja w toku (aktywa bez zmian do czasu zakończenia).
    adjustCompanyCash(stock, -cost);
    recordPayment(stock, 'external:dostawcy_inwestycji', cost, `Inwestycja: ${investment.name}`);

    const project = {
        uid: nextSimulationId('inv'),
        id: investment.id,
        city: typeof pickInvestmentCity === 'function' ? pickInvestmentCity(stock, investment.id) : null, // 0.19.2b G2; 0.19.2d BD2: działka
        name: options.name || investment.name,
        kind: options.phase === 'equipment' ? 'equipment' : investment.kind,
        phase: options.phase || 'main',
        buildingId: options.buildingId || null,
        durationDays: Math.max(1, Number(options.durationDays ?? investment.durationDays) || 1),
        totalDuration: Math.max(1, Number(options.durationDays ?? investment.durationDays) || 1),
        progress: 0,
        cost,
        data: {
            assetValue: Number(options.assetValue ?? investment.assetValue) || 0,
            incomeBonus: Number(investment.incomeBonus) || 0,
            healthBonus: Number(investment.healthBonus) || 0,
            maintenance: Number(options.maintenance ?? investment.maintenance) || 0
        },
        contractor: null
    };

    stock.activeInvestments.push(project);
    logEvent(`🏢 ${stock.name} rozpoczyna projekt: ${project.name} (koszt: ${formatZl(cost, 0)}, ${project.durationDays} dni).`, 'company');

    return project;
}

function startRandomInvestment(stock) {
    const level = Number(stock.departments?.development?.level) || 0;
    const options = getInvestmentCatalogForCompany(stock).filter(item =>
        level >= item.minDevLevel && !hasCompanyInvestmentInProgress(stock, item.id)
    );

    if (options.length === 0) return false;
    return startCompanyInvestment(stock, getRandomElement(options).id, 'ai').ok;
}

/** Etap wyposażenia dla pozycji mieszanych — uruchamiany po odbiorze budowy. */
function onConstructionCompleted(client, project) {
    const item = getCatalogEntryById(project.tender?.buildingType?.id);
    if (!item || item.kind !== 'mixed' || client.isBankrupt) return;

    if (!Array.isArray(client.activeInvestments)) client.activeInvestments = [];

    const cost = Math.round(getInvestmentCostForCompany(client, item) * (1 - item.constructionShare));
    const days = Math.max(1, Math.round(item.durationDays * (1 - item.constructionShare) * 0.5));

    if (!financeInvestment(client, cost)) {
        logEvent(`⚠️ ${client.name}: brak środków na wyposażenie „${item.name}”. Obiekt stoi bez wyposażenia.`, 'company');
        return;
    }

    startInternalInvestment(client, item, cost, {
        phase: 'equipment',
        name: `${item.name} (wyposażenie)`,
        durationDays: days,
        buildingId: `building_${project.id}`,
        assetValue: Math.round((Number(item.assetValue) || 0) * (1 - item.constructionShare)),
        maintenance: Math.round((Number(item.maintenance) || 0) * (1 - item.constructionShare))
    });
}

function processActiveInvestments(stock) {
    if (!Array.isArray(stock.activeInvestments)) return;

    for (let i = stock.activeInvestments.length - 1; i >= 0; i--) {
        const project = stock.activeInvestments[i];
        if (!Number.isFinite(project.totalDuration)) project.totalDuration = Number(project.durationDays) || 1;

        // Wywoływane raz na tydzień gry = 7 dni realizacji.
        project.progress = (Number(project.progress) || 0) + 7;

        if (project.progress >= project.totalDuration) {
            finishInvestment(stock, project);
            stock.activeInvestments.splice(i, 1);
        }
    }
}

function finishInvestment(stock, project) {
    if (typeof onInvestmentFinishedEsg === 'function') onInvestmentFinishedEsg(stock, project); // 0.18.9 G4: ulepszenie eko
    const data = project.data || {};
    const cost = Math.max(0, Number(project.cost) || 0);

    // Aktywuje się co najwyżej koszt; reszta (np. marketing) jest kosztem okresu.
    const capitalized = Math.min(cost, Math.max(0, Number(data.assetValue) || 0));
    const expensed = cost - capitalized;

    if (expensed > 0) {
        adjustBalanceSheet(stock, { assets: -expensed, retainedEarnings: -expensed });
        postPeriodEntry(stock, `investment_${project.uid || project.id}`, { investmentExpense: expensed });
    }

    if (project.phase === 'equipment' && project.buildingId) {
        const building = (stock.portfolio?.buildings || []).find(item => item.id === project.buildingId);
        if (building) {
            building.bookValue += capitalized;
            building.purchasePrice += capitalized;
            building.value = building.bookValue;
            building.income = Number(data.incomeBonus) || 0;
            building.maintenance += Number(data.maintenance) || 0;
            building.equipped = true;
        }
    } else if (data.maintenance > 0) {
        stock.fixedExpenses = (Number(stock.fixedExpenses) || 0) + data.maintenance;
    }

    stock.financialHealth = Math.min(5, (Number(stock.financialHealth) || 0) + (Number(data.healthBonus) || 0));

    // Weryfikacja i start działania: wynik kwartalny zamiast stałego bonusu (investments.js).
    const quality = rollVerificationQuality(stock);
    if (quality === 'defects') {
        const fix = Math.round(cost * 0.05);
        ensureCompanyCash(stock, fix, 'Kredyt na naprawę wad inwestycji'); // 0.14.2 P10: kredyt przed zapłatą
        adjustCompanyCash(stock, -fix);
        adjustBalanceSheet(stock, { assets: -fix, retainedEarnings: -fix });
        coverNegativeCash(stock); // A1: naprawa ponad gotówkę — kredyt ratunkowy od razu, nie dopiero przy raporcie (P3)
    }
    const building = project.phase === 'equipment' && project.buildingId
        ? (stock.portfolio?.buildings || []).find(item => item.id === project.buildingId) : null;
    registerOperatingInvestment(stock, {
        id: project.id, name: project.name,
        cost: cost + (building?.purchasePrice || 0),
        incomeBonus: data.incomeBonus,
        quality,
        fundIncomePct: project.fundIncomePct || 0,
        fundInvested: project.fundInvested || 0,
        lifeQuarters: capitalized > 0 || building ? null : 4
    });
    if (data.incomeBonus > 0 && quality !== 'defects') {
        applyPriceEffect(stock.symbol, data.incomeBonus * 0.2, 'positive', 'company');
    }

    if (typeof noteEnergyBuilding === 'function' && quality !== 'defects') noteEnergyBuilding(stock, project.id); // 0.17.2 E2: moc z budynku energetycznego
    logEvent(`✅ ${stock.name} zakończył projekt: „${project.name}” (aktywowano ${formatZl(capitalized, 0)}, koszt okresu ${formatZl(expensed, 0)}).`, 'success');
}

function payDividendToShareholders(stock, dividendPerShare) {
    // Decyzja 15: dywidenda spółki zależnej trafia do KAŻDEGO akcjonariusza proporcjonalnie (matka przez swój pakiet
    // w payDividendToInstitutions). Transfer zysku do matki (30–70%, T6) to osobny mechanizm.

    // Standardowa wypłata
    const taxRateDividend = TAX_RATES.dividend; // Pobieramy z economy.js

    // 1. Wypłata dla Gracza
    if (playerPortfolio[stock.symbol]) {
        let finalDividendPerShare = dividendPerShare;
        const playerRep = stock.reputation ? stock.reputation['player'] : 0;

        // Modyfikatory reputacji
        if (playerRep < REPUTATION_LEVELS.NEGATIVE) finalDividendPerShare *= 0.8;
        else if (playerRep >= REPUTATION_LEVELS.POSITIVE) finalDividendPerShare *= 1.05;

        const grossDividend = playerPortfolio[stock.symbol].shares * finalDividendPerShare;

        if (typeof playerFund !== 'undefined' && playerFund) {
            // Fundusz nie płaci podatku od dywidend — dywidenda podnosi NAV.
            playerCash += grossDividend;
            if (typeof noteCorporateGoal === 'function') noteCorporateGoal('dividends', grossDividend);
            logEvent(`💰 Fundusz otrzymuje ${formatZl(grossDividend, 2)} dywidendy od ${stock.name}.`, 'review');
        } else {
            // Podatki (San Escobar)
            let playerTaxModifier = 1.0;
            const sanEscobarLvl = getSkillLevel('sanEscobar');
            if (sanEscobarLvl >= 1) playerTaxModifier = 0.95;
            if (sanEscobarLvl >= 4) playerTaxModifier = 0.0;

            const taxToPay = grossDividend * taxRateDividend * playerTaxModifier;
            governmentTreasury += taxToPay;
            playerCash += grossDividend - taxToPay;
            logEvent(`💰 Otrzymujesz ${formatZl((grossDividend - taxToPay), 2)} dywidendy netto od ${stock.name} (podatek: ${formatZl(taxToPay, 2)}).`, 'review');
        }
        displayCash(); // Funkcja z ui.js
    }

    // 1b. Wypłata na prywatne konto gracza (z podatkiem od dywidend)
    const privateHolding = typeof playerWallet !== 'undefined' ? playerWallet.portfolio[stock.symbol] : null;
    if (privateHolding && privateHolding.shares > 0) {
        const gross = privateHolding.shares * dividendPerShare;
        const tax = gross * taxRateDividend * getPrivateTaxModifier();
        governmentTreasury += tax;
        playerWallet.cash += gross - tax;
        logEvent(`💰 Prywatnie otrzymujesz ${formatZl((gross - tax), 2)} dywidendy od ${stock.name} (podatek ${formatZl(tax, 2)}).`, 'review');
    }

    // 2. Wypłata dla AI
    aiCompetitors.forEach(ai => {
        if (ai.portfolio[stock.symbol]) {
            let finalDividendPerShare = dividendPerShare;
            const aiRep = stock.reputation ? stock.reputation[ai.id] : 0;
            
            if (aiRep < REPUTATION_LEVELS.NEGATIVE) finalDividendPerShare *= 0.8;
            else if (aiRep >= REPUTATION_LEVELS.POSITIVE) finalDividendPerShare *= 1.05;

            const grossDividend = ai.portfolio[stock.symbol].shares * finalDividendPerShare;
            
            // Podatek AI
            let aiTaxModifier = 1.0;
            const aiSanEscobarLvl = ai.unlockedSkills ? (ai.unlockedSkills['sanEscobar'] || 0) : 0;
            if (aiSanEscobarLvl >= 1) aiTaxModifier = 0.95;
            if (aiSanEscobarLvl >= 4) aiTaxModifier = 0.0;

            const taxToPay = grossDividend * taxRateDividend * aiTaxModifier;
            const netDividend = grossDividend - taxToPay;
            
            governmentTreasury += taxToPay;
            ai.cash += netDividend;
        }
    });

    // 2b. Fundusze botów-zarządców korporacji (bez podatku, jak fundusz gracza)
    if (typeof corporation !== 'undefined' && corporation) {
        for (const manager of corporation.managers) {
            const holding = manager.fund.portfolio[stock.symbol];
            if (holding) manager.fund.cash += holding.shares * dividendPerShare;
        }
    }

    // 2c. Pozostali posiadacze (audyt A1): banki, holdingi, pakiety spółek, ETF-y, miasto, Skarb Państwa.
    payDividendToInstitutions(stock, dividendPerShare);

    // 3. Spadek ceny akcji (odcięcie dywidendy)
    stock.price = Math.max(stock.price * 0.9, stock.price - dividendPerShare); // odcięcie dywidendy (najwyżej −10%)
    if (stock.price < 0.01) stock.price = 0.01;
    
    console.log(`[Dywidenda] Wypłacono dywidendę ${dividendPerShare.toFixed(2)} dla ${stock.symbol}`);
}

function assignBankToCompany(stock) {
    // Jeśli to bank, startup, holding lub już ma konto - pomiń
    if (stock.assetType || stock.isBankStock || stock.bankAccountId) return;

    const activeCorpAndUniBanks = commercialBanks.filter(b => b.isActive && (b.type === 'Korporacyjny' || b.type === 'Uniwersalny'));
    
    if (activeCorpAndUniBanks.length > 0) {
        const assignedBank = getRandomElement(activeCorpAndUniBanks);
        stock.bankAccountId = assignedBank.id;
        
        // Upewnij się, że tablica klientów istnieje
        if (!assignedBank.corporateClients) assignedBank.corporateClients = [];
        if (!assignedBank.corporateClients.includes(stock.symbol)) {
            assignedBank.corporateClients.push(stock.symbol);
        }

        // Wpłać gotówkę firmy do banku (symulacja)
        if (stock.cash > 0) {
            assignedBank.cash += stock.cash;
        }
        console.log(`[BANKING] Przypisano ${stock.name} do banku ${assignedBank.name}`);
    }
}

function optimizeBankChoice(stock) {
    // Działa tylko dla Działu Ekonomii Lvl 2+
    if (!stock.departments?.economy || stock.departments.economy.level < 2) return;
    
    // Wykonuj rzadko (np. 5% szans na tydzień), żeby firmy nie skakały ciągle
    if (Math.random() > 0.05) return;

    const currentBank = commercialBanks.find(b => b.id === stock.bankAccountId);
    if (!currentBank) return;

    // Sprawdź oprocentowanie depozytów (dla firm z gotówką) lub kredytów (dla zadłużonych)
    const isSaver = stock.cash > 0;
    
    let bestBank = currentBank;
    let bestRate = isSaver ? currentBank.interestRateDeposit : currentBank.interestRateLoan;

    commercialBanks.filter(b => b.isActive && (b.type === 'Korporacyjny' || b.type === 'Uniwersalny')).forEach(bank => {
        if (isSaver) {
            // Szukamy wyższego oprocentowania depozytów
            if (bank.interestRateDeposit > bestRate) {
                bestRate = bank.interestRateDeposit;
                bestBank = bank;
            }
        } else {
            // Szukamy niższego oprocentowania kredytów
            if (bank.interestRateLoan < bestRate) {
                bestRate = bank.interestRateLoan;
                bestBank = bank;
            }
        }
    });

    // Jeśli znaleziono lepszy bank (różnica min. 0.5 p.p.)
    if (bestBank.id !== currentBank.id && Math.abs(bestRate - (isSaver ? currentBank.interestRateDeposit : currentBank.interestRateLoan)) > 0.005) {
        changeCompanyBank(stock.symbol, bestBank.id); // Używamy istniejącej funkcji z player.js/companies.js
        logEvent(`📊 Dział Ekonomii ${stock.name} przenosi konto do ${bestBank.name} dla lepszych warunków.`, 'company');
    }
}

function forceCompanyInvestment(symbol, investmentId, eco = false) {
    const stock = stocks.find(s => s.symbol === symbol);
    if (!stock) return;

    const result = startCompanyInvestment(stock, investmentId, 'owner');
    if (result.ok && eco && typeof ECO_UPGRADE_IDS === 'object' && ECO_UPGRADE_IDS.includes(investmentId)) stock.ecoOrders = [...new Set([...(stock.ecoOrders || []), investmentId])]; // 0.18.9 G4: dopłata 20% przy zakończeniu

    if (!result.ok) {
        showToast(result.message, 'error');
    } else {
        logEvent(`👑 Na wniosek właściciela: ${stock.name} — ${result.message}.`, 'company');
        showToast(result.message, 'success');
    }

    if (typeof openManagementModal === 'function') {
        openManagementModal(symbol, 'depts');
    }
}

function canPlayerBlockInvestments(stock) {
    const isMajority = (playerPortfolio[stock.symbol]?.shares / stock.totalShares) > 0.5;
    const hasCharisma = getSkillLevel('charisma') >= 4;
    return isMajority || hasCharisma;
}

/**
 * Władza Korony: zablokowanie inwestycji przez gracza.
 * orderRef: uid inwestycji wewnętrznej, ID przetargu lub ID projektu budowlanego.
 */
function blockInvestment(symbol, orderRef) {
    const stock = stocks.find(s => s.symbol === symbol);
    if (!stock) return;

    if (!canPlayerBlockInvestments(stock)) {
        showToast("Nie masz wystarczającej władzy, by zablokować tę inwestycję (wymagane >50% akcji lub Charyzma Lvl 4).");
        return;
    }

    const key = getEntityKey(stock);
    const internalIndex = (stock.activeInvestments || []).findIndex(inv => inv.uid === orderRef || inv.id === orderRef);
    const tender = activeTenders.find(item => item.id === orderRef && getEntityKey(item.clientCompany) === key);
    const project = constructionProjects.find(item => item.id === orderRef && getEntityKey(item.tender?.clientCompany) === key);

    if (internalIndex < 0 && !tender && !project) return;

    gameConfirm('Czy na pewno chcesz zablokować tę inwestycję? Spółka poniesie koszty przerwania, a relacje z zarządem ucierpią.', () => {

    if (internalIndex >= 0) {
        // Przerwana inwestycja wewnętrzna: odzysk 50% nakładów, reszta to koszt okresu.
        const inv = stock.activeInvestments[internalIndex];
        const recovered = inv.cost * 0.5;
        const lost = inv.cost - recovered;

        adjustCompanyCash(stock, recovered);
        recordPayment('external:dostawcy_inwestycji', stock, recovered, 'Odzysk nakładów przerwanej inwestycji');
        adjustBalanceSheet(stock, { assets: -lost, retainedEarnings: -lost });
        postPeriodEntry(stock, `investment_block_${inv.uid || inv.id}`, { investmentExpense: lost });

        stock.activeInvestments.splice(internalIndex, 1);
        logEvent(`⛔ [KORONA] Zablokowałeś inwestycję „${inv.name}” w ${stock.name}. Odzyskano ${formatZl(recovered, 0)}.`, 'review');
    } else if (project) {
        cancelConstructionProject(project, 'Inwestycja zablokowana przez właściciela.', 'client');
    } else if (tender && ['open', 'closed'].includes(tender.status)) {
        cancelTender(tender, 'Przetarg zablokowany przez właściciela.');
    }

    changeReputation('player', symbol, -35);
    showToast('Inwestycja zablokowana. Strata wizerunkowa!', 'warning');

    if (typeof openManagementModal === 'function') openManagementModal(symbol, 'depts');
    });
}

function getConstructionResearchOptions(company) {
    if (
        !company ||
        !Array.isArray(company.sector) ||
        !company.sector.includes('Budowlany')
    ) {
        return [];
    }

    const research = company.research;
    const unlocked = new Set(
        Array.isArray(research?.unlockedTechs)
            ? research.unlockedTechs
            : []
    );

    const researchLevel = Math.max(
        0,
        Number(company.departments?.research?.level) || 0
    );

    const cash = Number(company.cash);

    return Object.entries(technologies)
        .filter(([, tech]) => tech.sector === 'Budowlany')
        .map(([id, tech]) => {
            const initialCashCost = Math.max(
                0,
                Number(tech.initialCashCost) || 0
            );

            const requiredLevel = Math.max(
                0,
                Number(tech.minResearchLevel) || 0
            );

            const completed = unlocked.has(id);
            const current = research?.currentTech === id;
            const levelMet = researchLevel >= requiredLevel;

            const specializationMet =
                research?.specialization === tech.type;

            const affordable =
                Number.isFinite(cash) &&
                cash >= initialCashCost;

            const hasValidResearchSystem = Boolean(
                research && !research.isInvestment
            );

            const available =
                !company.isBankrupt &&
                hasValidResearchSystem &&
                !completed &&
                !current &&
                levelMet &&
                specializationMet;

            let status;

            if (completed) {
                status = 'Ukończone';
            } else if (current) {
                status = research.isResearching
                    ? 'Badanie w toku'
                    : 'Badanie wstrzymane';
            } else if (company.isBankrupt) {
                status = 'Spółka nieaktywna';
            } else if (!hasValidResearchSystem) {
                status = 'Brak aktywnego systemu R&D';
            } else if (!levelMet) {
                status = `Wymaga działu R&D na poziomie ${requiredLevel}`;
            } else if (!specializationMet) {
                status = 'Inna specjalizacja badań';
            } else if (!affordable) {
                status = 'Brak środków na rozpoczęcie';
            } else {
                status = 'Kandydat do kolejnego badania';
            }

            return {
                id,
                name: tech.name,
                icon: tech.icon || '🔬',
                description: tech.description || '',
                type: tech.type,
                researchPoints: Number(tech.cost),
                initialCashCost,
                requiredLevel,
                completed,
                current,
                available,
                affordable,
                status,
                constructionEffects: tech.constructionEffects || null
            };
        })
        .sort((a, b) => {
            if (a.current !== b.current) return a.current ? -1 : 1;
            if (a.completed !== b.completed) return a.completed ? 1 : -1;

            return a.name.localeCompare(b.name, 'pl');
        });
}

function getAvailableCompanyResearch(company, affordableOnly = false) {
    const research = company?.research;

    if (
        !company ||
        company.isBankrupt ||
        company.isBankStock ||
        !research ||
        research.isInvestment ||
        !Array.isArray(company.sector)
    ) {
        return [];
    }

    const unlocked = new Set(
        Array.isArray(research.unlockedTechs)
            ? research.unlockedTechs
            : []
    );

    const level = Math.max(
        0,
        Number(company.departments?.research?.level) || 0
    );

    const cash = Number(company.cash);

    return Object.keys(technologies).filter(id => {
        const tech = technologies[id];
        const points = Number(tech.cost);
        const initialCost = Number(tech.initialCashCost ?? 0);
        const requiredLevel = Number(tech.minResearchLevel ?? 0);

        if (
            unlocked.has(id) ||
            id === research.currentTech ||
            tech.type !== research.specialization ||
            !(tech.sector === 'common' ||
                getCatalogSectorsForCompany(company).includes(tech.sector)) || // 0.14.2 P6: segment ≥ 25%
            !meetsCatalogRequirements(company, tech) ||
            !Number.isFinite(points) ||
            points <= 0 ||
            !Number.isFinite(initialCost) ||
            initialCost < 0 ||
            !Number.isFinite(requiredLevel) ||
            requiredLevel < 0 ||
            level < requiredLevel
        ) {
            return false;
        }

        return !affordableOnly ||
            (Number.isFinite(cash) && cash >= initialCost);
    });
}

// =================================================================================
// KSIĘGOWANIE R&D
// Każda opłata (rozpoczęcie, utrzymanie) przechodzi przez recordResearchExpense:
//  - gotówka (i rachunek bankowy) maleje raz, w chwili płatności,
//  - aktywa i zyski zatrzymane maleją raz (wszystkie wydatki R&D to koszty, bez kapitalizacji),
//  - wpis trafia do dziennika R&D jako "nierozpoznany" i czeka na raport kwartalny,
//  - raport tylko odczytuje sumę (recognizeResearchExpenses) i oznacza wpisy jako rozpoznane.
// Inwestycje bankowe (research.isInvestment) mają osobną ścieżkę i nie korzystają z tego dziennika.
// =================================================================================

const RESEARCH_LEDGER_KEEP_RECOGNIZED = 8; // zapis gry: dziennik R&D był największą częścią spółki (limit localStorage)

function ensureResearchLedger(company) {
    if (!company || !company.research || typeof company.research !== 'object') {
        return null;
    }

    const research = company.research;

    if (!Array.isArray(research.ledger)) research.ledger = [];
    if (!research.costTotals || typeof research.costTotals !== 'object') {
        research.costTotals = { startup: 0, maintenance: 0 };
    }
    if (!Number.isFinite(Number(research.pendingQuarterlyExpense))) {
        research.pendingQuarterlyExpense = 0;
    }

    return research;
}

function recordResearchExpense(company, options = {}) {
    const research = ensureResearchLedger(company);
    if (!research || research.isInvestment) return 0;

    const kind = options.kind === 'maintenance' ? 'maintenance' : 'startup';
    const techId = options.techId || research.currentTech || null;
    const amountRaw = Number(options.amount ?? 0);
    const amount = Number.isFinite(amountRaw) && amountRaw > 0 ? amountRaw : 0;

    if (amount <= 0) return 0;

    const paymentId = options.paymentId || nextSimulationId(`research_${kind}`);

    // Ten sam identyfikator płatności nigdy nie jest księgowany drugi raz.
    if (research.ledger.some(entry => entry.id === paymentId)) return 0;

    research.ledger.push({
        id: paymentId,
        kind,
        techId,
        amount,
        timestamp: Date.now(),
        recognized: false,
        source: options.source || 'cash'
    });

    research.pendingQuarterlyExpense = Number(research.pendingQuarterlyExpense || 0) + amount;
    research.costTotals[kind] = (Number(research.costTotals[kind]) || 0) + amount;

    adjustCompanyCash(company, -amount);
    adjustBalanceSheet(company, { assets: -amount, retainedEarnings: -amount });
    recordPayment(company, 'external:uslugi_badawcze', amount, kind === 'startup' ? 'R&D: rozpoczęcie badania' : 'R&D: utrzymanie badania', paymentId);

    if (kind === 'startup') {
        research.lastStartupCost = amount;
        research.lastStartupPaymentId = paymentId;
    } else {
        research.lastMaintenanceCost = amount;
        research.lastMaintenancePaymentId = paymentId;
    }

    return amount;
}

function getUnrecognizedResearchExpense(company) {
    const research = company?.research;
    if (!research || !Array.isArray(research.ledger)) return 0;

    return research.ledger
        .filter(entry => !entry.recognized)
        .reduce((sum, entry) => sum + (Number(entry.amount) || 0), 0);
}

/** Podział kosztów R&D okresu (nierozpoznanych) na rozpoczęcie i utrzymanie. */
function getResearchCostSummary(company) {
    const research = company?.research;
    const summary = { pendingStartup: 0, pendingMaintenance: 0, pendingTotal: 0, totalStartup: 0, totalMaintenance: 0, lastReported: 0 };

    if (!research || research.isInvestment) return summary;

    for (const entry of research.ledger || []) {
        if (entry.recognized) continue;
        if (entry.kind === 'maintenance') summary.pendingMaintenance += Number(entry.amount) || 0;
        else summary.pendingStartup += Number(entry.amount) || 0;
    }

    summary.pendingTotal = summary.pendingStartup + summary.pendingMaintenance;
    summary.totalStartup = Number(research.costTotals?.startup) || 0;
    summary.totalMaintenance = Number(research.costTotals?.maintenance) || 0;
    summary.lastReported = Number(research.lastRecognizedExpense) || 0;

    return summary;
}

/**
 * Zwraca koszty R&D do raportu i oznacza je jako rozpoznane.
 * Nie zmienia gotówki ani bilansu — to zrobiono przy płatności.
 */
function recognizeResearchExpenses(company) {
    const research = company?.research;
    if (!research || !Array.isArray(research.ledger)) return 0;

    const pending = getUnrecognizedResearchExpense(company);

    research.ledger.forEach(entry => {
        if (!entry.recognized) entry.recognized = true;
    });

    research.pendingQuarterlyExpense = 0;
    research.lastRecognizedExpense = pending;

    // Ograniczenie historii: zostawiamy wszystkie nierozpoznane i ostatnie rozpoznane.
    const recognized = research.ledger.filter(entry => entry.recognized);
    if (recognized.length > RESEARCH_LEDGER_KEEP_RECOGNIZED) {
        const drop = new Set(recognized.slice(0, recognized.length - RESEARCH_LEDGER_KEEP_RECOGNIZED).map(entry => entry.id));
        research.ledger = research.ledger.filter(entry => !drop.has(entry.id));
    }

    return pending;
}

/**
 * Tygodniowe utrzymanie standardowego R&D.
 *  - badanie w toku: pobiera opłatę utrzymania; przy braku środków wstrzymuje badanie (postęp zostaje),
 *  - badanie wstrzymane: przy dostępnych środkach wznawia, pobierając tylko opłatę utrzymania
 *    (koszt rozpoczęcia nie jest pobierany ponownie).
 */
function processResearchMaintenanceAndPause(stock) {
    if (!stock || !stock.research || stock.assetType || stock.isBankStock || stock.research.isInvestment) {
        return false;
    }

    const research = stock.research;
    const techId = research.currentTech;
    const maintenanceCost = Number(RESEARCH_MAINTENANCE_COST || 0);

    if (!Number.isFinite(maintenanceCost) || maintenanceCost <= 0 || !techId) {
        return false;
    }

    const techName = technologies[techId]?.name || 'nieznanej technologii';

    if (research.isResearching) {
        if ((Number(stock.cash) || 0) >= maintenanceCost) {
            recordResearchExpense(stock, { kind: 'maintenance', techId, amount: maintenanceCost });
            return true;
        }

        research.isResearching = false;
        research.researchPaused = true;
        logEvent(`⏸️ ${stock.name} wstrzymuje badania nad "${techName}" z powodu braku środków na utrzymanie.`, 'company');
        showToast(`Badania w ${stock.name} wstrzymane - brak funduszy!`, 'warning');
        return false;
    }

    if (research.researchPaused && (Number(stock.cash) || 0) >= maintenanceCost) {
        recordResearchExpense(stock, { kind: 'maintenance', techId, amount: maintenanceCost });

        research.isResearching = true;
        research.researchPaused = false;
        logEvent(`▶️ ${stock.name} wznawia badania nad "${techName}".`, 'company');
        return true;
    }

    return false;
}

/** Wznowienie wstrzymanej inwestycji bankowej (osobny system niż standardowe R&D). */
function processBankInvestmentResume(stock) {
    const research = stock?.research;
    if (!stock?.isBankStock || !research?.isInvestment || !research.investmentPaused || !research.currentInvestmentId) {
        return false;
    }

    const bankData = commercialBanks.find(bank => bank.id === stock.bankData?.id);
    const investment = bankInvestments[research.currentInvestmentId];
    const cost = Number(investment?.initialCashCost) || 0;

    if (!bankData || !investment || (Number(bankData.cash) || 0) < cost) return false;

    bankData.cash -= cost;
    if (cost > 0) recordPayment(bankData.id, 'external:inwestycje_bankowe', cost, `Inwestycja bankowa: ${investment.name}`);

    research.isResearching = true;
    research.investmentPaused = false;

    if (cost > 0) logEvent(`💸 ${getBankLabel(stock)} wznawia inwestycję "${investment.name}" kosztem ${formatZl(cost, 0)}.`);
    else logEvent(`▶️ ${getBankLabel(stock)} wznawia inwestycję "${investment.name}".`);

    return true;
}

function startCompanyResearch(company, techId) {
    const research = company?.research;

    if (!research || research.isInvestment || research.currentTech) return false;

    if (!getAvailableCompanyResearch(company).includes(techId)) {
        return false;
    }

    const tech = technologies[techId];
    const cost = Number(tech.initialCashCost ?? 0);
    const cash = Number(company.cash);

    if (!Number.isFinite(cash) || cash < cost) {
        return false;
    }

    const paymentId = nextSimulationId(`research_start_${techId}`);
    recordResearchExpense(company, { kind: 'startup', techId, amount: cost, paymentId });

    research.currentTech = techId;
    research.progress = 0;
    research.isResearching = true;
    research.researchPaused = false;
    research.choiceAvailableUntil = null;
    research.choiceRemainingGameMs = null;

    if (!Array.isArray(company.researchCostHistory)) {
        company.researchCostHistory = [];
    }

    company.researchCostHistory.push({ techId, amount: cost, paidAt: Date.now(), paymentId });
    if (company.researchCostHistory.length > 40) company.researchCostHistory.shift();

    logEvent(
        `${company.name} rozpoczyna badanie „${tech.name}”. ` +
        `Koszt rozpoczęcia: ${formatZl(cost, 2)}.`,
        'company'
    );

    return true;
}

function updateResearchAutoRetry(
    deltaTime = 0,
    companies = stocks
) {
    if (isGamePaused) return;

    const delta = Number(deltaTime);
    if (!Number.isFinite(delta) || delta < 0) return;

    for (const company of companies) {
        const research = company?.research;

        if (
            !research ||
            company.isBankrupt ||
            company.isBankStock ||
            research.isInvestment
        ) {
            continue;
        }

        if (research.autoResearchEnabled === false) {
            research.autoRetryGameMs = null;
            continue;
        }

        const previouslyResearched =
            (
                Array.isArray(company.researchCostHistory) &&
                company.researchCostHistory.length > 0
            ) ||
            (
                Array.isArray(research.unlockedTechs) &&
                research.unlockedTechs.length > 0
            );

        if (
            research.autoResearchEnabled !== true &&
            !previouslyResearched
        ) {
            continue;
        }

        if (
            research.currentTech ||
            research.choiceAvailableUntil ||
            research.isResearching
        ) {
            research.autoRetryGameMs = null;
            continue;
        }

        if (
            !Number.isFinite(research.autoRetryGameMs) ||
            research.autoRetryGameMs < 0
        ) {
            research.autoRetryGameMs = 0;
        }

        research.autoRetryGameMs = Math.max(
            0,
            research.autoRetryGameMs - delta
        );

        if (research.autoRetryGameMs > 0) continue;

        research.autoRetryGameMs = BASE_DELAYS.weekly;

        const available = getAvailableCompanyResearch(company, true);

        if (available.length === 0) continue;

        const isBuilder =
            Array.isArray(company.sector) &&
            company.sector.includes('Budowlany');

        const preferred = isBuilder
            ? available.filter(
                id =>
                    technologies[id].sector === 'Budowlany' &&
                    technologies[id].constructionEffects
            )
            : [];

        const candidates = preferred.length > 0
            ? preferred
            : available;

        candidates.sort((a, b) => {
            const costDifference =
                Number(technologies[a].initialCashCost ?? 0) -
                Number(technologies[b].initialCashCost ?? 0);

            if (costDifference !== 0) return costDifference;

            return a.localeCompare(b);
        });

        const started = startCompanyResearch(company, candidates[0]);

        if (started) {
            research.autoRetryGameMs = null;
        }
    }
}

// =================================================================================
// AUDYT A1: spójność akcji w obrocie i wypłat
// =================================================================================

/** Dywidenda dla instytucji (bez podatku): banki, holdingi, pakiety spółek, ETF-y, miasto, państwo. */
function payDividendToInstitutions(stock, dps) {
    const symbol = stock.symbol;
    for (const bank of commercialBanks) {
        const shares = bank.stockPortfolio?.[symbol]?.shares || 0;
        if (shares > 0) bank.cash += shares * dps;
    }
    for (const owner of stocks) {
        if (owner === stock) continue;
        const shares = (owner.holdingPortfolio?.[symbol]?.quantity || 0) + (owner.equityStakes?.[symbol] || 0);
        if (shares > 0) {
            adjustCompanyCash(owner, shares * dps);
            adjustBalanceSheet(owner, { assets: shares * dps, retainedEarnings: shares * dps });
        }
    }
    if (typeof etfs !== 'undefined') for (const etf of etfs) if (etf.holdings?.[symbol] > 0) etf.cash += etf.holdings[symbol] * dps;
    if (stock.cityShares > 0 && typeof city === 'object') city.budget += stock.cityShares * dps;
    const stateShares = Math.floor(stock.totalShares * Math.max(0, Number(stock.stateOwnershipPct) || 0));
    if (stateShares > 0) governmentTreasury += stateShares * dps;
}

/** Pakiety usuwanej spółki: przechodzą na spółkę przejmującą albo wracają do wolnego obrotu. */
function releaseCompanyStakes(company) {
    if (!company) return;
    const heir = company.absorbedBy ? stocks.find(s => s.symbol === company.absorbedBy) : null;
    const stakes = { ...(company.equityStakes || {}) };
    for (const [symbol, holding] of Object.entries(company.holdingPortfolio || {})) stakes[symbol] = (stakes[symbol] || 0) + (Number(holding.quantity) || 0);
    for (const [symbol, shares] of Object.entries(stakes)) {
        const target = stocks.find(s => s.symbol === symbol);
        if (!target || !(shares > 0)) continue;
        if (heir && heir !== target) {
            if (!heir.equityStakes) heir.equityStakes = {};
            heir.equityStakes[symbol] = (heir.equityStakes[symbol] || 0) + shares;
        } else {
            target.sharesHeld = Math.max(0, target.sharesHeld - shares);
        }
    }
    company.equityStakes = {};
    company.holdingPortfolio = {};
}

/** Akcje śledzonych posiadaczy w wolnym obrocie (bez państwa i insiderów). */
function getTrackedHeldShares(stock) {
    const symbol = stock.symbol;
    let total = (playerPortfolio[symbol]?.shares || 0) + (playerWallet?.portfolio?.[symbol]?.shares || 0);
    for (const ai of aiCompetitors) total += ai.portfolio?.[symbol]?.shares || 0;
    for (const manager of corporation?.managers || []) total += manager.fund?.portfolio?.[symbol]?.shares || 0;
    for (const bank of commercialBanks) total += bank.stockPortfolio?.[symbol]?.shares || 0;
    for (const owner of stocks) total += (owner.holdingPortfolio?.[symbol]?.quantity || 0) + (owner.equityStakes?.[symbol] || 0);
    if (typeof etfs !== 'undefined') for (const etf of etfs) total += etf.holdings?.[symbol] || 0;
    total += Number(stock.cityShares) || 0;
    return total;
}

/**
 * Posiadacze mają więcej akcji niż wolny obrót (zapisy sprzed poprawki): nadwyżkę oddają akcje własne,
 * potem pula insiderów — pakiety inwestorów zostają nietknięte.
 */
function releaseOverheldShares(stock) {
    // P3: od wolnego obrotu bez przycięcia — gdy pule przekraczają wszystkie akcje, trzeba zwolnić także tę „ujemną” część.
    let excess = Math.ceil(getTrackedHeldShares(stock) - getRawFreeFloatShares(stock));
    for (const key of ['treasuryShares', 'insiderShares']) {
        if (excess <= 0) break;
        const pool = Math.max(0, Number(stock[key]) || 0);
        const released = Math.min(pool, excess);
        if (released > 0) { stock[key] = pool - released; excess -= released; }
    }
    // P3: dalej pakiet państwa (akcje sprzedane z niego inwestorom bez korekty udziału)…
    if (excess > 0 && stock.stateOwnershipPct > 0 && stock.totalShares > 0) {
        const stateShares = Math.floor(stock.totalShares * stock.stateOwnershipPct);
        const released = Math.min(stateShares, excess);
        stock.stateOwnershipPct = Math.max(0, (stateShares - released) / stock.totalShares);
        excess -= released;
    }
    // … a na końcu „duchy posiadaczy”: pakiety spółek upadłych, potem pozostałych posiadaczy (bez funduszu i portfela gracza).
    if (excess > 0) trimGhostHolders(stock, excess);
}

/** A3: rejestr przycięć „duchów posiadaczy” (ostrzeżenie w checkWorldInvariants; źródło: 'load' przy wczytaniu, 'game' w grze). */
const GHOST_TRIM_LOG_LIMIT = 200;
let ghostTrimLog = [];
let ghostTrimSource = 'game';

/** P3: zdejmuje nadmiarowe akcje z pakietów posiadaczy, których nie pokrywa wolny obrót. Zwraca zdjętą liczbę. */
function trimGhostHolders(stock, excess) {
    const symbol = stock.symbol;
    let left = excess;
    let holder = '';
    const quarter = typeof macro === 'object' && macro ? macro.quarter : null;
    const take = (get, set) => {
        if (left <= 0) return;
        const have = Math.max(0, Number(get()) || 0); const cut = Math.min(have, left);
        if (cut > 0) {
            set(have - cut); left -= cut;
            ghostTrimLog.push({ symbol, holder, shares: cut, quarter, source: ghostTrimSource });
            if (ghostTrimLog.length > GHOST_TRIM_LOG_LIMIT) ghostTrimLog.shift();
            console.warn(`[P3] ${symbol}: zdjęto ${cut} akcji „duchowi posiadacza” ${holder} (kwartał ${quarter}, ${ghostTrimSource === 'load' ? 'wczytanie' : 'gra'})`);
        }
    };
    const owners = stocks.filter(o => o !== stock && (o.equityStakes?.[symbol] || o.holdingPortfolio?.[symbol]));
    for (const owner of [...owners.filter(o => o.isBankrupt), ...owners.filter(o => !o.isBankrupt)]) {
        holder = `spółka ${owner.symbol}`;
        if (owner.equityStakes?.[symbol]) take(() => owner.equityStakes[symbol], v => { if (v > 0) owner.equityStakes[symbol] = v; else delete owner.equityStakes[symbol]; });
        if (owner.holdingPortfolio?.[symbol]) take(() => owner.holdingPortfolio[symbol].quantity, v => { if (v > 0) owner.holdingPortfolio[symbol].quantity = v; else delete owner.holdingPortfolio[symbol]; });
    }
    if (typeof etfs !== 'undefined') for (const etf of etfs) if (etf.holdings?.[symbol]) holder = `ETF ${etf.symbol || etf.name}`, take(() => etf.holdings[symbol], v => { etf.holdings[symbol] = v; });
    for (const bank of commercialBanks) if (bank.stockPortfolio?.[symbol]) holder = `bank ${bank.name}`, take(() => bank.stockPortfolio[symbol].shares, v => { if (v > 0) bank.stockPortfolio[symbol].shares = v; else delete bank.stockPortfolio[symbol]; });
    for (const manager of corporation?.managers || []) if (manager.fund?.portfolio?.[symbol]) holder = `fundusz ${manager.name}`, take(() => manager.fund.portfolio[symbol].shares, v => { if (v > 0) manager.fund.portfolio[symbol].shares = v; else delete manager.fund.portfolio[symbol]; });
    for (const ai of aiCompetitors) if (ai.portfolio?.[symbol]?.shares) holder = `bot ${ai.name}`, take(() => ai.portfolio[symbol].shares, v => { if (v > 0) ai.portfolio[symbol].shares = v; else delete ai.portfolio[symbol]; });
    holder = 'miasto';
    take(() => stock.cityShares, v => { stock.cityShares = v; });
    return excess - left;
}

/** Uzgadnia sharesHeld z posiadaczami (wczytanie zapisu i co kwartał). Zwraca liczbę poprawionych spółek. */
function reconcileSharesHeld() {
    let fixed = 0;
    for (const stock of stocks) {
        if (stock.assetType === 'Startup' || stock.isBankrupt) continue;
        releaseOverheldShares(stock);
        const tracked = Math.min(getTrackedHeldShares(stock), Math.max(0, getFreeFloatShares(stock)));
        if (Math.abs((Number(stock.sharesHeld) || 0) - tracked) > 0.5) {
            if (typeof isDebugMode === 'function' && isDebugMode()) console.warn(`[A1] sharesHeld ${stock.symbol}: ${stock.sharesHeld} → ${tracked}`);
            stock.sharesHeld = tracked;
            fixed++;
        }
    }
    return fixed;
}

// #################################################################################
// ## dividends.js
// #################################################################################

// dividends.js — Dywidendy (wersja 0.10.2, część M2)
//
// Dywidendowy arystokrata: spółka, która ≥ 12 kwartałów z rzędu ogłasza dywidendę i jej nie obniża
// (tolerancja 5%). Bonusy w skali modyfikatorów kursu: +0,2 stabilności (zmienność −20%),
// +0,05 przyrostu (dryf kursu jak cechy prezesa), +0,07 zainteresowania (wycena ×1,07).
// Obcięcie dywidendy odbiera status i przecenia kurs. Nie dotyczy REIT-ów.
// Historia wypłat i seria kwartałów w karcie spółki; polityka zarządu reaguje na stopy procentowe.

const ARISTOCRAT_MIN_STREAK = 12; // audyt A4: przy 8 kwartałach status miało 20–40% spółek
const ARISTOCRAT_BONUS = { stability: 0.2, growth: 0.05, interest: 0.07 };
const DIVIDEND_CUT_TOLERANCE = 0.95;
const ARISTOCRAT_CUT_PENALTY = -0.06;
const DIVIDEND_HISTORY_LIMIT = 8;

/** Wołane po ogłoszeniu (lub braku) dywidendy w raporcie kwartalnym. */
function updateDividendStreak(stock) {
    if (stock.assetType) return;
    const declared = stock.pendingDividend?.dps || 0;
    const previous = Number(stock.lastDeclaredDps) || 0;
    const wasAristocrat = Boolean(stock.isDividendAristocrat);

    if (declared > 0 && (previous <= 0 || declared >= previous * DIVIDEND_CUT_TOLERANCE)) {
        stock.dividendStreak = (Number(stock.dividendStreak) || 0) + 1;
    } else {
        stock.dividendStreak = declared > 0 ? 1 : 0; // obcięta dywidenda zaczyna serię od nowa
    }
    stock.lastDeclaredDps = declared;
    stock.isDividendAristocrat = stock.dividendStreak >= ARISTOCRAT_MIN_STREAK;

    if (!wasAristocrat && stock.isDividendAristocrat) {
        logEvent(`👑 ${stock.name} zostaje dywidendowym arystokratą — ${stock.dividendStreak} kwartałów rosnącej lub stałej dywidendy.`, 'company');
    } else if (wasAristocrat && !stock.isDividendAristocrat) {
        applyPriceEffect(stock.symbol, ARISTOCRAT_CUT_PENALTY, 'negative', 'company');
        logEvent(`💔 ${stock.name} ${declared > 0 ? 'obcina' : 'wstrzymuje'} dywidendę i traci status dywidendowego arystokraty. Kurs spada.`, 'company');
    }
}

/** Wpis do historii wypłat (wołane z payCompanyDividend). */
function recordDividendPayment(stock, dps) {
    if (!Array.isArray(stock.dividendHistory)) stock.dividendHistory = [];
    stock.dividendHistory.unshift({ dps, yield: dps / Math.max(0.01, stock.price), at: typeof getMailClockMs === 'function' ? getMailClockMs() : Date.now() });
    stock.dividendHistory.length = Math.min(stock.dividendHistory.length, DIVIDEND_HISTORY_LIMIT);
}

/** Stopa dywidendy z ostatnich 4 wypłat (≈ roczna). */
function getTrailingDividendYield(stock) {
    if (stock.assetType === 'REIT') return stock.lastDividend?.yield ? stock.lastDividend.yield * 4 : 0;
    const paid = (stock.dividendHistory || []).slice(0, 4).reduce((sum, entry) => sum + entry.dps, 0);
    return paid / Math.max(0.01, stock.price);
}

function getAristocratValuationFactor(stock) {
    return stock?.isDividendAristocrat ? 1 + ARISTOCRAT_BONUS.interest : 1;
}

/** Presja akcjonariuszy przy wysokich stopach: zdrowa spółka podnosi wypłaty. */
function getRatePressureOnDividend(stock) {
    const rate = Number(centralBank?.baseInterestRate) || 0.05;
    return rate > 0.06 && (Number(stock.financialHealth) || 0) > 0 ? 1 : rate < 0.02 ? -1 : 0;
}

/** Linijka pod nazwą spółki w karcie: status arystokraty, stopa dywidendy, seria. */
function renderDividendBadges(stock) {
    if (stock.assetType && stock.assetType !== 'REIT') return '';
    const yieldPct = formatNumberPl(getTrailingDividendYield(stock) * 100, 2);
    const badge = stock.isDividendAristocrat
        ? `<span class="badge-aristocrat" title="Stabilność +${ARISTOCRAT_BONUS.stability}, przyrost +${ARISTOCRAT_BONUS.growth}, zainteresowanie +${ARISTOCRAT_BONUS.interest}">👑 Dywidendowy arystokrata</span>` : '';
    const history = (stock.dividendHistory || []).slice(0, 6).map(entry => formatNumberPl(entry.dps, 2)).join(' · ');
    const market = typeof getStockMarket === 'function' && getStockMarket(stock) !== 'GPW' ? `<span class="badge-market">${escapeHtml(getMarketBadgeText(stock))}</span>` : '';
    const projects = (typeof getActiveSpecialBonuses === 'function' ? getActiveSpecialBonuses(stock) : []).map(bonus => `<span class="badge-market" title="Wzrost przychodów +${formatNumberPl((bonus.growth * 100), 1)} pkt proc./kw., wycena +${formatNumberPl((bonus.valuation * 100), 1)}%">${bonus.icon || '🏗️'} ${escapeHtml(bonus.name)}</span>`).join('');
    return `<p class="dividend-badges">${badge}${market}${projects}
        <span class="text-sm dividend-yield">Stopa dywidendy: <strong>${yieldPct}%</strong></span>
        ${stock.assetType ? '' : `<span class="text-sm text-muted">seria: ${stock.dividendStreak || 0}/${ARISTOCRAT_MIN_STREAK} kw.</span>`}
        ${history ? `<span class="text-xs text-muted d-block">Ostatnie wypłaty (PLN/akcję): ${history}</span>` : ''}</p>`;
}

// #################################################################################
// ## investments.js
// #################################################################################

// investments.js — Inwestycje spółek (etap G4)
//
// Każda inwestycja przechodzi etapy: projekt → budowa → weryfikacja, potem działa. Weryfikacja ocenia
// jakość (wydajność). Działająca inwestycja co kwartał dokłada do wyniku spółki zysk lub stratę
// (oczekiwany zwrot × wydajność × koniunktura sektora + losowość); po 4 stratnych kwartałach z rzędu
// zarząd ją wygasza. Większościowy akcjonariusz (fundusz) może dopłacić do inwestycji w toku
// w zamian za nowe akcje albo udział w jej zyskach. Bank Centralny dofinansowuje spółki państwowe,
// miasto — spółki miejskie (w zamian za akcje).

const INVESTMENT_STAGES = [
    { id: 'design', label: 'Projekt', share: 0.2 },
    { id: 'build', label: 'Budowa', share: 0.6 },
    { id: 'verify', label: 'Weryfikacja', share: 0.2 }
];
const INVESTMENT_QUALITY = {
    excellent: { label: 'wzorowa', icon: '🏅', efficiency: 1.1 },
    ok: { label: 'poprawna', icon: '✅', efficiency: 1.0 },
    defects: { label: 'usterki', icon: '⚠️', efficiency: 0.85 }
};
const INVESTMENT_LOSS_STREAK_LIMIT = 4;
const FUND_TOPUP_DISCOUNT = 0.05;
const FUND_INCOME_MAX_SHARE = 0.6;

// =================================================================================
// ETAPY I JAKOŚĆ
// =================================================================================

/** Etap inwestycji wewnętrznej z postępu (dni realizacji). */
function getInvestmentStageInfo(project) {
    const fraction = Math.max(0, Math.min(1, (Number(project.progress) || 0) / Math.max(1, Number(project.totalDuration) || 1)));
    let start = 0;
    const segments = INVESTMENT_STAGES.map(stage => {
        const fill = Math.max(0, Math.min(1, (fraction - start) / stage.share));
        start += stage.share;
        return { ...stage, fill };
    });
    const current = segments.find(segment => segment.fill < 1) || segments[segments.length - 1];
    return { fraction, segments, current };
}

/** Ocena weryfikacji: dział rozwoju i opóźnienia budowy wpływają na jakość. */
function rollVerificationQuality(stock, delays = 0) {
    const dev = Number(stock.departments?.development?.level) || 0;
    const pExcellent = Math.min(0.5, 0.12 + dev * 0.05);
    const pDefects = Math.max(0.05, 0.25 - dev * 0.04 + delays * 0.08);
    const roll = Math.random();
    if (roll < pExcellent) return 'excellent';
    if (roll < pExcellent + pDefects) return 'defects';
    return 'ok';
}

/** Oczekiwany roczny zwrot z kosztu (6% bazowo + premia z katalogu). */
function getExpectedAnnualRoi(incomeBonus) {
    return 0.06 + Math.max(0, Number(incomeBonus) || 0) * 0.6;
}

function registerOperatingInvestment(stock, { id, name, cost, incomeBonus, quality = 'ok', fundIncomePct = 0, fundInvested = 0, lifeQuarters = null }) {
    if (!Array.isArray(stock.operatingInvestments)) stock.operatingInvestments = [];
    const def = INVESTMENT_QUALITY[quality] || INVESTMENT_QUALITY.ok;
    const operating = {
        uid: nextSimulationId('op'),
        id, name,
        city: typeof pickInvestmentCity === 'function' ? pickInvestmentCity(stock, id) : null, // 0.19.2b G2: miasto (siedziba albo oddział) — zakłady i magazyny zajmują punkty
        cost: Math.max(0, Number(cost) || 0),
        roi: getExpectedAnnualRoi(incomeBonus),
        quality,
        efficiency: def.efficiency,
        quarters: 0,
        lastResult: 0,
        totalResult: 0,
        lossStreak: 0,
        fundIncomePct: Math.min(FUND_INCOME_MAX_SHARE, Math.max(0, fundIncomePct)),
        fundInvested,
        fundPaid: 0,
        lifeQuarters // kampanie i szkolenia (bez majątku) działają ograniczony czas
    };
    stock.operatingInvestments.push(operating);
    logEvent(`🔍 ${stock.name}: weryfikacja „${name}” — jakość ${def.icon} ${def.label}. Inwestycja zaczyna działać.`, 'company');
    return operating;
}

// =================================================================================
// WYNIK KWARTALNY DZIAŁAJĄCYCH INWESTYCJI (wołane z computeQuarterResults)
// =================================================================================

function processOperatingInvestments(stock) {
    if (!Array.isArray(stock.operatingInvestments) || !stock.operatingInvestments.length) return 0;
    const profile = getSectorProfile(stock);
    const cycle = 1 + profile.beta * getGdpDriver() * 10;
    let total = 0;

    for (const operating of [...stock.operatingInvestments]) {
        const expected = operating.cost * operating.roi / 4;
        let result = expected * operating.efficiency * cycle + gaussianRandom() * expected * 0.9;
        operating.quarters++;

        // Udział funduszu w zysku (dopłata „za dochód”).
        if (result > 0 && operating.fundIncomePct > 0 && playerFund) {
            const payout = result * operating.fundIncomePct;
            result -= payout;
            playerCash += payout;
            operating.fundPaid += payout;
            recordPayment(stock, 'player-fund', payout, `Udział w zysku: ${operating.name}`);
        }

        operating.lastResult = result;
        operating.totalResult += result;
        operating.lossStreak = result < 0 ? operating.lossStreak + 1 : 0;
        total += result;

        if (operating.lifeQuarters && operating.quarters >= operating.lifeQuarters) {
            stock.operatingInvestments = stock.operatingInvestments.filter(item => item !== operating);
            logEvent(`⏹️ ${stock.name}: „${operating.name}” zakończyła działanie (łączny wynik ${formatZl(Math.round(operating.totalResult), 0)}).`, 'company');
        } else if (operating.lossStreak >= INVESTMENT_LOSS_STREAK_LIMIT) {
            const writeOff = Math.round(operating.cost * 0.4);
            adjustBalanceSheet(stock, { assets: -writeOff, retainedEarnings: -writeOff });
            stock.operatingInvestments = stock.operatingInvestments.filter(item => item !== operating);
            logEvent(`📉 ${stock.name} wygasza nierentowną inwestycję „${operating.name}” (odpis ${formatZl(writeOff, 0)}).`, 'company');
        }
    }
    return total;
}

// =================================================================================
// DOPŁATA FUNDUSZU (większościowy akcjonariusz)
// =================================================================================

function canFundTopUp(stock) {
    return playerFund && getFundStakePct(stock) > 0.5;
}

/**
 * Dopłata funduszu do inwestycji w toku.
 * mode 'shares' — nowa emisja dla funduszu po cenie rynkowej −5% (także ponad limit akcji);
 * mode 'income' — udział w zysku tej inwestycji (do 60%, proporcjonalnie do dopłaty).
 */
function fundTopUpInvestment(symbol, uid, amount, mode) {
    const stock = stocks.find(s => s.symbol === symbol);
    const project = stock?.activeInvestments?.find(item => item.uid === uid);
    amount = Math.floor(Number(amount));
    if (!stock || !project) { showToast('Inwestycja nie jest już w toku.', 'error'); return false; }
    if (!canFundTopUp(stock)) { showToast('Dopłata wymaga większości (> 50%) akcji w funduszu.', 'warning'); return false; }
    if (!(amount >= 100) || amount > playerCash) { showToast(`Za mało gotówki funduszu (minimum ${formatZl(100, 0)}).`, 'error'); return false; }
    const remaining = Math.max(0, project.cost - (project.fundTopUp || 0));
    amount = Math.min(amount, remaining);
    if (!(amount > 0)) { showToast('Fundusz sfinansował już całą inwestycję.', 'default'); return false; }

    let newShares = 0;
    if (mode === 'shares') {
        // B1: rabat 5% tylko do 25% kosztu inwestycji; nowe akcje ponad limit najwyżej +10% akcji spółki.
        if (!Number.isFinite(stock.topUpBaseShares)) stock.topUpBaseShares = stock.totalShares; // limit liczony od akcji sprzed pierwszej dopłaty
        const capShares = Math.max(0, Math.floor(stock.topUpBaseShares * 0.1) - (stock.topUpShares || 0));
        if (capShares <= 0) { showToast('Limit nowych akcji z dopłat (10% spółki) wyczerpany — wybierz udział w zysku.', 'warning'); return false; }
        const discountRoom = Math.max(0, project.cost * 0.25 - (project.discountedTopUp || 0));
        const discountPrice = stock.price * (1 - FUND_TOPUP_DISCOUNT);
        const discountedShares = Math.min(capShares, Math.floor(Math.min(amount, discountRoom) / discountPrice));
        const fullShares = Math.min(capShares - discountedShares, Math.floor((amount - discountedShares * discountPrice) / stock.price));
        newShares = discountedShares + Math.max(0, fullShares);
        if (newShares <= 0) { showToast('Kwota za mała na choćby jedną akcję.', 'warning'); return false; }
        amount = Math.round(discountedShares * discountPrice + Math.max(0, fullShares) * stock.price); // płacisz tylko za objęte akcje
        project.discountedTopUp = (project.discountedTopUp || 0) + discountedShares * discountPrice;
    }

    playerCash -= amount;
    adjustCompanyCash(stock, amount);
    project.fundTopUp = (project.fundTopUp || 0) + amount;

    if (mode === 'shares') {
        stock.topUpShares = (stock.topUpShares || 0) + newShares;
        stock.maxShares = Math.max(Number(stock.maxShares) || 0, stock.totalShares) + newShares; // ponad limit emisji
        stock.totalShares += newShares;
        stock.sharesHeld += newShares;
        const holding = playerPortfolio[symbol];
        holding.avgPrice = (holding.avgPrice * holding.shares + amount) / (holding.shares + newShares);
        holding.shares += newShares;
        adjustBalanceSheet(stock, { assets: amount, retainedEarnings: amount });
        recordPayment('player-fund', stock, amount, `Dopłata za akcje: ${project.name}`);
        logEvent(`💼 Fundusz dopłaca ${formatZl(amount, 0)} do „${project.name}” (${stock.name}) i obejmuje ${formatInt(newShares)} nowych akcji.`, 'review');
    } else {
        const pct = Math.min(FUND_INCOME_MAX_SHARE, FUND_INCOME_MAX_SHARE * project.fundTopUp / Math.max(1, project.cost));
        project.fundIncomePct = pct;
        project.fundInvested = (project.fundInvested || 0) + amount;
        adjustBalanceSheet(stock, { assets: amount, liabilities: amount }); // zobowiązanie wobec funduszu (udział w zysku)
        recordPayment('player-fund', stock, amount, `Dopłata za udział w zysku: ${project.name}`);
        logEvent(`💼 Fundusz dopłaca ${formatZl(amount, 0)} do „${project.name}” (${stock.name}) za ${formatNumberPl((pct * 100), 0)}% zysku tej inwestycji.`, 'review');
    }
    if (typeof refreshFundViews === 'function') refreshFundViews();
    return true;
}

// =================================================================================
// FINANSOWANIE PUBLICZNE: Bank Centralny → spółki państwowe, miasto → spółki miejskie
// =================================================================================

function issueSharesToPublicOwner(stock, amount, owner) {
    const newShares = Math.floor(amount / Math.max(0.01, stock.price * (1 - FUND_TOPUP_DISCOUNT)));
    if (newShares <= 0) return 0;
    const oldTotal = stock.totalShares;
    stock.totalShares += newShares;
    stock.maxShares = Math.max(Number(stock.maxShares) || 0, oldTotal) + newShares;
    if (owner === 'state') {
        const stateShares = oldTotal * (stock.stateOwnershipPct || 0) + newShares;
        stock.stateOwnershipPct = stateShares / stock.totalShares; // pakiet państwa poza wolnym obrotem
    } else {
        stock.cityShares = (Number(stock.cityShares) || 0) + newShares;
        stock.sharesHeld += newShares; // miasto jako inwestor w obrocie
    }
    adjustCompanyCash(stock, amount);
    adjustBalanceSheet(stock, { assets: amount, retainedEarnings: amount });
    return newShares;
}

/** Co kwartał: dofinansowanie inwestycji w toku spółek państwowych i miejskich. */
function processPublicInvestmentFunding() {
    const recession = ['recession', 'slowdown'].includes(economyCycle?.phase);
    for (const stock of stocks) {
        if (stock.isBankrupt || stock.assetType) continue;
        const project = (stock.activeInvestments || []).find(item => !item.publicFunding);
        if (!project) continue;
        const amount = Math.round(project.cost * 0.4);

        if (stock.isStateOwned && Math.random() < (recession ? 0.6 : 0.3) && centralBank.funds > amount * 5) {
            centralBank.funds -= amount;
            const shares = issueSharesToPublicOwner(stock, amount, 'state');
            project.publicFunding = 'state';
            logEvent(`🏛️ Bank Centralny dofinansowuje „${project.name}” w ${stock.name}: ${formatZl(amount, 0)} za ${formatInt(shares)} akcji.`, 'state');
        } else if (stock.isMunicipal && Math.random() < (city.mayor?.policy === 'municipal' ? 0.6 : 0.25) && city.budget > amount * 3) {
            city.budget -= amount;
            const shares = issueSharesToPublicOwner(stock, amount, 'city');
            project.publicFunding = 'city';
            logEvent(`🏙️ Miasto dofinansowuje „${project.name}” w ${stock.name}: ${formatZl(amount, 0)} za ${formatInt(shares)} akcji.`, 'city');
        }
    }
}

// #################################################################################
// ## startups.js
// #################################################################################

// startups.js — Inkubator startupów (etap F2)
//
// Inwestuje wyłącznie fundusz (gotówka klientów), łącznie do 10% aktywów funduszu (inwestycje
// bezpośrednie + wpłaty do puli). Wycena w NAV po zainwestowanej kwocie aż do IPO. Przy IPO udziały
// wszystkich inwestorów są normalizowane (80% akcji dla inwestorów, 20% wolny obrót), więc nigdy
// nie przekraczają 100%. Odradzanie inkubatora w czasie gry (maintainStartupCount co tydzień).

const STARTUP_FUND_LIMIT = 0.10;
const STARTUP_INVESTORS_SHARE = 0.80;

// =================================================================================
// LIMIT FUNDUSZU
// =================================================================================

function getFundStartupExposure() {
    let exposure = 0;
    for (const holding of Object.values(playerPortfolio)) {
        if (holding.assetType === 'Startup') exposure += Number(holding.investedAmount) || 0;
    }
    return exposure + getFundPoolValue(); // 0.14.1 R2: wkład przez pulę z faktów (niezainwestowane + w żyjących startupach)
}

function getFundStartupCapacity() {
    return Math.max(0, getFundAssets() * STARTUP_FUND_LIMIT - getFundStartupExposure());
}

/** Sprawdza limit i gotówkę funduszu; komunikat dla gracza przy odmowie. */
function canFundInvestInStartups(amount, silent = false) {
    const fail = message => { if (!silent && typeof showToast === 'function') showToast(message, 'error'); return false; };
    if (!FEATURE_FLAGS.startups) return fail('Inkubator jest nieczynny.');
    if (!(amount > 0)) return fail('Wpisz poprawną kwotę.');
    if (amount > playerCash) return fail('Za mało gotówki funduszu.');
    if (amount > getFundStartupCapacity() + 1e-6) {
        return fail(`Limit startupów: ${formatNumberPl((STARTUP_FUND_LIMIT * 100), 0)}% aktywów funduszu (wolne: ${formatZl(getFundStartupCapacity(), 0)}).`);
    }
    return true;
}

function addFundStartupStake(startup, amount) {
    const holding = playerPortfolio[startup.symbol] || { investedAmount: 0, assetType: 'Startup', isInsured: false };
    holding.investedAmount += amount;
    playerPortfolio[startup.symbol] = holding;
    if (!startup.investors) startup.investors = {};
    startup.investors['Fundusz'] = (startup.investors['Fundusz'] || 0) + amount;
}

// =================================================================================
// INWESTYCJE FUNDUSZU
// =================================================================================

function investInStartup(symbol, amount) {
    if (!(Number(amount) > 0)) amount = document.getElementById(`invest-amount-${symbol}`)?.valueAsNumber;
    const startup = stocks.find(s => s.symbol === symbol);
    if (!startup || startup.assetType !== 'Startup') return false;
    if (startup.stage !== 'funding' && startup.stage !== 'overfunding') {
        showToast(`${startup.name} jest już w fazie rozwoju i nie przyjmuje inwestycji.`, 'default');
        return false;
    }
    if (!canFundInvestInStartups(amount)) return false;

    playerCash -= amount;
    if (startup.stage === 'funding') {
        startup.currentFunding += amount;
        startup.successChance = Math.min(1, startup.successChance + amount / startup.fundingGoal * 0.05);
        logEvent(`🚀 Fundusz inwestuje ${formatZl(amount, 2)} w ${startup.name} (faza finansowania).`, 'review');
    } else {
        startup.ipoPriceBonus += amount;
        logEvent(`🚀 Fundusz dopłaca ${formatZl(amount, 2)} do ${startup.name} przed debiutem (wyższa wycena IPO).`, 'review');
    }
    addFundStartupStake(startup, amount);
    if (typeof refreshFundViews === 'function') refreshFundViews();
    if (typeof displayStartups === 'function') displayStartups(getCurrentStartupInputValues());
    return true;
}

/** Ratunek w etapie komplikacji: wpłata liczy się jako inwestycja; zebranie kwoty = debiut. */
function playerRescuesStartup(symbol, amount) {
    const startup = stocks.find(s => s.symbol === symbol);
    if (!startup || startup.stage !== 'financial_complications') return false;
    amount = Math.min(Number(amount), startup.rescueGoal - startup.rescueCurrent);
    if (!canFundInvestInStartups(amount)) return false;

    playerCash -= amount;
    startup.rescueCurrent += amount;
    addFundStartupStake(startup, amount);
    logEvent(`🚑 Fundusz dofinansowuje ${startup.name} kwotą ${formatZl(amount, 2)}.`, 'review');
    checkStartupRescue(startup);
    if (typeof refreshFundViews === 'function') refreshFundViews();
    return true;
}

function checkStartupRescue(startup) {
    if (startup.stage !== 'financial_complications' || startup.rescueCurrent < startup.rescueGoal) return false;
    logEvent(`[START-UP] ✅ ${startup.name} zebrał środki ratunkowe i wchodzi na giełdę.`, 'review');
    handleSuccessfulIPO(startup, getRandomInRange(1, 5));
    return true;
}

/** Prywatyzacja (szkolenie „Anioł Biznesu” poz. 5): fundusz przejmuje całość, inni inwestorzy dostają zwrot. */
function privatizeStartup(symbol) {
    if (getSkillLevel('startupInvestor') < 5) { showToast('Prywatyzacja wymaga 5. poziomu szkolenia „Anioł Biznesu”.', 'warning'); return false; }
    const startup = stocks.find(s => s.symbol === symbol);
    if (!startup || startup.assetType !== 'Startup' || startup.isPrivatized) return false;
    if (startup.stage !== 'funding') { showToast('Prywatyzować można tylko w fazie finansowania.', 'warning'); return false; }

    const price = startup.fundingGoal * 1.2; // 20% premii
    const already = playerPortfolio[symbol]?.investedAmount || 0;
    const cost = price - already;
    if (!canFundInvestInStartups(cost)) return false;

    refundOtherStartupClaims(startup);
    playerCash -= cost;
    startup.isPrivatized = true;
    startup.isScam = false; // pełne badanie due diligence przed wykupem
    startup.originalSuccessChance = startup.successChance;
    startup.successChance = 1;
    startup.currentFunding = startup.fundingGoal;
    startup.unclaimedFunding = 0; // wszystkie wcześniejsze wpłaty zastąpione wykupem funduszu
    startup.privatizationPremium = price - startup.fundingGoal; // 0.14.1 R0: premia 20% ponad cel (niezmiennik inkubatora)
    startup.investors = { 'Fundusz': price };
    playerPortfolio[symbol] = { investedAmount: price, assetType: 'Startup', isInsured: playerPortfolio[symbol]?.isInsured || false };
    logEvent(`🏢 Fundusz prywatyzuje start-up ${startup.name} za ${formatZl(cost, 2)} — gwarantowany debiut.`, 'review');
    if (typeof refreshFundViews === 'function') refreshFundViews();
    return true;
}

/** Zwrot wpłat botów, banków i puli (np. przy prywatyzacji przez fundusz). */
function refundOtherStartupClaims(startup) {
    const symbol = startup.symbol;
    for (const ai of aiCompetitors) {
        const holding = ai.portfolio[symbol];
        if (holding?.investedAmount > 0) { ai.cash += holding.investedAmount; delete ai.portfolio[symbol]; }
    }
    for (const bank of commercialBanks) {
        const amount = bank.startupInvestments?.[symbol];
        if (amount > 0) { bank.cash += amount; delete bank.startupInvestments[symbol]; }
    }
    for (const manager of corporation?.managers || []) {
        const amount = manager.fund.startups?.[symbol];
        if (amount > 0) { manager.fund.cash += amount; delete manager.fund.startups[symbol]; }
    }
    for (const investment of startup.poolInvestors || []) {
        for (const [id, contribution] of Object.entries(investment.contributors || {})) {
            const share = investment.amount * contribution / Math.max(1e-9, Object.values(investment.contributors).reduce((a, b) => a + b, 0));
            // 0.14.1 R1: zwrot wraca do puli jako niezainwestowane środki uczestnika (pula zainwestuje je ponownie albo gracz je wycofa).
            investmentPool.contributors[id] = (Number(investmentPool.contributors[id]) || 0) + share;
            investmentPool.totalFunds = (Number(investmentPool.totalFunds) || 0) + share;
            notePoolLedger(id, 'refunded', share); notePoolLedger(id, 'lost', contribution - share);
            if (id === 'player') notePoolSettlement({ symbol, name: startup.name, kind: 'privatized', contribution, refund: share, text: `🏊 Pula: ${startup.name} sprywatyzowany przez fundusz — zwrot ${formatZl(share, 0)} do puli.` });
        }
    }
    startup.poolInvestors = [];
    recomputePoolStakes();
}

// =================================================================================
// DEBIUT (IPO) — udziały znormalizowane do 100%
// =================================================================================

function collectStartupClaims(startup) {
    const symbol = startup.symbol;
    const claims = [];
    const fundClaim = playerPortfolio[symbol]?.investedAmount || 0;
    if (fundClaim > 0) claims.push({ kind: 'player', amount: fundClaim });
    for (const ai of aiCompetitors) {
        const amount = ai.portfolio[symbol]?.investedAmount || 0;
        if (amount > 0) claims.push({ kind: 'ai', ai, amount });
    }
    for (const investment of startup.poolInvestors || []) {
        const total = Object.values(investment.contributors || {}).reduce((a, b) => a + b, 0);
        if (!(total > 0)) continue;
        for (const [id, contribution] of Object.entries(investment.contributors)) {
            const amount = investment.amount * contribution / total;
            if (id === 'player') claims.push({ kind: 'player', amount, pool: true, contribution });
            else { const ai = aiCompetitors.find(item => item.id === id); if (ai) claims.push({ kind: 'ai', ai, amount, pool: true, contribution, id }); }
        }
    }
    for (const bank of commercialBanks) {
        const amount = bank.startupInvestments?.[symbol] || 0;
        if (amount > 0) claims.push({ kind: 'bank', bank, amount });
    }
    for (const manager of corporation?.managers || []) {
        const amount = manager.fund.startups?.[symbol] || 0;
        if (amount > 0) claims.push({ kind: 'botFund', manager, amount });
    }
    return claims;
}

function handleSuccessfulIPO(startup, successMultiplier) {
    const routing = typeof isDebutRoutingActive === 'function' && isDebutRoutingActive(); // 0.15.6 E3: wymogi wejścia i wybór rynku debiutu
    if (!startup.operatorStartup && !(routing ? hasFreeTotalListingSlot() : hasFreeListingSlot())) { parkStartupForListing(startup, successMultiplier); return; } // P1: twardy sufit
    const symbol = startup.symbol;
    const claims = collectStartupClaims(startup);
    const totalClaims = claims.reduce((sum, claim) => sum + claim.amount, 0);
    const base = Math.max(totalClaims, startup.fundingGoal + (startup.ipoPriceBonus || 0));
    const ipoPrice = getRandomInRange(25, 50);

    // 0.15 H5 Okno IPO: mnożnik wyceny x (1 + premia rynku + premia sektora) w granicach 0.6–1.8
    const regime = typeof getMarketRegime === 'function' ? getMarketRegime('home') : null;
    const marketPrem = regime?.premium ?? 0;
    const sectorPrem = startup.sectorPremium || 0;
    const cycleValuationMultiplier = Math.max(0.6, Math.min(1.8, 1 + marketPrem + sectorPrem));

    const totalShares = Math.max(1000, Math.floor(base * successMultiplier * cycleValuationMultiplier / ipoPrice));
    const debutMarket = routing && !startup.operatorStartup ? chooseDebutMarket(ipoPrice * totalShares, startup) : 'GPW';
    if (!debutMarket) { parkStartupForListing(startup, successMultiplier); return; } // kwalifikuje się na GPW, ale brak miejsca (albo NH pełne)
    purgeSymbolHolders(symbol); // P3: symbol mógł należeć do usuniętej spółki — bez cudzych „duchów” w nowej; 0.17 S0b: dopiero po wyborze rynku, bo czyści też roszczenia botów (ai.portfolio) czekającego startupu
    const investorShares = Math.floor(totalShares * STARTUP_INVESTORS_SHARE * (startup.operatorStartup ? 1 : getStartupTermsFactor())); // D2: gorsze warunki na nasyconym rynku
    let sharesHeld = 0;

    // Wyczyść roszczenia startupowe, potem przydziel akcje.
    delete playerPortfolio[symbol];
    aiCompetitors.forEach(ai => { if (ai.portfolio[symbol]?.investedAmount !== undefined) delete ai.portfolio[symbol]; });

    // Udział = wpłata / max(wpłaty, cel zbiórki): mała wpłata to mały udział, niezebrana część trafia do wolnego obrotu.
    const shareBase = Math.max(totalClaims, Number(startup.fundingGoal) || 0);
    for (const claim of claims) {
        const shares = shareBase > 0 ? Math.floor(investorShares * claim.amount / shareBase) : 0;
        if (shares <= 0) {
            if (claim.pool) notePoolLedger(claim.kind === 'player' ? 'player' : claim.id, 'lost', claim.contribution); // 0.14.2: wkład puli za mały na 1 akcję — księga bez rozjazdu
            continue;
        }
        sharesHeld += shares;
        if (claim.kind === 'player') {
            const holding = playerPortfolio[symbol] || { shares: 0, avgPrice: ipoPrice, assetType: 'stock' };
            holding.shares += shares;
            playerPortfolio[symbol] = holding;
            if (claim.pool) { notePoolLedger('player', 'toShares', claim.contribution); notePoolSettlement({ symbol, name: startup.name, kind: 'ipo', contribution: claim.contribution, shares, text: `🏊 Pula: ${startup.name} — debiut, Twój udział: ${formatInt(shares)} akcji (wkład ${formatZl(claim.contribution, 0)}).` }); }
        } else if (claim.kind === 'ai') {
            const holding = claim.ai.portfolio[symbol] || { shares: 0, avgPrice: ipoPrice };
            holding.shares += shares;
            claim.ai.portfolio[symbol] = holding;
            if (claim.pool) notePoolLedger(claim.id, 'toShares', claim.contribution);
        } else if (claim.kind === 'bank') {
            claim.bank.stockPortfolio[symbol] = { shares, avgPrice: ipoPrice };
            delete claim.bank.startupInvestments[symbol];
        } else if (claim.kind === 'botFund') {
            const holding = claim.manager.fund.portfolio[symbol] || { shares: 0, avgPrice: claim.amount / shares };
            holding.shares += shares;
            claim.manager.fund.portfolio[symbol] = holding;
            delete claim.manager.fund.startups[symbol];
        }
    }
    // Średnia cena zakupu funduszu = zainwestowana kwota / akcje (realny koszt w NAV).
    const fundClaim = claims.filter(claim => claim.kind === 'player').reduce((sum, claim) => sum + claim.amount, 0);
    if (playerPortfolio[symbol]?.shares > 0) playerPortfolio[symbol].avgPrice = fundClaim / playerPortfolio[symbol].shares;

    startup.assetType = undefined;
    if (startup.grant) startup.grantLockUntil = macro.quarter + MINISTRY_BUDGET.takeoverLock; // 0.19.1a A10: dotacja blokuje przejęcie przez spółkę gracza
    startup.exchange = 'BRONZE';
    if (debutMarket !== 'GPW') startup.market = debutMarket;
    startup.marketSinceQ = typeof macro === 'object' ? macro.quarter : 0;
    startup.price = ipoPrice;
    startup.totalShares = totalShares;
    startup.maxShares = totalShares;
    startup.sharesHeld = Math.min(sharesHeld, totalShares);
    startup.insiderShares = 0;
    startup.financialHealth = getRandomIntInRange(1, 4);
    startup.marketBehavior = { phase: 'ipo_boost', endTime: Date.now() + getRandomIntInRange(8000, 20000) / Math.max(1, currentSpeedMultiplier || 1) }; // czas gry, nie rzeczywisty
    ['fundingGoal', 'currentFunding', 'developmentProgress', 'successChance', 'stage', 'poolInvestors', 'rescueGoal', 'rescueCurrent', 'rescueTimeLeft', 'unclaimedFunding', 'privatizationPremium'].forEach(key => delete startup[key]);
    recomputePoolStakes(); // 0.14.1 R1: wkład w pulę = fakty

    // Bilans po debiucie: kapitał od inwestorów (bez niego wartość godziwa ≈ 0 i kurs spada do zera).
    const raisedCapital = Math.max(totalClaims, totalShares * ipoPrice * 0.9);
    startup.balanceSheet = { assets: raisedCapital, liabilities: 0, shareCapital: raisedCapital * 0.8, retainedEarnings: raisedCapital * 0.2 };
    startup.cash = totalClaims * 0.5; // połowa wpłat zostaje w kasie, reszta poszła na rozwój (aktywa niematerialne)
    if (!startup.operatorStartup && typeof applyIpoProcess === 'function') applyIpoProcess(startup, raisedCapital); // 0.18.4 A3: audyt, opiekun emisji, dyskonto, „pop”
    startup.quarterlyEarnings = 0;
    if (typeof initializeDescriptionParts === 'function') initializeDescriptionParts(startup);
    if (typeof initializeResearchForStock === 'function') initializeResearchForStock(startup);
    if (typeof initializeFundamentals === 'function') initializeFundamentals(startup, true);
    if (!startup.reputation) startup.reputation = { player: 0 };

    const fundValue = (playerPortfolio[symbol]?.shares || 0) * startup.price; // 0.18.4 A3: cena po dyskoncie i „popie”
    logEvent(`🔔 IPO: ${startup.name} debiutuje${debutMarket !== 'GPW' ? ` na ${getMarketLabel(debutMarket)}` : ''} po ${formatZl(startup.price, 2)}${startup.ipo ? ` (ocena ${startup.ipo.grade}, dyskonto ${Math.round(startup.ipo.discount * 100)}%)` : ''} (${formatInt(totalShares)} akcji).${fundClaim > 0 ? ` Fundusz: ${formatZl(fundClaim, 0)} → ${formatZl(fundValue, 0)}.` : ''}`, 'review');
    if (startup.operatorStartup && typeof activateMarketOperator === 'function') activateMarketOperator(startup); // nowy rynek (markets.js)
    if (fundClaim > 0) playerProfile?.cv.push({ type: 'milestone', text: `Startup ${startup.name}: debiut na giełdzie (${formatNumberPl(fundClaim, 0)} → ${formatZl(fundValue, 0)}).` });
}

// =================================================================================
// 0.14.1 R1: ROZLICZENIE PULI (każdy koniec startupu), FAKTY ZAMIAST playerStakes, HISTORIA I RAPORT
// =================================================================================

const POOL_HISTORY_LIMIT = 10;

/** playerStakes z faktów: niezainwestowane + wkłady w żyjące startupy (dla każdego uczestnika). */
function recomputePoolStakes() {
    const ids = new Set([...Object.keys(investmentPool.contributors || {}), ...Object.keys(investmentPool.playerStakes || {})]);
    for (const startup of stocks) for (const round of startup.poolInvestors || []) Object.keys(round.contributors || {}).forEach(id => ids.add(id));
    const stakes = {};
    for (const id of ids) {
        const value = (Number(investmentPool.contributors?.[id]) || 0) + getPoolInvestedInStartups(id);
        if (value > 0.005) stakes[id] = value;
    }
    investmentPool.playerStakes = stakes;
    return stakes;
}

/** Wpis rozliczenia z udziałem gracza: dziennik + historia (10) + kwartalny raport inkubatora (bez maila na zdarzenie). */
function notePoolSettlement(entry) {
    if (!Array.isArray(investmentPool.history)) investmentPool.history = [];
    investmentPool.history.unshift({ quarter: typeof macro === 'object' ? macro.quarter : 0, ...entry });
    investmentPool.history.length = Math.min(investmentPool.history.length, POOL_HISTORY_LIMIT);
    if (!Array.isArray(investmentPool.quarterReport)) investmentPool.quarterReport = [];
    investmentPool.quarterReport.push(entry.text);
    logEvent(entry.text, 'review');
}

/** Rozlicza wkłady puli w startupie bez debiutu: zwrot (refundMin–refundMax) wraca do puli jako niezainwestowane środki. */
function settlePoolClaims(startup, refundMin = 0, refundMax = 0) {
    for (const round of startup.poolInvestors || []) {
        for (const [id, contribution] of Object.entries(round.contributors || {})) {
            if (!(contribution > 0)) continue;
            const refund = contribution * (refundMax > 0 ? getRandomInRange(refundMin, refundMax) : 0);
            if (refund > 0) {
                investmentPool.contributors[id] = (Number(investmentPool.contributors[id]) || 0) + refund;
                investmentPool.totalFunds = (Number(investmentPool.totalFunds) || 0) + refund;
            }
            notePoolLedger(id, 'refunded', refund);
            notePoolLedger(id, 'lost', contribution - refund); // ujemna strata = zysk (przejęcie 105–200%)
            if (id === 'player') {
                const kind = refundMin >= 1 ? 'takeover' : refund > 0 ? 'refund' : 'loss';
                const text = kind === 'takeover'
                    ? `🏊 Pula: ${startup.name} przejęty — zwrot ${formatZl(refund, 0)} do puli (wkład ${formatZl(contribution, 0)}).`
                    : kind === 'refund'
                        ? `🏊 Pula: ${startup.name} upadł — zwrot ${formatZl(refund, 0)} do puli, Twoja strata ${formatZl((contribution - refund), 0)}.`
                        : `🏊 Pula: ${startup.name} upadł — Twoja strata ${formatZl(contribution, 0)}.`;
                notePoolSettlement({ symbol: startup.symbol, name: startup.name, kind, contribution, refund, text });
            }
        }
    }
    startup.poolInvestors = [];
    recomputePoolStakes();
}

/** Co kwartał: jeden zbiorczy mail o rozliczeniach puli z udziałem gracza (tylko gdy były). */
function sendPoolQuarterReport() {
    const lines = investmentPool.quarterReport || [];
    if (!lines.length) return null;
    investmentPool.quarterReport = [];
    if (typeof addMail !== 'function') return null;
    return addMail({ sender: CORPORATION_SENDER, subject: `🏊 Raport inkubatora — pula inwestycyjna (kwartał ${typeof macro === 'object' ? macro.quarter : 0})`, body: lines.join('  '), importance: 2 });
}

/** Migracja (stare zapisy): martwy „Wkład w pulę” schodzi do faktów — bez zwrotu pieniędzy wstecz (decyzja 4). */
function migratePoolStakesToFacts() {
    if (investmentPool.stakesMigrated) return 0;
    const stored = Number(investmentPool.playerStakes?.player) || 0;
    recomputePoolStakes();
    investmentPool.stakesMigrated = true;
    const facts = Number(investmentPool.playerStakes?.player) || 0;
    const diff = stored - facts;
    if (diff > 1) logEvent(`🏊 Korekta wkładu w pulę: ${formatNumberPl(stored, 0)} → ${formatZl(facts, 0)} (startupy, których już nie ma, rozliczono przed poprawką 0.14.1; limit 10% się odblokowuje).`, 'review');
    return diff;
}

/** Upadek startupu: zwroty (ubezpieczenie funduszu 75%), usunięcie; nowy startup pojawi się w czasie gry. */
function removeStartup(startup, refundMin = 0, refundMax = 0) {
    const symbol = startup.symbol;
    const holding = playerPortfolio[symbol];
    if (holding?.investedAmount > 0) {
        const refund = holding.isInsured ? holding.investedAmount * 0.75 : holding.investedAmount * (refundMax > 0 ? getRandomInRange(refundMin, refundMax) : 0);
        if (refund > 0) playerCash += refund;
        logEvent(`📉 Startup ${startup.name} nie debiutuje — fundusz odzyskuje ${formatNumberPl(refund, 2)} z ${formatZl(holding.investedAmount, 2)}${holding.isInsured ? ' (ubezpieczenie)' : ''}.`, 'review');
        playerProfile?.cv.push({ type: 'milestone', text: `Startup ${startup.name}: upadek (odzysk ${formatZl(refund, 0)}).` });
    }
    for (const ai of aiCompetitors) {
        const aiHolding = ai.portfolio[symbol];
        if (aiHolding?.investedAmount > 0) ai.cash += aiHolding.investedAmount * (refundMax > 0 ? getRandomInRange(refundMin, refundMax) : 0);
        delete ai.portfolio[symbol];
    }
    for (const bank of commercialBanks) {
        const amount = bank.startupInvestments?.[symbol];
        if (amount > 0) bank.cash = (Number(bank.cash) || 0) + amount * (refundMax > 0 ? getRandomInRange(refundMin, refundMax) : 0); // 0.14.1 R1: banki jak inni inwestorzy
        if (bank.startupInvestments) delete bank.startupInvestments[symbol];
    }
    settlePoolClaims(startup, refundMin, refundMax); // 0.14.1 R1 (błąd A): pula rozliczana jak bezpośredni inwestorzy
    for (const manager of corporation?.managers || []) {
        const amount = manager.fund.startups?.[symbol];
        if (amount > 0) manager.fund.cash += amount * (refundMax > 0 ? getRandomInRange(refundMin, refundMax) : 0);
        if (manager.fund.startups) delete manager.fund.startups[symbol];
    }
    delete playerPortfolio[symbol];
    if (startup.operatorStartup && typeof onOperatorStartupRemoved === 'function') onOperatorStartupRemoved(startup); // upadek operatora: sponsorzy znikają
    const index = stocks.findIndex(s => s.symbol === symbol);
    if (index > -1) stocks.splice(index, 1);
}

// =================================================================================
// ZDARZENIA INKUBATORA
// =================================================================================

/** Anioł biznesu z zewnątrz dorzuca środki do startupu w fazie finansowania. */
function triggerStartupFundingEvent() {
    const candidates = stocks.filter(s => s.assetType === 'Startup' && s.stage === 'funding');
    const startup = getRandomElement(candidates);
    if (!startup) return null;
    const amount = Math.round(startup.fundingGoal * getRandomInRange(0.05, 0.15));
    const added = Math.max(0, Math.min(startup.fundingGoal, startup.currentFunding + amount) - startup.currentFunding);
    startup.currentFunding += added;
    startup.unclaimedFunding = (Number(startup.unclaimedFunding) || 0) + added; // 0.14.1 R0: wpłata bez roszczenia (niezmiennik inkubatora)
    logEvent(`[INKUBATOR] 👼 Anioł biznesu wspiera ${startup.name} kwotą ${formatZl(amount, 0)}.`, 'market');
    return startup.symbol;
}

const gamingStartupEvents = [
    { text: name => `🎮 Zwiastun gry ${name} bije rekordy wyświetleń!`, progress: 8, chance: 0.04 },
    { text: name => `🐞 Testerzy ${name} znajdują krytyczny błąd — prace się opóźniają.`, progress: -10, chance: -0.03 },
    { text: name => `🏆 ${name} wygrywa nagrodę na targach gier.`, progress: 5, chance: 0.06 },
    { text: name => `💸 Wydawca wycofuje się ze współpracy z ${name}.`, progress: -5, chance: -0.06 }
];

function triggerGamingStartupEvent(startup) {
    const event = getRandomElement(gamingStartupEvents);
    startup.developmentProgress = Math.max(0, Math.min(99, startup.developmentProgress + event.progress));
    startup.successChance = Math.max(0, Math.min(1, startup.successChance + event.chance));
    logEvent(`[INKUBATOR] ${event.text(startup.name)}`, 'company');
}

/** Oferta specjalna startupu dla funduszu (zniżka, bonus udziałów lub wyższa szansa sukcesu). */
function triggerStartupOfferEvent() {
    const startup = getRandomElement(stocks.filter(s => s.assetType === 'Startup' && s.stage === 'funding'));
    if (!startup || getFundStartupCapacity() < 500 || typeof openStartupOfferModal !== 'function') return null;
    const offers = [
        { type: 'DISCOUNT', value: 0.1, offerText: `${startup.name} oferuje funduszowi 10% zniżki przy inwestycji w tej rundzie.` },
        { type: 'BONUS_SHARES', value: 0.15, offerText: `${startup.name} proponuje 15% bonusowych udziałów za wejście teraz.` },
        { type: 'SUCCESS_BOOST', value: 0.05, offerText: `${startup.name} pozyskał mentora — inwestycja teraz podniesie szansę sukcesu o 5 pp.` }
    ];
    openStartupOfferModal({ startup, offer: getRandomElement(offers) });
    return startup.symbol;
}

// #################################################################################
// ## defense.js
// #################################################################################

// defense.js — Zbrojeniówka i Gwardia (wersja 0.11.4 „Ciemna Strefa”)
//
// Sektor „Obronność”: 4 spółki na Giełdzie Złotej i Platynowej. Targi zbrojeniowe raz w roku gry
// (nagroda „Innowacja roku”), kontrakty państwowe zależne od partii rządzącej, drobny bonus od siły policji,
// spółki w świetnej kondycji dotują policję. Mafia ich nie kupuje (isMafiaImmune). Prezesi tych spółek
// mogą mieć cechy: Emerytowany policjant, Generał, Były wojskowy.
// Fundusz „Gwardia”: bot, który nie współpracuje z mafią, lubi zbrojeniówkę i klasyczne sektory; jego duże
// pakiety chronią spółki przed ludźmi mafii w zarządach. Bez dochodu „z powietrza”.

const DEFENSE_SECTOR = 'Obronność';
const DEFENSE_COMPANIES = [
    { name: 'Polska Zbrojownia', symbol: 'PZB', exchange: 'PLATINUM', price: [1800, 2600] },
    { name: 'Orzeł Defence', symbol: 'ORZD', exchange: 'PLATINUM', price: [1600, 2200] },
    { name: 'Grom Systems', symbol: 'GROM', exchange: 'GOLD', price: [600, 1200] },
    { name: 'Husaria Arms', symbol: 'HUSA', exchange: 'GOLD', price: [450, 900] }
];
const DEFENSE_CEO_TRAITS = ['emerytowany_policjant', 'general', 'byly_wojskowy'];
const GUARD_LIKED_SECTORS = [DEFENSE_SECTOR, 'Energia', 'Przemysł', 'Bankowość', 'Żywność', 'Transport i logistyka'];
const GUARD_DISLIKED_SECTORS = ['Technologia', 'Gaming', 'Badania'];

function isDefenseCompany(stock) {
    return Boolean(stock?.sector?.includes(DEFENSE_SECTOR));
}

/** Cecha „mundurowa” dla prezesa spółki zbrojeniowej (40% szans). */
function maybeGiveDefenseTrait(stock) {
    if (!stock?.ceo || Math.random() > 0.4) return;
    const id = getRandomElement(DEFENSE_CEO_TRAITS);
    if (stock.ceo.traits?.some(t => t.id === id)) return;
    stock.ceo.traits = [...(stock.ceo.traits || []), { id, name: ceoTraits[id].name, rarity: 'hidden' }];
}

/** Nowa gra i migracja: 4 spółki zbrojeniowe + fundusz Gwardia. */
function initDefenseSector() {
    for (const def of DEFENSE_COMPANIES) {
        if (stocks.some(s => s.defenseId === def.symbol)) continue;
        const stock = createListedCompany({ name: def.name, symbol: uniqueSymbol(def.symbol), sector: [DEFENSE_SECTOR], price: getRandomInRange(...def.price), totalShares: getRandomIntInRange(150, 300) * 1000, exchange: def.exchange });
        stock.defenseId = def.symbol;
        stock.financialHealth = getRandomIntInRange(1, 3);
        maybeGiveDefenseTrait(stock);
        stocks.push(stock);
    }
    spawnGuardFund();
}

function getGuardFund() {
    return aiCompetitors.find(ai => ai.isGuard) || null;
}

function spawnGuardFund() {
    if (getGuardFund()) return getGuardFund();
    const richest = Math.max(...aiCompetitors.filter(ai => !ai.isMafia).map(ai => ai.cash || 0), 100000);
    const guard = { id: 'guard_fund', name: 'Fundusz „Gwardia”', cash: Math.round(richest * 1.2), portfolio: {}, loans: [], personality: 'guard', isGuard: true, accessLevel: 7, hasTBillAccess: false, tBills: [], creditScore: 100 };
    aiCompetitors.push(guard);
    return guard;
}

/** Gwardia: kupuje zbrojeniówkę i klasyki, sprzedaje nowoczesne sektory. */
function runGuardFundQuarterly() {
    const guard = getGuardFund();
    if (!guard) return;
    for (const [symbol, holding] of Object.entries(guard.portfolio)) {
        const stock = stocks.find(s => s.symbol === symbol);
        if (stock && stock.sector?.some(sec => GUARD_DISLIKED_SECTORS.includes(sec)) && holding.shares > 0) aiSellStock(guard, symbol, holding.shares);
    }
    const liked = stocks.filter(s => !s.assetType && !s.isBankrupt && s.sector?.some(sec => GUARD_LIKED_SECTORS.includes(sec)) && !s.sector?.some(sec => GUARD_DISLIKED_SECTORS.includes(sec)) && getAvailableShares(s) > 0);
    const picks = [...liked.filter(isDefenseCompany), ...liked.sort(() => Math.random() - 0.5)].slice(0, 3);
    for (const stock of picks) {
        const quantity = Math.floor(Math.min(getAvailableShares(stock), stock.totalShares * 0.01, guard.cash * 0.05 / Math.max(0.01, stock.price)));
        if (quantity > 0) aiBuyStock(guard, stock.symbol, quantity);
    }
}

/** Duży pakiet Gwardii (≥ 5%) chroni spółkę przed ludźmi mafii. */
function isGuardProtected(stock) {
    const guard = getGuardFund();
    return Boolean(guard && (guard.portfolio[stock.symbol]?.shares || 0) / Math.max(1, stock.totalShares) >= 0.05);
}

// =================================================================================
// CO KWARTAŁ
// =================================================================================

function processDefenseQuarterly() {
    const companies = stocks.filter(s => isDefenseCompany(s) && !s.isBankrupt);
    const police = typeof getInstitutionEffectiveness === 'function' ? getInstitutionEffectiveness(oversight.police) : 0.3;

    // Kontrakty państwowe: częściej przy rządzie „państwowym” i w kampanii wyborczej.
    const stateParty = macro.election?.ruling === 'state' || macro.election?.coalition?.partner === 'state';
    for (const stock of companies) {
        const favor = typeof getPoliticalFavor === 'function' && getFundStakePct(stock) > 0.5 ? getPoliticalFavor() * 0.1 : 0;
        if (Math.random() < (stateParty ? 0.3 : 0.15) + (macro.election?.campaign ? 0.1 : 0) + favor) {
            const contract = Math.round(Math.min(Math.max(0, governmentTreasury) * 0.002, getMarketCapValue(stock) * 0.02));
            if (contract > 0) {
                governmentTreasury -= contract;
                adjustCompanyCash(stock, contract);
                adjustBalanceSheet(stock, { assets: contract, retainedEarnings: contract });
                logEvent(`🛡️ ${stock.name} podpisuje kontrakt z MON na ${formatZl(contract, 0)}.`, 'state');
            }
        }
        // Spółka w świetnej kondycji dotuje policję.
        const earnings = Number(stock.quarterlyEarnings) || 0;
        if (earnings > 0 && stock.financialHealth >= 3 && Math.random() < 0.2 && typeof fundInstitution === 'function') {
            const donation = Math.min(Math.max(0, stock.cash) * 0.05, earnings * 0.01);
            adjustCompanyCash(stock, -donation);
            adjustBalanceSheet(stock, { assets: -donation, retainedEarnings: -donation });
            fundInstitution(oversight.police, donation);
            logEvent(`🚓 ${stock.name} przekazuje ${formatZl(donation, 0)} na wyposażenie policji.`, 'state');
        }
        // Cechy prezesów wpływają na korupcję i mafię.
        if (hasCeoTrait(stock, 'emerytowany_policjant')) { oversight.corruption = Math.max(0, oversight.corruption - 1); if (typeof addMafiaInfluence === 'function') addMafiaInfluence(-2); }
        if (hasCeoTrait(stock, 'general') && typeof addMafiaInfluence === 'function') addMafiaInfluence(-3);
        if (!stock.ceo?.traits?.some(t => DEFENSE_CEO_TRAITS.includes(t.id)) && Math.random() < 0.05) maybeGiveDefenseTrait(stock);
    }

    // Targi zbrojeniowe raz w roku gry.
    if (companies.length && macro.quarter % 4 === 2) {
        const winner = getRandomElement(companies);
        for (const stock of companies) applyPriceEffect(stock.symbol, stock === winner ? 0.06 : 0.01, 'positive', 'company');
        logEvent(`🎖️ Targi zbrojeniowe: nagrodę „Innowacja roku” zdobywa ${winner.name}!`, 'company');
    }
    runGuardFundQuarterly();
    if (!getGuardFund()) spawnGuardFund();
    if (companies.length < DEFENSE_COMPANIES.length) initDefenseSector(); // odtwarza brakujące (np. po bankructwie — nowy gracz w branży)
}

/** Bonus wzrostu spółek zbrojeniowych od siły policji (computeQuarterResults). */
function getDefenseGrowthBonus(stock) {
    if (!isDefenseCompany(stock) || typeof getInstitutionEffectiveness !== 'function') return 0;
    return getInstitutionEffectiveness(oversight.police) * 0.002; // 0.17 S6: połowa (było 0,004), resztę dają zamówienia z budżetu obronnego
}

// #################################################################################
// ## accounting.js
// #################################################################################

// =================================================================================
// 0.12 N3: KSIĘGOWY → AUDYTOR. Kreatywna księgowość (zawyżanie zysków), przepływy
// pieniężne, należności, czerwone flagi, audyt zlecany przez fundusz.
//
// Spółka-oszust raportuje zysk wyższy od prawdziwego. Gotówka płynie z PRAWDZIWEGO
// zysku, a różnica trafia do należności (aktywa „na papierze”). Po 3–7 kwartałach
// przychodzi korekta (3–7 kw.): odpis należności, spadek kursu, zmiana prezesa.
// Cel: ok. 3–5% notowanych spółek naraz (decyzja użytkownika).
// =================================================================================

const FRAUD_MAX_SHARE = 0.05;          // najwyżej 5% notowanych spółek naraz
const FRAUD_START_CHANCE = 0.008;      // bazowa szansa na kwartał (słaba kondycja ×2, skłonny prezes ×3)
const FRAUD_FAKE_CAP = 0.12;           // zawyżenie najwyżej 12% przychodów kwartału
const AUDIT_MISS_CHANCE = 0.1;         // audytor przeocza oszustwo
const ACCOUNTANT_REQUIRED = { pnl: 1, balance: 2, cashflow: 3, flags: 4, audit: 5 };

function isFraudEligible(stock) {
    return stock && !stock.assetType && !stock.isBankrupt && !stock.isBankStock && !stock.isStateOwned && !stock.marketOperator && stock.fundamentals;
}

function getAccountingQuarter() {
    return typeof macro === 'object' ? macro.quarter : 0;
}

// ---------------------------------------------------------------------------------
// RAPORT KWARTALNY: zawyżenie, należności, przepływy (wołane z processQuarterlyReports)
// ---------------------------------------------------------------------------------

/** Ile spółka „dopisze” do zysku w tym raporcie (0 dla uczciwych). */
function getFraudInflation(stock, quarterModel, realEarnings) {
    const fraud = stock.fraud;
    if (!fraud || !quarterModel) return 0;
    const shares = Math.max(1, Number(stock.totalShares) || 1);
    const expected = (Number(stock.fundamentals?.expectedEps) || 0) * shares;
    // Wynik „tuż nad konsensusem” — typowy ślad zarządzania wynikiem.
    const target = expected > 0 ? expected * (1 + getRandomInRange(0.01, 0.06)) : 0;
    const fake = Math.max(quarterModel.revenue * 0.015, target - realEarnings);
    return Math.min(fake, quarterModel.revenue * FRAUD_FAKE_CAP);
}

/**
 * Po raporcie: należności (uczciwe ~ przychody × wskaźnik + zawyżenie) i przepływy z działalności.
 * Zwraca { receivables, ocf } do zapisania w historii kwartału.
 */
function recordAccountingQuarter(stock, quarterModel, realEarnings, fake) {
    if (!Number.isFinite(stock.receivablesRatio)) stock.receivablesRatio = getRandomInRange(0.15, 0.35);
    const revenue = quarterModel?.revenue || 0;
    const honest = revenue * stock.receivablesRatio * (1 + gaussianRandom() * 0.08);
    const previousHonest = Number.isFinite(stock.honestReceivables) ? stock.honestReceivables : honest;
    stock.honestReceivables = honest;
    if (fake > 0) {
        stock.fraud.total += fake;
        adjustBalanceSheet(stock, { assets: fake, retainedEarnings: fake }); // „zysk” bez gotówki = należności
    }
    const depreciation = quarterModel?.depreciation || 0;
    const ocf = realEarnings + depreciation - (honest - previousHonest);
    return { receivables: honest + (stock.fraud?.total || 0), ocf };
}

// ---------------------------------------------------------------------------------
// CO KWARTAŁ: nowe oszustwa, zmiany audytora, korekty, audyty
// ---------------------------------------------------------------------------------

// =================================================================================
// 0.15.1 M6: WARTOŚĆ FIRMY (GOODWILL) I TEST UTRATY WARTOŚCI
// =================================================================================

/** EBIT z ostatnich 4 kw. (EBITDA − amortyzacja). */
function getEbitTtm(stock) {
    const history = (stock?.fundamentals?.history || []).slice(-4);
    return history.reduce((sum, q) => sum + (Number(q.ebitda) || 0) - (Number(q.depreciation) || 0), 0);
}

/**
 * Księgowanie przejęcia: aktywa + aktywa celu + wartość firmy, zobowiązania + zobowiązania celu (zapłata gotówką albo
 * dług LBO zaksięgowany wcześniej), kapitał − koszty procesu (+ zysk z okazyjnego nabycia, gdy cena < aktywa netto).
 * Przychody i segmenty celu przechodzą do przejmującego. Zwraca wartość firmy.
 */
function bookAcquisition(initiator, target, price, costs = 0) {
    const tb = target.balanceSheet || {};
    const reval = typeof revalueFixedAssets === 'function' ? revalueFixedAssets(target) : 0; // 0.19.2d BD3: aktywa stałe po wartości godziwej
    const netAssets = (Number(tb.assets) || 0) + reval - (Number(tb.liabilities) || 0);
    const goodwill = Math.max(0, price - netAssets);
    const bargain = Math.max(0, netAssets - price);
    const ib = initiator.balanceSheet;
    const targetEbit = getEbitTtm(target), initiatorRevenue = Number(initiator.fundamentals?.revenueTtm) || 0, targetRevenue = Number(target.fundamentals?.revenueTtm) || 0;
    ib.assets += (Number(tb.assets) || 0) + reval + goodwill;
    ib.liabilities += Number(tb.liabilities) || 0;
    ib.retainedEarnings += bargain - costs;
    ib.goodwill = (Number(ib.goodwill) || 0) + goodwill;
    if (bargain > 0) postPeriodEntry(initiator, `bargain_${target.symbol}`, { otherIncome: bargain }); // zysk z okazyjnego nabycia w wyniku kwartału
    if (typeof mergeChildFundamentals === 'function') mergeChildFundamentals(initiator, target);
    if (typeof mergeChildSegment === 'function') mergeChildSegment(initiator, target);
    if (goodwill > 0) {
        initiator.acquisitions = [...(initiator.acquisitions || []), {
            symbol: target.symbol, name: target.name, quarter: typeof macro === 'object' ? macro.quarter : 0, goodwill, left: goodwill,
            planEbit: targetEbit, revenueShare: initiatorRevenue + targetRevenue > 0 ? targetRevenue / (initiatorRevenue + targetRevenue) : 0
        }].slice(-12);
    }
    return goodwill;
}

/** Co 4 kw. po przejęciu: zysk przejętej części < 70% planu → odpis 25% pozostałej wartości firmy, < 40% → 50%. */
function processGoodwillImpairmentQuarterly() {
    const quarter = typeof macro === 'object' ? macro.quarter : 0;
    for (const stock of stocks) {
        if (!stock.acquisitions?.length || stock.isBankrupt) continue;
        for (const acq of stock.acquisitions) {
            if (!(acq.left > 0) || quarter <= acq.quarter || (quarter - acq.quarter) % 4 !== 0 || !(acq.planEbit > 0)) continue;
            const actual = getEbitTtm(stock) * acq.revenueShare;
            const ratio = actual / acq.planEbit;
            const share = ratio < 0.4 ? 0.5 : ratio < 0.7 ? 0.25 : 0;
            if (share > 0) impairGoodwill(stock, acq, acq.left * share, share);
        }
    }
}

/** Odpis: koszt w wyniku kwartału bez ruchu gotówki (zysk netto i EPS spadają). */
function impairGoodwill(stock, acq, amount, share) {
    amount = Math.min(amount, Number(stock.balanceSheet?.goodwill) || 0, acq.left);
    if (!(amount > 0)) return 0;
    acq.left -= amount;
    stock.balanceSheet.goodwill -= amount;
    adjustBalanceSheet(stock, { assets: -amount, retainedEarnings: -amount });
    postPeriodEntry(stock, `impairment_${acq.symbol}_${typeof macro === 'object' ? macro.quarter : 0}`, { otherIncome: -amount });
    stock.lastImpairment = { quarter: typeof macro === 'object' ? macro.quarter : 0, amount, from: acq.name };
    const text = `📉 ${stock.name} odpisuje ${formatZl(amount, 0)} wartości firmy po przejęciu ${acq.name} (przejęta część zarabia mniej niż w planie).`;
    logEvent(text, 'company');
    if ((playerPortfolio[stock.symbol]?.shares || 0) > 0 && typeof addMail === 'function') {
        addMail({ sender: CORPORATION_SENDER, subject: `📉 Odpis wartości firmy: ${stock.name}`, body: `${text} Odpis obniża zysk netto i zysk na akcję w tym kwartale, ale nie zabiera gotówki.`, importance: 2, symbol: stock.symbol });
        if (typeof unlockAcademyEntry === 'function') { unlockAcademyEntry('test_utraty_wartosci'); unlockAcademyEntry('klatwa_zwyciezcy'); }
    }
    if (share >= 0.5 && typeof pushNews === 'function') pushNews(`${stock.name} odpisuje połowę wartości firmy po przejęciu ${acq.name}`, stock.symbol);
    if (share >= 0.5 && playerProfile && (playerPortfolio[stock.symbol]?.shares || 0) * stock.price >= getFundAssets() * 0.05) playerProfile._winnersCurse = true; // M7
    return amount;
}

// 0.15.1 M3: ukryte zobowiązania (poręczenia, pozwy, kary) — 12% spółek z modelem zysku, 5–20% długu.
const HIDDEN_LIABILITY_CHANCE = 0.12;
const HIDDEN_LIABILITY_SPONTANEOUS = 0.02;
const HIDDEN_LIABILITY_AUDIT_FIND = 0.70;

/** Losowanie raz na spółkę (start gry, debiut, stary zapis). */
function rollHiddenLiabilities(stock) {
    stock.hiddenChecked = true;
    if (stock.assetType || stock.isBankStock) return 0;
    let chance = HIDDEN_LIABILITY_CHANCE;
    if (stock.ceo?.traits?.some(t => ['skorumpowany', 'sklonny_do_korupcji', 'chciwy'].includes(t.id))) chance *= 2;
    if ((Number(stock.financialHealth) || 0) < 0) chance *= 1.5;
    const debt = Number(stock.balanceSheet?.liabilities) || 0;
    if (debt > 0 && Math.random() < chance) stock.hiddenLiabilities = Math.round(debt * getRandomInRange(0.05, 0.20));
    return stock.hiddenLiabilities || 0;
}

/** Ujawnienie: zobowiązania bilansowe += wartość, kurs w dół o wartość na akcję, mail dla funduszu z akcjami. */
function revealHiddenLiabilities(stock, by) {
    const value = Number(stock.hiddenLiabilities) || 0;
    if (!(value > 0)) return 0;
    stock.hiddenLiabilities = 0;
    adjustBalanceSheet(stock, { liabilities: value, retainedEarnings: -value });
    const drop = Math.min(0.6, value / Math.max(1, getMarketCapValue(stock)));
    if (drop > 0) applyPriceEffect(stock.symbol, -drop, 'negative', 'company');
    stock.hiddenRevealed = { quarter: getAccountingQuarter(), value, by };
    const text = `📑 ${stock.name}: ujawniono ukryte zobowiązania (${formatZl(value, 0)}; wykrył: ${by}) — dług rośnie, kurs −${formatNumberPl((drop * 100), 0)}%.`;
    logEvent(text, 'company');
    if ((playerPortfolio[stock.symbol]?.shares || 0) > 0 && typeof addMail === 'function') {
        addMail({ sender: CORPORATION_SENDER, subject: `📑 Ukryte zobowiązania: ${stock.name}`, body: `${text} To poręczenia, pozwy albo kary, których nie było w bilansie.`, importance: 3, symbol: stock.symbol });
        if (typeof unlockAcademyEntry === 'function') unlockAcademyEntry('ukryte_zobowiazania');
    }
    return value;
}

function processAccountingQuarterly() {
    const quarter = getAccountingQuarter();
    const listed = stocks.filter(s => !s.assetType && !s.isBankrupt);
    for (const stock of listed) { // 0.15.1 M3
        if (!stock.hiddenChecked) rollHiddenLiabilities(stock);
        else if (stock.hiddenLiabilities > 0 && Math.random() < HIDDEN_LIABILITY_SPONTANEOUS) revealHiddenLiabilities(stock, 'sprawa sądowa');
    }
    let active = listed.filter(s => s.fraud).length;
    const knf = typeof getInstitutionEffectiveness === 'function' && typeof oversight === 'object' ? getInstitutionEffectiveness(oversight.knf) : 0.3;

    for (const stock of listed) {
        // Zmiana audytora: częsta u oszustów, rzadka u uczciwych (szum).
        if (Math.random() < (stock.fraud ? 0.25 : 0.02)) stock.auditorChangedQuarter = quarter;

        if (stock.fraud) {
            const early = quarter - stock.fraud.start >= 2 && Math.random() < knf * 0.08; // KNF wykrywa wcześniej (nie od razu)
            if (early || quarter >= stock.fraud.correctAt) revealFraud(stock, early ? 'KNF' : 'audytor');
            continue;
        }
        if (!isFraudEligible(stock) || active >= Math.max(1, Math.floor(listed.length * FRAUD_MAX_SHARE))) continue;
        let chance = FRAUD_START_CHANCE;
        if ((Number(stock.financialHealth) || 0) < 0) chance *= 2;
        if (stock.ceo?.traits?.some(t => ['skorumpowany', 'sklonny_do_korupcji', 'chciwy'].includes(t.id))) chance *= 3;
        if (Math.random() < chance) { stock.fraud = { start: quarter, correctAt: quarter + getRandomIntInRange(3, 7), total: 0 }; active++; }
    }

    // Zlecone audyty: wynik po kwartale.
    for (const stock of stocks.filter(s => s.audit && !s.audit.done && quarter > s.audit.quarter)) finishAudit(stock);
}

/** Korekta wyników: odpis zawyżonych należności, spadek kursu, nowy prezes. */
function revealFraud(stock, by) {
    const fraud = stock.fraud;
    stock.fraud = null;
    if (!fraud) return;
    const writeOff = Math.min(fraud.total, Math.max(0, Number(stock.balanceSheet?.assets) || 0));
    if (writeOff > 0) adjustBalanceSheet(stock, { assets: -writeOff, retainedEarnings: -writeOff });
    const drop = 0.2 + Math.min(0.2, writeOff / Math.max(1, getMarketCapValue(stock)));
    applyPriceEffect(stock.symbol, -drop, 'negative', 'company');
    if (typeof onCooperationPartnerShock === 'function') onCooperationPartnerShock(stock, drop, 'korekta wyników'); // T5: ryzyko kontrahenta
    stock.financialHealth = Math.max(-5, (Number(stock.financialHealth) || 0) - 1.5);
    stock.fraudHistory = [...(stock.fraudHistory || []), { quarter: getAccountingQuarter(), writeOff, by }].slice(-3);
    if (typeof replaceCeo === 'function' && stock.ceo) replaceCeo(stock);
    if (typeof addChartEvent === 'function') addChartEvent(stock, '🧾', `Korekta wyników: odpis ${formatZl(writeOff, 0)}`);
    const text = `🧾 KOREKTA WYNIKÓW: ${stock.name} (${stock.symbol}) zawyżała zyski — odpis ${formatZl(writeOff, 0)}, kurs −${formatNumberPl((drop * 100), 0)}%, zarząd odwołany (wykrył: ${by}).`;
    logEvent(text, 'company'); // pasek newsów (P7); mail tylko gdy gracz ma akcje (routeEventToMail)
    const heldNow = (playerPortfolio[stock.symbol]?.shares || 0) > 0 || (playerWallet?.portfolio?.[stock.symbol]?.shares || 0) > 0;
    if (heldNow && typeof showBreakingNews === 'function') showBreakingNews(text, [stock.symbol], false); // 0.14.2 P7: „PILNE” tylko dla spółek gracza

    // Afera audytora: firma, która niedawno dała „czystą” opinię.
    if (stock.audit?.done && stock.audit.clean && stock.audit.missed) {
        const firm = stocks.find(s => s.symbol === stock.audit.firm);
        if (firm) { applyPriceEffect(firm.symbol, -0.15, 'negative', 'company'); logEvent(`🧾 Afera audytora: ${firm.name} przeoczyła oszustwo w ${stock.name}.`, 'company'); }
    }
    if (typeof unlockAcademyEntry === 'function') {
        const held = (playerPortfolio[stock.symbol]?.shares || 0) > 0;
        unlockAcademyEntry('kreatywna', held ? `${stock.name}: korekta wyników w Twojej spółce` : '');
    }
}

// ---------------------------------------------------------------------------------
// CZERWONE FLAGI
// ---------------------------------------------------------------------------------

/** Lista sygnałów ostrzegawczych z danych publicznych: [{ id, label, desc }]. */
function getRedFlags(stock) {
    const history = stock?.fundamentals?.history || [];
    const real = history.filter(q => !q.synthetic);
    const flags = [];
    const last4 = real.slice(-4);
    if (last4.length >= 3) {
        const net = last4.reduce((s, q) => s + (Number(q.netIncome) || 0), 0);
        const ocf = last4.reduce((s, q) => s + (Number(q.ocf) || 0), 0);
        if (net > 0 && ocf < net * 0.6) flags.push({ id: 'cash', label: 'Zysk bez gotówki', desc: `Przepływy z działalności (${formatZl(ocf, 0)}) dużo niższe od zysku (${formatZl(net, 0)}).` });
    }
    if (real.length >= 5) {
        const now = real[real.length - 1], before = real[real.length - 5];
        const recvGrowth = before.receivables > 0 ? now.receivables / before.receivables - 1 : 0;
        const revGrowth = before.revenue > 0 ? now.revenue / before.revenue - 1 : 0;
        if (recvGrowth - revGrowth > 0.25) flags.push({ id: 'receivables', label: 'Należności rosną szybciej niż sprzedaż', desc: `Należności +${formatNumberPl((recvGrowth * 100), 0)}%, przychody ${revGrowth >= 0 ? '+' : ''}${formatNumberPl((revGrowth * 100), 0)}% r/r.` });
    }
    if (Number.isFinite(stock.auditorChangedQuarter) && getAccountingQuarter() - stock.auditorChangedQuarter <= 4) {
        flags.push({ id: 'auditor', label: 'Zmiana audytora', desc: `Spółka zmieniła firmę audytorską ${getAccountingQuarter() - stock.auditorChangedQuarter} kw. temu.` });
    }
    const surprises = (stock.surpriseHistory || []).slice(-3);
    if (surprises.length === 3 && surprises.every(s => s >= 0 && s <= 0.08)) {
        flags.push({ id: 'beat', label: 'Wyniki zawsze tuż nad konsensusem', desc: 'Trzy raporty z rzędu minimalnie powyżej oczekiwań — możliwe „zarządzanie wynikiem”.' });
    }
    const grey = typeof getGreyShare === 'function' ? getGreyShare(stock) : 0;
    const related = typeof cooperations !== 'undefined' ? cooperations.find(c => c.flag && (c.a === stock.symbol || c.b === stock.symbol)) : null; // T5: tunelowanie
    const groupFlag = typeof getGroupRedFlag === 'function' ? getGroupRedFlag(stock) : null; // T6: pożyczka matka–córka poza rynkiem
    if (groupFlag) flags.push(groupFlag);
    if (related) flags.push({ id: 'related', label: 'Transakcje z podmiotami powiązanymi', desc: `Kooperacja ${related.a} — ${related.b}: wspólny właściciel ${related.flag.name} ma ${formatNumberPl((related.flag.pctA * 100), 0)}% i ${formatNumberPl((related.flag.pctB * 100), 0)}% — ryzyko przerzucania zysku.` });
    if (grey > 0.05) flags.push({ id: 'grey', label: 'Szara strefa', desc: `Ok. ${formatNumberPl((grey * 100), 0)}% zatrudnionych bez umów — wyższa marża dziś, ryzyko kary Inspekcji Pracy jutro.` });
    return flags;
}

// ---------------------------------------------------------------------------------
// AUDYT (Księgowy poziom 5)
// ---------------------------------------------------------------------------------

function getAuditCost(stock) {
    return Math.round(Math.max(3000, getMarketCapValue(stock) * 0.002));
}

function orderAudit(symbol) {
    const stock = stocks.find(s => s.symbol === symbol);
    if (!stock || stock.assetType) return false;
    if (getSkillLevel('accountant') < ACCOUNTANT_REQUIRED.audit) { showToast('Audyt zleca Audytor (Księgowy poziom 5).', 'warning'); return false; }
    if (stock.audit && !stock.audit.done) { showToast('Audyt tej spółki już trwa.', 'default'); return false; }
    const cost = getAuditCost(stock);
    if (playerCash < cost) { showToast(`Audyt kosztuje ${formatZl(cost, 0)} — za mało gotówki funduszu.`, 'error'); return false; }
    const firm = stocks.filter(s => s.assetType === 'Accounting' && !s.isBankrupt)[0] || null;
    playerCash -= cost;
    if (firm) { adjustCompanyCash(firm, cost); firm.quarterlyEarnings = (Number(firm.quarterlyEarnings) || 0) + cost; }
    recordPayment('player-fund', firm || 'external:audytor', cost, `Audyt: ${stock.name}`);
    stock.audit = { quarter: getAccountingQuarter(), firm: firm?.symbol || null, done: false };
    logEvent(`🔍 Fundusz zleca audyt ${stock.name} (${formatZl(cost, 0)}). Wynik w przyszłym kwartale.`, 'review');
    if (typeof unlockAcademyEntry === 'function') unlockAcademyEntry('audyt');
    return true;
}

function finishAudit(stock) {
    const audit = stock.audit;
    const fraud = stock.fraud;
    audit.done = true;
    audit.doneQuarter = getAccountingQuarter();
    audit.missed = Boolean(fraud) && Math.random() < AUDIT_MISS_CHANCE;
    audit.clean = !fraud || audit.missed;
    audit.inflation = fraud && !audit.missed ? fraud.total : 0;
    const hidden = stock.hiddenLiabilities > 0 && Math.random() < HIDDEN_LIABILITY_AUDIT_FIND ? revealHiddenLiabilities(stock, 'audyt') : 0; // 0.15.1 M3
    audit.hiddenFound = hidden;
    const body = (audit.clean
        ? `Audyt ${stock.name}: sprawozdania rzetelne, bez istotnych zastrzeżeń.`
        : `Audyt ${stock.name}: zysk zawyżony o ok. ${formatZl(audit.inflation, 0)} (fikcyjne należności). Korekta wyników jest kwestią czasu.`)
        + (hidden ? ` Audytor ujawnił ukryte zobowiązania: ${formatZl(hidden, 0)}.` : '');
    if (typeof addMail === 'function') addMail({ sender: CORPORATION_SENDER, subject: audit.clean ? `🔍 Audyt ${stock.symbol}: czysto` : `🔍 Audyt ${stock.symbol}: NIEPRAWIDŁOWOŚCI`, body, importance: audit.clean ? 2 : 3, symbol: stock.symbol });
}

// ---------------------------------------------------------------------------------
// WIDOK: sekcje w zakładce „Finanse” karty spółki
// ---------------------------------------------------------------------------------

/** 0.19.1c Z7: wpływy operatora giełdy w rachunku jego spółki (łącznie od początku gry). */
function renderOperatorIncome(stock, money) {
    const op = Object.values(marketOperators || {}).find(o => o.symbol === stock.symbol);
    return op ? `<dl class="bank-card-rates"><div><dt>Prowizje od transakcji</dt><dd>${money(op.commissionsTotal || 0)}</dd></div><div><dt>Opłaty za notowanie</dt><dd>${money(op.feesTotal || 0)}</dd></div></dl>` : '';
}

function renderAccountingSection(stock) {
    const level = getSkillLevel('accountant');
    const history = (stock.fundamentals?.history || []).slice(-8);
    const locked = (need, label) => `<p class="text-xs text-muted mt-2">🔒 ${label} — szkolenie „Księgowy”, poziom ${need}.</p>`;
    const money = v => Number.isFinite(v) ? formatZl(v, 0) : '—';
    if (getCeoDisclosure(stock).hidden) return ''; // 0.19.1c Z9: prezes pokazuje tylko przychód i zysk
    let html = '';

    // 1. Rachunek zysków i strat
    if (level >= ACCOUNTANT_REQUIRED.pnl) {
        const cols = history.map((q, i) => `<th class="cell-number">${q.synthetic ? 'est.' : `Q−${history.length - 1 - i}`}</th>`).join('');
        const rowOf = (label, key, hint) => `<tr><td title="${escapeHtml(hint)}">${label}</td>${history.map(q => `<td class="cell-number">${money(q[key])}</td>`).join('')}</tr>`;
        html += `<h4 class="mt-3">📒 Rachunek zysków i strat (kwartały)</h4>
            <div class="scanner-table-wrap"><table class="asset-mini-table w-full"><thead><tr><th></th>${cols}</tr></thead><tbody>
                ${rowOf('Przychody', 'revenue', 'Sprzedaż w kwartale.')}
                ${history.some(q => Number.isFinite(q.labor)) ? rowOf('w tym koszt pracy', 'labor', 'Płace i świadczenia: udział w przychodach × indeks kosztu pracy (0.13).') : ''}
                ${rowOf('EBITDA', 'ebitda', 'Wynik operacyjny przed amortyzacją.')}
                ${rowOf('− Amortyzacja', 'depreciation', 'Zużycie majątku — koszt bez wydatku gotówki.')}
                ${rowOf('− Odsetki', 'interest', 'Koszt długu.')}
                ${rowOf('− Podatek', 'tax', 'Podatek dochodowy.')}
                ${rowOf('= Zysk netto', 'netIncome', 'To, co zostaje dla akcjonariuszy.')}
            </tbody></table></div>${renderOperatorIncome(stock, money)}${renderLaborCostBar(stock, history)}`;
    } else return locked(1, 'Rachunek zysków i strat, bilans, przepływy, czerwone flagi i audyt');

    // 2. Bilans
    if (level >= ACCOUNTANT_REQUIRED.balance) {
        const assets = Number(stock.balanceSheet?.assets) || 0, liabilities = Number(stock.balanceSheet?.liabilities) || 0;
        const cash = Math.max(0, Number(stock.cash) || 0);
        const receivables = Math.min(assets, (stock.honestReceivables || 0) + (stock.fraud?.total || 0));
        const equity = assets - liabilities;
        const bar = (value, total, cls) => `<span class="acc-bar ${cls}" style="width:${total > 0 ? Math.max(2, Math.min(100, value / total * 100)) : 0}%"></span>`;
        html += `<h4 class="mt-3">⚖️ Bilans</h4>
            <div class="acc-balance">
                <div><strong>Aktywa ${money(assets)}</strong><div class="acc-bars">${bar(cash, assets, 'cash')}${bar(receivables, assets, 'recv')}${bar(Math.max(0, assets - cash - receivables), assets, 'other')}</div>
                    <span class="text-xs">🟩 gotówka ${money(cash)} · 🟨 należności ${money(receivables)} · ⬜ pozostałe ${money(Math.max(0, assets - cash - receivables))}</span></div>
                <div><strong>Pasywa ${money(assets)}</strong><div class="acc-bars">${bar(Math.max(0, equity), assets, 'equity')}${bar(liabilities, assets, 'debt')}</div>
                    <span class="text-xs">🟦 kapitał własny ${money(equity)} · 🟥 zobowiązania ${money(liabilities)}</span></div>
            </div>
            <p class="text-sm">Dług netto (zobowiązania − gotówka): <strong>${money(liabilities - cash)}</strong>. Bilans zawsze się równa: aktywa = kapitał własny + zobowiązania.</p>
            ${typeof renderBankExposureLine === 'function' ? renderBankExposureLine(stock) : ''}
            ${stock.balanceSheet?.goodwill > 0 || stock.lastImpairment ? `<p class="text-sm">Wartość firmy (w aktywach, z przejęć): <strong>${money(stock.balanceSheet?.goodwill || 0)}</strong>${stock.lastImpairment ? ` · odpis wartości firmy: <strong>${money(-stock.lastImpairment.amount)}</strong> (kw. ${stock.lastImpairment.quarter}, po przejęciu ${escapeHtml(stock.lastImpairment.from)}) — w wyniku jako „pozostałe”` : ''}</p>` : ''}`;
    } else html += locked(2, 'Bilans');

    // 3. Przepływy pieniężne
    if (level >= ACCOUNTANT_REQUIRED.cashflow) {
        const real = history.filter(q => !q.synthetic && Number.isFinite(q.ocf));
        const net = real.reduce((s, q) => s + q.netIncome, 0), ocf = real.reduce((s, q) => s + q.ocf, 0);
        html += `<h4 class="mt-3">💧 Przepływy pieniężne z działalności</h4>
            ${real.length ? `<table class="asset-mini-table w-full"><thead><tr><th></th>${real.map((q, i) => `<th class="cell-number">Q−${real.length - 1 - i}</th>`).join('')}</tr></thead><tbody>
                <tr><td>Zysk netto</td>${real.map(q => `<td class="cell-number">${money(q.netIncome)}</td>`).join('')}</tr>
                <tr><td>Gotówka z działalności</td>${real.map(q => `<td class="cell-number ${q.ocf < q.netIncome * 0.6 && q.netIncome > 0 ? 'text-down' : ''}">${money(q.ocf)}</td>`).join('')}</tr>
            </tbody></table>
            <p class="text-sm">Zysk pokryty gotówką: <strong class="${net > 0 && ocf < net * 0.6 ? 'text-down' : ''}">${net > 0 ? `${formatNumberPl((ocf / net * 100), 0)}%` : '—'}</strong>. Zdrowa spółka zamienia zysk w gotówkę (zwykle ≥ 80%).</p>`
            : '<p class="text-sm text-muted">Przepływy pojawią się po pierwszym raporcie kwartalnym.</p>'}`;
    } else html += locked(3, 'Przepływy pieniężne');

    // 4. Czerwone flagi
    if (level >= ACCOUNTANT_REQUIRED.flags) {
        const flags = getRedFlags(stock);
        html += `<h4 class="mt-3">🚩 Czerwone flagi</h4>${flags.length
            ? `<ul class="list-plain text-sm">${flags.map(f => `<li>🚩 <strong>${escapeHtml(f.label)}</strong> — ${escapeHtml(f.desc)}</li>`).join('')}</ul><p class="text-xs text-muted">Jedna flaga bywa przypadkiem. Kilka naraz to poważne ostrzeżenie.</p>`
            : '<p class="text-sm text-up">Brak sygnałów ostrzegawczych.</p>'}`;
    } else html += locked(4, 'Czerwone flagi');

    // 5. Audyt
    if (level >= ACCOUNTANT_REQUIRED.audit) {
        const audit = stock.audit;
        html += `<h4 class="mt-3">🔍 Audyt</h4>${audit && !audit.done ? '<p class="text-sm">Audyt w toku — wynik w przyszłym kwartale.</p>'
            : `${audit?.done ? `<p class="text-sm ${audit.clean ? 'text-up' : 'text-down'}">Ostatni audyt (kw. ${audit.doneQuarter}): ${audit.clean ? 'bez zastrzeżeń' : `zysk zawyżony o ok. ${money(audit.inflation)}`}.</p>` : ''}
                <button class="btn-secondary" onclick="orderAudit('${stock.symbol}'); renderCompanyCard();">Zleć audyt (${formatZl(getAuditCost(stock), 0)} z funduszu)</button>
                <p class="text-xs text-muted">Audytor sprawdza dokumenty u źródła. Rzadko, ale zdarza się, że przeoczy oszustwo.</p>`}`;
    } else html += locked(5, 'Audyt');
    return html;
}

// #################################################################################
// ## workforce.js
// #################################################################################

// workforce.js — Pracownicy w spółkach (wersja 0.13, części S2–S4)
//
// Każda spółka z modelem przychodów ma 5 grup zatrudnienia (struktura według sektora), koszt pracy jako
// udział w przychodach i indeks kosztu pracy (płace grup × polityka kadrowa / wydajność + koszty związku).
// Marża = marża_0.12 + udział_kosztu_pracy × (1 − indeks) — przy ustawieniach neutralnych (polityka
// Standardowa, płace 1,0, brak związku) wynik jest identyczny jak w 0.12. Liczby pracowników są fabularne
// (start według giełdy, potem proporcjonalnie do realnych przychodów). Prezes ustala politykę według cech;
// większościowiec (gracz lub bot) może ją zmienić. Zadowolenie 0–100, rotacja, szara strefa i Inspekcja
// Pracy, związki zakładowe i sektorowe, żądania co 4 kwartały, strajki, podkupowanie specjalistów i prezesów.

// Struktura zatrudnienia (udziały) i koszt pracy (% przychodów) według sektora.
const WORKFORCE_TEMPLATES = {
    'Technologia':   { board: 4, specialists: 45, workers: 41, cheap: 10, grey: 0, labor: 0.30 },
    'Badania':       { board: 4, specialists: 50, workers: 36, cheap: 10, grey: 0, labor: 0.40 },
    'Medycyna':      { board: 4, specialists: 40, workers: 46, cheap: 10, grey: 0, labor: 0.30 },
    'Finanse':       { board: 5, specialists: 35, workers: 55, cheap: 5,  grey: 0, labor: 0.22 },
    'Przemysł':      { board: 2, specialists: 15, workers: 58, cheap: 23, grey: 2, labor: 0.25 },
    'Chemia':        { board: 2, specialists: 15, workers: 58, cheap: 23, grey: 2, labor: 0.15 },
    'Budowlany':     { board: 2, specialists: 10, workers: 45, cheap: 35, grey: 8, labor: 0.30 },
    'Żywność':       { board: 2, specialists: 8,  workers: 50, cheap: 35, grey: 5, labor: 0.20 },
    'Usługi':        { board: 2, specialists: 8,  workers: 50, cheap: 33, grey: 7, labor: 0.40 },
    'Turystyka':     { board: 2, specialists: 8,  workers: 50, cheap: 33, grey: 7, labor: 0.35 },
    'Energia':       { board: 3, specialists: 25, workers: 62, cheap: 10, grey: 0, labor: 0.12 },
    'Nieruchomości': { board: 5, specialists: 20, workers: 55, cheap: 18, grey: 2, labor: 0.08 }
};
// Pozostałe sektory: najbliższy wzorzec (koszt pracy można nadpisać).
const WORKFORCE_TEMPLATE_ALIASES = {
    'Gaming': ['Technologia'], 'Media': ['Technologia', 0.30], 'Bankowość': ['Finanse', 0.20],
    'Pożyczki konsumenckie': ['Finanse', 0.25], 'Obronność': ['Przemysł'], 'Dobra konsumpcyjne': ['Żywność', 0.20],
    'Transport i logistyka': ['Usługi', 0.35] // T1a: aliasy po sektorze głównym albo podsektorze
};
const WORKFORCE_DEFAULT_TEMPLATE = { board: 3, specialists: 20, workers: 55, cheap: 20, grey: 2, labor: 0.25 };

// Zatrudnienie na starcie według giełdy (liczby fabularne).
const WORKFORCE_EMPLOYEES_BY_EXCHANGE = {
    JUNK: [20, 150], BRONZE: [100, 600], SILVER: [400, 2500], GOLD: [2000, 10000], PLATINUM: [8000, 40000],
    RUBY: [30000, 120000], EMERALD: [30000, 120000], DIAMOND: [30000, 120000]
};

const LABOR_POLICIES = {
    exploit:  { name: 'Wyzysk',       icon: '⛓️', pay: 0.85, target: 20, union: 3,   productivity: -0.03, grey: 0.10, inspection: 4 }, // A2: kontrole ×3 → ×4 (rozrzut TSR)
    saving:   { name: 'Oszczędna',    icon: '✂️', pay: 0.95, target: 40, union: 1.8, productivity: 0,     grey: 0,    inspection: 1 }, // A2: płace ×0,93 → ×0,95 (TSR +5 pp ponad Standardową)
    standard: { name: 'Standardowa',  icon: '⚖️', pay: 1.00, target: 60, union: 1,   productivity: 0,     grey: 0,    inspection: 1 },
    social:   { name: 'Prospołeczna', icon: '🤝', pay: 1.08, target: 80, union: 0.4, productivity: 0.04,  grey: 0,    inspection: 1, rotation: 0.5 }
};
const LABOR_POLICY_ORDER = ['exploit', 'saving', 'standard', 'social'];
const LABOR_POLICY_LOCK_QUARTERS = 4;
const GREY_WAGE_FACTOR = 0.6;
const UNION_COST = 0.01;
const UNION_BASE_CHANCE = 0.03;      // plan: 2% — podniesione po przebiegach ×50 (cel: 15–35% spółek ze związkiem po 6,5 roku)
const UNION_DEMAND_EVERY = 4;
const COLLECTIVE_AGREEMENT_QUARTERS = 8;
const PRODUCTIVITY_TREND = 0.004;      // realny wzrost wydajności na kwartał (zatrudnienie rośnie wolniej niż przychody)
const CEO_POACH_COST = 0.01;           // 1% kapitalizacji spółki, z której odchodzi prezes
const CEO_POACH_COOLDOWN = 4;          // limit gracza: 1 na rok
const UNION_BUST_DETECTION = 0.3;

const EXPLOIT_CEO_TRAITS = ['chciwy', 'skorumpowany', 'czlonek_mafii'];
const SAVING_CEO_TRAITS = ['tyran', 'skapiec', 'janusz_biznesu']; // Janusz biznesu: niższe zadowolenie załogi (polityka oszczędna)
const SOCIAL_CEO_TRAITS = ['lojalny_pracownikom', 'czlowiek_z_ludu', 'szczodry', 'fika']; // Fika: zadowolenie pracowników +

function getWorkforceQuarter() {
    return typeof society === 'object' && society ? society.quarter : (typeof macro === 'object' ? macro.quarter : 0);
}

function getWorkforceTemplate(stock) {
    const pick = name => {
        if (!name) return null;
        if (WORKFORCE_TEMPLATES[name]) return WORKFORCE_TEMPLATES[name];
        const alias = WORKFORCE_TEMPLATE_ALIASES[name];
        return alias ? { ...WORKFORCE_TEMPLATES[alias[0]], labor: alias[1] ?? WORKFORCE_TEMPLATES[alias[0]].labor } : null;
    };
    // T1b: segmenty ważone udziałami; podsektor (np. Pożyczki konsumenckie) przed sektorem.
    const weighted = getStockSegments(stock).map(seg => [pick(seg.subsector) || pick(seg.sector) || WORKFORCE_DEFAULT_TEMPLATE, seg.share]);
    if (!weighted.length) weighted.push([WORKFORCE_DEFAULT_TEMPLATE, 1]);
    const total = weighted.reduce((sum, [, share]) => sum + share, 0);
    const result = {};
    for (const key of ['board', 'specialists', 'workers', 'cheap', 'grey', 'labor']) {
        result[key] = weighted.reduce((sum, [t, share]) => sum + t[key] * share, 0) / total;
    }
    return result;
}

function hasWorkforce(stock) {
    return typeof hasRevenueModel === 'function' && hasRevenueModel(stock) && !stock.isBankrupt;
}

/** Polityka kadrowa według cech prezesa i kondycji (bez udziału właściciela). */
function getCeoLaborPolicy(stock) {
    const traits = (stock.ceo?.traits || []).map(t => t.id);
    if (traits.some(id => SOCIAL_CEO_TRAITS.includes(id))) return 'social';
    if (traits.some(id => EXPLOIT_CEO_TRAITS.includes(id)) && !traits.includes('etyk')) return 'exploit'; // 0.18.9 G3: etyk bez wyzysku
    if (traits.some(id => SAVING_CEO_TRAITS.includes(id)) || (Number(stock.financialHealth) || 0) < -1.5) return 'saving';
    return 'standard';
}

/** Tworzy zatrudnienie spółki (nowa gra, nowe spółki i migracja starych zapisów). */
function ensureWorkforce(stock) {
    if (!hasWorkforce(stock)) return null;
    if (stock.workforce && stock.workforce.version === 1) return stock.workforce;
    const template = getWorkforceTemplate(stock);
    const range = WORKFORCE_EMPLOYEES_BY_EXCHANGE[stock.exchange] || WORKFORCE_EMPLOYEES_BY_EXCHANGE.BRONZE;
    const employees = Math.round(Math.exp(getRandomInRange(Math.log(range[0]), Math.log(range[1]))));
    const policy = getCeoLaborPolicy(stock);
    const base = { board: template.board / 100, specialists: template.specialists / 100, workers: template.workers / 100, cheap: template.cheap / 100, grey: template.grey / 100 };
    stock.workforce = {
        version: 1,
        base,
        laborShare: template.labor,
        employees,
        employeesStart: employees,
        revenueStart: Math.max(1, Number(stock.fundamentals?.revenue) || 1),
        priceLevelStart: typeof society === 'object' && society ? society.priceLevel : 1,
        sinceQuarter: getWorkforceQuarter(),
        policy,
        policySetBy: 'ceo',
        policyLockUntil: -1,
        payMult: LABOR_POLICIES[policy].pay,
        productivity: 1,
        productivityBonus: 0,
        satisfaction: 0,
        satisfactionHistory: [],
        wagePremium: 0,
        rotation: 0,
        greySavings: [],
        greyCaughtQuarter: null,
        greyCleanUntil: -1,
        layoffs: false,
        union: null,
        strike: null,
        lastLaborIndex: 1
    };
    const wf = stock.workforce;
    if (stock.isStateOwned && Math.random() < 0.3) wf.union = createUnion('company');
    wf.satisfaction = getSatisfactionTarget(stock); // start: zadowolenie równe celowi polityki
    return wf;
}

function createUnion(type) {
    return { type, since: getWorkforceQuarter(), nextDemand: getWorkforceQuarter() + getRandomIntInRange(1, UNION_DEMAND_EVERY), agreementUntil: -1, pendingDemand: null };
}

/** Struktura zatrudnienia z szarą strefą (Wyzysk +10 pp, płaca minimalna +2 pp w spółkach Oszczędnych/Wyzysk). */
function getWorkforceStructure(stock) {
    const wf = stock.workforce;
    if (!wf) return null;
    const structure = { ...wf.base };
    const policy = LABOR_POLICIES[wf.policy] || LABOR_POLICIES.standard;
    let extraGrey = 0;
    if (wf.greyCleanUntil < getWorkforceQuarter()) {
        extraGrey += policy.grey;
        if ((wf.policy === 'exploit' || wf.policy === 'saving') && typeof society === 'object' && society) extraGrey += 0.02 * (Number(society.laws?.minWage) || 0);
    }
    const fromCheap = Math.min(structure.cheap, extraGrey);
    structure.cheap -= fromCheap;
    const fromWorkers = Math.min(structure.workers, extraGrey - fromCheap);
    structure.workers -= fromWorkers;
    structure.grey += fromCheap + fromWorkers;
    return structure;
}

function getMarketWage(group) {
    return typeof society === 'object' && society ? (Number(society.wages?.[group]) || 1) : 1;
}

/** Koszt grup względem struktury bazowej przy płacach 1,0 (kalibracja: neutralnie = 1). */
function getWorkforceCostRatio(stock, structure = getWorkforceStructure(stock)) {
    const wf = stock.workforce;
    if (!wf || !structure) return 1;
    const premium = 1 + (Number(wf.wagePremium) || 0);
    let cost = 0, base = 0;
    for (const group of WORKFORCE_GROUPS) {
        const greyFactor = group.id === 'grey' ? GREY_WAGE_FACTOR : 1;
        const wage = group.id === 'grey' ? getMarketWage('cheap') : getMarketWage(group.id);
        cost += (structure[group.id] || 0) * wage * greyFactor * (group.id === 'grey' ? 1 : premium);
        base += (wf.base[group.id] || 0) * greyFactor;
    }
    return base > 0 ? cost / base : 1;
}

/** Indeks kosztu pracy spółki: płace × polityka / wydajność + związek + rekrutacja. Bez losowości. */
function getLaborCostIndex(stock) {
    const wf = stock?.workforce;
    if (!wf) return 1;
    const productivity = Math.max(0.5, (Number(wf.productivity) || 1) + (Number(wf.productivityBonus) || 0));
    let index = getWorkforceCostRatio(stock) * (Number(wf.payMult) || 1) / (productivity * (1 + getHealthProductivity())); // 0.19.1b B2: zdrowie
    if (stock.ceo?.traits?.some(t => t.id === 'etyk')) index *= 1.01; // 0.18.9 G3: etyk płaci o 1% więcej
    if (wf.union || getSectorUnion(stock)) index += UNION_COST;
    index += (Number(wf.rotation) || 0) * 0.3;
    return clampValue(index, 0.5, 2);
}

function getLaborShare(stock) {
    return Number(stock?.workforce?.laborShare) || 0;
}

/** Odchylenie marży od 0.12: udział × (1 − indeks). */
function getLaborMarginAdj(stock) {
    const wf = stock?.workforce;
    if (!wf) return 0;
    return getLaborShare(stock) * (1 - getLaborCostIndex(stock));
}

/** Mnożnik przychodów kwartału ze strajku (spółki i sektora). */
function getStrikeRevenueFactor(stock) {
    const strike = stock?.workforce?.strike;
    return strike ? Math.max(0.5, 1 - (Number(strike.pct) || 0)) : 1;
}

function getSectorUnion(stock) {
    if (typeof society !== 'object' || !society?.sectorUnions) return null;
    const sector = stock ? getMainSector(stock) : null;
    return sector ? society.sectorUnions[sector] || null : null;
}

function getUnionStatus(stock) {
    if (getSectorUnion(stock)) return 'sector';
    return stock?.workforce?.union ? 'company' : 'none';
}

function getRightsLevel() {
    return typeof society === 'object' && society ? clampValue(Number(society.laws?.rights) || 0, 0, 2) : 1;
}

/** Cel zadowolenia: polityka, płace vs rynek, prawa, kondycja, układ zbiorowy, zwolnienia, związek, zasiłki. */
function getSatisfactionTarget(stock) {
    const wf = stock.workforce;
    const policy = LABOR_POLICIES[wf.policy] || LABOR_POLICIES.standard;
    const health = clampValue(Number(stock.financialHealth) || 0, -5, 5);
    const benefits = typeof society === 'object' && society ? ((Number(society.laws?.benefits) || 0) - SOCIAL_LAWS.benefits.start) * 2 : 0;
    let target = policy.target
        + clampValue((Number(wf.wagePremium) || 0) / 0.05, -1, 1) * 10
        + RIGHTS_SATISFACTION[getRightsLevel()]
        + health
        + benefits;
    const union = wf.union || getSectorUnion(stock);
    if (union) target += 5;
    if (union && union.agreementUntil >= getWorkforceQuarter()) target += 10;
    if (wf.layoffs) target -= 10;
    return clampValue(target, 0, 100);
}

function getWorkforceGroupCounts(stock) {
    const structure = getWorkforceStructure(stock);
    const employees = Number(stock.workforce?.employees) || 0;
    return Object.fromEntries(WORKFORCE_GROUPS.map(g => [g.id, Math.round(employees * (structure?.[g.id] || 0))]));
}

function isLaborPolicyLocked(stock) {
    return (stock.workforce?.policyLockUntil ?? -1) > getWorkforceQuarter();
}

/** Zmiana polityki: blokada 4 kw., marża stopniowo (2 kw.), zadowolenie od razu −15 / +5. */
function applyLaborPolicy(stock, policy, setBy = 'ceo') {
    const wf = stock.workforce;
    if (!wf || !LABOR_POLICIES[policy] || wf.policy === policy) return false;
    const lower = LABOR_POLICY_ORDER.indexOf(policy) < LABOR_POLICY_ORDER.indexOf(wf.policy);
    wf.satisfaction = clampValue(wf.satisfaction + (lower ? -15 : 5), 0, 100);
    wf.payStep = (LABOR_POLICIES[policy].pay - wf.payMult) / 2; // marża dochodzi do nowej polityki w 2 kwartały
    wf.policy = policy;
    wf.policySetBy = setBy;
    wf.policyLockUntil = getWorkforceQuarter() + LABOR_POLICY_LOCK_QUARTERS;
    return true;
}

/** Gracz-większościowiec zmienia politykę kadrową (opcjonalnie — domyślnie decyduje prezes). */
function setLaborPolicy(symbol, policy) {
    const stock = stocks.find(s => s.symbol === symbol);
    if (!stock || !ensureWorkforce(stock)) return false;
    if (typeof canFundControlAgm !== 'function' || !canFundControlAgm(stock)) { showToast('Politykę kadrową zmienia tylko większościowy akcjonariusz (> 50%).', 'warning'); return false; }
    if (isLaborPolicyLocked(stock)) { showToast(`Polityka zablokowana jeszcze ${stock.workforce.policyLockUntil - getWorkforceQuarter()} kw.`, 'warning'); return false; }
    if (!applyLaborPolicy(stock, policy, 'owner')) return false;
    logSociety(`👥 ${stock.name}: nowa polityka kadrowa „${LABOR_POLICIES[policy].name}” (decyzja funduszu).`, 'company');
    if (policy === 'exploit' && typeof unlockAcademyEntry === 'function') unlockAcademyEntry('szaraStrefa');
    return true;
}

// ---------------------------------------------------------------------------------
// CO KWARTAŁ (przed raportami): polityka, zatrudnienie, zadowolenie, rotacja, szara strefa
// ---------------------------------------------------------------------------------

function updateWorkforcePolicy(stock) {
    const wf = stock.workforce;
    const playerControls = typeof canFundControlAgm === 'function' && canFundControlAgm(stock);
    if (wf.policySetBy === 'owner' && playerControls) { /* polityka właściciela zostaje */ }
    else if (!isLaborPolicyLocked(stock)) {
        let wanted = getCeoLaborPolicy(stock);
        const bot = typeof getMajorityBot === 'function' ? getMajorityBot(stock) : null;
        if (bot && Math.random() < 0.1) wanted = ['dividend_chaser', 'banker', 'whale'].includes(bot.personality) ? 'saving' : 'standard';
        if (wanted !== wf.policy) applyLaborPolicy(stock, wanted, bot ? 'bot' : 'ceo');
    }
    // Marża dochodzi do nowej polityki w 2 kwartały (połowa różnicy na kwartał).
    const targetPay = (LABOR_POLICIES[wf.policy] || LABOR_POLICIES.standard).pay;
    const step = Number(wf.payStep) || (targetPay - wf.payMult) / 2;
    wf.payMult += step;
    if ((step >= 0 && wf.payMult >= targetPay - 1e-9) || (step < 0 && wf.payMult <= targetPay + 1e-9)) { wf.payMult = targetPay; wf.payStep = 0; }
}

function updateWorkforceEmployees(stock) {
    const wf = stock.workforce;
    const revenue = Number(stock.fundamentals?.revenue) || wf.revenueStart;
    const priceLevel = typeof society === 'object' && society ? society.priceLevel : 1;
    const quarters = Math.max(0, getWorkforceQuarter() - wf.sinceQuarter);
    const real = revenue / wf.revenueStart / Math.max(0.5, priceLevel / (wf.priceLevelStart || 1));
    const productivity = Math.pow(1 + PRODUCTIVITY_TREND, quarters) * Math.max(0.5, wf.productivity);
    const next = Math.max(5, Math.round(wf.employeesStart * real / productivity));
    // Zwolnienia: spadek przychodów o ponad 10% r/r albo kondycja < −2.
    const history = (stock.fundamentals?.history || []).filter(q => !q.synthetic);
    const yearAgo = history.length >= 5 ? history[history.length - 5].revenue : null;
    const revenueDrop = yearAgo > 0 && history[history.length - 1].revenue < yearAgo * 0.9;
    wf.layoffs = (revenueDrop || (Number(stock.financialHealth) || 0) < -2) && next < wf.employees;
    if (wf.layoffs) wf.satisfaction = clampValue(wf.satisfaction - 10, 0, 100);
    wf.employees = next;
}

function updateWorkforceSatisfaction(stock) {
    const wf = stock.workforce;
    const target = getSatisfactionTarget(stock);
    wf.satisfaction = clampValue(wf.satisfaction + (target - wf.satisfaction) * 0.25, 0, 100);
    wf.satisfactionHistory.push(Math.round(wf.satisfaction));
    if (wf.satisfactionHistory.length > 8) wf.satisfactionHistory.shift();

    // Rotacja przy niskim zadowoleniu (wydajność −1…3%, koszt rekrutacji w indeksie kosztu pracy).
    const policy = LABOR_POLICIES[wf.policy] || LABOR_POLICIES.standard;
    wf.rotation = 0;
    if (wf.satisfaction < 35) {
        wf.rotation = getRandomInRange(0.03, 0.08) * (policy.rotation || 1) * (wf.union || getSectorUnion(stock) ? 0.7 : 1) * (typeof getOfficeRotationFactor === 'function' ? getOfficeRotationFactor(stock) : 1); // 0.19.2d: kantyna
    }
    const targetProductivity = 1 + policy.productivity + (wf.satisfaction > 70 ? 0.02 : 0) - wf.rotation * 0.35;
    wf.productivity += (targetProductivity - wf.productivity) * 0.5;
    if (Math.abs(targetProductivity - wf.productivity) < 0.0005) wf.productivity = targetProductivity;
    wf.productivityBonus = Math.abs(wf.productivityBonus) < 0.0005 ? 0 : wf.productivityBonus * 0.75;
    // Przewaga płacowa z podwyżek związkowych powoli wygasa (rynek dogania).
    wf.wagePremium = Math.abs(wf.wagePremium) < 0.0005 ? 0 : wf.wagePremium * 0.95;
}

/** Oszczędność na szarej strefie w kwartale (płace ×0,6, bez podatków). */
function recordGreySavings(stock) {
    const wf = stock.workforce;
    const structure = getWorkforceStructure(stock);
    const baseCost = WORKFORCE_GROUPS.reduce((sum, g) => sum + (wf.base[g.id] || 0) * (g.id === 'grey' ? GREY_WAGE_FACTOR : 1), 0) || 1;
    const revenue = Number(stock.fundamentals?.revenue) || 0;
    const saving = revenue * wf.laborShare * (structure.grey || 0) * getMarketWage('cheap') * (1 - GREY_WAGE_FACTOR) / baseCost;
    wf.greyExtraSaving = structure.grey > 0 ? saving * Math.max(0, structure.grey - (wf.base.grey || 0)) / structure.grey : 0; // ponad strukturę sektora (budżet państwa)
    wf.greySavings.push(saving);
    if (wf.greySavings.length > 4) wf.greySavings.shift();
    return saving;
}

/** Kontrola Inspekcji Pracy: szansa = udział szarej strefy × 20% × mnożnik polityki. Kara 3× oszczędność z 4 kw. */
function runLaborInspection(stock, force = false) {
    const wf = stock.workforce;
    const structure = getWorkforceStructure(stock);
    const policy = LABOR_POLICIES[wf.policy] || LABOR_POLICIES.standard;
    let chance = (structure.grey || 0) * 0.2 * policy.inspection;
    if (wf.policy === 'exploit' && getRightsLevel() === 2) chance *= 2;
    if (!force && !(Math.random() < chance)) return null;
    const fine = Math.round(3 * wf.greySavings.reduce((a, b) => a + b, 0));
    const paid = Math.max(0, Math.min(fine, Number(stock.cash) || 0));
    if (paid > 0) {
        adjustCompanyCash(stock, -paid);
        adjustBalanceSheet(stock, { assets: -paid, retainedEarnings: -paid });
        governmentTreasury += paid;
        recordPayment(stock, 'external:skarb-panstwa', paid, 'Kara Inspekcji Pracy');
    }
    applyPriceEffect(stock.symbol, -0.04, 'negative', 'company');
    wf.greyCaughtQuarter = getWorkforceQuarter();
    if (stock.shadyActs && isShadyActActive(stock, 'hideGrey')) revealShadyAct(stock, stock.shadyActs.find(a => a.id === 'hideGrey' && !a.done), 'Inspekcja Pracy'); // 0.19.1a A12
    wf.greyCleanUntil = getWorkforceQuarter() + 4;
    wf.greySavings = [];
    logSociety(`🦺 Inspekcja Pracy w ${stock.name}: pracownicy bez umów, kara ${formatZl(paid, 0)}. Kurs spada.`, 'company');
    if (typeof canFundControlAgm === 'function' && canFundControlAgm(stock) && playerProfile) {
        playerProfile.cv.push({ type: 'compliance', text: `Inspekcja Pracy: szara strefa w ${stock.name} (spółka kontrolowana przez fundusz), kara ${formatZl(paid, 0)}.` });
    }
    if (typeof unlockAcademyEntry === 'function' && (playerPortfolio?.[stock.symbol]?.shares || 0) > 0) unlockAcademyEntry('szaraStrefa', `${stock.name}: kara za szarą strefę`);
    return { fine, paid };
}

// ---------------------------------------------------------------------------------
// S3: odejścia między firmami i podkupowanie
// ---------------------------------------------------------------------------------

function getWorkforceCompanies() {
    return stocks.filter(s => hasWorkforce(s) && s.workforce);
}

function processWorkforceMoves(companies) {
    const bySector = {};
    for (const stock of companies) (bySector[getMainSector(stock) || '—'] = bySector[getMainSector(stock) || '—'] || []).push(stock);
    for (const list of Object.values(bySector)) {
        if (list.length < 2) continue;
        // Odejścia: z firm z zadowoleniem < 35 do firm z zadowoleniem > 60 (wydajność −1% / +0,5%).
        const happy = list.filter(s => s.workforce.satisfaction > 60);
        for (const source of list.filter(s => s.workforce.satisfaction < 35)) {
            if (!happy.length) break;
            const target = getRandomElement(happy);
            source.workforce.productivityBonus -= 0.01;
            target.workforce.productivityBonus += 0.005;
        }
        // Podkupowanie specjalistów: spółka z gotówką i zadowoleniem > 70 od najsłabszej z sektora.
        const weakest = [...list].sort((a, b) => a.workforce.satisfaction - b.workforce.satisfaction)[0];
        for (const buyer of list.filter(s => s !== weakest && s.workforce.satisfaction > 70)) {
            const cost = Math.round((Number(buyer.fundamentals?.revenue) || 0) * buyer.workforce.laborShare * 0.02);
            if (!(cost > 0) || (Number(buyer.cash) || 0) < cost * 5) continue;
            adjustCompanyCash(buyer, -cost);
            adjustBalanceSheet(buyer, { assets: -cost, retainedEarnings: -cost });
            recordPayment(buyer, 'external:pracownicy', cost, 'Podkupienie specjalistów');
            buyer.workforce.productivityBonus += 0.01;
            weakest.workforce.productivityBonus -= 0.01;
            weakest.workforce.satisfaction = clampValue(weakest.workforce.satisfaction - 2, 0, 100);
        }
    }
}

/** Podkupienie prezesa: koszt 1% kapitalizacji źródła z gotówki kupującej spółki; szansa 60% − zadowolenie/2. */
function poachCeo(buyer, source, byPlayer = false) {
    if (!buyer || !source || buyer === source || !source.ceo || !ensureWorkforce(buyer) || !ensureWorkforce(source)) return { ok: false, reason: 'Brak spółki lub prezesa.' };
    const cost = Math.round(getMarketCapValue(source) * CEO_POACH_COST);
    if ((Number(buyer.cash) || 0) < cost) return { ok: false, reason: `Spółka potrzebuje ${formatZl(cost, 0)} gotówki.` };
    adjustCompanyCash(buyer, -cost);
    adjustBalanceSheet(buyer, { assets: -cost, retainedEarnings: -cost });
    recordPayment(buyer, 'external:headhunterzy', cost, `Podkupienie prezesa ${source.ceo.name}`);
    const chance = clampValue(0.6 - source.workforce.satisfaction / 200, 0.05, 0.6);
    if (!(Math.random() < chance)) {
        logSociety(`👔 Prezes ${source.ceo.name} odrzuca ofertę ${buyer.name} i zostaje w ${source.name}.`, 'company');
        return { ok: true, success: false, cost, chance };
    }
    const ceo = source.ceo;
    replaceCeo(buyer, { ...ceo, traits: [...(ceo.traits || [])] });
    replaceCeo(source);
    applyPriceEffect(source.symbol, -0.03, 'negative', 'company');
    logSociety(`👔 ${buyer.name} podkupuje prezesa ${ceo.name} z ${source.name}${byPlayer ? ' (decyzja funduszu)' : ''}. ${source.name} dostaje nowego prezesa.`, 'company');
    return { ok: true, success: true, cost, chance };
}

/** Akcja gracza-większościowca: „Podkup prezesa” (limit 1 na rok). */
function playerPoachCeo(buyerSymbol, sourceSymbol) {
    const buyer = stocks.find(s => s.symbol === buyerSymbol);
    const source = stocks.find(s => s.symbol === sourceSymbol);
    if (!buyer || typeof canFundControlAgm !== 'function' || !canFundControlAgm(buyer)) { showToast('Prezesa podkupuje tylko spółka, w której fundusz ma > 50%.', 'warning'); return null; }
    const last = playerProfile?.ceoPoachQuarter;
    if (Number.isFinite(last) && getWorkforceQuarter() - last < CEO_POACH_COOLDOWN) { showToast(`Limit: jedno podkupienie prezesa na rok (kolejne za ${CEO_POACH_COOLDOWN - (getWorkforceQuarter() - last)} kw.).`, 'warning'); return null; }
    const result = poachCeo(buyer, source, true);
    if (!result.ok) { showToast(result.reason, 'error'); return null; }
    if (playerProfile) playerProfile.ceoPoachQuarter = getWorkforceQuarter();
    showToast(result.success ? `Udało się! ${buyer.name} ma nowego prezesa.` : `Prezes odmówił (szansa była ${formatNumberPl((result.chance * 100), 0)}%).`, result.success ? 'success' : 'warning', 6000);
    return result;
}

function processBotCeoPoaching(companies) {
    for (const buyer of companies) {
        const bot = typeof getMajorityBot === 'function' ? getMajorityBot(buyer) : null;
        if (!bot || !['reckless', 'whale'].includes(bot.personality) || !(Math.random() < 0.025)) continue;
        const candidates = companies.filter(s => s !== buyer && getMainSector(s) === getMainSector(buyer) && s.ceo && !(typeof canFundControlAgm === 'function' && canFundControlAgm(s)));
        const best = candidates.sort((a, b) => (b.ceo.traits?.length || 0) - (a.ceo.traits?.length || 0))[0];
        if (best) poachCeo(buyer, best);
    }
}

// ---------------------------------------------------------------------------------
// S4: związki zawodowe, żądania, strajki
// ---------------------------------------------------------------------------------

function getUnionChance(stock) {
    const wf = stock.workforce;
    const policy = LABOR_POLICIES[wf.policy] || LABOR_POLICIES.standard;
    const strike = stock.ceo?.traits?.some(t => t.id === 'greve_generale') ? 2 : 1; // 0.16.3: Grève générale — silniejsze związki
    return UNION_BASE_CHANCE * Math.max(0.2, (50 - wf.satisfaction) / 10) * policy.union * RIGHTS_UNION_MULT[getRightsLevel()] * (wf.employees >= 200 ? 1 : 0.3) * strike * (getGini() > GINI_RULES.high ? GINI_RULES.strike : 1) * (stock.deputies ? getDeputyFactor(stock, 'union') : 1); // 0.17.3 R3: Kadrowy
}

function processUnionFormation(companies) {
    if (!society.sectorUnions) society.sectorUnions = {};
    for (const stock of companies) {
        if (stock.workforce.union || !(Math.random() < getUnionChance(stock))) continue;
        stock.workforce.union = createUnion('company');
        logSociety(`✊ W ${stock.name} powstaje związek zawodowy (zadowolenie ${formatNumberPl(stock.workforce.satisfaction, 0)}/100).`, 'company');
        if (typeof unlockAcademyEntry === 'function' && (playerPortfolio?.[stock.symbol]?.shares || 0) > 0) unlockAcademyEntry('zwiazek');
    }
    const bySector = {};
    for (const stock of companies) (bySector[getMainSector(stock)] = bySector[getMainSector(stock)] || []).push(stock);
    for (const [sector, list] of Object.entries(bySector)) {
        if (!sector || sector === 'undefined' || society.sectorUnions[sector] || list.length < 2) continue;
        const unions = list.filter(s => s.workforce.union).length;
        const avg = list.reduce((sum, s) => sum + s.workforce.satisfaction, 0) / list.length;
        if ((unions >= 3 || avg < 40) && Math.random() < 0.15) {
            society.sectorUnions[sector] = createUnion('sector');
            logSociety(`✊ Powstaje związek sektorowy w branży ${sector}: żądania i strajki obejmą wszystkie spółki sektora.`, 'state');
        }
    }
}

/** Wielkość żądania płacowego: 3–8% (więcej przy wysokiej inflacji i niskim bezrobociu). */
function getUnionDemandSize() {
    const inflation = Number(macro?.inflation) || INFLATION_TARGET;
    const unemployment = Number(macro?.unemployment) || NATURAL_UNEMPLOYMENT;
    return clampValue(0.03 + (inflation - INFLATION_TARGET) * 0.5 + (NATURAL_UNEMPLOYMENT - unemployment) * 0.5 + getRandomInRange(0, 0.02), 0.03, 0.08);
}

/** Odpowiedź prezesa według cech, polityki i kondycji. */
function getCeoUnionResponse(stock) {
    const wf = stock.workforce;
    const traits = (stock.ceo?.traits || []).map(t => t.id);
    const health = Number(stock.financialHealth) || 0;
    if (wf.policy === 'social' || traits.some(id => SOCIAL_CEO_TRAITS.includes(id))) return 'agree';
    if (wf.strike && wf.strike.quarters >= 2) return Math.random() < 0.6 ? 'agree' : 'negotiate'; // długi strajk: zarząd ustępuje
    if (wf.policy === 'exploit' || traits.some(id => EXPLOIT_CEO_TRAITS.includes(id))) return Math.random() < 0.7 ? 'refuse' : 'negotiate';
    const roll = Math.random();
    if (health > 1) return roll < 0.4 ? 'agree' : roll < 0.9 ? 'negotiate' : 'refuse';
    if (health < -1) return roll < 0.5 ? 'refuse' : 'negotiate';
    return roll < 0.25 ? 'agree' : roll < 0.8 ? 'negotiate' : 'refuse';
}

function startStrike(stock, strength = 1, raise = 0) {
    const wf = stock.workforce;
    const pct = getRandomInRange(0.05, 0.15) * strength;
    const fresh = !wf.strike;
    wf.strike = { pct, quarters: (wf.strike?.quarters || 0) + 1, sector: Boolean(wf.strike?.sector), raise: raise || wf.strike?.raise || getUnionDemandSize(), decidedQuarter: getWorkforceQuarter() };
    wf.satisfaction = clampValue(wf.satisfaction - 10, 0, 100);
    applyPriceEffect(stock.symbol, -getRandomInRange(0.03, 0.08) * strength, 'negative', 'company');
    // Kontrahenci budowlanki naliczają kary.
    if (stock.sector?.includes('Budowlany') && typeof getActiveProjectsForBuilder === 'function' && getActiveProjectsForBuilder(stock).length) {
        const penalty = Math.floor(Math.min(Math.max(0, Number(stock.cash) || 0), (Number(stock.fundamentals?.revenue) || 0) * 0.01)); // floor: zaokrąglenie w górę dawało gotówkę −0,4 PLN
        if (penalty > 0) {
            adjustCompanyCash(stock, -penalty);
            adjustBalanceSheet(stock, { assets: -penalty, retainedEarnings: -penalty });
            recordPayment(stock, 'external:kontrahenci', penalty, 'Kary umowne za opóźnienia (strajk)');
        }
    }
    if (fresh && typeof society === 'object' && society) {
        if (!society.stats) society.stats = { strikes: 0 };
        society.stats.strikes = (society.stats.strikes || 0) + 1;
    }
    if (typeof noteStrikeForGoals === 'function') noteStrikeForGoals(stock);
    if (typeof unlockAcademyEntry === 'function' && (playerPortfolio?.[stock.symbol]?.shares || 0) > 0) unlockAcademyEntry('strajk', `${stock.name}: strajk`);
    return wf.strike;
}

/** Rozstrzyga żądanie lub trwający strajk w spółce: agree | negotiate | refuse. */
function resolveUnionDemand(stock, choice, raise, union) {
    const wf = stock.workforce;
    const ended = Boolean(wf.strike);
    const accept = (share, satisfaction) => {
        wf.wagePremium += raise * share;
        wf.satisfaction = clampValue(wf.satisfaction + satisfaction, 0, 100);
        wf.strike = null;
        if (union && share >= 1 && Math.random() < 0.6) union.agreementUntil = getWorkforceQuarter() + COLLECTIVE_AGREEMENT_QUARTERS;
        return union?.agreementUntil >= getWorkforceQuarter() ? 'agreement' : 'accepted';
    };
    if (choice === 'agree') return accept(1, 10);
    if (choice === 'negotiate') {
        if (Math.random() < 0.5) return accept(0.5, 5);
        startStrike(stock, 0.5, raise);
        return 'strike';
    }
    const strikeChance = clampValue(0.4 + (50 - wf.satisfaction) / 100, 0.4, 0.7);
    if (ended || Math.random() < strikeChance) { startStrike(stock, 1, raise); return 'strike'; }
    wf.satisfaction = clampValue(wf.satisfaction - 5, 0, 100);
    return 'refused';
}

const UNION_OUTCOME_TEXT = { agreement: 'zgoda i układ zbiorowy (spokój na 2 lata)', accepted: 'porozumienie', strike: 'STRAJK', refused: 'odmowa bez strajku' };

function sendUnionDecisionMail(stock, demand, striking) {
    if (typeof addMail !== 'function') return;
    addMail({
        sender: CORPORATION_SENDER,
        subject: striking ? `✊ Strajk w ${stock.name} — decyzja funduszu` : `✊ Związek w ${stock.name} żąda podwyżki ${formatNumberPl((demand.raise * 100), 1)}%`,
        body: `${striking ? 'Strajk trwa i obniża przychody spółki.' : `Związek zawodowy żąda podwyżki płac o ${formatNumberPl((demand.raise * 100), 1)}%.`} Jako większościowy akcjonariusz możesz zdecydować do końca kwartału: zgoda (płace w górę, zadowolenie +10, możliwy układ zbiorowy), negocjacje (połowa podwyżki, 50% szans na porozumienie) albo odmowa (ryzyko strajku). Bez Twojej odpowiedzi zdecyduje prezes według swoich cech — to nie jest kara.`,
        importance: 3, symbol: stock.symbol, action: { type: 'unionDemand', symbol: stock.symbol }
    });
}

/** Odpowiedź gracza na żądanie związku (mail lub zakładka Zatrudnienie). */
function respondUnionDemand(symbol, choice) {
    const stock = stocks.find(s => s.symbol === symbol);
    const pending = stock?.workforce?.pendingDemand;
    if (!pending || !['agree', 'negotiate', 'refuse'].includes(choice)) return false;
    pending.choice = choice;
    showToast(`Decyzja zapisana: ${{ agree: 'zgoda', negotiate: 'negocjacje', refuse: 'odmowa' }[choice]}. Zarząd wykona ją na koniec kwartału.`, 'success');
    return true;
}

function processUnionDemands(companies) {
    const quarter = getWorkforceQuarter();
    // 1. Decyzje zaległe (żądania z poprzedniego kwartału w spółkach gracza).
    for (const stock of companies) {
        const wf = stock.workforce;
        const pending = wf.pendingDemand;
        if (!pending) continue;
        if (pending.quarter >= quarter) continue;
        const choice = pending.choice || getCeoUnionResponse(stock);
        const union = wf.union || getSectorUnion(stock);
        const outcome = resolveUnionDemand(stock, choice, pending.raise, union);
        wf.pendingDemand = null;
        logSociety(`✊ ${stock.name}: ${pending.choice ? 'fundusz' : 'prezes'} wybiera ${{ agree: 'zgodę', negotiate: 'negocjacje', refuse: 'odmowę' }[choice]} — ${UNION_OUTCOME_TEXT[outcome]}.`, 'company');
    }
    // 2. Trwające strajki: kolejny kwartał znów wymaga decyzji.
    for (const stock of companies) {
        const wf = stock.workforce;
        if (!wf.strike || wf.pendingDemand || wf.strike.decidedQuarter === quarter) continue;
        const raise = wf.strike.raise || getUnionDemandSize();
        if (typeof canFundControlAgm === 'function' && canFundControlAgm(stock)) {
            wf.pendingDemand = { raise, quarter, choice: null, strike: true };
            sendUnionDecisionMail(stock, wf.pendingDemand, true);
            continue;
        }
        const outcome = resolveUnionDemand(stock, getCeoUnionResponse(stock), raise, wf.union || getSectorUnion(stock));
        if (outcome !== 'strike') logSociety(`✊ ${stock.name}: koniec strajku (${UNION_OUTCOME_TEXT[outcome]}).`, 'company');
    }
    // 3. Związki zakładowe: żądania co 4 kwartały (poza układem zbiorowym).
    for (const stock of companies) {
        const wf = stock.workforce;
        const union = wf.union;
        if (!union || getSectorUnion(stock) || wf.strike || wf.pendingDemand) continue;
        if (union.agreementUntil >= quarter || union.nextDemand > quarter) continue;
        union.nextDemand = quarter + UNION_DEMAND_EVERY;
        const raise = getUnionDemandSize();
        if (typeof canFundControlAgm === 'function' && canFundControlAgm(stock)) {
            wf.pendingDemand = { raise, quarter, choice: null };
            sendUnionDecisionMail(stock, wf.pendingDemand, false);
            continue;
        }
        const choice = getCeoUnionResponse(stock);
        const outcome = resolveUnionDemand(stock, choice, raise, union);
        logSociety(`✊ ${stock.name}: związek żąda +${formatNumberPl((raise * 100), 1)}% — ${UNION_OUTCOME_TEXT[outcome]}.`, 'company');
    }
    // 4. Związki sektorowe: wspólne żądanie; gdy większość spółek odmawia — strajk całego sektora.
    for (const [sector, union] of Object.entries(society.sectorUnions || {})) {
        if (union.agreementUntil >= quarter || union.nextDemand > quarter) continue;
        const list = companies.filter(s => getMainSector(s) === sector);
        if (!list.length) { delete society.sectorUnions[sector]; continue; }
        union.nextDemand = quarter + UNION_DEMAND_EVERY;
        const raise = getUnionDemandSize();
        const decided = list.filter(s => !(typeof canFundControlAgm === 'function' && canFundControlAgm(s)));
        for (const stock of list.filter(s => !decided.includes(s))) {
            if (stock.workforce.pendingDemand) continue;
            stock.workforce.pendingDemand = { raise, quarter, choice: null, sector };
            sendUnionDecisionMail(stock, stock.workforce.pendingDemand, false);
        }
        const choices = decided.map(stock => [stock, getCeoUnionResponse(stock)]);
        const refusing = choices.filter(([, c]) => c === 'refuse').length;
        const sectorStrike = choices.length && refusing / choices.length >= 0.5 && Math.random() < 0.6;
        for (const [stock, choice] of choices) {
            if (sectorStrike) { startStrike(stock, 1, raise); stock.workforce.strike.sector = true; }
            else resolveUnionDemand(stock, choice === 'refuse' ? 'negotiate' : choice, raise, union);
        }
        if (!sectorStrike && Math.random() < 0.5) union.agreementUntil = quarter + COLLECTIVE_AGREEMENT_QUARTERS;
        logSociety(sectorStrike
            ? `✊ STRAJK w całym sektorze ${sector}: związek sektorowy żądał +${formatNumberPl((raise * 100), 1)}%, większość zarządów odmówiła.`
            : `✊ Związek sektorowy (${sector}) wywalczył podwyżki${union.agreementUntil >= quarter ? ' i układ zbiorowy' : ''}.`, 'state');
    }
}

/** Ciemna strefa: „rozbicie związku” u „przyjaciół”. 30% wykrycia → strajk generalny w sektorze i afera. */
function mafiaBustUnion(symbol) {
    if (typeof requireMafiaContact === 'function' && !requireMafiaContact()) return false;
    const stock = stocks.find(s => s.symbol === symbol);
    if (!stock?.workforce?.union) { showToast('W tej spółce nie ma związku zakładowego.', 'warning'); return false; }
    const cost = typeof getSabotageCost === 'function' ? getSabotageCost(stock) : 5000;
    if (playerCash < cost) { showToast(`Usługa kosztuje ${formatZl(cost, 0)} z funduszu.`, 'error'); return false; }
    playerCash -= cost;
    recordPayment('player-fund', 'external:szara-strefa', cost, 'Doradztwo kadrowe');
    stock.workforce.union = null;
    stock.workforce.pendingDemand = null;
    if (typeof mafiaTrace === 'function') mafiaTrace(30, 3, 15, cost);
    if (Math.random() < UNION_BUST_DETECTION) {
        const sector = getMainSector(stock);
        for (const other of getWorkforceCompanies().filter(s => getMainSector(s) === sector)) { startStrike(other, 1); other.workforce.strike.sector = true; }
        if (playerFund) playerFund.trust = Math.max(0, playerFund.trust - 10);
        if (playerProfile) playerProfile.cv.push({ type: 'compliance', text: `Afera: fundusz zlecił rozbicie związku w ${stock.name}.` });
        if (typeof getRecord === 'function') getRecord('player').suspicion += 20;
        logEvent(`📰 AFERA: wyszło na jaw, że fundusz ${playerProfile?.fundName || ''} zlecił „rozbicie” związku w ${stock.name}. Strajk generalny w sektorze ${sector}!`, 'review');
        return 'detected';
    }
    logSociety(`🕶️ Związek zawodowy w ${stock.name} „sam się rozwiązał”.`, 'company');
    return true;
}

// ---------------------------------------------------------------------------------
// GŁÓWNA PĘTLA KWARTAŁU (main.js, po makro, przed raportami)
// ---------------------------------------------------------------------------------

function processWorkforceQuarter() {
    if (typeof society !== 'object' || !society) return;
    ensureSocietyState();
    const companies = stocks.filter(hasWorkforce);
    companies.forEach(ensureWorkforce);
    for (const stock of companies) {
        updateWorkforcePolicy(stock);
        updateWorkforceEmployees(stock);
        updateWorkforceSatisfaction(stock);
        recordGreySavings(stock);
        runLaborInspection(stock);
    }
    processWorkforceMoves(companies);
    processBotCeoPoaching(companies);
    processUnionFormation(companies);
    processUnionDemands(companies);
    for (const stock of companies) stock.workforce.lastLaborIndex = getLaborCostIndex(stock);
    publishSocietyReport(companies);
}

/** S6: jeden zbiorczy mail na kwartał — „Raport z rynku pracy i kraju” (zamiast osobnych wiadomości). */
function publishSocietyReport(companies = getWorkforceCompanies()) {
    if (typeof addMail !== 'function' || !mailbox || typeof society !== 'object' || !society) return null;
    const pct = (v, d = 1) => `${formatNumberPl(v * 100, d)}%`;
    const striking = companies.filter(s => s.workforce.strike);
    const held = companies.filter(s => (playerPortfolio?.[s.symbol]?.shares || 0) > 0);
    const heldNotes = held.filter(s => s.workforce.strike || s.workforce.satisfaction < 40 || getGreyShare(s) > 0.05 || s.workforce.pendingDemand)
        .slice(0, 4).map(s => `${s.name}: ${s.workforce.strike ? 'strajk' : s.workforce.pendingDemand ? 'żądanie związku' : getGreyShare(s) > 0.05 ? 'szara strefa' : `zadowolenie ${formatNumberPl(s.workforce.satisfaction, 0)}`}`);
    const growth = Number(society.lastGrowth) || 0;
    const lines = [
        `Populacja ${formatPopulation(society.population)} (${growth >= 0 ? '+' : ''}${pct(growth, 2)} w kwartale, migracja ${(society.migration.lastPeople || 0) >= 0 ? '+' : ''}${formatInt(Math.round(society.migration.lastPeople || 0))}), bezrobocie ${pct(macro.unemployment)}, indeks popytu ${formatNumberPl(society.demandIndex, 3)}.`,
        `Płace realne: pracownicy ${formatNumberPl(society.wages.workers, 3)}, specjaliści ${formatNumberPl(society.wages.specialists, 3)} (niedobór ${formatNumberPl(society.shortage, 2)}), edukacja ${formatNumberPl(society.education, 0)}/100.`,
        `Strajki: ${striking.length ? striking.slice(0, 4).map(s => s.name).join(', ') : 'brak'}; związki zakładowe w ${companies.filter(s => s.workforce.union).length} spółkach${Object.keys(society.sectorUnions || {}).length ? `, sektorowe: ${Object.keys(society.sectorUnions).join(', ')}` : ''}.`,
        society.pendingLaw ? `Zapowiedź ustawy: ${SOCIAL_LAWS[society.pendingLaw.law].name} → ${describeLawLevel(society.pendingLaw.law, society.pendingLaw.to)}.` : '',
        society.budget.hasBalance !== undefined ? `Budżet: saldo ${formatZl(society.budget.balance || 0, 0)}${society.budget.deficitQuarters ? ` (deficyt od ${society.budget.deficitQuarters} kw.)` : ''}.` : '',
        heldNotes.length ? `Twoje spółki: ${heldNotes.join('; ')}.` : '',
        ...society.report.slice(-5).map(item => `• ${item}`)
    ].filter(Boolean);
    society.lastReportQuarter = society.quarter;
    return addMail({ sender: 'OBSER', subject: `👥 Raport z rynku pracy i kraju — kwartał ${society.quarter}`, body: lines.join('  '), importance: 2 });
}

/** Średnie zadowolenie ważone zatrudnieniem (atrakcyjność kraju, KPI). */
function getAverageSatisfaction(list = getWorkforceCompanies()) {
    let sum = 0, weight = 0;
    for (const stock of list) {
        if (!stock.workforce) continue;
        sum += stock.workforce.satisfaction * stock.workforce.employees;
        weight += stock.workforce.employees;
    }
    return weight > 0 ? sum / weight : 60;
}

/** Ryzyko strajku dla skanera: niskie / średnie / wysokie. */
function getStrikeRisk(stock) {
    const wf = stock?.workforce;
    if (!wf) return null;
    if (wf.strike) return 'trwa';
    const union = wf.union || getSectorUnion(stock);
    if (!union) return wf.satisfaction < 35 ? 'średnie' : 'niskie';
    if (union.agreementUntil >= getWorkforceQuarter()) return 'niskie';
    return wf.satisfaction < 45 || wf.policy === 'exploit' ? 'wysokie' : 'średnie';
}

function getGreyShare(stock) {
    const structure = stock?.workforce ? getWorkforceStructure(stock) : null;
    return structure ? structure.grey || 0 : 0;
}

/** Księgowy poz. 1: koszt pracy jako osobny słupek (struktura przychodów ostatniego kwartału). */
function renderLaborCostBar(stock, history) {
    const last = [...history].reverse().find(q => Number.isFinite(q.labor) && q.revenue > 0);
    if (!last) return '';
    const labor = Math.max(0, last.labor / last.revenue), ebitda = Math.max(0, last.ebitda / last.revenue);
    const other = Math.max(0, 1 - labor - ebitda);
    const seg = (value, cls) => `<span class="${cls}" style="width:${Math.min(100, value * 100).toFixed(1)}%"></span>`;
    return `<div class="labor-bar" role="img" aria-label="Struktura przychodów">${seg(labor, 'labor')}${seg(other, 'other')}${seg(ebitda, 'ebitda')}</div>
        <p class="text-xs">🟨 koszt pracy ${formatNumberPl((labor * 100), 1)}% · ⬜ pozostałe koszty ${formatNumberPl((other * 100), 1)}% · 🟩 EBITDA ${formatNumberPl((ebitda * 100), 1)}% przychodów (ostatni kwartał)</p>`;
}

// #################################################################################
// ## subsectors.js — mechaniki własne podsektorów (0.14 T2)
// #################################################################################
//
// Biotechnologia: badania kliniczne (faza I → II → III, wynik binarny losowany dopiero w chwili ogłoszenia).
// Mechaniki binarne omijają tarcze PR i cechy prezesa (applyPriceEffect) — inaczej „ochroniona” porażka dawałaby
// darmowy zysk. Wyniki trafiają do dziennika (poczta zbiorcza) i jako znacznik na wykres.

const CLINICAL_PHASES = {
    1: { name: 'I', chance: 0.60 },
    2: { name: 'II', chance: 0.45 },
    3: { name: 'III', chance: 0.60 }
};
const CLINICAL_DURATION = [3, 6];          // kwartały na fazę
const CLINICAL_START_CHANCE = 0.35;        // szansa na kwartał, że biotech bez programu zaczyna nowy
const CLINICAL_COOLDOWN = [2, 4];          // przerwa po zakończeniu programu (porażka albo rejestracja leku)
const CLINICAL_SUCCESS_JUMP = [0.40, 0.80];
const CLINICAL_FAILURE_DROP = [0.40, 0.70];
const CLINICAL_APPROVAL_GROWTH = 0.004;    // zarejestrowany lek: +0,4 pp wzrostu przychodów na kwartał (trwale)
const DRUG_NAMES = ['Neurovax', 'Cardiolin', 'Hemastat', 'Oncoprim', 'Vitaflex', 'Immunor', 'Glicozen', 'Respira', 'Dermalix', 'Osteon'];

function getSubsectorQuarter() {
    return typeof macro === 'object' && macro ? Number(macro.quarter) || 0 : 0;
}

function noteSubsectorStat(key) {
    if (typeof society !== 'object' || !society) return;
    if (!society.stats) society.stats = {};
    society.stats[key] = (society.stats[key] || 0) + 1;
}

/** Skok kursu z mechaniki binarnej: bez tarcz i cech prezesa (żadna strona wyniku nie jest „chroniona”). */
function applyBinaryPriceJump(stock, pct, icon, label) {
    stock.price = Math.max(0.01, stock.price * (1 + pct));
    if (!Number.isFinite(stock.baseVolatilityFactor)) stock.baseVolatilityFactor = stock.volatilityFactor;
    stock.volatilityFactor = Math.min(stock.baseVolatilityFactor * 2, stock.volatilityFactor * 1.05);
    if (typeof addChartEvent === 'function') addChartEvent(stock, icon, label);
}

function isPlayerHolding(stock) {
    return typeof playerPortfolio !== 'undefined' && (playerPortfolio[stock.symbol]?.shares || 0) > 0;
}

/** Nowy program: faza I, termin ogłoszenia wyniku za 3–6 kw. Wynik NIE jest losowany z góry. */
function startClinicalTrial(stock, quarter = getSubsectorQuarter()) {
    stock.clinicalTrial = { phase: 1, drug: getRandomElement(DRUG_NAMES), startedQuarter: quarter, dueQuarter: quarter + getRandomIntInRange(...CLINICAL_DURATION) };
    logEvent(`🧪 ${stock.name} rozpoczyna badania kliniczne leku ${stock.clinicalTrial.drug} (faza I). Wynik za kilka kwartałów — ryzyko binarne.`, 'company');
    if (typeof addChartEvent === 'function') addChartEvent(stock, '🧪', `Start badań: ${stock.clinicalTrial.drug} (faza I)`);
    return stock.clinicalTrial;
}

/** Ogłoszenie wyniku fazy: losowanie w tej chwili (roll do testów). Zwraca { success, phase, change }. */
function resolveClinicalPhase(stock, roll = Math.random(), quarter = getSubsectorQuarter()) {
    const trial = stock.clinicalTrial;
    if (!trial) return null;
    const def = CLINICAL_PHASES[trial.phase];
    const success = roll < def.chance;
    const share = Math.max(0.2, getSubsectorMechanicShare(stock, 'clinical')); // biotech jako segment poboczny — słabszy efekt
    const change = (success ? getRandomInRange(...CLINICAL_SUCCESS_JUMP) : -getRandomInRange(...CLINICAL_FAILURE_DROP)) * share;
    const phase = trial.phase;
    applyBinaryPriceJump(stock, change, success ? '💊' : '☠️', `Faza ${def.name} ${trial.drug}: ${success ? 'sukces' : 'porażka'} (${formatNumberPl((change * 100), 0)}%)`);
    noteSubsectorStat('clinicalResults');
    if (success && phase < 3) {
        trial.phase++;
        trial.dueQuarter = quarter + getRandomIntInRange(...CLINICAL_DURATION);
        logEvent(`💊 ${stock.name}: lek ${trial.drug} przechodzi fazę ${def.name} badań klinicznych — kurs ${formatNumberPl((change * 100), 0)}%. Następna faza: ${CLINICAL_PHASES[trial.phase].name}.`, 'company');
    } else {
        if (success) {
            stock.growthAdj = (Number(stock.growthAdj) || 0) + CLINICAL_APPROVAL_GROWTH * share;
            stock.financialHealth = Math.min(5, (Number(stock.financialHealth) || 0) + 1);
            stock.approvedDrugs = (Number(stock.approvedDrugs) || 0) + 1;
            logEvent(`🏅 ${stock.name}: lek ${trial.drug} zarejestrowany po fazie III — kurs ${formatNumberPl((change * 100), 0)}%, trwale wyższy wzrost przychodów.`, 'company');
        } else {
            stock.financialHealth = Math.max(-5, (Number(stock.financialHealth) || 0) - 0.5);
            logEvent(`☠️ ${stock.name}: lek ${trial.drug} nie przechodzi fazy ${def.name} badań klinicznych — kurs ${formatNumberPl((change * 100), 0)}%. Program zamknięty.`, 'company');
        }
        stock.clinicalTrial = null;
        stock.clinicalCooldownUntil = quarter + getRandomIntInRange(...CLINICAL_COOLDOWN);
    }
    if (isPlayerHolding(stock) && typeof unlockAcademyEntry === 'function') unlockAcademyEntry('ryzykoBinarne', `${stock.name}: faza ${def.name}`);
    return { success, phase, change };
}

/** Co kwartał: biotechy zaczynają programy i ogłaszają wyniki faz w terminie. */
function processClinicalTrials(quarter = getSubsectorQuarter()) {
    for (const stock of stocks) {
        if (stock.assetType || stock.isBankrupt || getSubsectorMechanicShare(stock, 'clinical') <= 0) continue;
        if (!stock.clinicalTrial) {
            if ((Number(stock.clinicalCooldownUntil) || 0) > quarter) continue;
            if (Math.random() < CLINICAL_START_CHANCE) startClinicalTrial(stock, quarter);
            continue;
        }
        if (stock.clinicalTrial.dueQuarter <= quarter) resolveClinicalPhase(stock, Math.random(), quarter);
    }
}

// Energetyka jądrowa: budowa bloku 8–16 kw. → zgoda Urzędu Energii i Ekologii (ryzyko opóźnienia) → stabilny przychód. 0.17.2: kilka bloków, każdy z mocą w miksie.
// Kontrakty z państwem zależą od partii rządzącej (0.13): Blok Państwowy i Ludowcy płacą więcej, Koalicja Rynkowa mniej.
const NUCLEAR_START_CHANCE = 0.04;          // na kwartał, gdy spółka jądrowa nie buduje i ma gotówkę
const NUCLEAR_BUILD_QUARTERS = [8, 16];
const NUCLEAR_COST_REVENUE_QUARTERS = 2;   // koszt bloku ≈ 2 kwartały przychodów (rozłożony na budowę)
const NUCLEAR_REGULATOR_DELAY_CHANCE = 0.35;
const NUCLEAR_REGULATOR_DELAY = [2, 4];
const NUCLEAR_MAX_DELAYS = 2;
const NUCLEAR_REVENUE_BOOST = 0.15;        // działający blok: przychody +15% (trwale)
const NUCLEAR_STATE_CONTRACT = 0.02;       // kontrakt z państwem: 2% przychodów kwartału × (dotacje partii − 1) / 0,5
// Decyzja 12: państwowy program jądrowy — spółka państwowa buduje bez własnej gotówki (Skarb Państwa finansuje raty),
// a szansa startu zależy od partii rządzącej (mnożnik dotacji: Blok Państwowy 1,5, Ludowcy 1,3, Koalicja Rynkowa 0,7).
const NUCLEAR_STATE_START_CHANCE = 0.035;
// 0.18.2 G4: blok w 3 etapach — badania (2–4 kw., 5% kosztu) → konsorcjum do 3 firm (partnerzy z Energii i Budowlanego, po 15–25%) → budowa i uruchomienie.
const NUCLEAR_RESEARCH_QUARTERS = [2, 4], NUCLEAR_RESEARCH_COST = 0.05, NUCLEAR_PARTNER_SHARE = [0.15, 0.25], NUCLEAR_MAX_MEMBERS = 3;

/** Szansa startu budowy w kwartale: spółka państwowa — według partii (bez warunku gotówki), prywatna — 4% przy gotówce. */
function getNuclearStartChance(stock) {
    if (!stock.isStateOwned) {
        const cost = (Number(stock.fundamentals?.revenue) || 0) * NUCLEAR_COST_REVENUE_QUARTERS;
        return (Number(stock.cash) || 0) >= cost * 0.3 ? NUCLEAR_START_CHANCE : 0;
    }
    const subsidies = Number(typeof getRulingParty === 'function' ? getRulingParty()?.subsidies : 1) || 1;
    return NUCLEAR_STATE_START_CHANCE * Math.max(0.3, (subsidies - 0.5) / 0.5);
}

function startNuclearBlock(stock, quarter = getSubsectorQuarter()) {
    const revenue = Math.max(1000, Number(stock.fundamentals?.revenue) || 1000);
    const quarters = getRandomIntInRange(...NUCLEAR_BUILD_QUARTERS);
    stock.nuclearBlock = { stage: 'research', researchDue: quarter + getRandomIntInRange(...NUCLEAR_RESEARCH_QUARTERS), members: [{ symbol: stock.symbol, share: 1 }], startedQuarter: quarter, dueQuarter: quarter + quarters, cost: Math.round(revenue * NUCLEAR_COST_REVENUE_QUARTERS), spent: 0, quarters, delays: 0, stateFunded: Boolean(stock.isStateOwned) };
    noteSubsectorStat('nuclearBlocks');
    const research = Math.round(stock.nuclearBlock.cost * NUCLEAR_RESEARCH_COST);
    ensureCompanyCash(stock, research, 'Kredyt na badania bloku jądrowego'); adjustCompanyCash(stock, -research); stock.nuclearBlock.spent += research; // badania lokalizacji i projektu
    logEvent(`☢️ ${stock.name} zaczyna badania pod blok jądrowy (etap 1 z 3; potem konsorcjum i budowa ok. ${quarters} kw., koszt ${formatZl(stock.nuclearBlock.cost, 0)}).`, 'company');
    if (typeof addChartEvent === 'function') addChartEvent(stock, '☢️', 'Badania pod blok jądrowy');
    return stock.nuclearBlock;
}

/** 0.18.2 G4: koniec badań → konsorcjum (do 2 partnerów z Energii lub Budowlanego z gotówką na swoją część) → budowa. */
function formNuclearConsortium(stock, quarter = getSubsectorQuarter()) {
    const block = stock.nuclearBlock;
    const pool = stocks.filter(s => s !== stock && !s.assetType && !s.isBankrupt && ['Energia', 'Budowlany'].includes(getMainSector(s)) && (Number(s.cash) || 0) > block.cost * 0.15).sort((a, b) => (b.cash || 0) - (a.cash || 0));
    block.members = [{ symbol: stock.symbol, share: 1 }];
    for (const partner of pool.slice(0, NUCLEAR_MAX_MEMBERS - 1)) { if (Math.random() < 0.5) continue; const share = Math.round(getRandomInRange(...NUCLEAR_PARTNER_SHARE) * 100) / 100; block.members[0].share -= share; block.members.push({ symbol: partner.symbol, share }); }
    block.stage = 'construction'; block.dueQuarter = quarter + block.quarters;
    const names = block.members.slice(1).map(m => stocks.find(s => s.symbol === m.symbol)?.name).filter(Boolean);
    logEvent(`☢️ ${stock.name}: konsorcjum bloku jądrowego (etap 2 z 3)${names.length ? ` z udziałem: ${names.join(', ')}` : ' bez partnerów'}; budowa ok. ${block.quarters} kw.`, 'company');
    return block.members;
}
/** Partnerzy konsorcjum (bez lidera) jako spółki z udziałem. */
function getNuclearPartners(block) { return (block?.members || []).slice(1).map(m => ({ stock: stocks.find(s => s.symbol === m.symbol && !s.isBankrupt), share: m.share })).filter(m => m.stock); }

/** Kwartał budowy: koszt z gotówki (gotówka → majątek trwały, kapitał bez zmian; brak gotówki = kredyt ratunkowy). */
function payNuclearInstallment(stock) {
    const block = stock.nuclearBlock;
    let installment = Math.min(block.cost - block.spent, Math.ceil(block.cost / block.quarters));
    if (!(installment > 0)) return 0;
    for (const { stock: partner, share } of getNuclearPartners(block)) { // 0.18.2 G4: część raty płaci partner konsorcjum
        const part = Math.round(installment * share);
        ensureCompanyCash(partner, part, 'Kredyt na udział w bloku jądrowym'); adjustCompanyCash(partner, -part); // aktywa bez zmian: gotówka zamienia się w budowę w toku
        if (typeof coverNegativeCash === 'function') coverNegativeCash(partner);
        block.spent += part; installment -= part;
    }
    // Decyzja 12: rata spółki państwowej ze Skarbu Państwa (dokapitalizowanie: aktywa i kapitał rosną, gotówka spółki bez zmian).
    if (block.stateFunded && typeof governmentTreasury !== 'undefined' && governmentTreasury >= installment) {
        governmentTreasury -= installment;
        adjustBalanceSheet(stock, { assets: installment });
        if (stock.balanceSheet) stock.balanceSheet.shareCapital = (Number(stock.balanceSheet.shareCapital) || 0) + installment; // dokapitalizowanie przez Skarb Państwa
        block.spent += installment;
        block.stateSpent = (block.stateSpent || 0) + installment;
        if (typeof recordPayment === 'function') recordPayment('external:skarb-panstwa', 'external:budowa_bloku', installment, `Budowa bloku jądrowego ${stock.symbol} (Skarb Państwa)`);
        return installment;
    }
    ensureCompanyCash(stock, installment, 'Kredyt na ratę budowy bloku jądrowego'); // 0.14.2 P10: kredyt przed ratą
    adjustCompanyCash(stock, -installment); // aktywa bez zmian: gotówka zamienia się w budowę w toku
    block.spent += installment;
    if (typeof recordPayment === 'function') recordPayment(stock, 'external:budowa_bloku', installment, 'Budowa bloku jądrowego');
    if (typeof coverNegativeCash === 'function') coverNegativeCash(stock);
    return installment;
}

/** Zgoda urzędu po budowie: delayRoll < 35% → opóźnienie 2–4 kw. (najwyżej 2 razy), inaczej blok rusza. */
function reviewNuclearBlock(stock, delayRoll = Math.random(), quarter = getSubsectorQuarter()) {
    const block = stock.nuclearBlock;
    if (block.delays < NUCLEAR_MAX_DELAYS && delayRoll < NUCLEAR_REGULATOR_DELAY_CHANCE) {
        const delay = getRandomIntInRange(...NUCLEAR_REGULATOR_DELAY);
        block.stage = 'approval';
        block.delays++;
        block.dueQuarter = quarter + delay;
        applyPriceEffect(stock.symbol, -0.05, 'negative', 'company');
        logEvent(`⏳ Urząd Energii i Ekologii wstrzymuje uruchomienie bloku jądrowego ${stock.name} — opóźnienie o ${delay} kw.`, 'company');
        if (typeof addChartEvent === 'function') addChartEvent(stock, '⏳', `Urząd: opóźnienie bloku o ${delay} kw.`);
        return 'delayed';
    }
    block.stage = 'operating';
    block.operatingSince = quarter;
    stock.nuclearUnits = (Number(stock.nuclearUnits) || 0) + 1; // 0.17.2: kolejne bloki dają mniej przychodu, ale tyle samo mocy
    const boost = typeof NUCLEAR_BLOCK_BOOSTS !== 'undefined' ? NUCLEAR_BLOCK_BOOSTS[Math.min(stock.nuclearUnits, NUCLEAR_BLOCK_BOOSTS.length) - 1] : NUCLEAR_REVENUE_BOOST;
    if (stock.fundamentals) stock.fundamentals.revenue *= 1 + boost;
    if (typeof addNuclearPower === 'function' && typeof society === 'object' && society) addNuclearPower(stock);
    if (!Number.isFinite(stock.baseVolatilityFactor)) stock.baseVolatilityFactor = stock.volatilityFactor;
    stock.baseVolatilityFactor *= 0.9; // stabilny przychód
    stock.volatilityFactor = Math.min(stock.volatilityFactor, stock.baseVolatilityFactor * 2);
    noteSubsectorStat('nuclearBlocksDone');
    applyPriceEffect(stock.symbol, 0.08, 'positive', 'company');
    logEvent(`⚡ Blok jądrowy ${stock.name} rusza po ${quarter - block.startedQuarter} kw. — stabilny przychód (+${Math.round(boost * 100)}%) i kontrakty z państwem.`, 'company');
    if (typeof addChartEvent === 'function') addChartEvent(stock, '⚡', 'Blok jądrowy uruchomiony');
    if (isPlayerHolding(stock) && typeof unlockAcademyEntry === 'function') unlockAcademyEntry('dlugiHoryzont', `${stock.name}: blok jądrowy`);
    return 'operating';
}

/** Kontrakt z państwem dla działającego bloku: zależy od dotacji partii rządzącej (Skarb Państwa płaci). */
function payNuclearStateContract(stock) {
    const party = typeof getRulingParty === 'function' ? getRulingParty() : null;
    const partyFactor = Math.max(0, ((Number(party?.subsidies) || 1) - 1) / 0.5);
    const factor = typeof getNuclearContractFactor === 'function' ? getNuclearContractFactor(partyFactor) : partyFactor; // 0.17.2: także ustawy
    const amount = Math.round((Number(stock.fundamentals?.revenue) || 0) * NUCLEAR_STATE_CONTRACT * factor);
    if (!(amount > 0) || typeof governmentTreasury === 'undefined' || governmentTreasury < amount) return 0;
    governmentTreasury -= amount;
    let own = amount;
    for (const { stock: partner, share } of getNuclearPartners(stock.nuclearBlock)) { const part = Math.round(amount * share); own -= part; adjustCompanyCash(partner, part); adjustBalanceSheet(partner, { assets: part, retainedEarnings: part }); if (typeof recordPayment === 'function') recordPayment('external:skarb-panstwa', partner, part, 'Kontrakt z państwem (udział w bloku jądrowym)'); } // 0.18.2 G4
    adjustCompanyCash(stock, own);
    adjustBalanceSheet(stock, { assets: own, retainedEarnings: own });
    if (typeof recordPayment === 'function') recordPayment('external:skarb-panstwa', stock, own, 'Kontrakt z państwem (blok jądrowy)');
    return amount;
}

function processNuclearBlocks(quarter = getSubsectorQuarter()) {
    for (const stock of stocks) {
        if (stock.assetType || stock.isBankrupt || getSubsectorMechanicShare(stock, 'nuclear') <= 0) continue;
        const block = stock.nuclearBlock;
        if (!block) {
            if (Math.random() < getNuclearStartChance(stock)) startNuclearBlock(stock, quarter);
            continue;
        }
        if (block.stage === 'research') {
            if ((block.researchDue ?? quarter) <= quarter) formNuclearConsortium(stock, quarter); // 0.18.2 G4: etap 1 → 2
        } else if (block.stage === 'construction') {
            payNuclearInstallment(stock);
            if (block.dueQuarter <= quarter) reviewNuclearBlock(stock, Math.random(), quarter);
        } else if (block.stage === 'approval') {
            if (block.dueQuarter <= quarter) reviewNuclearBlock(stock, Math.random(), quarter);
        } else if (block.stage === 'operating') {
            payNuclearStateContract(stock);
            // 0.17.2: kolejny blok wymaga działającego poprzedniego
            if ((Number(stock.nuclearUnits) || 1) < ENERGY_STATE_RULES.nuclearMaxBlocks && Math.random() < getNuclearStartChance(stock) * ENERGY_STATE_RULES.nuclearNextChance) startNuclearBlock(stock, quarter);
            continue;
        }
        if ((Number(stock.nuclearUnits) || 0) > 0) payNuclearStateContract(stock); // działające bloki przy budowie kolejnego
    }
}

// Fintech: licencja KNF — 10% szans na kontrolę w roku. Słaba kondycja (< 0): kara (5% gotówki) albo zakaz nowych
// klientów (wzrost przychodów 0 przez 2 kw.); dobra kondycja: kontrola bez uwag (kurs +2%).
const KNF_CHECK_ANNUAL = 0.10;
const KNF_CHECK_QUARTERLY = 1 - Math.pow(1 - KNF_CHECK_ANNUAL, 1 / 4);
const KNF_WEAK_HEALTH = 0;
const KNF_FINE_CASH_SHARE = 0.05;
const KNF_BAN_QUARTERS = 2;

/** Zakaz nowych klientów po kontroli KNF: wzrost przychodów najwyżej 0 (computeQuarterResults). */
function isKnfGrowthBlocked(stock, quarter = getSubsectorQuarter()) {
    return (Number(stock?.knfBanUntil) || -1) > quarter;
}

/** Kontrola KNF: sanctionRoll < 0,5 → kara, inaczej zakaz nowych klientów (tylko przy słabej kondycji). */
function runKnfInspection(stock, sanctionRoll = Math.random(), quarter = getSubsectorQuarter()) {
    noteSubsectorStat('knfChecks');
    stock.lastKnfCheck = quarter;
    let outcome;
    if ((Number(stock.financialHealth) || 0) >= KNF_WEAK_HEALTH) {
        outcome = 'clean';
        applyPriceEffect(stock.symbol, 0.02, 'positive', 'company');
        logEvent(`🏛️ KNF kontroluje ${stock.name} (fintech) — bez zastrzeżeń, licencja potwierdzona.`, 'company');
    } else if (sanctionRoll < 0.5) {
        outcome = 'fine';
        const fine = Math.round(Math.max(0, Number(stock.cash) || 0) * KNF_FINE_CASH_SHARE);
        if (fine > 0) {
            adjustCompanyCash(stock, -fine);
            adjustBalanceSheet(stock, { assets: -fine, retainedEarnings: -fine });
            if (typeof governmentTreasury !== 'undefined') governmentTreasury += fine;
            if (typeof recordPayment === 'function') recordPayment(stock, 'external:skarb-panstwa', fine, 'Kara KNF');
        }
        applyPriceEffect(stock.symbol, -0.06, 'negative', 'company');
        logEvent(`⚖️ KNF nakłada na ${stock.name} karę ${formatZl(fine, 0)} za uchybienia w licencji fintech.`, 'company');
    } else {
        outcome = 'ban';
        stock.knfBanUntil = quarter + KNF_BAN_QUARTERS;
        applyPriceEffect(stock.symbol, -0.10, 'negative', 'company');
        logEvent(`🚫 KNF zakazuje ${stock.name} przyjmowania nowych klientów na ${KNF_BAN_QUARTERS} kw. — wzrost przychodów wstrzymany.`, 'company');
    }
    if (typeof addChartEvent === 'function') addChartEvent(stock, outcome === 'clean' ? '🏛️' : outcome === 'fine' ? '⚖️' : '🚫', `Kontrola KNF: ${outcome === 'clean' ? 'bez uwag' : outcome === 'fine' ? 'kara' : 'zakaz nowych klientów'}`);
    if (isPlayerHolding(stock) && typeof unlockAcademyEntry === 'function') unlockAcademyEntry('regulacja', `${stock.name}: kontrola KNF`);
    return outcome;
}

function processKnfChecks(quarter = getSubsectorQuarter()) {
    for (const stock of stocks) {
        if (stock.assetType || stock.isBankrupt || getSubsectorMechanicShare(stock, 'knf') <= 0) continue;
        if (Math.random() < KNF_CHECK_QUARTERLY) runKnfInspection(stock, Math.random(), quarter);
    }
}

/** Co kwartał (pętla kwartalna): mechaniki własne podsektorów. */
function processSubsectorMechanicsQuarterly() {
    processClinicalTrials();
    processNuclearBlocks();
    processKnfChecks();
}

// #################################################################################
// ## strategy.js — rozszerzanie, specjalizacja i zmiana profilu (0.14 T3)
// #################################################################################
//
// Decyzje podejmuje prezes (cechy, kondycja, cykle). Większościowiec może je zatwierdzić, zablokować albo zlecić,
// ale nie musi. Udziały segmentów zmieniają się stopniowo (bez skoków), a wynik rozszerzenia losowany jest dopiero
// po zakończeniu budowy.

// Branże powiązane (synergia +1 pp marży, rozszerzenie 80% zamiast 55%, brak dyskonta konglomeratu).
const RELATED_SECTOR_PAIRS = [
    ['Technologia', 'Gaming'], ['Chemia', 'Przemysł'], ['Energia', 'Przemysł'], ['Budowlany', 'Nieruchomości'],
    ['Medycyna', 'Badania'], ['Technologia', 'Badania'], ['Technologia', 'Media'], ['Bankowość', 'Finanse'],
    ['Żywność', 'Dobra konsumpcyjne'], ['Turystyka', 'Transport i logistyka'], ['Przemysł', 'Obronność'],
    ['Technologia', 'Obronność'], ['Przemysł', 'Transport i logistyka'], ['Media', 'Dobra konsumpcyjne'],
    ['Usługi', 'Technologia'], ['Chemia', 'Medycyna'], ['Energia', 'Chemia'], ['Przemysł', 'Budowlany']
];
const EXPANSION_MIN_HEALTH = 2;
const EXPANSION_MIN_CASH = 0.15;          // × roczne przychody
const EXPANSION_COST = [0.10, 0.20];      // × roczne przychody
const EXPANSION_QUARTERS = [4, 8];
const EXPANSION_SUCCESS = { related: 0.85, unrelated: 0.65 }; // decyzja 15: więcej spółek z ≥ 2 segmentami (było 22%)
const EXPANSION_START_SHARE = 0.10;
const EXPANSION_TARGET_SHARE = [0.20, 0.40];
const EXPANSION_STEP = [0.02, 0.05];       // pp na kwartał
const EXPANSION_WRITE_OFF = [0.5, 1.0];
const EXPANSION_FAIL_DROP = [0.05, 0.10];
const EXPANSION_BASE_CHANCE = 0.065;       // na kwartał, prezes spółki spełniającej warunki (decyzja 15: 5,5% → 6,5%)
const SYNERGY_MARGIN = 0.01;

function areSectorsRelated(a, b) {
    return a !== b && RELATED_SECTOR_PAIRS.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

function getStrategyQuarter() {
    return typeof macro === 'object' && macro ? Number(macro.quarter) || 0 : 0;
}

function getAnnualRevenue(stock) {
    const f = stock?.fundamentals;
    return Math.max(0, Number(f?.revenueTtm) || (Number(f?.revenue) || 0) * 4);
}

function ensureStrategy(stock) {
    if (!stock.strategy || typeof stock.strategy !== 'object') stock.strategy = { process: null, growth: null, pivot: null };
    return stock.strategy;
}

/** Spółka, która może prowadzić strategię segmentów (bez banków, operatorów, córek i instrumentów). */
function isStrategyCompany(stock) {
    return Boolean(stock && !stock.assetType && !stock.isBankrupt && !stock.isBankStock && !stock.marketOperator && !stock.isSubsidiaryOf
        && stock.fundamentals && isValidSegmentList(stock.segments));
}

function noteStrategyStat(key) {
    if (typeof noteSubsectorStat === 'function') noteSubsectorStat(key);
}

/** Udziały segmentów po zmianie: przeliczenie listy sektorów (sektor główny pierwszy). */
function refreshSectorsFromSegments(stock) {
    const total = stock.segments.reduce((sum, seg) => sum + seg.share, 0);
    stock.segments.forEach(seg => { seg.share = seg.share / total; });
    stock.sector = getSectorsFromSegments(stock.segments);
}

/** Nowy segment z małym udziałem — pozostałe oddają proporcjonalnie. */
function addStockSegment(stock, sector, share = EXPANSION_START_SHARE, subsector = null) {
    stock.segments.forEach(seg => { seg.share *= 1 - share; });
    stock.segments.push({ sector, subsector, share });
    refreshSectorsFromSegments(stock);
    return stock.segments[stock.segments.length - 1];
}

/** Przesuwa udział (stopniowo) z pozostałych segmentów do wskazanego; zwraca faktycznie przesunięte pp. */
function shiftSegmentShare(stock, sector, delta) {
    const target = stock.segments.find(seg => seg.sector === sector);
    if (!target || !(delta > 0)) return 0;
    const others = stock.segments.filter(seg => seg !== target);
    const pool = others.reduce((sum, seg) => sum + seg.share, 0);
    const moved = Math.min(delta, Math.max(0, pool - 0.05 * others.length)); // każdy pozostały segment zachowuje ≥ 5%
    if (!(moved > 0)) return 0;
    others.forEach(seg => { seg.share -= moved * seg.share / pool; });
    target.share += moved;
    refreshSectorsFromSegments(stock);
    return moved;
}

// 0.15.4 P6: limit różnorodności — segmenty spółki mogą należeć do najwyżej 2 niepowiązanych klastrów sektorów
// (klaster = sektory połączone parami RELATED_SECTOR_PAIRS). Konglomerat Technologia + Nieruchomości + Gaming (3 klastry) jest niemożliwy.
const MAX_UNRELATED_CLUSTERS = 2;

/** Liczba niepowiązanych klastrów w liście sektorów (połączone składowe grafu powiązań). */
function countSectorClusters(sectors) {
    const list = [...new Set(sectors)];
    const parent = new Map(list.map(sector => [sector, sector]));
    const find = sector => { while (parent.get(sector) !== sector) sector = parent.get(sector); return sector; };
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) if (areSectorsRelated(list[i], list[j])) parent.set(find(list[i]), find(list[j]));
    return new Set(list.map(find)).size;
}

/** Czy dodanie sektora do segmentów spółki przekroczyłoby limit różnorodności. */
function wouldExceedDiversity(stock, sector) {
    return countSectorClusters([...stock.segments.map(seg => seg.sector), sector]) > MAX_UNRELATED_CLUSTERS;
}

function canStartExpansion(stock) {
    const strategy = stock.strategy;
    return isStrategyCompany(stock) && !(strategy?.process) && !(strategy?.pivot) && stock.segments.length < MAX_SEGMENTS
        && (Number(stock.financialHealth) || 0) >= EXPANSION_MIN_HEALTH && (Number(stock.cash) || 0) >= getAnnualRevenue(stock) * EXPANSION_MIN_CASH
        && getAnnualRevenue(stock) > 0;
}

/** Sektor docelowy rozszerzenia: najczęściej powiązany z głównym (jeśli jest wolny), inaczej dowolny inny. */
function pickExpansionSector(stock) {
    const have = new Set(stock.segments.map(seg => seg.sector));
    const main = getMainSector(stock);
    const free = SECTOR_NAMES.filter(name => !have.has(name) && name !== 'Bankowość' && !wouldExceedDiversity(stock, name));
    const related = free.filter(name => have.size && [...have].some(sector => areSectorsRelated(sector, name)));
    if (related.length && Math.random() < 0.8) return getRandomElement(related);
    return free.length ? getRandomElement(free) : null;
}

function startExpansion(stock, sector, quarter = getStrategyQuarter(), by = 'ceo') {
    if (!sector || stock.segments.some(seg => seg.sector === sector) || wouldExceedDiversity(stock, sector)) return null;
    const cost = Math.round(getAnnualRevenue(stock) * getRandomInRange(...EXPANSION_COST));
    payStrategyCost(stock, cost, 'external:rozszerzenie', `Rozszerzenie o segment ${sector}`); // gotówka → budowa nowego segmentu (aktywa bez zmian do rozliczenia)
    const related = stock.segments.some(seg => areSectorsRelated(seg.sector, sector));
    ensureStrategy(stock).process = { type: 'expand', sector, related, cost, by, startQuarter: quarter, dueQuarter: quarter + getRandomIntInRange(...EXPANSION_QUARTERS) };
    noteStrategyStat('expansions');
    logEvent(`🧩 ${stock.name} rozszerza działalność o segment ${sector}${related ? ' (branża powiązana)' : ''} — budowa ${stock.strategy.process.dueQuarter - quarter} kw., koszt ${formatZl(cost, 0)}.`, 'company');
    if (typeof addChartEvent === 'function') addChartEvent(stock, '🧩', `Start rozszerzenia: ${sector}`);
    return stock.strategy.process;
}

/** Rozliczenie rozszerzenia po budowie: roll losowany teraz (80% powiązane, 55% niepowiązane). */
function resolveExpansion(stock, roll = Math.random(), quarter = getStrategyQuarter()) {
    const process = stock.strategy?.process;
    if (!process || process.type !== 'expand') return null;
    stock.strategy.process = null;
    const chance = process.related ? EXPANSION_SUCCESS.related : EXPANSION_SUCCESS.unrelated;
    if (roll < chance && stock.segments.length < MAX_SEGMENTS && !stock.segments.some(seg => seg.sector === process.sector) && !wouldExceedDiversity(stock, process.sector)) {
        addStockSegment(stock, process.sector, EXPANSION_START_SHARE);
        stock.strategy.growth = { sector: process.sector, target: getRandomInRange(...EXPANSION_TARGET_SHARE), step: getRandomInRange(...EXPANSION_STEP) };
        noteStrategyStat('expansionsDone');
        logEvent(`✅ ${stock.name}: nowy segment ${process.sector} rusza (10% przychodów, docelowo ${formatNumberPl((stock.strategy.growth.target * 100), 0)}%).`, 'company');
        if (typeof addChartEvent === 'function') addChartEvent(stock, '✅', `Nowy segment: ${process.sector}`);
        return 'success';
    }
    const writeOff = Math.round(process.cost * getRandomInRange(...EXPANSION_WRITE_OFF));
    adjustBalanceSheet(stock, { assets: -writeOff, retainedEarnings: -writeOff });
    applyBinaryPriceJump(stock, -getRandomInRange(...EXPANSION_FAIL_DROP), '❌', `Nieudane rozszerzenie: ${process.sector}`);
    noteStrategyStat('expansionsFailed');
    logEvent(`❌ ${stock.name}: rozszerzenie o segment ${process.sector} nie wyszło — odpis ${formatZl(writeOff, 0)}, kurs w dół.`, 'company');
    return 'failure';
}

/** Co kwartał: nowy segment rośnie o 2–5 pp do celu 20–40%. */
function growNewSegment(stock) {
    const growth = stock.strategy?.growth;
    if (!growth) return;
    const seg = stock.segments.find(s => s.sector === growth.sector);
    if (!seg || seg.share >= growth.target - 1e-9) { stock.strategy.growth = null; return; }
    shiftSegmentShare(stock, growth.sector, Math.min(growth.step, growth.target - seg.share));
}

/** Synergia: +1 pp marży, gdy spółka ma segmenty z branż powiązanych. */
function getSynergyMarginAdj(stock) {
    const segments = getStockSegments(stock);
    for (let i = 0; i < segments.length; i++) for (let j = i + 1; j < segments.length; j++) if (areSectorsRelated(segments[i].sector, segments[j].sector)) return SYNERGY_MARGIN;
    return 0;
}

/** Dodatek do marży ze strategii (computeQuarterResults). */
function getStrategyMarginAdj(stock) {
    return getSynergyMarginAdj(stock) + getFocusMarginAdj(stock) + getNicheMarginAdj(stock) + getPivotMarginAdj(stock) + getCooperationMarginAdj(stock); // T5: kooperacje
}

/** Szansa prezesa na rozszerzenie: cechy i koniunktura. */
function getCeoExpansionChance(stock) {
    const traits = (stock.ceo?.traits || []).map(t => t.id);
    let chance = EXPANSION_BASE_CHANCE;
    if (traits.includes('wizjoner')) chance *= 2;
    if (traits.includes('ryzykant')) chance *= 1.5;
    if (traits.includes('stoik') || traits.includes('ksiegowy')) chance *= 0.5;
    const phase = typeof economyCycle === 'object' ? economyCycle?.phase : null;
    if (phase === 'recession') chance *= 0.4; else if (phase === 'expansion' || phase === 'overheating') chance *= 1.2;
    return chance;
}

/** Co kwartał (pętla kwartalna): procesy strategii spółek. */
function processStrategyQuarterly(quarter = getStrategyQuarter()) {
    for (const stock of stocks) {
        if (!isStrategyCompany(stock)) continue;
        const strategy = stock.strategy;
        if (strategy?.growth) growNewSegment(stock);
        if (stock.segments.some(seg => seg.niche)) processNicheEvents(stock, quarter);
        if (strategy?.pivot) { advancePivot(stock, null, quarter); continue; }
        const process = strategy?.process;
        if (process) {
            if (process.dueQuarter <= quarter) {
                if (process.type === 'expand') resolveExpansion(stock, Math.random(), quarter);
                else if (process.type === 'subsector') resolveSubsectorEntry(stock);
                else if (process.type === 'niche') resolveNiche(stock, quarter);
            }
            continue;
        }
        if (strategy?.pendingProposal) { resolveStrategyProposal(stock, quarter); continue; } // T3.6: decyzja większościowca
        // Prezes proponuje (cechy, kondycja, cykle); większościowiec może zatwierdzić, zablokować albo zlecić sam.
        let proposal = null;
        if (canPivot(stock) && Math.random() < getCeoPivotChance(stock)) proposal = { type: 'pivot', target: pickPivotSector(stock) };
        else if (canStartExpansion(stock) && Math.random() < getCeoExpansionChance(stock)) proposal = { type: 'expand', target: pickExpansionSector(stock) };
        else if (canEnterSubsector(stock) && Math.random() < SUBSECTOR_ENTRY_CHANCE) proposal = { type: 'subsector', target: null };
        else if (canChooseNiche(stock) && !getNicheCandidate(stock).niche && Math.random() < NICHE_CHANCE) proposal = { type: 'niche', target: null }; // prezes nie przełącza nisz
        if (proposal && (proposal.type === 'subsector' || proposal.type === 'niche' || proposal.target)) {
            const ceoDecides = !(typeof canFundControlAgm === 'function' && canFundControlAgm(stock)); // decyzję większościowca gracza zostawia T3.6
            if (ceoDecides && typeof planCompanyMove === 'function' && planCompanyMove(stock, 'strategy', { proposal })) continue; // 0.17.3 R2
            proposeStrategy(stock, proposal, quarter);
        }
    }
}

// --- T3.2: wejście w podsektor i premia „skupienia” ---
const SUBSECTOR_ENTRY_COST = [0.05, 0.10];      // × roczne przychody
const SUBSECTOR_ENTRY_QUARTERS = [2, 4];
const SUBSECTOR_ENTRY_CHANCE = 0.015;           // na kwartał, prezes
const FOCUS_SHARE = 0.70;
const FOCUS_MARGIN = 0.015;

/** Segment, który może wejść w podsektor (sektor ma podsektory, segment jeszcze nie; bez typów banków). */
function getSubsectorEntryCandidate(stock) {
    const options = [...stock.segments].sort((a, b) => b.share - a.share)
        .filter(seg => !seg.subsector && Object.keys(SECTORS[seg.sector]?.subsectors || {}).some(name => !name.startsWith('Bank ')));
    return options[0] || null;
}

function canEnterSubsector(stock) {
    return isStrategyCompany(stock) && !stock.strategy?.process && !stock.strategy?.pivot && Boolean(getSubsectorEntryCandidate(stock))
        && (Number(stock.financialHealth) || 0) >= 1 && (Number(stock.cash) || 0) >= getAnnualRevenue(stock) * SUBSECTOR_ENTRY_COST[1] && getAnnualRevenue(stock) > 0;
}

function startSubsectorEntry(stock, subsector = null, quarter = getStrategyQuarter(), by = 'ceo') {
    const seg = getSubsectorEntryCandidate(stock);
    if (!seg) return null;
    const options = Object.entries(SECTORS[seg.sector].subsectors).filter(([name]) => !name.startsWith('Bank '));
    const chosen = subsector && options.some(([name]) => name === subsector) ? subsector : getRandomElement(options)[0];
    const cost = Math.round(getAnnualRevenue(stock) * getRandomInRange(...SUBSECTOR_ENTRY_COST));
    payStrategyCost(stock, cost, 'external:podsektor', `Wejście w podsektor ${chosen}`);
    adjustBalanceSheet(stock, { assets: -cost, retainedEarnings: -cost }); // koszt okresu (kompetencje, licencje)
    ensureStrategy(stock).process = { type: 'subsector', sector: seg.sector, subsector: chosen, cost, by, startQuarter: quarter, dueQuarter: quarter + getRandomIntInRange(...SUBSECTOR_ENTRY_QUARTERS) };
    logEvent(`🎯 ${stock.name} wchodzi w podsektor ${chosen} (${seg.sector}) — ${stock.strategy.process.dueQuarter - quarter} kw., koszt ${formatZl(cost, 0)}.`, 'company');
    return stock.strategy.process;
}

function resolveSubsectorEntry(stock) {
    const process = stock.strategy?.process;
    if (!process || process.type !== 'subsector') return null;
    stock.strategy.process = null;
    const seg = stock.segments.find(s => s.sector === process.sector);
    if (!seg || seg.subsector) return null;
    seg.subsector = process.subsector;
    noteStrategyStat('subsectorEntries');
    logEvent(`🎯 ${stock.name}: segment ${process.sector} działa teraz w podsektorze ${process.subsector}.`, 'company');
    if (typeof addChartEvent === 'function') addChartEvent(stock, '🎯', `Podsektor: ${process.subsector}`);
    return process.subsector;
}

/** Premia „skupienia”: segment z podsektorem (start T2 albo wejście w T3) z udziałem ≥ 70% — marża +1,5 pp. */
function getFocusMarginAdj(stock, quarter = getStrategyQuarter()) {
    if ((Number(stock.strategy?.focusResetUntil) || -1) > quarter) return 0; // zmiana specjalizacji zeruje premię na 2 kw.
    return getStockSegments(stock).some(seg => seg.subsector && seg.share >= FOCUS_SHARE - 1e-9) ? FOCUS_MARGIN : 0;
}

// --- T3.3: specjalizacja-nisza (decyzja 6: etykieta segmentu bez profilu wyceny, z jednym modyfikatorem albo typem zdarzeń) ---
// Rejestr nisz: SECTORS[sektor].niches (core.js) — 0.15 dopisze np. Motoryzacja → Premium.
const NICHE_COST = [0.03, 0.05];               // × roczne przychody
const NICHE_QUARTERS = 2;
const NICHE_CHANCE = 0.02;                     // na kwartał, prezes
const NICHE_LOCK_QUARTERS = 4;                 // blokada kolejnej zmiany (także dla większościowca)
const NICHE_FOCUS_RESET = 2;                   // zmiana specjalizacji zeruje premię skupienia na 2 kw.
const SEASON_EVENT_CHANCE = 0.10;              // TV / Rozrywka: „hit albo klapa sezonu” na kwartał
const SEASON_PRICE = [0.10, 0.20];
const SEASON_REVENUE = 0.08;
const PATENT_EXPIRY_CHANCE = 0.03;             // Farmaceutyki: wygaśnięcie patentu na kwartał
const PATENT_EXPIRY_QUARTERS = 8;

function getNicheDef(sector, niche) {
    return (niche && SECTORS[sector]?.niches?.[niche]) || null;
}

/** Segment z sektorem, który ma nisze; preferowany segment główny. */
function getNicheCandidate(stock) {
    return [...stock.segments].sort((a, b) => b.share - a.share).find(seg => Object.keys(SECTORS[seg.sector]?.niches || {}).length) || null;
}

function isNicheLocked(stock, quarter = getStrategyQuarter()) {
    return (Number(stock.strategy?.nicheLockUntil) || -1) > quarter;
}

function canChooseNiche(stock) {
    return isStrategyCompany(stock) && !stock.strategy?.process && !stock.strategy?.pivot && Boolean(getNicheCandidate(stock)) && !isNicheLocked(stock)
        && (Number(stock.cash) || 0) >= getAnnualRevenue(stock) * NICHE_COST[1] && getAnnualRevenue(stock) > 0;
}

function startNiche(stock, niche = null, quarter = getStrategyQuarter(), by = 'ceo') {
    const seg = getNicheCandidate(stock);
    if (!seg || isNicheLocked(stock, quarter)) return null;
    const options = Object.keys(SECTORS[seg.sector].niches).filter(name => name !== seg.niche);
    if (!options.length) return null;
    const chosen = niche && options.includes(niche) ? niche : getRandomElement(options);
    const cost = Math.round(getAnnualRevenue(stock) * getRandomInRange(...NICHE_COST));
    payStrategyCost(stock, cost, 'external:specjalizacja', `Specjalizacja ${chosen}`);
    adjustBalanceSheet(stock, { assets: -cost, retainedEarnings: -cost });
    const strategy = ensureStrategy(stock);
    strategy.process = { type: 'niche', sector: seg.sector, niche: chosen, change: Boolean(seg.niche), cost, by, startQuarter: quarter, dueQuarter: quarter + NICHE_QUARTERS };
    strategy.nicheLockUntil = quarter + NICHE_LOCK_QUARTERS;
    logEvent(`🏷️ ${stock.name} ${seg.niche ? `zmienia specjalizację z ${seg.niche} na` : 'specjalizuje się:'} ${chosen} (${seg.sector}).`, 'company');
    return strategy.process;
}

function resolveNiche(stock, quarter = getStrategyQuarter()) {
    const process = stock.strategy?.process;
    if (!process || process.type !== 'niche') return null;
    stock.strategy.process = null;
    const seg = stock.segments.find(s => s.sector === process.sector);
    if (!seg) return null;
    seg.niche = process.niche;
    if (process.change) stock.strategy.focusResetUntil = quarter + NICHE_FOCUS_RESET;
    stock.strategy.patentExpiredUntil = -1;
    noteStrategyStat('niches');
    if (typeof addChartEvent === 'function') addChartEvent(stock, '🏷️', `Specjalizacja: ${process.niche}`);
    return seg.niche;
}

/** Marża z nisz: Farmaceutyki +2 pp × udział (chyba że patent wygasł). */
function getNicheMarginAdj(stock, quarter = getStrategyQuarter()) {
    let adj = 0;
    for (const seg of getStockSegments(stock)) {
        const def = getNicheDef(seg.sector, seg.niche);
        if (def?.margin && !((Number(stock.strategy?.patentExpiredUntil) || -1) > quarter)) adj += def.margin * seg.share;
    }
    return adj;
}

/** Wzrost z nisz: Wywiad i obronność rośnie z wydatkami na obronność (siła policji jak bonus zbrojeniówki). */
function getNicheGrowthAdj(stock) {
    let adj = 0;
    for (const seg of getStockSegments(stock)) {
        const def = getNicheDef(seg.sector, seg.niche);
        if (def?.defenseGrowth && typeof getInstitutionEffectiveness === 'function' && typeof oversight === 'object' && oversight?.police) adj += getInstitutionEffectiveness(oversight.police) * 0.004 * seg.share;
    }
    return adj;
}

/** Jednorazowy mnożnik przychodów kwartału z sezonu (TV/Rozrywka) — zużywany przy raporcie. */
function consumeNicheRevenueFactor(stock) {
    const factor = Number(stock.strategy?.seasonFactor) || 1;
    if (stock.strategy?.seasonFactor) stock.strategy.seasonFactor = null;
    return factor;
}

/** Zdarzenia nisz co kwartał: sezon (hit albo klapa), wygaśnięcie patentu. */
function processNicheEvents(stock, quarter = getStrategyQuarter()) {
    for (const seg of stock.segments) {
        const def = getNicheDef(seg.sector, seg.niche);
        if (!def) continue;
        if (def.event === 'season' && Math.random() < SEASON_EVENT_CHANCE) {
            const hit = Math.random() < 0.5; // wynik sezonu losowany w chwili premiery
            const change = (hit ? 1 : -1) * getRandomInRange(...SEASON_PRICE) * seg.share;
            applyBinaryPriceJump(stock, change, hit ? '🎬' : '🍅', `${seg.niche}: ${hit ? 'hit' : 'klapa'} sezonu`);
            ensureStrategy(stock).seasonFactor = 1 + (hit ? 1 : -1) * SEASON_REVENUE * seg.share;
            noteStrategyStat('seasonEvents');
            logEvent(`${hit ? '🎬' : '🍅'} ${stock.name} (${seg.niche}): ${hit ? 'hit sezonu — oglądalność bije rekordy' : 'klapa sezonu — widzowie przełączają kanał'}.`, 'company');
        }
        if (def.patent && !((Number(stock.strategy?.patentExpiredUntil) || -1) > quarter) && Math.random() < PATENT_EXPIRY_CHANCE) {
            ensureStrategy(stock).patentExpiredUntil = quarter + PATENT_EXPIRY_QUARTERS;
            applyBinaryPriceJump(stock, -0.08 * seg.share, '📜', 'Wygasł patent');
            noteStrategyStat('patentExpiries');
            logEvent(`📜 ${stock.name}: wygasa patent na kluczowy lek — konkurencja generyków, premia marży znika na ${PATENT_EXPIRY_QUARTERS} kw.`, 'company');
        }
    }
}

// --- T3.4: zmiana profilu (pivot) ---
const PIVOT_SHIFT = [0.20, 0.40];              // segment główny traci 20–40 pp (stopniowo przez 4 kw.)
const PIVOT_QUARTERS = 4;
const PIVOT_MARGIN = -0.03;
const PIVOT_VOLATILITY = 1.3;
const PIVOT_FAIL_CHANCE = 0.30;
const PIVOT_COST = 0.10;                       // × roczne przychody
const PIVOT_BASE_CHANCE = 0.0025;              // na kwartał; ×3 przy słabej kondycji albo spadku w cyklu sektora

function canPivot(stock) {
    return isStrategyCompany(stock) && !stock.strategy?.process && !stock.strategy?.pivot && getAnnualRevenue(stock) > 0;
}

function getCeoPivotChance(stock) {
    const cycle = typeof macro === 'object' ? macro?.sectorCycles?.[getMainSector(stock)] : null;
    const weak = (Number(stock.financialHealth) || 0) <= -1 || ['decline', 'trough'].includes(cycle?.phase);
    return PIVOT_BASE_CHANCE * (weak ? 3 : 1);
}

/** Sektor docelowy pivotu: inny niż główny; połowa przypadków — powiązany. */
function pickPivotSector(stock) {
    const main = getMainSector(stock);
    const have = new Set(stock.segments.map(seg => seg.sector));
    const pool = stock.segments.length >= MAX_SEGMENTS ? [...have].filter(name => name !== main) : SECTOR_NAMES.filter(name => name !== main && name !== 'Bankowość' && (have.has(name) || !wouldExceedDiversity(stock, name)));
    if (!pool.length) return null;
    const related = pool.filter(name => areSectorsRelated(main, name));
    return related.length && Math.random() < 0.5 ? getRandomElement(related) : getRandomElement(pool);
}

function startPivot(stock, toSector = null, quarter = getStrategyQuarter(), by = 'ceo') {
    const from = getMainSector(stock);
    const to = toSector && toSector !== from ? toSector : pickPivotSector(stock);
    if (!to || to === from || (!stock.segments.some(seg => seg.sector === to) && (stock.segments.length >= MAX_SEGMENTS || wouldExceedDiversity(stock, to)))) return null;
    const cost = Math.round(getAnnualRevenue(stock) * PIVOT_COST);
    payStrategyCost(stock, cost, 'external:pivot', `Zmiana profilu na ${to}`);
    adjustBalanceSheet(stock, { assets: -cost, retainedEarnings: -cost });
    const created = !stock.segments.some(seg => seg.sector === to);
    if (created) addStockSegment(stock, to, 0.05);
    const total = getRandomInRange(...PIVOT_SHIFT);
    ensureStrategy(stock).pivot = { from, to, created, total, perQuarter: total / PIVOT_QUARTERS, moved: 0, startQuarter: quarter, until: quarter + PIVOT_QUARTERS, cost, by };
    stock.strategy.growth = null;
    noteStrategyStat('pivots');
    logEvent(`🔄 ${stock.name} zmienia profil: z ${from} w stronę ${to} (−${formatNumberPl((total * 100), 0)} pp segmentu głównego przez ${PIVOT_QUARTERS} kw.). Przejściowo niższa marża i większa zmienność.`, 'company');
    if (typeof addChartEvent === 'function') addChartEvent(stock, '🔄', `Pivot: ${from} → ${to}`);
    return stock.strategy.pivot;
}

/** Kwartał pivotu: stopniowe przesunięcie udziału; na końcu 30% szans, że „nie wyszło” (segment znika, koszty zostają). */
function advancePivot(stock, failRoll = null, quarter = getStrategyQuarter()) {
    const pivot = stock.strategy?.pivot;
    if (!pivot) return null;
    if (pivot.moved < pivot.total - 1e-9) {
        const fromSeg = stock.segments.find(seg => seg.sector === pivot.from), toSeg = stock.segments.find(seg => seg.sector === pivot.to);
        const step = Math.min(pivot.perQuarter, pivot.total - pivot.moved, Math.max(0, (fromSeg?.share || 0) - 0.05));
        if (fromSeg && toSeg && step > 0) { fromSeg.share -= step; toSeg.share += step; pivot.moved += step; refreshSectorsFromSegments(stock); }
    }
    if (quarter < pivot.until) return 'running';
    stock.strategy.pivot = null;
    const roll = failRoll ?? Math.random();
    if (roll < PIVOT_FAIL_CHANCE) {
        const toSeg = stock.segments.find(seg => seg.sector === pivot.to);
        if (toSeg && stock.segments.length > 1) {
            stock.segments = stock.segments.filter(seg => seg !== toSeg);
            refreshSectorsFromSegments(stock);
        }
        noteStrategyStat('pivotFails');
        applyBinaryPriceJump(stock, -0.08, '💥', `Pivot nieudany: ${pivot.to}`);
        logEvent(`💥 ${stock.name}: zmiana profilu na ${pivot.to} nie wyszła — segment zamknięty, koszty zostają.`, 'company');
        return 'failed';
    }
    logEvent(`🔄 ${stock.name}: zmiana profilu zakończona — nowy segment główny ${getMainSector(stock)}.`, 'company');
    return 'done';
}

function getPivotMarginAdj(stock) {
    return stock.strategy?.pivot ? PIVOT_MARGIN : 0;
}

/** Zmienność kursu w trakcie pivotu (updateStockPrices). */
function getStrategyVolatilityFactor(stock) {
    return stock?.strategy?.pivot ? PIVOT_VOLATILITY : 1;
}

// --- T3.5: dyskonto konglomeratu (przez cel wyceny fairValue, nie skokiem kursu) ---
const CONGLOMERATE_DISCOUNT_STEP = 0.04;
const CONGLOMERATE_DISCOUNT_MAX = 0.10;

/** −4% wyceny docelowej za każdy segment niepowiązany z głównym (ponad pierwszy), najwyżej −10%. */
function getConglomerateDiscount(stock) {
    const segments = [...getStockSegments(stock)].sort((a, b) => b.share - a.share);
    if (segments.length < 2) return 0;
    const main = segments[0].sector;
    const unrelated = segments.slice(1).filter(seg => !areSectorsRelated(main, seg.sector)).length;
    return Math.min(CONGLOMERATE_DISCOUNT_MAX, unrelated * CONGLOMERATE_DISCOUNT_STEP);
}

// --- T3.6: kto decyduje (decyzja 1) — prezes proponuje; większościowiec może zatwierdzić, zablokować albo zlecić ---
const STRATEGY_BOT_BLOCK_CHANCE = 0.2;
const STRATEGY_LABELS = { expand: 'rozszerzenie o segment', subsector: 'wejście w podsektor', niche: 'specjalizację', pivot: 'zmianę profilu' };

function describeStrategyProposal(proposal) {
    return `${STRATEGY_LABELS[proposal.type] || proposal.type}${proposal.target ? ` (${proposal.target})` : ''}`;
}

/** Wykonuje decyzję strategii (warunki sprawdzane w chwili wykonania). Zwraca proces albo null. */
function executeStrategy(stock, proposal, quarter = getStrategyQuarter(), by = 'ceo') {
    switch (proposal.type) {
        case 'expand': return canStartExpansion(stock) ? startExpansion(stock, proposal.target || pickExpansionSector(stock), quarter, by) : null;
        case 'subsector': return canEnterSubsector(stock) ? startSubsectorEntry(stock, proposal.target || null, quarter, by) : null;
        case 'niche': return canChooseNiche(stock) ? startNiche(stock, proposal.target || null, quarter, by) : null;
        case 'pivot': return canPivot(stock) ? startPivot(stock, proposal.target || null, quarter, by) : null;
        default: return null;
    }
}

function sendStrategyDecisionMail(stock, proposal) {
    if (typeof addMail !== 'function') return;
    addMail({
        sender: CORPORATION_SENDER,
        subject: `🧭 ${stock.name}: prezes proponuje ${describeStrategyProposal(proposal)}`,
        body: `Prezes spółki, którą kontrolujesz, proponuje ${describeStrategyProposal(proposal)}. Możesz zatwierdzić albo zablokować decyzję do końca kwartału. Bez Twojej odpowiedzi zarząd wykona plan prezesa — to nie jest kara.`,
        importance: 3, symbol: stock.symbol, action: { type: 'strategyDecision', symbol: stock.symbol }
    });
}

/** Propozycja prezesa: gracz-większościowiec dostaje przypięty mail; bot-większościowiec czasem blokuje; inaczej start. */
function proposeStrategy(stock, proposal, quarter = getStrategyQuarter()) {
    if (typeof canFundControlAgm === 'function' && canFundControlAgm(stock)) {
        ensureStrategy(stock).pendingProposal = { ...proposal, quarter, choice: null };
        sendStrategyDecisionMail(stock, proposal);
        return 'pending';
    }
    const bot = typeof getMajorityBot === 'function' ? getMajorityBot(stock) : null;
    if (bot && Math.random() < STRATEGY_BOT_BLOCK_CHANCE) {
        logEvent(`🚫 ${bot.name} jako większościowy akcjonariusz blokuje w ${stock.name} ${describeStrategyProposal(proposal)}.`, 'company');
        return 'blocked';
    }
    return executeStrategy(stock, proposal, quarter, 'ceo') ? 'started' : 'invalid';
}

/** Kwartał po propozycji: blokada albo wykonanie (zatwierdzenie lub brak odpowiedzi = decyzja prezesa). */
function resolveStrategyProposal(stock, quarter = getStrategyQuarter()) {
    const pending = stock.strategy?.pendingProposal;
    if (!pending || quarter <= pending.quarter) return null;
    stock.strategy.pendingProposal = null;
    if (pending.choice === 'block') {
        logEvent(`🚫 Fundusz blokuje w ${stock.name} ${describeStrategyProposal(pending)}.`, 'review');
        return 'blocked';
    }
    return executeStrategy(stock, pending, quarter, pending.choice === 'approve' ? 'owner' : 'ceo') ? 'started' : 'invalid';
}

/** Odpowiedź gracza na mail (zatwierdź / zablokuj); można zmienić do końca kwartału. */
function respondStrategyProposal(symbol, choice) {
    const stock = stocks.find(s => s.symbol === symbol);
    const pending = stock?.strategy?.pendingProposal;
    if (!pending || !['approve', 'block'].includes(choice)) return false;
    pending.choice = choice;
    if (typeof showToast === 'function') showToast(choice === 'approve' ? 'Zatwierdzono plan prezesa — ruszy na koniec kwartału.' : 'Plan prezesa zablokowany.', 'success');
    return true;
}

/** Zlecenie większościowca (karta spółki): od razu, jeśli spełnione warunki (nisza: blokada 4 kw.). */
function orderStrategy(symbol, type, target = null) {
    const stock = stocks.find(s => s.symbol === symbol);
    if (!stock || !(typeof canFundControlAgm === 'function' && canFundControlAgm(stock))) {
        if (typeof showToast === 'function') showToast('Strategię zleca tylko większościowy akcjonariusz (> 50%).', 'warning');
        return null;
    }
    if (type === 'niche' && isNicheLocked(stock)) {
        if (typeof showToast === 'function') showToast(`Specjalizację można zmienić za ${stock.strategy.nicheLockUntil - getStrategyQuarter()} kw.`, 'warning');
        return null;
    }
    const result = executeStrategy(stock, { type, target: target || null }, getStrategyQuarter(), 'owner');
    if (typeof showToast === 'function') showToast(result ? `Zlecono: ${describeStrategyProposal({ type, target })}.` : 'Warunki niespełnione (kondycja, gotówka, liczba segmentów albo trwający proces).', result ? 'success' : 'warning');
    if (result && typeof renderCompanyCard === 'function') renderCompanyCard();
    return result;
}

// =================================================================================
// 0.14 T4: WYDZIELENIE SPÓŁKI CÓRKI (SPIN-OFF) I CARVE-OUT
// =================================================================================
// Przebieg: plotka (kwartał przed, Analityk poz. 3, wiarygodność 60%) → zapowiedź (kurs +3–8%) → walne po 1 kw.
// (uchwała „spinoff” w istniejącym systemie walnych) → wydzielenie: dywidenda rzeczowa dla KAŻDEGO posiadacza akcji matki.
// Carve-out (25%, a ponad limitem spółek zawsze): matka zachowuje 51–80% akcji córki, córka jest zależna.

const SPINOFF_MIN_SHARE = 0.30;
const SPINOFF_QUARTER_CHANCE = 0.0525;    // prezes, na kwartał, dla spełniających warunki (decyzja 13: 4% → 5,25%)
const SPINOFF_BOT_ORDER_CHANCE = 0.10;    // bot-większościowiec zleca od razu
const SPINOFF_FAKE_RUMOR_CHANCE = SPINOFF_QUARTER_CHANCE * 0.4 / 0.6; // 60% plotek jest prawdziwych
const SPINOFF_ANNOUNCE_JUMP = [0.03, 0.08];
const SPINOFF_CARVE_CHANCE = 0.25;
const SPINOFF_CARVE_KEEP = [0.51, 0.80];
const SPINOFF_DOMESTIC_LIMIT = 130; // 0.18.4 A4 (było 110)      // 0.15.4 P5: pełny spin-off tylko poniżej 110 spółek krajowych (było 115), powyżej tylko carve-out (córka)
const SPINOFF_LOG_LIMIT = 20;
const SPINOFF_PLAYER_BLOCK_QUARTERS = 4;
let spinoffLog = [];                       // { parent, child, quarter, carve, keep, valueBefore, gigBefore, ratio2q, gig2q }

function getGigValue() {
    return typeof marketIndexes !== 'undefined' ? Number(marketIndexes.find(i => i.id === 'GIG')?.value) || 0 : 0;
}

function getSpinoffQuarter() {
    return typeof macro === 'object' && macro ? macro.quarter : 0;
}

/** Segment do wydzielenia: nie główny, ≥ 30%, niepowiązany z głównym albo z innym podsektorem. */
function getSpinoffCandidateSegment(stock) {
    const segments = [...getStockSegments(stock)].sort((a, b) => b.share - a.share);
    if (segments.length < 2) return null;
    const main = segments[0];
    return segments.slice(1).find(seg => seg.share >= SPINOFF_MIN_SHARE - 1e-9
        && (!areSectorsRelated(main.sector, seg.sector) || (seg.subsector && seg.subsector !== main.subsector))) || null;
}

function isTopCapQuartile(stock) {
    const caps = stocks.filter(s => !s.assetType && !s.isBankrupt).map(getMarketCapValue).sort((a, b) => b - a);
    return caps.length > 0 && getMarketCapValue(stock) >= caps[Math.max(0, Math.floor(caps.length * 0.25) - 1)];
}

function canAnnounceSpinoff(stock) {
    return isStrategyCompany(stock) && !stock.spinoff && !stock.strategy?.process && !stock.strategy?.pivot && !stock.mergerProcess
        && (Number(stock.financialHealth) || 0) >= 1 && ((exchanges[stock.exchange]?.level || 0) >= (exchanges.GOLD?.level ?? 3) || isTopCapQuartile(stock))
        && Boolean(getSpinoffCandidateSegment(stock));
}

function isPlayerSpinoffMajority(stock) {
    return typeof canFundControlAgm === 'function' && canFundControlAgm(stock);
}

/** Plotka o wydzieleniu: widoczna tylko z Analitykiem poz. 3 (pasek newsów). */
function noteSpinoffRumor(stock, sector, real) {
    stock.spinoffRumor = { quarter: getSpinoffQuarter(), sector, real };
    if (typeof getAnalystLevel === 'function' && getAnalystLevel() >= 3 && typeof pushNews === 'function') {
        pushNews(`🗞️ Plotka (wiarygodność ok. 60%): ${stock.name} może wydzielić działalność ${sector} do osobnej spółki.`, stock.symbol);
    }
}

/** Zapowiedź: kurs +3–8% (dyskonto konglomeratu znika od razu — bez darmowego zysku po ogłoszeniu); walne za 1 kw. */
function announceSpinoff(stock, by = 'ceo') {
    const seg = getSpinoffCandidateSegment(stock);
    if (!seg || stock.spinoff) return null;
    const quarter = getSpinoffQuarter();
    const valueBefore = getMarketCapValue(stock);
    stock.spinoff = { stage: 'announced', sector: seg.sector, subsector: seg.subsector || null, by, announcedQuarter: quarter, valueBefore, gigBefore: getGigValue() };
    stock.spinoffRumor = null;
    const jump = getRandomInRange(...SPINOFF_ANNOUNCE_JUMP) * (1 + (typeof gaussianRandom === 'function' ? gaussianRandom() * 0.2 : 0));
    applyPriceEffect(stock.symbol, Math.max(0.01, jump), 'positive', 'company');
    // Walne nadzwyczajne w przyszłym kwartale (albo uchwała dopisana do najbliższego walnego).
    const gov = ensureGovernance(stock);
    const item = { id: 'spinoff', kind: 'board', type: 'spinoff', label: `Wydzielenie działalności ${seg.sector} do nowej spółki`, playerVote: 'for' };
    if (gov.pendingAgm?.items) gov.pendingAgm.items = [...gov.pendingAgm.items.filter(i => i.type !== 'spinoff'), item];
    else gov.pendingAgm = { items: [item], extraordinary: true };
    gov.quartersToAgm = Math.min(gov.quartersToAgm || 1, 1);
    if (typeof addChartEvent === 'function') addChartEvent(stock, '✂️', `Zapowiedź wydzielenia: ${seg.sector}`);
    logEvent(`✂️ ${stock.name} zapowiada wydzielenie działalności ${seg.sector} (${formatNumberPl((seg.share * 100), 0)}% przychodów) do nowej spółki — walne w przyszłym kwartale. Kurs +${formatNumberPl((jump * 100), 0)}%.`, 'company');
    const held = isPlayerHolding(stock) || (playerWallet?.portfolio?.[stock.symbol]?.shares || 0) > 0;
    if (held && typeof unlockAcademyEntry === 'function') { unlockAcademyEntry('spinoff', `${stock.name}: zapowiedź wydzielenia`); unlockAcademyEntry('sotp'); }
    if (held && typeof addMail === 'function') addMail({ sender: 'PULS', subject: `✂️ ${stock.name}: zapowiedź wydzielenia ${seg.sector}`, body: `Każdy akcjonariusz ${stock.name} dostanie akcje nowej spółki proporcjonalnie do posiadanych (dywidenda rzeczowa). Kurs ${stock.name} spadnie o wartość wydzielonej części. Decyzja na walnym w przyszłym kwartale.`, importance: 2, symbol: stock.symbol });
    return stock.spinoff;
}

/** Gracz-większościowiec: przypięty mail z decyzją (zlecić teraz / zablokować); brak odpowiedzi = decyduje prezes. */
function offerSpinoffDecision(stock) {
    const quarter = getSpinoffQuarter();
    if ((Number(stock.spinoffDecisionQuarter) || -99) > quarter - SPINOFF_PLAYER_BLOCK_QUARTERS || typeof addMail !== 'function') return;
    stock.spinoffDecisionQuarter = quarter;
    const seg = getSpinoffCandidateSegment(stock);
    addMail({ sender: CORPORATION_SENDER, subject: `✂️ ${stock.name}: zarząd rozważa wydzielenie ${seg.sector}`, body: `Segment ${seg.sector} (${formatNumberPl((seg.share * 100), 0)}% przychodów) mógłby działać jako osobna spółka. Jako większościowiec możesz zlecić zapowiedź od razu albo zablokować pomysł na rok. Bez Twojej decyzji zdecyduje prezes.`, importance: 2, symbol: stock.symbol, pinned: true, action: { type: 'spinoff', symbol: stock.symbol } });
}

function playerSpinoffDecision(symbol, choice) {
    const stock = stocks.find(s => s.symbol === symbol);
    if (!stock || !isPlayerSpinoffMajority(stock)) { showToast('Decyzja nie jest już aktualna.', 'default'); return false; }
    if (choice === 'block') { stock.spinoffBlockedUntil = getSpinoffQuarter() + SPINOFF_PLAYER_BLOCK_QUARTERS; logEvent(`✋ Fundusz blokuje wydzielenie w ${stock.name} na rok.`, 'review'); return true; }
    if (!canAnnounceSpinoff(stock)) { showToast('Spółka nie spełnia już warunków wydzielenia.', 'warning'); return false; }
    return Boolean(announceSpinoff(stock, 'player'));
}

/** Giełda córki: 1–2 szczeble niżej niż matka (bez giełd elitarnych). */
function pickSpinoffExchange(parent) {
    const regular = Object.keys(exchanges).filter(key => !(typeof isEliteExchange === 'function' && isEliteExchange(key))).sort((a, b) => exchanges[a].level - exchanges[b].level);
    const parentIndex = Math.max(0, regular.indexOf(parent.exchange) >= 0 ? regular.indexOf(parent.exchange) : regular.length - 1);
    return regular[Math.max(1, parentIndex - getRandomIntInRange(1, 2))] || regular[1] || parent.exchange;
}

function scaleFundamentals(fundamentals, factor) {
    const copy = JSON.parse(JSON.stringify(fundamentals || {}));
    for (const key of ['revenue', 'expectedEps', 'lastEps']) if (Number.isFinite(copy[key])) copy[key] *= factor;
    copy.history = (copy.history || []).map(h => { const out = { ...h }; for (const k of Object.keys(out)) if (typeof out[k] === 'number') out[k] *= factor; return out; });
    return copy;
}

/** Dywidenda rzeczowa: każdy posiadacz akcji matki dostaje akcje córki (factor = część rozdawana). */
function distributeSpinoffShares(parent, child, factor, costShare) {
    const symbol = parent.symbol, cs = child.symbol;
    const give = n => Math.floor((Number(n) || 0) * factor);
    const splitHolding = (portfolio, key = 'shares', priceKey = 'avgPrice') => {
        const h = portfolio?.[symbol];
        const n = give(h?.[key]);
        if (!(n > 0)) return;
        const price = Number(h[priceKey]) || 0;
        portfolio[cs] = { [key]: n, [priceKey]: price * costShare / Math.max(factor, 1e-9), ...(h.assetType ? { assetType: h.assetType } : {}) };
        h[priceKey] = price * (1 - costShare);
    };
    splitHolding(playerPortfolio);
    if (playerWallet?.portfolio) splitHolding(playerWallet.portfolio);
    for (const ai of aiCompetitors) splitHolding(ai.portfolio);
    for (const manager of corporation?.managers || []) splitHolding(manager.fund?.portfolio);
    for (const bank of commercialBanks) splitHolding(bank.stockPortfolio);
    for (const owner of stocks) {
        if (owner === child) continue;
        if (owner.holdingPortfolio?.[symbol]) splitHolding(owner.holdingPortfolio, 'quantity', 'purchasePrice');
        const stake = give(owner.equityStakes?.[symbol]);
        if (stake > 0) owner.equityStakes[cs] = (owner.equityStakes[cs] || 0) + stake;
    }
    if (typeof etfs !== 'undefined') for (const etf of etfs) { const n = give(etf.holdings?.[symbol]); if (n > 0) etf.holdings[cs] = n; } // córka w portfelu ETF razem z matką
    child.cityShares = give(parent.cityShares);
    child.insiderShares = give(parent.insiderShares);
    child.treasuryShares = give(parent.treasuryShares);
    child.stateOwnershipPct = (Number(parent.stateOwnershipPct) || 0) * factor;
    child.isStateOwned = Boolean(parent.isStateOwned) && child.stateOwnershipPct > 0;
}

/** Wydzielenie (uchwała walnego): nowa spółka z segmentem, proporcjonalnym majątkiem i akcjami dla akcjonariuszy. */
function executeSpinoff(parent, options = {}) {
    const plan = parent.spinoff;
    const seg = getStockSegments(parent).find(s => s.sector === plan?.sector);
    parent.spinoff = null;
    if (!seg || getStockSegments(parent).length < 2) return null;
    const s = seg.share;
    const quarter = getSpinoffQuarter();
    const limitFull = getListedCompanyCount() >= SPINOFF_DOMESTIC_LIMIT || !(typeof hasFreeTotalListingSlot === 'function' ? hasFreeTotalListingSlot() : true);
    const carve = options.carve ?? (limitFull || Math.random() < SPINOFF_CARVE_CHANCE);
    if (carve && !hasFreeTotalListingSlot()) { logEvent(`✂️ ${parent.name}: wydzielenie odłożone — brak miejsca na giełdzie.`, 'company'); return null; }
    const keep = carve ? getRandomInRange(...SPINOFF_CARVE_KEEP) : 0;
    const factor = 1 - keep;                   // część akcji córki rozdana akcjonariuszom matki
    const oldPrice = parent.price;

    const bs = parent.balanceSheet || { assets: 0, liabilities: 0, shareCapital: 0, retainedEarnings: 0 };
    const part = { cash: (Number(parent.cash) || 0) * s, assets: (Number(bs.assets) || 0) * s, liabilities: (Number(bs.liabilities) || 0) * s, shareCapital: (Number(bs.shareCapital) || 0) * s, retainedEarnings: (Number(bs.retainedEarnings) || 0) * s };
    const symbol = uniqueSymbol(`${parent.symbol.slice(0, 3)}S`);
    const child = {
        name: pickSubsidiaryName(parent, seg.sector), symbol,
        price: Math.max(0.01, oldPrice * s), totalShares: parent.totalShares, maxShares: parent.totalShares, sharesHeld: 0, insiderShares: 0,
        exchange: pickSpinoffExchange(parent),
        sector: [seg.sector], segments: [{ sector: seg.sector, subsector: seg.subsector || null, share: 1, ...(seg.niche ? { niche: seg.niche } : {}) }],
        specializationSectors: [seg.sector],
        financialHealth: Math.max(0, Number(parent.financialHealth) || 0), volatilityFactor: Number(parent.baseVolatilityFactor || parent.volatilityFactor) || 1,
        cash: 0, balanceSheet: { assets: 0, liabilities: 0, shareCapital: 0, retainedEarnings: 0 }, quarterlyEarnings: 0,
        fixedExpenses: (Number(parent.fixedExpenses) || 0) * s,
        departments: JSON.parse(JSON.stringify(parent.departments || {})), activeInvestments: [],
        dividendPolicy: parent.dividendPolicy, reputation: { player: 0 },
        priceHistory: [], candlestickHistory: [], lineHistory: [], playerTransactions: [], chartEvents: [],
        lastReport: 'brak', isTradeLocked: false, dividendCooldownUntil: 0, bankAccountId: parent.bankAccountId,
        corporatePhase: parent.corporatePhase, companyAge: 0, spunOffFrom: parent.symbol
    };
    if (typeof initializeResearchForStock === 'function') initializeResearchForStock(child); // przed przekazaniem gotówki: start badań nie zaburza sum
    // Majątek, dług i gotówka proporcjonalnie (sumy się zgadzają).
    if (part.cash > 0) transferCompanyCash(parent, child, part.cash, 'Wydzielenie: gotówka segmentu');
    adjustBalanceSheet(parent, { assets: -part.assets, liabilities: -part.liabilities }); // aktywa zawierają gotówkę (transferCompanyCash zmienia tylko kasę)
    if (parent.balanceSheet) { parent.balanceSheet.shareCapital -= part.shareCapital; parent.balanceSheet.retainedEarnings -= part.retainedEarnings; }
    child.balanceSheet = { assets: part.assets, liabilities: part.liabilities, shareCapital: part.shareCapital, retainedEarnings: part.retainedEarnings };
    child.cash = Math.max(0, Number(child.cash) || 0);
    parent.fixedExpenses = (Number(parent.fixedExpenses) || 0) * (1 - s);
    // Wyniki: przychody i historia segmentu.
    child.fundamentals = scaleFundamentals(parent.fundamentals, s);
    parent.fundamentals = scaleFundamentals(parent.fundamentals, 1 - s);
    // Segmenty matki bez wydzielonego.
    parent.segments = parent.segments.filter(x => x.sector !== seg.sector);
    refreshSectorsFromSegments(parent);
    if (parent.strategy?.growth?.sector === seg.sector) parent.strategy.growth = null;
    // Pracownicy segmentu (0.13).
    if (parent.workforce && typeof ensureWorkforce === 'function') {
        const employees = Math.round((Number(parent.workforce.employees) || 0) * s);
        ensureWorkforce(child);
        if (child.workforce) {
            child.workforce.employees = Math.max(1, employees); child.workforce.employeesStart = child.workforce.employees;
            child.workforce.revenueStart = Math.max(1, Number(child.fundamentals?.revenue) || 1);
        }
        parent.workforce.employees = Math.max(1, (Number(parent.workforce.employees) || 0) - employees);
        parent.workforce.employeesStart = Math.max(1, Math.round((Number(parent.workforce.employeesStart) || 0) * (1 - s)));
        parent.workforce.revenueStart = Math.max(1, (Number(parent.workforce.revenueStart) || 1) * (1 - s));
    }
    // Akcje: dywidenda rzeczowa; kurs matki spada o wartość rozdanej części.
    distributeSpinoffShares(parent, child, factor, s);
    parent.price = Math.max(0.01, oldPrice * (1 - s * factor));
    if (carve) {
        parent.equityStakes = parent.equityStakes || {};
        parent.equityStakes[symbol] = Math.floor(child.totalShares * keep);
        child.isSubsidiaryOf = parent.symbol;
        child.parentStakePct = keep;
        // Matka: udział w córce jako aktywo (wartość księgowa części zatrzymanej).
        const keptEquity = (part.assets - part.liabilities) * keep;
        adjustBalanceSheet(parent, { assets: keptEquity });
        if (parent.balanceSheet) parent.balanceSheet.retainedEarnings += keptEquity;
    }
    stocks.push(child);
    child.sharesHeld = Math.min(child.totalShares, getTrackedHeldShares(child));
    if (typeof generateCEO === 'function') generateCEO(child);
    if (typeof initializeDescriptionParts === 'function') initializeDescriptionParts(child);
    if (typeof initializeOwnership === 'function' && !child.ownership) { /* struktura własności liczona z posiadaczy */ }
    if (typeof usedCompanyNames !== 'undefined') usedCompanyNames.push(child.name);
    if (typeof syncSubsidiaryLinks === 'function') syncSubsidiaryLinks(); // przed wyceną: matka widzi pakiet w córce (carve-out)
    updateFundamentalRatios(parent); updateFundamentalRatios(child);
    if (typeof addChartEvent === 'function') { addChartEvent(parent, '✂️', `Wydzielenie: ${child.name} (${child.symbol})`); addChartEvent(child, '🆕', `Debiut po wydzieleniu z ${parent.name}`); }
    spinoffLog.unshift({ parent: parent.symbol, child: symbol, quarter, carve, keep, valueBefore: plan.valueBefore || 0, gigBefore: plan.gigBefore || 0, ratio2q: null, gig2q: null });
    spinoffLog.length = Math.min(spinoffLog.length, SPINOFF_LOG_LIMIT);
    noteStrategyStat(carve ? 'carveOuts' : 'spinoffs');
    logEvent(carve
        ? `✂️ CARVE-OUT: ${parent.name} wydziela ${child.name} (${symbol}) na ${getExchangeAcc(child.exchange)} — matka zachowuje ${formatNumberPl((keep * 100), 0)}%, akcjonariusze dostają ${formatNumberPl((factor * 100), 0)}% akcji córki.`
        : `✂️ SPIN-OFF: ${parent.name} wydziela ${child.name} (${symbol}) na ${getExchangeAcc(child.exchange)}. Każdy akcjonariusz dostaje 1 akcję ${symbol} za 1 akcję ${parent.symbol}.`, 'market');
    const held = (playerPortfolio[symbol]?.shares || 0) + (playerWallet?.portfolio?.[symbol]?.shares || 0);
    if (held > 0) {
        if (typeof unlockAcademyEntry === 'function') unlockAcademyEntry('spinoff', `${parent.name}: dostajesz ${formatInt(held)} akcji ${child.name}`);
        if (typeof addMail === 'function') addMail({ sender: 'PULS', subject: `✂️ Akcje ${child.name} z wydzielenia ${parent.name}`, body: `Dostajesz ${formatInt(held)} akcji ${child.name} (${symbol}) jako dywidendę rzeczową. Kurs ${parent.name} spadł o wartość wydzielonej części — wartość Twojej pozycji się nie zmienia.`, importance: 2, symbol });
    }
    noteGenealogy(carve ? 'carveout' : 'spinoff', parent, child, carve ? { pct: keep } : {});
    return child;
}

/** Co kwartał: plotki, zapowiedzi, decyzje większościowca, wynik 2 kw. po wydzieleniu. */
function processSpinoffsQuarterly() {
    const quarter = getSpinoffQuarter();
    for (const stock of [...stocks]) {
        if (stock.isBankrupt) continue;
        if (stock.spinoff && quarter - (stock.spinoff.announcedQuarter || 0) > 3) { stock.spinoff = null; continue; } // walne się nie odbyło
        // Plotka sprzed kwartału zamienia się w zapowiedź.
        if (stock.spinoffRumor?.real && stock.spinoffRumor.quarter < quarter && !stock.spinoff) { if (canAnnounceSpinoff(stock)) announceSpinoff(stock, 'ceo'); else stock.spinoffRumor = null; continue; }
        if (stock.spinoffRumor && !stock.spinoffRumor.real && stock.spinoffRumor.quarter < quarter - 1) stock.spinoffRumor = null;
        if (!canAnnounceSpinoff(stock) || stock.spinoffRumor) continue;
        if ((Number(stock.spinoffBlockedUntil) || -1) > quarter) continue;
        if (isPlayerSpinoffMajority(stock)) offerSpinoffDecision(stock);
        const majority = typeof findMajorityShareholder === 'function' ? findMajorityShareholder(stock) : null;
        if (majority && majority.kind !== 'player' && majority.kind !== 'wallet' && Math.random() < SPINOFF_BOT_ORDER_CHANCE) { announceSpinoff(stock, 'majority'); continue; }
        const roll = Math.random();
        if (roll < SPINOFF_QUARTER_CHANCE) noteSpinoffRumor(stock, getSpinoffCandidateSegment(stock).sector, true);
        else if (roll < SPINOFF_QUARTER_CHANCE + SPINOFF_FAKE_RUMOR_CHANCE) noteSpinoffRumor(stock, getSpinoffCandidateSegment(stock).sector, false);
    }
    // Pomiar: suma wartości matka + córka 2 kw. po wydzieleniu względem wartości matki przed zapowiedzią (oraz zmiana GIG w tym okresie).
    for (const entry of spinoffLog) {
        if (entry.ratio2q !== null || quarter - entry.quarter < 2 || !(entry.valueBefore > 0)) continue;
        const parent = stocks.find(s => s.symbol === entry.parent), child = stocks.find(s => s.symbol === entry.child);
        if (!parent || !child) { entry.ratio2q = NaN; continue; }
        const childFloat = getMarketCapValue(child) * (entry.carve ? 1 - entry.keep : 1);
        entry.ratio2q = (getMarketCapValue(parent) + childFloat) / entry.valueBefore;
        entry.gig2q = entry.gigBefore > 0 ? getGigValue() / entry.gigBefore : null; // decyzja 13: efekt mierzony ponad GIG z tego samego okresu
    }
}

// =================================================================================
// 0.14 T5: KONCERNY, KOOPERACJE I OCHRONA PRZED TUNELOWANIEM
// =================================================================================
// Koncern 🏢: miejsce w górnych 15% kapitalizacji i struktura grupy: ≥ 2 segmenty, w tym niepowiązany z głównym, albo ≥ 2 spółki
// zależne, albo ≥ 2 segmenty i ≥ 1 spółka zależna (decyzje 14–15).
// Kooperacja (dostawca–odbiorca, 8–16 kw., najwyżej 3 na koncern): obie strony +0,3 pp wzrostu na kwartał
// i +0,5 pp marży — tylko dla segmentów powiązanych (premia × udział powiązanego segmentu).
// Ryzyko kontrahenta: strajk, bankructwo albo korekta wyników partnera przenosi połowę szoku na drugą stronę.
// Zerwanie przed terminem: kara umowna. Kooperacja spółek jednego właściciela z nierównymi udziałami
// = czerwona flaga „transakcje z podmiotami powiązanymi”; pakiet mniejszościowy może złożyć skargę do KNF.

const CONCERN_TOP_SHARE = 0.15;            // górne 15% kapitalizacji (decyzja 14: plan 10%; z warunkiem ≥ 3 segmentów było za mało koncernów)
const CONCERN_KEEP_SHARE = 0.25;           // histereza: status zostaje w górnych 25%
const CONCERN_MIN_SUBSIDIARIES = 2;
const COOP_MAX_PER_CONCERN = 3;
const COOP_MAX_PER_PARTNER = 2;            // zwykła spółka (nie koncern)
const COOP_QUARTERS = [8, 16];
const COOP_GROWTH = 0.003;                 // +0,3 pp wzrostu przychodów na kwartał (× udział segmentu powiązanego)
const COOP_MARGIN = 0.005;                 // +0,5 pp marży (× udział segmentu powiązanego)
const COOP_START_CHANCE = 0.4;             // na kwartał, koncern z wolnym miejscem (przy 3–6 koncernach 0,5 dawało 12,8 aktywnych)
const COOP_SHOCK_SHARE = 0.5;              // połowa szoku partnera
const COOP_BANKRUPTCY_SHOCK = 0.3;         // szok utraty kontrahenta (przed połową i udziałem segmentu)
const COOP_BREAK_CHANCE = 0.015;           // zerwanie bez powodu (na kwartał)
const COOP_WEAK_BREAK_CHANCE = 0.25;       // partner w złej kondycji (≤ −2)
const COOP_PENALTY = 0.02;                 // kara umowna: × roczne przychody segmentu zrywającego
const COOP_RENEW_CHANCE = 0.6;
const COOP_TERMS_SKEW = 0.01;              // warunki nierynkowe: 1% przychodów segmentu poszkodowanego na kwartał
const RELATED_PARTY_MIN_STAKE = 0.2;
const RELATED_PARTY_GAP = 0.25;            // np. 80% i 20% — nierówne udziały jednego właściciela
const KNF_COMPLAINT_BOT_CHANCE = 0.2;
const KNF_COMPLAINT_FINE = 0.1;            // grzywna: × zwracana kwota
const COOP_LOG_LIMIT = 20;
let cooperations = [];                     // { id, a, b, segA, segB, start, end, by, terms, tunneled, flag, complaint }
let cooperationLog = [];                   // zakończone: { id, a, b, start, endedQuarter, reason }

function getCoopQuarter() {
    return typeof macro === 'object' && macro ? Number(macro.quarter) || 0 : 0;
}

function isConcernCandidateCompany(stock) {
    return Boolean(stock && !stock.assetType && !stock.isBankrupt && !stock.marketOperator && stock.fundamentals);
}

function getSubsidiaryCount(stock) {
    return stocks.filter(child => child.isSubsidiaryOf === stock.symbol && !child.isBankrupt).length;
}

/** Decyzja użytkownika (po 0.14): ≥ 2 segmenty, w tym co najmniej jeden niepowiązany z segmentem głównym (grupa różnych biznesów). */
function hasUnrelatedSegments(stock) {
    const segments = [...getStockSegments(stock)].sort((a, b) => b.share - a.share);
    return segments.length >= 2 && segments.slice(1).some(seg => !areSectorsRelated(segments[0].sector, seg.sector));
}

/** Warunek strukturalny koncernu (bez kapitalizacji). */
function hasConcernStructure(stock) {
    const subsidiaries = getSubsidiaryCount(stock);
    return hasUnrelatedSegments(stock) || subsidiaries >= CONCERN_MIN_SUBSIDIARIES
        || (getStockSegments(stock).length >= 2 && subsidiaries >= 1); // decyzja 15
}

/** Próg kapitalizacji dla górnych `share` zwykłych spółek. */
function getCapThreshold(share) {
    const caps = stocks.filter(isConcernCandidateCompany).map(getMarketCapValue).sort((a, b) => b - a);
    return caps.length ? caps[Math.max(0, Math.ceil(caps.length * share) - 1)] : Infinity;
}

function isConcern(stock) {
    return Boolean(stock?.concern) && !stock.isBankrupt;
}

/** Co kwartał: nadanie i odebranie statusu koncernu. */
function updateConcernStatus() {
    const top = getCapThreshold(CONCERN_TOP_SHARE), keep = getCapThreshold(CONCERN_KEEP_SHARE);
    for (const stock of stocks) {
        if (!isConcernCandidateCompany(stock)) { if (stock.concern) stock.concern = null; continue; }
        const cap = getMarketCapValue(stock);
        const structure = hasConcernStructure(stock);
        if (!stock.concern && structure && cap >= top) {
            stock.concern = { since: getCoopQuarter() };
            noteStrategyStat('concerns');
            logEvent(`🏢 ${stock.name} staje się koncernem — ${getStockSegments(stock).length} segmenty, ${getSubsidiaryCount(stock)} spółek zależnych, czołówka kapitalizacji.`, 'company');
            if (isPlayerHolding(stock) && typeof unlockAcademyEntry === 'function') unlockAcademyEntry('grupaKapitalowa', `${stock.name}: koncern w Twoim portfelu`);
        } else if (stock.concern && (!structure || cap < keep)) {
            stock.concern = null;
            logEvent(`🏢 ${stock.name} traci status koncernu.`, 'company');
        }
    }
}

function getStockCooperations(stock) {
    const symbol = typeof stock === 'string' ? stock : stock?.symbol;
    return cooperations.filter(c => c.a === symbol || c.b === symbol);
}

function getCooperationLimit(stock) {
    return isConcern(stock) ? COOP_MAX_PER_CONCERN : COOP_MAX_PER_PARTNER;
}

/** Strona kooperacji z perspektywy spółki: { own, partner, ownSeg, partnerSeg }. */
function getCoopSide(coop, stock) {
    const isA = coop.a === stock.symbol;
    return { isA, own: isA ? coop.a : coop.b, partner: isA ? coop.b : coop.a, ownSeg: isA ? coop.segA : coop.segB, partnerSeg: isA ? coop.segB : coop.segA };
}

/** Udział segmentu powiązanego w przychodach spółki (0, gdy segment zniknął, np. po wydzieleniu). */
function getSegmentShare(stock, sector) {
    return getStockSegments(stock).find(seg => seg.sector === sector)?.share || 0;
}

/** Para segmentów powiązanych o największym znaczeniu dla obu stron albo null. */
function findCoopSegmentPair(a, b) {
    let best = null;
    for (const sa of getStockSegments(a)) for (const sb of getStockSegments(b)) {
        if (!areSectorsRelated(sa.sector, sb.sector)) continue;
        const score = sa.share * sb.share;
        if (!best || score > best.score) best = { segA: sa.sector, segB: sb.sector, score };
    }
    return best;
}

function hasCooperationBetween(a, b) {
    return cooperations.some(c => (c.a === a.symbol && c.b === b.symbol) || (c.a === b.symbol && c.b === a.symbol));
}

function isGroupRelated(a, b) {
    return a.isSubsidiaryOf === b.symbol || b.isSubsidiaryOf === a.symbol || (a.isSubsidiaryOf && a.isSubsidiaryOf === b.isSubsidiaryOf);
}

function canCooperate(a, b) {
    return isConcernCandidateCompany(a) && isConcernCandidateCompany(b) && a !== b && !a.isBankStock && !b.isBankStock
        && !hasCooperationBetween(a, b) && getStockCooperations(a).length < getCooperationLimit(a) && getStockCooperations(b).length < getCooperationLimit(b)
        && Boolean(findCoopSegmentPair(a, b));
}

/** Wspólny właściciel z nierównymi udziałami (np. 80% i 20%) → { holder, name, pctA, pctB } albo null. */
function findRelatedPartyOwner(a, b) {
    const listB = new Map(getShareholders(b).filter(h => !['insiders', 'city'].includes(h.kind)).map(h => [h.id, h]));
    let found = null;
    for (const ha of getShareholders(a)) {
        const hb = listB.get(ha.id);
        if (!hb || Math.min(ha.pct, hb.pct) < RELATED_PARTY_MIN_STAKE || Math.max(ha.pct, hb.pct) <= 0.5) continue;
        if (Math.abs(ha.pct - hb.pct) < RELATED_PARTY_GAP) continue;
        if (!found || Math.abs(ha.pct - hb.pct) > Math.abs(found.pctA - found.pctB)) found = { holder: ha.id, name: ha.name, pctA: ha.pct, pctB: hb.pct };
    }
    return found;
}

function refreshCoopFlag(coop) {
    const a = stocks.find(s => s.symbol === coop.a), b = stocks.find(s => s.symbol === coop.b);
    coop.flag = a && b ? findRelatedPartyOwner(a, b) : null;
    return coop.flag;
}

/** Zawarcie kooperacji. terms: 'market' albo symbol strony, która zyskuje na warunkach nierynkowych (tylko gracz). */
function startCooperation(a, b, by = 'ceo', terms = 'market', quarters = null) {
    if (!canCooperate(a, b)) return null;
    const pair = findCoopSegmentPair(a, b);
    const quarter = getCoopQuarter();
    const coop = { id: `coop-${quarter}-${a.symbol}-${b.symbol}`, a: a.symbol, b: b.symbol, segA: pair.segA, segB: pair.segB,
        start: quarter, end: quarter + (quarters || getRandomIntInRange(...COOP_QUARTERS)), by, terms: [a.symbol, b.symbol].includes(terms) ? terms : 'market', tunneled: 0, flag: null, complaint: null };
    cooperations.push(coop);
    refreshCoopFlag(coop);
    noteStrategyStat('cooperations');
    logEvent(`🤝 Kooperacja: ${a.name} (${pair.segA}) i ${b.name} (${pair.segB}) — umowa dostawca–odbiorca do kw. ${coop.end}.`, 'company');
    if ((isPlayerHolding(a) || isPlayerHolding(b)) && typeof unlockAcademyEntry === 'function') unlockAcademyEntry('ryzykoKontrahenta', `${a.name} i ${b.name}: kooperacja`);
    return coop;
}

function endCooperation(coop, reason) {
    cooperations = cooperations.filter(c => c !== coop);
    cooperationLog.unshift({ id: coop.id, a: coop.a, b: coop.b, start: coop.start, endedQuarter: getCoopQuarter(), reason });
    cooperationLog.length = Math.min(cooperationLog.length, COOP_LOG_LIMIT);
}

/** Przelew między spółkami z korektą bilansu (gotówka jest częścią aktywów); brak gotówki pokrywa kredyt. */
function payBetweenCompanies(from, to, amount, purpose) {
    const value = Math.max(0, Number(amount) || 0);
    if (!(value > 0) || !from || !to) return 0;
    ensureCompanyCash(from, value, `Kredyt: ${purpose}`);
    transferCompanyCash(from, to, value, purpose);
    adjustBalanceSheet(from, { assets: -value, retainedEarnings: -value });
    adjustBalanceSheet(to, { assets: value, retainedEarnings: value });
    return value;
}

/** Zerwanie przed terminem: zrywający płaci karę umowną drugiej stronie. */
function breakCooperation(coop, breakerSymbol, reason = 'zerwanie') {
    const breaker = stocks.find(s => s.symbol === breakerSymbol);
    const other = stocks.find(s => s.symbol === (coop.a === breakerSymbol ? coop.b : coop.a));
    let penalty = 0;
    if (breaker && other && !breaker.isBankrupt && !other.isBankrupt) {
        const seg = coop.a === breakerSymbol ? coop.segA : coop.segB;
        penalty = Math.round(getAnnualRevenue(breaker) * Math.max(0.1, getSegmentShare(breaker, seg)) * COOP_PENALTY);
        payBetweenCompanies(breaker, other, penalty, 'Kara umowna: zerwanie kooperacji');
    }
    endCooperation(coop, reason);
    noteStrategyStat('cooperationsBroken');
    if (breaker && other) logEvent(`💔 ${breaker.name} zrywa kooperację z ${other.name} — kara umowna ${formatZl(penalty, 0)}.`, 'company');
    return penalty;
}

/** Wzrost przychodów z kooperacji: +0,3 pp × udział segmentu powiązanego (computeQuarterResults). */
function getCooperationGrowthAdj(stock) {
    let adj = 0;
    for (const coop of cooperations) {
        if (coop.a !== stock.symbol && coop.b !== stock.symbol) continue;
        adj += COOP_GROWTH * getSegmentShare(stock, getCoopSide(coop, stock).ownSeg);
    }
    return adj;
}

/** Przepływ na warunkach nierynkowych (zł na kwartał): dodatni dla beneficjenta, ujemny dla poszkodowanego. */
function getCoopTunnelFlow(coop, stock) {
    if (coop.terms === 'market' || !coop.terms) return 0;
    const harmedSymbol = coop.terms === coop.a ? coop.b : coop.a;
    const harmed = harmedSymbol === stock.symbol ? stock : stocks.find(s => s.symbol === harmedSymbol);
    if (!harmed) return 0;
    const harmedSeg = harmedSymbol === coop.a ? coop.segA : coop.segB;
    const amount = COOP_TERMS_SKEW * (Number(harmed.fundamentals?.revenue) || 0) * getSegmentShare(harmed, harmedSeg);
    return stock.symbol === coop.terms ? amount : stock.symbol === harmedSymbol ? -amount : 0;
}

/** Marża z kooperacji: +0,5 pp × udział segmentu powiązanego, plus warunki nierynkowe (getStrategyMarginAdj). */
function getCooperationMarginAdj(stock) {
    let adj = 0;
    const revenue = Math.max(1, Number(stock.fundamentals?.revenue) || 0);
    for (const coop of cooperations) {
        if (coop.a !== stock.symbol && coop.b !== stock.symbol) continue;
        adj += COOP_MARGIN * getSegmentShare(stock, getCoopSide(coop, stock).ownSeg) + getCoopTunnelFlow(coop, stock) / revenue;
    }
    return adj;
}

/** Strajk partnera: połowa jego utraty przychodów × udział segmentu powiązanego (mnożnik przychodów kwartału). */
function getCooperationShockFactor(stock) {
    let factor = 1;
    for (const coop of cooperations) {
        if (coop.a !== stock.symbol && coop.b !== stock.symbol) continue;
        const side = getCoopSide(coop, stock);
        const partner = stocks.find(s => s.symbol === side.partner);
        const pct = Number(partner?.workforce?.strike?.pct) || 0;
        if (pct > 0) factor *= 1 - COOP_SHOCK_SHARE * pct * getSegmentShare(stock, side.ownSeg);
    }
    return Math.max(0.5, factor);
}

/** Szok partnera (korekta wyników, bankructwo): druga strona dostaje połowę × udział segmentu powiązanego. */
function onCooperationPartnerShock(stock, shock, label) {
    for (const coop of getStockCooperations(stock)) {
        const side = getCoopSide(coop, stock);
        const partner = stocks.find(s => s.symbol === side.partner);
        if (!partner || partner.isBankrupt) continue;
        const partnerSeg = side.isA ? coop.segB : coop.segA;
        const effect = Math.abs(shock) * COOP_SHOCK_SHARE * getSegmentShare(partner, partnerSeg);
        if (effect > 0.001) {
            applyPriceEffect(partner.symbol, -effect, 'negative', 'company');
            noteStrategyStat('cooperationShocks');
            logEvent(`⛓️ Ryzyko kontrahenta: ${label} w ${stock.name} uderza w kooperanta ${partner.name} (kurs −${formatNumberPl((effect * 100), 1)}%).`, 'company');
            if (isPlayerHolding(partner) && typeof unlockAcademyEntry === 'function') unlockAcademyEntry('ryzykoKontrahenta', `${partner.name}: szok u kooperanta ${stock.name}`);
        }
        if (label === 'bankructwo') endCooperation(coop, 'bankructwo partnera');
    }
}

/** Kandydat na kooperanta dla koncernu: segment powiązany, wolne miejsce, bez spółek z własnej grupy. */
function pickCooperationPartner(concern) {
    const options = stocks.filter(s => s !== concern && !isGroupRelated(concern, s) && canCooperate(concern, s))
        .map(s => ({ s, score: findCoopSegmentPair(concern, s).score * (1 + Math.max(0, Number(s.financialHealth) || 0) * 0.1) }))
        .sort((x, y) => y.score - x.score).slice(0, 5);
    if (!options.length) return null;
    const total = options.reduce((sum, o) => sum + o.score, 0);
    let roll = Math.random() * total;
    for (const o of options) { roll -= o.score; if (roll <= 0) return o.s; }
    return options[0].s;
}

/** Skarga do KNF (pakiet mniejszościowy poszkodowanej strony); wynik w przyszłym kwartale. */
function fileKnfComplaint(coopId, by = 'player') {
    const coop = cooperations.find(c => c.id === coopId);
    if (!coop || coop.complaint) return false;
    coop.complaint = { quarter: getCoopQuarter(), by };
    noteStrategyStat('knfComplaints');
    const a = stocks.find(s => s.symbol === coop.a), b = stocks.find(s => s.symbol === coop.b);
    logEvent(`⚖️ Skarga do KNF: transakcje z podmiotami powiązanymi w kooperacji ${a?.name || coop.a} — ${b?.name || coop.b} (zgłasza: ${by === 'player' ? 'Twój fundusz' : 'akcjonariusz mniejszościowy'}).`, 'review');
    if (typeof unlockAcademyEntry === 'function' && by === 'player') unlockAcademyEntry('podmiotyPowiazane');
    return true;
}

/** Rozstrzygnięcie skargi: warunki nierynkowe + skuteczna KNF → zwrot korzyści z grzywną i warunki rynkowe. */
function resolveKnfComplaint(coop) {
    const complaint = coop.complaint;
    const a = stocks.find(s => s.symbol === coop.a), b = stocks.find(s => s.symbol === coop.b);
    const skewed = coop.terms && coop.terms !== 'market';
    const eff = typeof getInstitutionEffectiveness === 'function' && typeof oversight === 'object' && oversight?.knf ? getInstitutionEffectiveness(oversight.knf) : 0.3;
    let result;
    if (!skewed) result = 'oddalona';
    else if (Math.random() < eff) {
        const beneficiary = coop.terms === coop.a ? a : b, harmed = coop.terms === coop.a ? b : a;
        const refund = Math.round(coop.tunneled);
        payBetweenCompanies(beneficiary, harmed, refund, 'Zwrot korzyści: transakcje z podmiotami powiązanymi (KNF)');
        const fine = Math.round(refund * KNF_COMPLAINT_FINE);
        if (fine > 0) {
            ensureCompanyCash(beneficiary, fine, 'Kredyt: grzywna KNF');
            adjustCompanyCash(beneficiary, -fine);
            adjustBalanceSheet(beneficiary, { assets: -fine, retainedEarnings: -fine });
            governmentTreasury += fine;
            recordPayment(beneficiary, 'external:knf', fine, 'Grzywna KNF: transakcje z podmiotami powiązanymi');
        }
        applyPriceEffect(beneficiary.symbol, -0.03, 'negative', 'company');
        coop.terms = 'market'; coop.tunneled = 0;
        result = 'uwzględniona';
        logEvent(`⚖️ KNF uwzględnia skargę: ${beneficiary.name} zwraca ${harmed.name} ${formatZl(refund, 0)} korzyści z kooperacji i płaci grzywnę ${formatZl(fine, 0)}. Warunki wracają do rynkowych.`, 'review');
    } else result = 'bez dowodów';
    if (result !== 'uwzględniona') logEvent(`⚖️ KNF: skarga na kooperację ${a?.name || coop.a} — ${b?.name || coop.b} ${result === 'oddalona' ? 'oddalona — warunki rynkowe' : 'umorzona — brak dowodów'}.`, 'review');
    coop.complaint = { ...complaint, result, resolvedQuarter: getCoopQuarter() };
    noteStrategyStat(result === 'uwzględniona' ? 'knfUpheld' : 'knfDismissed');
    return result;
}

/** Bot z pakietem ≥ 5% w spółce poszkodowanej warunkami nierynkowymi może złożyć skargę. */
function maybeBotKnfComplaint(coop) {
    if (coop.complaint || !coop.terms || coop.terms === 'market') return;
    const harmed = stocks.find(s => s.symbol === (coop.terms === coop.a ? coop.b : coop.a));
    if (!harmed) return;
    const minority = getShareholders(harmed).some(h => ['ai', 'botFund'].includes(h.kind) && h.pct >= 0.05 && h.id !== coop.flag?.holder);
    if (minority && Math.random() < KNF_COMPLAINT_BOT_CHANCE) fileKnfComplaint(coop.id, 'bot');
}

/** Co kwartał (pętla kwartalna): status koncernów, przebieg kooperacji, nowe umowy. */
function processCooperationsQuarterly(quarter = getCoopQuarter()) {
    updateConcernStatus();
    for (const coop of [...cooperations]) {
        const a = stocks.find(s => s.symbol === coop.a), b = stocks.find(s => s.symbol === coop.b);
        if (!a || !b || a.isBankrupt || b.isBankrupt) { endCooperation(coop, 'partner zniknął'); continue; }
        if (!getSegmentShare(a, coop.segA) || !getSegmentShare(b, coop.segB)) { endCooperation(coop, 'segment wydzielony lub zamknięty'); continue; }
        if (coop.complaint && !coop.complaint.result && coop.complaint.quarter < quarter) resolveKnfComplaint(coop);
        coop.tunneled += Math.abs(getCoopTunnelFlow(coop, a));
        refreshCoopFlag(coop);
        maybeBotKnfComplaint(coop);
        if (quarter >= coop.end) {
            const renew = coop.by !== 'player' && (Number(a.financialHealth) || 0) > 0 && (Number(b.financialHealth) || 0) > 0 && Math.random() < COOP_RENEW_CHANCE;
            if (renew) { coop.end = quarter + getRandomIntInRange(...COOP_QUARTERS); logEvent(`🤝 ${a.name} i ${b.name} przedłużają kooperację do kw. ${coop.end}.`, 'company'); }
            else { endCooperation(coop, 'wygasła'); noteStrategyStat('cooperationsEnded'); }
            continue;
        }
        if (coop.by === 'player') continue; // umowy gracza zrywa tylko gracz
        const weak = [a, b].find(s => (Number(s.financialHealth) || 0) <= -2);
        if (weak && Math.random() < COOP_WEAK_BREAK_CHANCE) breakCooperation(coop, weak === a ? b.symbol : a.symbol, 'słaba kondycja partnera');
        else if (Math.random() < COOP_BREAK_CHANCE) breakCooperation(coop, Math.random() < 0.5 ? a.symbol : b.symbol, 'zerwanie');
    }
    for (const concern of stocks.filter(isConcern)) {
        if (getStockCooperations(concern).length >= COOP_MAX_PER_CONCERN || Math.random() >= COOP_START_CHANCE) continue;
        const partner = pickCooperationPartner(concern);
        if (partner) startCooperation(concern, partner, 'ceo');
    }
}

// --- Gracz-większościowiec: propozycja i zerwanie kooperacji ---

function getPlayerStakePct(stock) {
    const shares = (playerPortfolio[stock.symbol]?.shares || 0) + (playerWallet?.portfolio?.[stock.symbol]?.shares || 0);
    return shares / Math.max(1, stock.totalShares);
}

/** Partnerzy dla spółki kontrolowanej przez gracza: gracz ma w nich ≥ 20% (miejsce w radzie) i są segmenty powiązane. */
function getPlayerCooperationPartners(stock) {
    if (!canFundControlAgm(stock)) return [];
    return stocks.filter(s => s !== stock && getPlayerStakePct(s) >= RELATED_PARTY_MIN_STAKE && canCooperate(stock, s));
}

function playerProposeCooperation(symbol, partnerSymbol, terms = 'market') {
    const stock = stocks.find(s => s.symbol === symbol), partner = stocks.find(s => s.symbol === partnerSymbol);
    if (!stock || !partner || !getPlayerCooperationPartners(stock).includes(partner)) { showToast('Kooperacja niemożliwa: brak kontroli, brak segmentów powiązanych albo limit umów.', 'warning'); return null; }
    const coop = startCooperation(stock, partner, 'player', terms, 12);
    if (coop && coop.flag && typeof unlockAcademyEntry === 'function') unlockAcademyEntry('podmiotyPowiazane', `${stock.name} i ${partner.name}: czerwona flaga`);
    if (coop) showToast(`Kooperacja ${stock.name} — ${partner.name} zawarta do kw. ${coop.end}.${coop.flag ? ' Czerwona flaga: transakcje z podmiotami powiązanymi.' : ''}`, coop.flag ? 'warning' : 'success');
    if (typeof renderCompanyCard === 'function') renderCompanyCard();
    return coop;
}

function playerBreakCooperation(coopId, symbol) {
    const coop = cooperations.find(c => c.id === coopId);
    const stock = stocks.find(s => s.symbol === symbol);
    if (!coop || !stock || !canFundControlAgm(stock) || (coop.a !== symbol && coop.b !== symbol)) { showToast('Zerwać umowę może tylko większościowiec strony.', 'warning'); return 0; }
    const penalty = breakCooperation(coop, symbol, 'zerwanie przez większościowca');
    if (typeof renderCompanyCard === 'function') renderCompanyCard();
    return penalty;
}

/** Skarga gracza: tylko z pakietem mniejszościowym w spółce, której dotyczy flaga. */
function canPlayerFileKnfComplaint(coop, stock) {
    const pct = getPlayerStakePct(stock);
    return Boolean(coop.flag) && !coop.complaint && pct > 0 && !canFundControlAgm(stock);
}

function playerFileKnfComplaint(coopId, symbol) {
    const coop = cooperations.find(c => c.id === coopId), stock = stocks.find(s => s.symbol === symbol);
    if (!coop || !stock || !canPlayerFileKnfComplaint(coop, stock)) { showToast('Skargę składa akcjonariusz mniejszościowy spółki z czerwoną flagą.', 'warning'); return false; }
    const ok = fileKnfComplaint(coopId, 'player');
    if (ok) showToast('Skarga złożona — KNF rozstrzygnie w przyszłym kwartale.', 'success');
    if (typeof renderCompanyCard === 'function') renderCompanyCard();
    return ok;
}

// --- Karta koncernu: suma części (SOTP) ---

/** Suma części: segmenty wyceniane C/Z (mediana sektora, inaczej profil) lub C/S przy stracie + udziały w zależnych. */
function getSumOfParts(stock) {
    const f = stock.fundamentals || {};
    const net = Number(f.netIncomeTtm) || 0, revenue = Number(f.revenueTtm) || 0;
    const parts = getStockSegments(stock).map(seg => {
        const profile = SECTORS[seg.sector]?.profile || {};
        const pe = (typeof getSectorMedians === 'function' ? getSectorMedians(seg.sector)?.pe : null) || profile.pe || 12;
        const value = net > 0 ? net * seg.share * pe : Math.max(0, revenue * seg.share * (profile.ps || 1) * 0.5);
        return { label: `${SECTORS[seg.sector]?.icon || ''} ${seg.sector} ${formatNumberPl((seg.share * 100), 0)}%`, value, method: net > 0 ? `C/Z ${formatNumberPl(pe, 1)}` : 'C/S × 0,5 (strata)' };
    });
    for (const child of stocks.filter(s => s.isSubsidiaryOf === stock.symbol && !s.isBankrupt)) {
        const stake = (stock.equityStakes?.[child.symbol] || 0) / Math.max(1, child.totalShares);
        if (stake > 0) parts.push({ label: `↳ ${child.name} (${formatNumberPl((stake * 100), 0)}%)`, value: getMarketCapValue(child) * stake, method: 'wartość rynkowa pakietu' });
    }
    const total = parts.reduce((sum, p) => sum + p.value, 0);
    const cap = getMarketCapValue(stock);
    return { parts, total, cap, premium: total > 0 ? cap / total - 1 : null };
}

// =================================================================================
// 0.14 T6: SPÓŁKI ZALEŻNE — ZARZĄDZANIE, USAMODZIELNIENIE, WCHŁONIĘCIE, SPRZEDAŻ PAKIETU
// =================================================================================
// Transfer zysku 30–70% (ustala matka; wyższy obniża wycenę córki), pożyczka wewnątrzgrupowa do 20% gotówki
// matki, wspólna polityka kadrowa (opcja gracza), nowe córki koncernów (BRONZE, 20–30% w ofercie),
// usamodzielnienie (oferta wtórna albo spin-off reszty), wchłonięcie przy ≥ 90% (przymusowy wykup z premią
// 10–20%, zwalnia miejsce w limicie), sprzedaż pakietu kontrolnego z premią 15–30% i wezwaniem na resztę.
// Gracz-większościowiec matki może tym sterować, ale nie musi; domyślnie decyduje prezes matki.

const SUB_TRANSFER_RANGE = [0.3, 0.7];
const SUB_TRANSFER_DEFAULT = 0.5;
const SUB_TRANSFER_VALUATION = 0.6;        // wycena córki × (1 − (transfer − 50%) × 0,6): 30% → +12%, 70% → −12%
const SUB_LOAN_MAX_SHARE = 0.20;           // pożyczka: najwyżej 20% gotówki matki
const SUB_LOAN_REPAY = 0.25;               // spłata: 25% dodatniego zysku kwartału
const SUB_LOAN_OFF_MARKET = 0.10;          // odchylenie oprocentowania > 10% od rynku = czerwona flaga
const SUB_FOUND_CHANCE = 0.025;            // koncern zakłada córkę (na kwartał, < 3 córek; decyzja 15: 4% dawało 3,3–3,8 na przebieg)
const SUB_FOUND_STAKE = [0.70, 0.80];      // 20–30% akcji w ofercie publicznej
const SUB_CREEP_MIN = 0.65;                // matka z ≥ 65% dokupuje akcje córki (60% = córki z giełd elitarnych — bez nich; strojenie: 60% dawało 4,9 wchłonięć)
const SUB_CREEP_CHANCE = 0.6;             // strojenie: 0,5 → 0,7–0,8 wchłonięcia, 0,7 → 2,7
const SUB_CREEP_STEP = 0.05;
const SUB_SQUEEZE_THRESHOLD = 0.90;
const SUB_SQUEEZE_CHANCE = 0.6;
const SUB_SQUEEZE_PREMIUM = [0.10, 0.20];
const SUB_INDEPENDENCE_CHANCE = 0.01;      // strojenie: 2,5% dawało 2,8 na przebieg
const SUB_SECONDARY_DROP = [0.03, 0.06];
const SUB_SALE_CHANCE = 0.01;
const SUB_CONTROL_PREMIUM = [0.15, 0.30];
const SUB_TENDER_BOT_ACCEPT = [0.4, 0.8];
const SUB_TENDER_QUARTERS = 1;

/** Transfer części zysku córki do matki (stawka 30–70%) — tylko z dodatniego wyniku i w granicach gotówki. */
function transferSubsidiaryProfit(stock, earnings) {
    if (!stock.isSubsidiaryOf || !(earnings > 0)) return 0;
    const parentStock = stocks.find(s => s.symbol === stock.isSubsidiaryOf);
    const amount = parentStock ? Math.min(earnings * getProfitTransferRate(stock), Math.max(0, Number(stock.cash) || 0)) : 0;
    if (!(amount > 0)) return 0;
    transferCompanyCash(stock, parentStock, amount, 'Transfer zysku do spółki-matki');
    adjustBalanceSheet(stock, { assets: -amount, retainedEarnings: -amount });
    adjustBalanceSheet(parentStock, { assets: amount, retainedEarnings: amount });
    logEvent(`💸 Spółka zależna ${stock.name} transferuje ${formatZl(amount, 0)} zysku do ${parentStock.name}.`, 'company');
    return amount;
}

function getSubQuarter() {
    return typeof macro === 'object' && macro ? Number(macro.quarter) || 0 : 0;
}

function getParentOf(child) {
    return child?.isSubsidiaryOf ? stocks.find(s => s.symbol === child.isSubsidiaryOf && !s.isBankrupt) || null : null;
}

/** Udział matki w córce z faktów (pakiet w equityStakes). */
function getParentStake(child, parent = getParentOf(child)) {
    return parent ? (Number(parent.equityStakes?.[child.symbol]) || 0) / Math.max(1, child.totalShares) : 0;
}

function getProfitTransferRate(child) {
    const rate = Number(child?.profitTransfer);
    return Number.isFinite(rate) ? Math.max(SUB_TRANSFER_RANGE[0], Math.min(SUB_TRANSFER_RANGE[1], rate)) : SUB_TRANSFER_DEFAULT;
}

/** Mnożnik wyceny córki: mniejszościowi dostają mniej przy wyższym transferze. */
function getTransferValuationFactor(stock) {
    return stock?.isSubsidiaryOf ? 1 - (getProfitTransferRate(stock) - SUB_TRANSFER_DEFAULT) * SUB_TRANSFER_VALUATION : 1;
}

function setProfitTransfer(child, rate) {
    child.profitTransfer = Math.max(SUB_TRANSFER_RANGE[0], Math.min(SUB_TRANSFER_RANGE[1], Number(rate) || SUB_TRANSFER_DEFAULT));
    updateFundamentalRatios(child);
    return child.profitTransfer;
}

// --- Przenoszenie akcji między posiadaczami (wezwanie, spin-off reszty) ---

/** Odbiera n akcji posiadaczowi z listy getShareholders i płaci mu cenę (cash = 0 przy przekazaniu bez zapłaty). */
function takeHolderShares(holder, symbol, n, price) {
    const e = holder.entity, pay = n * price;
    const cut = (portfolio, key = 'shares') => { const h = portfolio?.[symbol]; if (!h) return; h[key] -= n; if (!(h[key] > 0)) delete portfolio[symbol]; };
    switch (holder.kind) {
        case 'player': cut(playerPortfolio); playerCash += pay; if (pay > 0) recordPayment('external:wezwanie', 'player-fund', pay, `Sprzedaż w wezwaniu: ${symbol}`); break;
        case 'wallet': cut(playerWallet.portfolio); playerWallet.cash += pay; break;
        case 'ai': cut(e.portfolio); e.cash += pay; break;
        case 'botFund': cut(e.fund.portfolio); e.fund.cash = (Number(e.fund.cash) || 0) + pay; break;
        case 'holding': cut(e.holdingPortfolio, 'quantity'); if (pay > 0) adjustCompanyCash(e, pay); break;
        case 'company': e.equityStakes[symbol] -= n; if (!(e.equityStakes[symbol] > 0)) delete e.equityStakes[symbol]; if (pay > 0) adjustCompanyCash(e, pay); break;
        case 'bank': cut(e.stockPortfolio); e.cash += pay; break;
        case 'etf': e.holdings[symbol] -= n; if (!(e.holdings[symbol] > 0)) delete e.holdings[symbol]; e.cash = (Number(e.cash) || 0) + pay; break;
        default: return 0;
    }
    return pay;
}

/** Dopisuje n akcji posiadaczowi (rodzaj jak w getShareholders). */
function giveHolderShares(holder, stock, n, price = stock.price) {
    const symbol = stock.symbol, e = holder.entity;
    const add = (portfolio, key = 'shares', priceKey = 'avgPrice') => {
        const h = portfolio[symbol] || (portfolio[symbol] = { [key]: 0, [priceKey]: price });
        h[priceKey] = ((Number(h[priceKey]) || 0) * h[key] + price * n) / (h[key] + n); h[key] += n;
    };
    switch (holder.kind) {
        case 'player': add(playerPortfolio); break;
        case 'wallet': add(playerWallet.portfolio); break;
        case 'ai': add(e.portfolio); break;
        case 'botFund': add(e.fund.portfolio); break;
        case 'holding': add(e.holdingPortfolio, 'quantity', 'purchasePrice'); break;
        case 'company': e.equityStakes = e.equityStakes || {}; e.equityStakes[symbol] = (e.equityStakes[symbol] || 0) + n; break;
        case 'bank': add(e.stockPortfolio); break;
        case 'etf': e.holdings[symbol] = (e.holdings[symbol] || 0) + n; break;
        case 'state': stock.stateOwnershipPct = (Number(stock.stateOwnershipPct) || 0) + n / stock.totalShares; // spółka państwowa od 50%, jak w transferStateShares
            if (!stock.isStateOwned && stock.stateOwnershipPct >= 0.5) { stock.isStateOwned = true; logEvent(`${stock.name} staje się spółką kontrolowaną przez państwo.`, 'state'); } break;
        case 'city': stock.cityShares = (Number(stock.cityShares) || 0) + n; break;
        case 'insiders': stock.insiderShares = (Number(stock.insiderShares) || 0) + n; break;
        default: return 0;
    }
    return n;
}

function refreshHeld(stock) {
    stock.sharesHeld = Math.min(stock.totalShares, getTrackedHeldShares(stock));
}

// --- Nowa córka koncernu ---

function foundConcernSubsidiary(concern) {
    if (!hasFreeTotalListingSlot()) return null;
    const child = foundSubsidiary(concern, { exchange: 'BRONZE', stake: getRandomInRange(...SUB_FOUND_STAKE), ignoreDomesticCap: true });
    if (child) { child.profitTransfer = getRandomInRange(0.4, 0.6); noteStrategyStat('subsFounded'); }
    return child;
}

// --- Pożyczka wewnątrzgrupowa ---

function getMarketLoanRate() {
    return typeof getLoanRate === 'function' ? getLoanRate() : 0.08;
}

function isOffMarketGroupLoan(child) {
    const loan = child?.groupLoan;
    return Boolean(loan && Math.abs(loan.rate / Math.max(1e-6, getMarketLoanRate()) - 1) > SUB_LOAN_OFF_MARKET);
}

/** Matka dokapitalizowuje córkę w kryzysie: do 20% gotówki matki; córka spłaca z zysku. */
function grantGroupLoan(parent, child, amount = null, rate = null, by = 'ceo') {
    if (!parent || !child || child.groupLoan) return 0;
    const max = Math.max(0, Number(parent.cash) || 0) * SUB_LOAN_MAX_SHARE;
    const value = Math.round(Math.min(max, amount ?? Math.max(0, (Number(child.balanceSheet?.assets) || 0) * 0.1)));
    if (!(value > 0)) return 0;
    transferCompanyCash(parent, child, value, 'Pożyczka wewnątrzgrupowa'); // matka: gotówka → należność (aktywa bez zmian)
    adjustBalanceSheet(child, { assets: value, liabilities: value });
    child.groupLoan = { principal: value, rate: rate ?? getMarketLoanRate(), quarter: getSubQuarter(), by };
    noteStrategyStat('groupLoans');
    logEvent(`🤲 ${parent.name} pożycza ${formatZl(value, 0)} spółce zależnej ${child.name} (pożyczka wewnątrzgrupowa, ${formatNumberPl((child.groupLoan.rate * 100), 1)}%).`, 'company');
    return value;
}

function serviceGroupLoan(child, parent) {
    const loan = child.groupLoan;
    if (!loan) return;
    if (!parent) { child.groupLoan = null; return; } // matki już nie ma — dług przechodzi w zwykłe zobowiązania
    const interest = loan.principal * loan.rate / 4;
    const earnings = Math.max(0, Number(child.quarterlyEarnings) || Number(child.fundamentals?.history?.at?.(-1)?.netIncome) || 0);
    const repay = Math.min(loan.principal, earnings * SUB_LOAN_REPAY);
    const pay = Math.min(Math.max(0, Number(child.cash) || 0), interest + repay);
    if (!(pay > 0)) return;
    const interestPaid = Math.min(pay, interest), principalPaid = pay - interestPaid;
    transferCompanyCash(child, parent, pay, 'Spłata pożyczki wewnątrzgrupowej');
    adjustBalanceSheet(child, { assets: -pay, liabilities: -principalPaid, retainedEarnings: -interestPaid });
    adjustBalanceSheet(parent, { assets: interestPaid, retainedEarnings: interestPaid });
    loan.principal -= principalPaid;
    if (loan.principal < 1) child.groupLoan = null;
}

// --- Usamodzielnienie ---

/** Oferta wtórna: matka schodzi do 45–49%, akcje trafiają na rynek, kurs córki −3–6%. */
function subsidiarySecondaryOffering(child, parent = getParentOf(child)) {
    if (!parent || !hasFreeListingSlot()) return null; // usamodzielniona liczy się do limitu krajowego
    const target = Math.floor(child.totalShares * getRandomInRange(0.45, 0.49));
    const sell = (parent.equityStakes?.[child.symbol] || 0) - target;
    if (!(sell > 0)) return null;
    applyPriceEffect(child.symbol, -getRandomInRange(...SUB_SECONDARY_DROP), 'negative', 'company');
    const proceeds = sell * child.price * 0.97;
    parent.equityStakes[child.symbol] = target;
    adjustCompanyCash(parent, proceeds);
    recordPayment('external:inwestorzy', parent, proceeds, `Oferta wtórna akcji ${child.symbol}`);
    refreshHeld(child);
    releaseSubsidiary(child, parent, `oferta wtórna — matka ma ${formatNumberPl((target / child.totalShares * 100), 0)}%`);
    return sell;
}

/** Spin-off reszty: pakiet matki rozdany jej akcjonariuszom (dywidenda rzeczowa), kurs matki spada o jego wartość. */
function subsidiarySpinoffRemainder(child, parent = getParentOf(child)) {
    if (!parent || !hasFreeListingSlot()) return null;
    const stake = parent.equityStakes?.[child.symbol] || 0;
    if (!(stake > 0)) return null;
    const holders = getShareholders(parent);
    let given = 0;
    for (const holder of holders) {
        const n = Math.floor(stake * holder.shares / parent.totalShares);
        if (n > 0) given += giveHolderShares(holder, child, n, child.price);
    }
    delete parent.equityStakes[child.symbol];
    refreshHeld(child); // reszta z zaokrągleń i akcji rozproszonych trafia na rynek
    parent.price = Math.max(0.01, parent.price - stake * child.price / parent.totalShares);
    if (typeof addChartEvent === 'function') addChartEvent(parent, '✂️', `Spin-off reszty pakietu ${child.symbol}`);
    releaseSubsidiary(child, parent, 'spin-off reszty pakietu — akcjonariusze matki dostają akcje córki');
    return given;
}

/** Pożyczka wewnątrzgrupowa przy wyjściu z grupy: spłata z gotówki córki, reszta umorzona (matka odpisuje należność). */
function settleGroupLoanOnExit(child, parent) {
    const loan = child.groupLoan;
    if (!loan) return;
    child.groupLoan = null;
    const pay = Math.min(loan.principal, Math.max(0, Number(child.cash) || 0));
    if (pay > 0 && parent) { transferCompanyCash(child, parent, pay, 'Spłata pożyczki wewnątrzgrupowej (wyjście z grupy)'); adjustBalanceSheet(child, { assets: -pay, liabilities: -pay }); }
    const rest = loan.principal - pay;
    if (rest > 0) {
        adjustBalanceSheet(child, { liabilities: -rest, retainedEarnings: rest });
        if (parent) adjustBalanceSheet(parent, { assets: -rest, retainedEarnings: -rest });
    }
}

function releaseSubsidiary(child, parent, how) {
    settleGroupLoanOnExit(child, parent);
    noteGenealogy('independent', parent, child, { note: how });
    child.isSubsidiaryOf = null;
    child.parentStakePct = null;
    child.profitTransfer = null;
    syncSubsidiaryLinks();
    updateFundamentalRatios(child); updateFundamentalRatios(parent);
    noteStrategyStat('subsIndependent');
    logEvent(`🕊️ ${child.name} usamodzielnia się od ${parent.name} (${how}).`, 'market');
}

// --- Wchłonięcie (przymusowy wykup) ---

/** Przy ≥ 90%: wykup reszty z premią 10–20%, połączenie spółek, segment wraca do matki, miejsce w limicie się zwalnia. */
function absorbSubsidiary(child, parent = getParentOf(child), premium = null) {
    if (!parent || getParentStake(child, parent) < SUB_SQUEEZE_THRESHOLD - 1e-9) return null;
    const price = child.price * (1 + (premium ?? getRandomInRange(...SUB_SQUEEZE_PREMIUM)));
    const parentShares = parent.equityStakes[child.symbol];
    const external = (Number(child.insiderShares) || 0) + Math.floor(child.totalShares * (Number(child.stateOwnershipPct) || 0));
    const cost = (child.totalShares - parentShares) * price;
    ensureCompanyCash(parent, cost, `Kredyt: przymusowy wykup ${child.symbol}`);
    delete parent.equityStakes[child.symbol];           // pakiet matki nie jest wypłacany
    const paid = buyOutAllHolders(child, price) + external * price;
    adjustCompanyCash(parent, -paid);
    recordPayment(parent, 'external:akcjonariusze', paid, `Przymusowy wykup akcji ${child.symbol}`);
    if (child.groupLoan) { // pożyczka znosi się w grupie: dług córki i należność matki
        const principal = child.groupLoan.principal;
        adjustBalanceSheet(child, { liabilities: -principal, retainedEarnings: principal });
        adjustBalanceSheet(parent, { assets: -principal, retainedEarnings: -principal });
        child.groupLoan = null;
    }
    // Połączenie: gotówka (przelew zmienia tylko kasę), bilans córki w całości, minus wypłata dla mniejszościowych.
    if ((Number(child.cash) || 0) > 0) transferCompanyCash(child, parent, child.cash, 'Połączenie: gotówka spółki zależnej');
    const cb = child.balanceSheet || {};
    const childAssets = Number(cb.assets) || 0, childLiab = Number(cb.liabilities) || 0;
    adjustBalanceSheet(parent, { assets: childAssets - paid, liabilities: childLiab, retainedEarnings: childAssets - childLiab - paid });
    child.cash = 0;
    mergeChildFundamentals(parent, child);
    mergeChildSegment(parent, child);
    if (parent.workforce && child.workforce) parent.workforce.employees = (Number(parent.workforce.employees) || 0) + (Number(child.workforce.employees) || 0);
    parent.absorbedCompanies = [...(parent.absorbedCompanies || []), { symbol: child.symbol, name: child.name, quarter: getSubQuarter() }].slice(-10);
    child.absorbedBy = parent.symbol;
    noteGenealogy('absorbed', parent, child);
    removeStockFromGame(child.symbol);
    child.isBankrupt = true; child.delisted = 'absorbed';
    syncSubsidiaryLinks();
    updateFundamentalRatios(parent);
    noteStrategyStat('subsAbsorbed');
    if (typeof mergeCityOffices === 'function') mergeCityOffices(parent, child); // 0.19.2b G1a
    if (typeof addChartEvent === 'function') addChartEvent(parent, '🧲', `Wchłonięcie ${child.name}`);
    logEvent(`🧲 ${parent.name} wchłania ${child.name} — przymusowy wykup reszty akcji po ${formatZl(price)} (premia), spółka znika z giełdy.`, 'market');
    return { price, paid };
}

// =================================================================================
// 0.15.1 M9: DRABINA PAKIETÓW SPÓŁKA → SPÓŁKA (25 / 50 / próg ustawy / 99%) i podkupowanie
// =================================================================================

const STAKE_CAMPAIGN_CHANCE = 0.035;         // na kwartał dla uprawnionej spółki (×2 „Mistrz marionetek”); decyzja użytkownika: 3% → 3,5%
const STAKE_PACE = [0.03, 0.08];             // tempo dokupowania: 3–8 pp udziału na kwartał
const STAKE_COOP_PCT = 0.25;
const KNF_CONCERN_SECTOR_SHARE = 0.25; // standardowa ustawa antymonopolowa (łagodna 30%, surowa 20%); cel 5–8 koncernów
const KNF_CONCERN_GIG_SHARE = 0.10;

function getExchangeLevel(stock) { return Number(exchanges[stock?.exchange]?.level) || 0; }

/** Kto może kupować pakiety: Platynowa i wyżej; Złota tylko szczególnie dobra (kondycja ≥ 3) albo bogata (gotówka ≥ 25% kap.). */
function canRunStakeCampaign(stock) {
    if (!stock || stock.assetType || stock.isBankStock || stock.isStateOwned || stock.isSubsidiaryOf || stock.isBankrupt || stock.mergerProcess) return false;
    if ((Number(stock.knfStakeBlockUntil) || -1) > getSubQuarter()) return false;
    const level = getExchangeLevel(stock);
    if (level >= 4) return true;
    return level === 3 && ((Number(stock.financialHealth) || 0) >= 3 || stock.cash >= getMarketCapValue(stock) * 0.25);
}

/** Cel: niższa ranga (kooperacja 25% także ta sama ranga); bez spółek zależnych, państwowych i w procesie M&A. */
function canBeStakeTarget(buyer, target) {
    if (!target || target === buyer || target.assetType || target.isBankStock || target.isStateOwned || target.isSubsidiaryOf || target.isBankrupt || target.mergerProcess || target.stakeCampaign) return false;
    return getExchangeLevel(target) <= getExchangeLevel(buyer);
}

function getStakePct(buyer, target) {
    return (Number(buyer.equityStakes?.[target.symbol]) || 0) / Math.max(1, target.totalShares);
}

/** Progi drabiny: 25% stałe; kontrola od progu ustawy „Próg wezwania” (66 / 75 / 90%); 99% — zdjęcie z giełdy. */
function getStakeLadder() {
    const control = Math.min(0.90, typeof getTenderThreshold === 'function' ? getTenderThreshold() : 0.66);
    return { coop: STAKE_COOP_PCT, bind: 0.5, control, delist: 0.99 };
}

function isPuppetMaster(stock) { return Boolean(stock?.ceo?.traits?.some(t => t.id === 'mistrz_marionetek')); }
function getStakeCampaignChance(buyer) { return STAKE_CAMPAIGN_CHANCE * (isPuppetMaster(buyer) ? 2 : 1); }

/** Co kwartał: nowe podkupowania, dokupowanie, progi, kontrola KNF koncernów. */
function processStakeCampaignsQuarterly() {
    const quarter = getSubQuarter();
    checkKnfConcernPower();
    for (const buyer of stocks.filter(canRunStakeCampaign)) {
        if (stocks.some(s => s.stakeCampaign?.buyer === buyer.symbol)) continue;
        if (Math.random() >= getStakeCampaignChance(buyer)) continue;
        const targets = stocks.filter(t => canBeStakeTarget(buyer, t) && buyer.cash >= getMarketCapValue(t) * 0.1);
        if (!targets.length) continue;
        const related = targets.filter(t => typeof sharesSegment === 'function' && sharesSegment(buyer, t));
        const target = getRandomElement(related.length && Math.random() < 0.7 ? related : targets);
        const ladder = getStakeLadder();
        const sameRank = getExchangeLevel(target) === getExchangeLevel(buyer);
        const roll = Math.random();
        const goal = sameRank ? ladder.coop : roll < 0.35 ? ladder.coop : roll < 0.7 ? 0.51 : roll < 0.9 ? ladder.control : ladder.delist;
        target.stakeCampaign = { buyer: buyer.symbol, goal, pace: isPuppetMaster(buyer) ? STAKE_PACE[1] : getRandomInRange(...STAKE_PACE), start: quarter, reached: [], tender: false, maxPrice: target.price };
        noteGenealogy('stake', buyer, target, { pct: getStakePct(buyer, target), note: `rozpoczyna podkupowanie (cel ${Math.round(goal * 100)}%)` });
        logEvent(`🧩 ${buyer.name} zaczyna podkupywać akcje ${target.name} (cel ${Math.round(goal * 100)}%).`, 'market');
    }
    for (const target of stocks.filter(s => s.stakeCampaign && !s.isBankrupt)) advanceStakeCampaign(target);
}

/** Kwartał podkupowania: rynek (z wpływem na cenę), potem pakiety botów po cenie rezerwowej; nakaz wezwania po 50%. */
function advanceStakeCampaign(target) {
    const c = target.stakeCampaign;
    const buyer = stocks.find(s => s.symbol === c.buyer);
    if (!buyer || buyer.isBankrupt || target.isSubsidiaryOf && target.isSubsidiaryOf !== buyer.symbol) { target.stakeCampaign = null; return; }
    const pct = getStakePct(buyer, target);
    if (pct >= c.goal - 1e-6) { target.stakeCampaign = null; return; }
    const step = c.tender ? Math.max(0, Math.min(c.goal, c.tenderTo || c.goal) - pct) : Math.min(c.pace, c.goal - pct); // nakaz wezwania: od razu do progu ustawy
    let need = Math.floor(step * target.totalShares);
    let spent = 0, bought = 0;
    const budget = Math.max(0, buyer.cash * 0.8);
    // 1. rynek
    const market = Math.min(need, getAvailableShares(target), Math.floor(budget / Math.max(0.01, target.price)));
    if (market > 0) {
        const price = target.price;
        spent += market * price; bought += market; need -= market;
        target.sharesHeld = (Number(target.sharesHeld) || 0) + market;
        if (typeof applyTradeImpact === 'function') applyTradeImpact(target, market, 1);
        c.maxPrice = Math.max(c.maxPrice, price);
    }
    // 2. pakiety botów (cena rezerwowa z M4; nakaz wezwania — po najwyższej cenie)
    for (const holder of getShareholders(target)) {
        if (need <= 0 || !['ai', 'botFund'].includes(holder.kind)) continue;
        const h = typeof getBlockHolder === 'function' ? getBlockHolder(target, holder.id) : null;
        if (!h) continue;
        const reserve = getBlockReservePrice(target, h);
        const price = c.tender ? Math.max(c.maxPrice, reserve) : reserve;
        const n = Math.min(need, Math.floor(h.shares), Math.floor((budget - spent) / Math.max(0.01, price)));
        if (!(n > 0)) continue;
        const pos = h.kind === 'ai' ? h.entity.portfolio[target.symbol] : h.entity.fund.portfolio[target.symbol];
        pos.shares -= n;
        if (pos.shares <= 0.001) { if (h.kind === 'ai') delete h.entity.portfolio[target.symbol]; else delete h.entity.fund.portfolio[target.symbol]; }
        if (h.kind === 'ai') h.entity.cash += n * price; else h.entity.fund.cash += n * price;
        spent += n * price; bought += n; need -= n;
        c.maxPrice = Math.max(c.maxPrice, price);
    }
    if (!(bought > 0)) { if (getSubQuarter() - c.start > 12) target.stakeCampaign = null; return; } // brak podaży — po 3 latach rezygnuje
    adjustCompanyCash(buyer, -spent); // gotówka → pakiet (aktywa bez zmian)
    buyer.equityStakes = buyer.equityStakes || {};
    buyer.equityStakes[target.symbol] = (Number(buyer.equityStakes[target.symbol]) || 0) + bought;
    c.tender = false;
    applyStakeThresholds(buyer, target);
    if (getStakePct(buyer, target) >= c.goal - 1e-6 && target.stakeCampaign === c) target.stakeCampaign = null;
}

/** Skutki progów (raz każdy). */
function applyStakeThresholds(buyer, target) {
    const c = target.stakeCampaign || { reached: [] };
    const pct = getStakePct(buyer, target);
    const ladder = getStakeLadder();
    const reach = (key, fn) => { if (!c.reached.includes(key)) { c.reached.push(key); fn(); } };
    if (pct >= ladder.coop) reach('coop', () => {
        if (typeof canCooperate === 'function' && canCooperate(buyer, target)) startCooperation(buyer, target, 'stake');
        noteGenealogy('stake', buyer, target, { pct, note: 'powiązanie (25%+)' });
        logEvent(`🔗 ${buyer.name} ma ${Math.round(pct * 100)}% ${target.name} — powiązanie i kooperacja.`, 'company');
    });
    if (pct > ladder.bind) reach('bind', () => {
        makeSubsidiary(buyer, target);
        target.parentStakePct = pct;
        target.profitTransfer = getRandomInRange(0.4, 0.6);
        installPuppetCeo(target, buyer);
        if (typeof syncSubsidiaryLinks === 'function') syncSubsidiaryLinks();
        if (ladder.control > pct) { c.tender = true; c.tenderTo = ladder.control; c.goal = Math.max(c.goal, ladder.control); } // ustawa: przekroczenie 50% → nakaz wezwania do progu
        logEvent(`🪢 ${buyer.name} przejmuje kontrolę nad ${target.name} (${Math.round(pct * 100)}%) — nowy prezes z nadania matki.`, 'company');
    });
    if (pct >= ladder.control) reach('control', () => {
        if (!target.originalName) target.originalName = target.name;
        const prefix = buyer.name.split(' ')[0];
        if (!target.name.startsWith(prefix)) { target.name = `${prefix} ${target.originalName}`; noteGenealogy('rename', buyer, target, { note: target.name }); }
        target.marginAdj = (Number(target.marginAdj) || 0) + 0.01 / Math.max(0.05, getSectorProfile(target).margin); // wspólne zakupy: +1 pp marży
        if (typeof setCompanyDividendPolicy === 'function') setCompanyDividendPolicy(target, 'Aggressive');
        logEvent(`🏷️ ${target.originalName} zmienia nazwę na ${target.name} — ${buyer.name} ma ${Math.round(pct * 100)}%.`, 'company');
    });
    if (pct >= ladder.delist - 1e-6) reach('delist', () => {
        if (typeof absorbSubsidiary === 'function') absorbSubsidiary(target, buyer, 0.05);
    });
}

/** Prezes-marionetka: cecha „Marionetka <nazwa matki>” — głosuje jak matka, nie broni się przed nią. */
function installPuppetCeo(target, parent) {
    generateCEO(target, true);
    target.ceo.traits = [...(target.ceo.traits || []).filter(t => t.id !== 'marionetka'), { id: 'marionetka', name: `Marionetka ${parent.name}`, rarity: 'hidden', of: parent.symbol }];
}

function isPuppetOf(stock, parentSymbol) {
    return Boolean(stock?.ceo?.traits?.some(t => t.id === 'marionetka' && t.of === parentSymbol));
}

/** KNF: koncern (z córkami) > 30% kapitalizacji sektora albo > 10% rynku → blokada podkupowań na 4 kw. (szansa = skuteczność). */
function checkKnfConcernPower() {
    if (typeof oversight !== 'object' || typeof getInstitutionEffectiveness !== 'function') return;
    const eff = getInstitutionEffectiveness(oversight.knf);
    const listed = stocks.filter(s => !s.assetType && !s.isBankrupt);
    const market = listed.reduce((sum, s) => sum + getMarketCapValue(s), 0);
    for (const parent of listed.filter(s => !s.isSubsidiaryOf && stocks.some(c => c.isSubsidiaryOf === s.symbol))) {
        const group = [parent, ...listed.filter(c => c.isSubsidiaryOf === parent.symbol)];
        const groupCap = group.reduce((sum, s) => sum + getMarketCapValue(s), 0);
        const sector = getMainSector(parent);
        const sectorCap = listed.filter(s => getMainSector(s) === sector).reduce((sum, s) => sum + getMarketCapValue(s), 0);
        const sectorLimit = typeof getAntitrustLevel === 'function' ? getAntitrustLevel().concern : KNF_CONCERN_SECTOR_SHARE;
        if (!(groupCap > sectorCap * sectorLimit || groupCap > market * KNF_CONCERN_GIG_SHARE)) continue;
        if ((Number(parent.knfStakeBlockUntil) || -1) > getSubQuarter() || Math.random() >= eff) continue;
        parent.knfStakeBlockUntil = getSubQuarter() + 4;
        for (const t of stocks.filter(s => s.stakeCampaign?.buyer === parent.symbol)) t.stakeCampaign = null;
        logEvent(`🛡️ KNF ogranicza koncern ${parent.name}: za duży udział w rynku — wstrzymane podkupowania na 4 kw.`, 'state');
        // Surowa ustawa antymonopolowa: nakaz sprzedaży pakietu kontrolnego największej córki (rozbicie koncernu).
        if (Number(society?.laws?.antitrust) === 2 && Math.random() < 0.5) {
            const child = listed.filter(c => c.isSubsidiaryOf === parent.symbol).sort((x, y) => getMarketCapValue(y) - getMarketCapValue(x))[0];
            if (child && typeof sellControllingStake === 'function' && sellControllingStake(child, parent)) logEvent(`⚖️ Ustawa antymonopolowa: ${parent.name} musi sprzedać kontrolę nad ${child.name} — rozbicie koncernu.`, 'state');
        }
    }
}

function mergeChildFundamentals(parent, child) {
    const pf = parent.fundamentals, cf = child.fundamentals;
    if (!pf || !cf) return;
    pf.revenue = (Number(pf.revenue) || 0) + (Number(cf.revenue) || 0);
    const ph = pf.history || [], ch = cf.history || [];
    for (let i = 1; i <= Math.min(ph.length, ch.length); i++) {
        const p = ph[ph.length - i], c = ch[ch.length - i];
        for (const key of Object.keys(c)) if (typeof c[key] === 'number' && typeof p[key] === 'number' && key !== 'eps') p[key] += c[key];
        if (Number.isFinite(p.netIncome)) p.eps = p.netIncome / Math.max(1, parent.totalShares);
    }
    parent.fixedExpenses = (Number(parent.fixedExpenses) || 0) + (Number(child.fixedExpenses) || 0);
}

/** Segment córki wraca do matki z udziałem wg przychodów (najwyżej 3 segmenty: nadmiar dopisany do głównego). */
function mergeChildSegment(parent, child) {
    if (!isValidSegmentList(parent.segments)) return;
    const pr = Math.max(1, Number(parent.fundamentals?.revenue) || 1), cr = Math.max(0, Number(child.fundamentals?.revenue) || 0);
    const share = Math.min(0.6, cr / pr); // revenue matki zawiera już przychody córki
    const sector = getMainSector(child);
    const existing = parent.segments.find(seg => seg.sector === sector);
    if (existing || parent.segments.length >= 3 || !sector || share < 0.05 || wouldExceedDiversity(parent, sector)) { // segment < 5% przychodów (albo ponad limit różnorodności) dopisany do głównego
        parent.segments.forEach(seg => { seg.share *= 1 - share; });
        (existing || [...parent.segments].sort((a, b) => b.share - a.share)[0]).share += share;
        refreshSectorsFromSegments(parent);
    } else addStockSegment(parent, sector, share, getMainSubsector(child));
}

// --- Sprzedaż pakietu kontrolnego i wezwanie ---

/** Kupujący pakiet kontrolny: koncern (spółka) albo bot z gotówką; przy pełnym limicie krajowym tylko koncern. */
function pickControlBuyer(child, parent, cost) {
    const companies = stocks.filter(s => s !== parent && s !== child && isConcern(s) && (Number(s.cash) || 0) >= cost * 1.1)
        .map(s => ({ kind: 'company', id: `${s.symbol}:stake`, name: s.name, entity: s }));
    const bots = hasFreeListingSlot() ? aiCompetitors.filter(ai => !ai.isMafia && (Number(ai.cash) || 0) >= cost * 1.1).map(ai => ({ kind: 'ai', id: ai.id, name: ai.name, entity: ai })) : [];
    const options = [...companies, ...bots];
    return options.length ? getRandomElement(options) : null;
}

/** Matka sprzedaje cały pakiet z premią za kontrolę; kupujący ogłasza wezwanie po tej samej cenie. */
function sellControllingStake(child, parent = getParentOf(child), buyer = null, premium = null) {
    if (!parent || child.tender) return null;
    const stake = parent.equityStakes?.[child.symbol] || 0;
    if (stake <= child.totalShares * 0.5) return null;
    const price = child.price * (1 + (premium ?? getRandomInRange(...SUB_CONTROL_PREMIUM)));
    const cost = stake * price;
    buyer = buyer || pickControlBuyer(child, parent, cost);
    if (!buyer) return null;
    if (buyer.kind === 'company') { ensureCompanyCash(buyer.entity, cost, `Kredyt: pakiet ${child.symbol}`); adjustCompanyCash(buyer.entity, -cost); }
    else buyer.entity.cash -= cost;
    delete parent.equityStakes[child.symbol];
    adjustCompanyCash(parent, cost);
    recordPayment(buyer.kind === 'company' ? buyer.entity : `external:${buyer.id}`, parent, cost, `Pakiet kontrolny ${child.symbol}`);
    giveHolderShares(buyer, child, stake, price);
    noteGenealogy('controlSold', parent, child, { pct: stake / child.totalShares, note: `kupuje ${buyer.name}` });
    if (buyer.kind === 'company') noteGenealogy('stake', buyer.entity, child, { pct: stake / child.totalShares, note: `pakiet kontrolny od ${parent.symbol}` });
    settleGroupLoanOnExit(child, parent);
    child.isSubsidiaryOf = null; child.parentStakePct = null;
    if (buyer.kind === 'company') { child.isSubsidiaryOf = buyer.entity.symbol; child.parentStakePct = stake / child.totalShares; child.profitTransfer = getRandomInRange(0.4, 0.6); }
    syncSubsidiaryLinks();
    child.tender = { buyerKind: buyer.kind, buyerId: buyer.kind === 'company' ? buyer.entity.symbol : buyer.id, buyerName: buyer.name, price, from: parent.symbol, until: getSubQuarter() + SUB_TENDER_QUARTERS, accepted: 0 };
    noteStrategyStat('subsSold');
    logEvent(`🤝 ${parent.name} sprzedaje pakiet kontrolny ${child.name} (${formatNumberPl((stake / child.totalShares * 100), 0)}%) — kupuje ${buyer.name} po ${formatZl(price)} (premia za kontrolę). Wezwanie na resztę akcji po tej samej cenie.`, 'market');
    runTenderForBots(child);
    const held = (playerPortfolio[child.symbol]?.shares || 0) + (playerWallet?.portfolio?.[child.symbol]?.shares || 0);
    if (held > 0 && typeof addMail === 'function') {
        addMail({ sender: CORPORATION_SENDER, subject: `📣 Wezwanie: ${buyer.name} kupuje akcje ${child.name}`, body: `${buyer.name} przejął pakiet kontrolny ${child.name} od ${parent.name} i wzywa do sprzedaży pozostałych akcji po ${formatZl(price)} (ta sama cena co za pakiet). Możesz sprzedać albo zostać akcjonariuszem mniejszościowym. Wezwanie trwa do końca przyszłego kwartału.`, importance: 3, symbol: child.symbol, pinned: true, action: { type: 'tender', symbol: child.symbol } });
        if (typeof unlockAcademyEntry === 'function') { unlockAcademyEntry('wezwanie', `${child.name}: wezwanie ${buyer.name}`); unlockAcademyEntry('premiaKontrola'); }
    }
    return child.tender;
}

function getTenderBuyer(child) {
    const t = child.tender;
    if (!t) return null;
    if (t.buyerKind === 'state') return { kind: 'state', id: 'state', name: t.buyerName, entity: null }; // 0.19.1a A10: upaństwowienie
    if (t.buyerKind === 'company') { const s = stocks.find(x => x.symbol === t.buyerId && !x.isBankrupt); return s ? { kind: 'company', id: `${s.symbol}:stake`, name: s.name, entity: s } : null; }
    const ai = aiCompetitors.find(a => a.id === t.buyerId);
    return ai ? { kind: 'ai', id: ai.id, name: ai.name, entity: ai } : null;
}

/** Sprzedaż w wezwaniu: akcje przechodzą do wzywającego, sprzedający dostaje cenę wezwania. */
function sellIntoTender(child, holder, n = holder.shares) {
    const t = child.tender, buyer = getTenderBuyer(child);
    if (!t || !buyer || !(n > 0)) return 0;
    if (buyer.kind === 'state' && !((n = buyForState(child, n, holder.kind === 'player' || holder.kind === 'wallet')) > 0)) return 0;
    const cost = n * t.price;
    if (buyer.kind === 'state') { /* zapłacone w buyForState */ }
    else if (buyer.kind === 'company') { ensureCompanyCash(buyer.entity, cost, `Kredyt: wezwanie ${child.symbol}`); adjustCompanyCash(buyer.entity, -cost); }
    else buyer.entity.cash -= cost;
    takeHolderShares(holder, child.symbol, n, t.price);
    giveHolderShares(buyer, child, n, t.price);
    t.accepted += n;
    if (buyer.kind === 'company' && child.isSubsidiaryOf === buyer.entity.symbol) child.parentStakePct = getParentStake(child, buyer.entity);
    refreshHeld(child);
    return cost;
}

const TENDER_SELLER_KINDS = ['ai', 'botFund', 'holding', 'company', 'bank', 'etf'];

/** Boty, fundusze, banki, ETF-y i inne spółki decydują od razu (40–80% przyjmuje). */
function runTenderForBots(child) {
    const t = child.tender, buyer = getTenderBuyer(child);
    if (!t || !buyer) return;
    const acceptShare = getRandomInRange(...SUB_TENDER_BOT_ACCEPT);
    for (const holder of getShareholders(child)) {
        if (!TENDER_SELLER_KINDS.includes(holder.kind) || holder.id === buyer.id) continue;
        if (Math.random() < acceptShare) sellIntoTender(child, holder);
    }
}

/** Gracz: sprzedaż w wezwaniu (fundusz i konto prywatne) albo pozostanie. */
function playerTenderDecision(symbol, choice) {
    const child = stocks.find(s => s.symbol === symbol);
    if (!child?.tender) { showToast('Wezwanie już się zakończyło.', 'default'); return false; }
    if (choice !== 'sell') { logEvent(`🧍 Zostajesz akcjonariuszem mniejszościowym ${child.name}.`, 'review'); return true; }
    let raised = 0;
    for (const holder of getShareholders(child).filter(h => h.kind === 'player' || h.kind === 'wallet')) raised += sellIntoTender(child, holder);
    if (!(raised > 0)) { showToast('Wezwanie nie przyjmuje już akcji.', 'default'); return false; }
    showToast(`Sprzedano akcje ${child.name} w wezwaniu: ${formatZl(raised, 0)}.`, 'success');
    if (typeof unlockAcademyEntry === 'function') unlockAcademyEntry('wezwanie');
    return true;
}

// --- Czerwona flaga matka–córka ---

function getGroupRedFlag(stock) {
    const child = stock.groupLoan ? stock : null;
    if (child && isOffMarketGroupLoan(child)) return { id: 'groupLoan', label: 'Transakcje z podmiotami powiązanymi', desc: `Pożyczka wewnątrzgrupowa ${formatNumberPl((child.groupLoan.rate * 100), 1)}% vs rynek ${formatNumberPl((getMarketLoanRate() * 100), 1)}% — warunki odbiegają od rynkowych o ponad 10%.` };
    for (const symbol of stock.subsidiaries || []) {
        const c = stocks.find(s => s.symbol === symbol);
        if (c && isOffMarketGroupLoan(c)) return { id: 'groupLoan', label: 'Transakcje z podmiotami powiązanymi', desc: `Pożyczka dla ${c.name}: ${formatNumberPl((c.groupLoan.rate * 100), 1)}% vs rynek ${formatNumberPl((getMarketLoanRate() * 100), 1)}%.` };
    }
    return null;
}

// --- Gracz-większościowiec matki ---

function canPlayerManageSubsidiary(child) {
    const parent = getParentOf(child);
    return Boolean(parent && canFundControlAgm(parent));
}

function playerSubsidiaryAction(childSymbol, action, value = null) {
    const child = stocks.find(s => s.symbol === childSymbol), parent = getParentOf(child);
    if (!child || !parent || !canFundControlAgm(parent)) { showToast('Sterować córką może tylko większościowiec matki.', 'warning'); return null; }
    let result = null;
    if (action === 'transfer') { result = setProfitTransfer(child, value); showToast(`Transfer zysku ${child.name}: ${formatNumberPl((result * 100), 0)}%.`, 'success'); }
    else if (action === 'loan') { result = grantGroupLoan(parent, child, null, getMarketLoanRate() * (Number(value) || 1), 'player'); showToast(result ? `Pożyczka ${formatZl(result, 0)}${isOffMarketGroupLoan(child) ? ' — warunki nierynkowe: czerwona flaga' : ''}.` : 'Pożyczka niemożliwa (trwa już albo brak gotówki matki).', result ? 'success' : 'warning'); }
    else if (action === 'policy') { parent.groupPolicy = Boolean(value); applyGroupPolicy(parent); result = parent.groupPolicy; }
    else if (action === 'secondary') result = subsidiarySecondaryOffering(child, parent);
    else if (action === 'spinoff') result = subsidiarySpinoffRemainder(child, parent);
    else if (action === 'absorb') result = absorbSubsidiary(child, parent);
    else if (action === 'sell') result = sellControllingStake(child, parent);
    if (result === null && ['secondary', 'spinoff', 'absorb', 'sell'].includes(action)) showToast('Warunki niespełnione (limit spółek, udział matki, brak kupującego).', 'warning');
    if (typeof unlockAcademyEntry === 'function') unlockAcademyEntry(action === 'absorb' ? 'squeezeOut' : action === 'sell' ? 'premiaKontrola' : 'grupaKapitalowa');
    if (typeof renderCompanyCard === 'function') renderCompanyCard();
    return result;
}

function applyGroupPolicy(parent) {
    if (!parent.groupPolicy || !parent.workforce?.policy) return;
    for (const symbol of parent.subsidiaries || []) {
        const c = stocks.find(s => s.symbol === symbol);
        if (c?.workforce) c.workforce.policy = parent.workforce.policy;
    }
}

// --- Pętla kwartalna ---

function processSubsidiariesQuarterly(quarter = getSubQuarter()) {
    for (const child of [...stocks]) {
        if (child.isBankrupt) continue;
        if (child.tender && (child.tender.buyerKind === 'state' ? quarter >= child.tender.until : quarter > child.tender.until)) { if (child.tender.buyerKind === 'state') endStateTender(child); child.tender = null; } // koniec wezwania; państwo: z końcem kwartału `until` (krok jest przed macro.quarter++)
        if (!child.isSubsidiaryOf) continue;
        const parent = getParentOf(child);
        if (!parent) { settleGroupLoanOnExit(child, null); child.isSubsidiaryOf = null; continue; }
        child.parentStakePct = getParentStake(child, parent) || child.parentStakePct;
        serviceGroupLoan(child, parent);
        const playerRuns = canFundControlAgm(parent); // gracz decyduje sam (UI); prezes matki tylko pożycza w kryzysie
        const crisis = (Number(child.financialHealth) || 0) <= -2 || (Number(child.cash) || 0) < (Number(child.balanceSheet?.assets) || 0) * 0.02;
        if (crisis && !child.groupLoan && !playerRuns) grantGroupLoan(parent, child);
        if (playerRuns) continue;
        const stake = getParentStake(child, parent);
        const strictness = 1 + 2 * getListingStrictness(); // 0.15.4 P5: zatłoczony rynek — córki wchłaniane do 3 razy chętniej
        if (stake >= SUB_SQUEEZE_THRESHOLD - 1e-9) { if (Math.random() < SUB_SQUEEZE_CHANCE * strictness) absorbSubsidiary(child, parent); continue; }
        if (stake >= SUB_CREEP_MIN && Math.random() < SUB_CREEP_CHANCE * strictness) creepSubsidiaryStake(child, parent);
        const roll = Math.random();
        if (roll < SUB_INDEPENDENCE_CHANCE) { if (Math.random() < 0.5) subsidiarySecondaryOffering(child, parent); else subsidiarySpinoffRemainder(child, parent); }
        else if (roll < SUB_INDEPENDENCE_CHANCE + SUB_SALE_CHANCE) sellControllingStake(child, parent);
    }
    for (const concern of stocks.filter(s => isConcern(s) && !canFundControlAgm(s))) {
        if (getSubsidiaryCount(concern) < 3 && Math.random() < SUB_FOUND_CHANCE) foundConcernSubsidiary(concern);
    }
    for (const parent of stocks.filter(s => s.groupPolicy)) applyGroupPolicy(parent);
}

/** Matka z ≥ 65% dokupuje z rynku do 5% akcji córki (droga do 90% i wchłonięcia). */
function creepSubsidiaryStake(child, parent) {
    const n = Math.min(getAvailableShares(child), Math.floor(child.totalShares * SUB_CREEP_STEP));
    const cost = n * child.price * 1.02;
    if (!(n > 0) || (Number(parent.cash) || 0) < cost * 2) return 0;
    adjustCompanyCash(parent, -cost);
    recordPayment(parent, 'external:rynek', cost, `Skup akcji ${child.symbol}`);
    parent.equityStakes[child.symbol] = (parent.equityStakes[child.symbol] || 0) + n;
    refreshHeld(child);
    applyTradeImpact(child, n, 1);
    return n;
}

// 0.16.11 K0: pochodzenie spółki startowej (decyzje użytkownika, plany/lista_firm_startowych.md). PL = tylko przy starcie z Polski,
// UNI = w każdym kraju startowym, DE/US = firma tego kraju (przy innym starcie istnieje tylko jako zagraniczna z countries_data.js). Nie zapisujemy.
const PL_ORIGIN_SYMBOLS = ['HUT', 'MTP', 'DRZ', 'OGP', 'PES', 'NAG', 'ZST', 'SLS', 'GRT', 'CFL', 'PKC', 'TIR', 'WZM', 'PIX', 'SUM', 'WIP', 'FIX', 'DRH', 'BAL', 'LEK', 'DPB', 'WPY', 'KRO', 'PLX', 'BTX', 'ANN', 'SIK', 'KRA', 'STM', 'SKP', 'BOR', 'BEW', 'ORT', 'ENG', 'TRN', 'PUR', 'NOC', 'GIEB', 'UnG', 'PZB', 'ORZD', 'HUSA', 'BPIG', 'MAJB'];
const COMPANY_ORIGIN_OVERRIDES = { WiS: 'DE', DMPC: 'US', CBK: 'DE', SPK: 'DE', VBK: 'DE', IBK: 'DE', DGH: 'DE' }; // + banki startowe kraju (COUNTRY_BANK_DEFS) // firmy z countries_data.js: krajowe tylko przy starcie ze swojego kraju
function getCompanyOrigin(stock) {
    if (!stock) return 'UNI';
    return stock.origin || COMPANY_ORIGIN_OVERRIDES[stock.symbol] || (PL_ORIGIN_SYMBOLS.includes(stock.symbol) ? 'PL' : 'UNI');
}
// 0.16.11 K0: symbole giełdowe banków startowych (stare BKINV1/BKINV3/BKCORP3 → SPR/RPK/BPIG); pozostałe BK + id.
const BANK_SYMBOL_OVERRIDES = { inv1: 'SPR', inv2: 'GBK', inv3: 'RPK', corp2: 'KRUP', corp3: 'BPIG' };
const LEGACY_BANK_SYMBOLS = { BKINV1: 'SPR', BKINV2: 'GBK', BKINV3: 'RPK', BKCORP2: 'KRUP', BKCORP3: 'BPIG' }; // przegląd 2026-11-08: GBK, KRUP
// Przegląd 2026-11-08 pkt 4: poprawione nazwy spółek startowych (stary zapis dostaje nowe nazwy przy wczytaniu).
const LEGACY_COMPANY_NAMES = { 'Quick Buissness Finance': 'Quick Business Finance', 'Krajoznawsto Obce': 'Krajoznawstwo Obce', 'Hospital rental': 'Wynajem Szpitali',
    'Kopalnie Węgla Mine': 'Kopalnie Węgla', 'Krupiewicz Group S.A': 'Krupiewicz Group S.A.', 'WRONA': 'Wrona', 'LOMBARDEX S.A.': 'Lombardex S.A.',
    'PKP Cargo': 'PolKolej Cargo', 'Energa': 'Energix Pomorze', 'Tauron': 'Taurus Energia', 'Uniwersytet Gdański': 'Uniwersytet Nadmorski', 'GUM Med Research': 'Gama Med Research', 'Lotos Aerospace': 'Albatros Aerospace' }; // 0.19.1a E5: bez prawdziwych marek
function isBankListed(bank) { const symbol = getBankSymbol(bank); return stocks.some(s => !s.isBankrupt && ((s.bankData && s.bankData.id === bank.id) || s.symbol === symbol)); } // 0.19.1a E1
function getBankSymbol(bank) { return bank.symbol || BANK_SYMBOL_OVERRIDES[bank.id] || `BK${bank.id.toUpperCase()}`; }
/** Migracja zapisu: stare symbole banków w całym snapshocie (klucze portfeli i wartości symbol). */
function migrateLegacyBankSymbols(snapshot) {
    const json = JSON.stringify(snapshot);
    const symbols = new RegExp(`"(${Object.keys(LEGACY_BANK_SYMBOLS).join('|')})"`, 'g');
    const names = new RegExp(`"(${Object.keys(LEGACY_COMPANY_NAMES).map(name => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})"`, 'g');
    if (!symbols.test(json) && !names.test(json)) return snapshot;
    // pełne wartości w cudzysłowie: klucze portfeli, pola symbol i name, odwołania w obietnicach i postach Tied
    return JSON.parse(json.replace(symbols, (m, key) => `"${LEGACY_BANK_SYMBOLS[key]}"`).replace(names, (m, key) => `"${LEGACY_COMPANY_NAMES[key]}"`));
}
