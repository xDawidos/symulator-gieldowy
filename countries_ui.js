// =================================================================================
// 0.16.2 UI: lotnisko i bilety (zakładka „Lotnisko” w oknie Miasto), rynki zagraniczne, karta kraju.
// Komponenty 0.14.5 (bank-card, asset-mini-table, tab-btn), ikony walut z flags.js, bez emoji, kolor nigdy jedynym nośnikiem.
// Warstwa wyświetlania jest osobno od logiki (countries.js: bilety i dostęp), żeby w 0.16.5 okno lotniska przeniosło się na stronę
// „Ferie i wakacje” w Internecie: wystarczy wywołać `renderAirportWindow(id)` z innym kontenerem.
// =================================================================================

/** Haczyk animacji po zakupie biletu: samolot startuje w chmury (ok. 2 s, pomijalna, wyłączona przy prefers-reduced-motion); rysuje `playTicketFlight`. */
function onTicketPurchased(country, opened) {
    const def = COUNTRY_DEFS[country];
    if (typeof showToast === 'function') showToast(`Bilet na rynek: ${def?.name || country}${opened ? ' — giełda kraju się otwiera.' : '.'}`, 'success');
    let reduced = false;
    try { reduced = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { reduced = false; }
    if (!reduced && typeof document !== 'undefined') document.dispatchEvent(new CustomEvent('ticket-flight', { detail: { country, durationMs: 2000, skippable: true } }));
}

/** Animacja lotu po zakupie biletu: scena nad grą, znika sama po `durationMs`; klik lub Esc/Enter/Spacja pomija. Bez fokusu i pauzy gry; toast zapowiada zakup czytnikom ekranu. */
function playTicketFlight({ country, durationMs = 2000 } = {}) {
    document.querySelector('.ticket-flight')?.remove();
    const el = document.createElement('div');
    el.className = 'ticket-flight'; el.setAttribute('aria-hidden', 'true'); el.style.setProperty('--flight-ms', `${durationMs}ms`);
    el.innerHTML = `<div class="ticket-flight-scene"><svg viewBox="0 0 360 130" width="100%">
            <g class="tf-cloud tf-cloud-a"><ellipse cx="300" cy="34" rx="30" ry="9"/><ellipse cx="288" cy="27" rx="15" ry="9"/></g>
            <g class="tf-cloud tf-cloud-b"><ellipse cx="190" cy="56" rx="24" ry="7"/><ellipse cx="200" cy="50" rx="12" ry="7"/></g>
            <line class="tf-runway" x1="0" y1="112" x2="360" y2="112"/>
            <g class="tf-plane"><path d="M2 15 8 5h5l7 8h19c6 0 11 1 11 3s-5 3-11 3H12c-5 0-10-1-10-4zM26 19 17 29h6l13-10zM24 13l-6-8h5l11 8z"/></g>
        </svg><p>Lot: ${escapeHtml(getHomeCityLabel())} → ${escapeHtml(COUNTRY_DEFS[country]?.name || country)}</p><small>Kliknij, aby pominąć</small></div>`;
    const end = () => { clearTimeout(timer); el.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = e => { if (['Escape', 'Enter', ' '].includes(e.key)) end(); };
    const timer = setTimeout(end, durationMs);
    el.addEventListener('click', end);
    document.addEventListener('keydown', onKey);
    document.body.appendChild(el);
    return el;
}
if (typeof document !== 'undefined') document.addEventListener('ticket-flight', e => { if (document.getElementById('toast-notification')) playTicketFlight(e.detail); }); // poza testami (bez paska powiadomień)

/** Okno lotniska: stan budowy, ceny biletów, zakup. `targetId`: kontener (domyślnie zakładka Miasto → Lotnisko). */
function renderAirportWindow(targetId = 'city-content-airport', { tickets = false } = {}) {
    const root = document.getElementById(targetId);
    if (!root) return;
    const built = isAirportBuilt(), building = isAirportInProgress();
    const status = built ? 'Lotnisko stoi — bilety są w sprzedaży.'
        : building ? 'Lotnisko jest w budowie (projekt państwa, przetarg dla firm budowlanych).'
            : 'Lotnisko jeszcze nie powstało. Państwo może je zlecić przez przetarg budowlany; bez niego nie kupisz biletów.';
    const orderBtn = !built && !building ? `<button class="btn-primary" onclick="airportUiOrder()">Zleć budowę lotniska</button>` : '';
    const rows = !tickets ? '' : Object.values(COUNTRY_DEFS).map(def => {
        const has = hasTicket('player', def.id), price = getTicketPrice(def.id), joined = isCountryJoined(def.id);
        const action = has ? `<span class="text-muted">masz bilet</span> <button class="btn-ghost" onclick="feriePickCountry('${def.id}')">Zobacz rynek</button>` : `<button class="btn-ghost" ${built ? '' : 'disabled'} onclick="airportUiBuy('${def.id}')">Kup bilet za ${formatZl(price, 0)}</button>`;
        return `<tr><td><strong>${escapeHtml(def.name)}</strong></td><td>${currencyIcon(def.currency, 14)} ${def.currency}</td>
            <td>${escapeHtml(def.operator.name)}</td><td>${joined ? 'giełda otwarta' : 'jeszcze zamknięta (pierwszy bilet ją otworzy)'}</td><td class="text-right">${action}</td></tr>`;
    }).join('');
    root.innerHTML = `${tickets && typeof renderMarketClockCard === 'function' ? renderMarketClockCard() : ''}<div class="bank-card"><header class="bank-card-head"><span class="bank-card-icon">${uiIcon('rynek', 20)}</span><div><h4>Lotnisko i bilety</h4><span class="bank-card-type">licencje na rynki zagraniczne</span></div></header>
        <p class="text-sm" aria-live="polite">${status}</p>${orderBtn}
        ${tickets ? `<table class="asset-mini-table w-full"><thead><tr><th>Rynek</th><th>Waluta</th><th>Operator</th><th>Stan</th><th></th></tr></thead><tbody>${rows}</tbody></table>` : `<div class="btn-row"><button class="btn-ghost" onclick="openInternetPage('ferie')">Bilety: Internet → Ferie i wakacje</button></div>`}
        <p class="text-sm text-muted">Bilet kupujesz z gotówki funduszu (od ${formatZl(TICKET_RULES.min, 0)}). Z biletem kupujesz spółki kraju przez kantor z prowizją ${formatNumberPl(COUNTRY_RULES.commission * 100, 1)}% (na rynku krajowym 0,25%). Każdy inwestor ma bilet osobno, a każdy sprzedany bilet daje Turystyce małą premię.</p></div>`;
}

function airportUiOrder() {
    const r = orderAirport();
    showToast(r.ok ? 'Państwo ogłasza przetarg na lotnisko.' : r.reason, r.ok ? 'success' : 'warning');
    refreshAirportViews();
}

function refreshAirportViews() {
    if (document.getElementById('city-content-airport')) renderAirportWindow();
    if (document.getElementById('net-ferie-body') && internetState.page === 'ferie') renderFeriePage();
}

function airportUiBuy(country) {
    const r = buyTicket(country);
    if (!r.ok) showToast(r.reason, 'warning');
    else if (typeof selectInternetCountry === 'function') selectInternetCountry(country); // tło okna w barwach kraju
    refreshAirportViews();
    if (typeof updateUI === 'function') updateUI();
}

// =================================================================================
// Rynki zagraniczne: zakładki krajów z nazwą i walutą, karta kraju (nastrój, stopa, waluta, spółki państwowe), handel z biletem.
// Zakładka „Rynki” w oknie Kantor. Stan słowami (faza, kierunek ▲▼■), kolor nigdy jedynym nośnikiem.
// =================================================================================

let marketsSelected = null;

function selectMarketCountry(id) { marketsSelected = id; if (typeof selectInternetCountry === 'function') selectInternetCountry(id); renderKantor(); }

function renderCountryCard(id) {
    const def = COUNTRY_DEFS[id], st = countryState[id], regime = marketRegimes[id];
    const phase = MARKET_PHASES[regime.phase] || MARKET_PHASES.bull, premium = regime.premium;
    const stateIssuers = getCountryIssuers(id).filter(i => i.state);
    const rate = fxRates[def.currency], change = typeof getFxChange === 'function' ? getFxChange(def.currency) : 0;
    const crisis = typeof crisisState === 'object' && crisisState.pendingImport?.origin === id ? 'kryzys wybuchł tutaj i zmierza do Polski'
        : (typeof crisisLine === 'object' && crisisLine?.origin === id ? 'kryzys zaczął się tutaj' : (crisisLine ? 'odczuwa kryzys z Polski' : 'bez kryzysu'));
    const kpi = (label, value) => `<div class="cc-kpi"><span>${label}</span><strong>${value}</strong></div>`;
    const security = getCountrySecurityLevel(id), lowSecurity = security < 45; // 45: próg „umiarkowane” z getSecurityLabel
    return `<div class="bank-card country-card"><header class="bank-card-head"><span class="bank-card-icon">${uiIcon('rynek', 20)}</span><div><h4>${escapeHtml(def.name)}</h4><span class="bank-card-type">${escapeHtml(def.operator.name)} · ${currencyIcon(def.currency, 14)} ${def.currency}</span></div></header>
        <div class="cc-kpis">
            ${kpi('Nastrój rynku', `${uiIcon(phase.icon, 14)} ${phase.name}, ${premium > 0 ? '▲ +' : premium < 0 ? '▼ ' : '■ '}${formatNumberPl(premium * 100, 0)}%`)}
            ${kpi('Stopa w kraju', `${formatNumberPl(st.rate * 100, 2)}%`)}
            ${kpi(`Kurs ${def.currency}`, `${fmtRate(getFxRate(def.currency) / getBaseScale(), def.currency)} ${getBaseCurrency()} ${fxArrow(change)} ${fxPct(change)}`)}
            ${kpi('Powiązanie z Polską', `${formatNumberPl(def.rho * 100, 0)}%`)}
        </div>
        <dl class="country-facts">
            <div><dt>Kryzys</dt><dd>${uiIcon(crisis === 'bez kryzysu' ? 'ok' : 'alert', 14)} ${crisis}</dd></div>
            <div><dt>Bezpieczeństwo państwa</dt><dd${lowSecurity ? ' class="tone-warn"' : ''}>${uiIcon(lowSecurity ? 'alert' : 'tarcza', 14)} ${getSecurityLabel(security)}${renderLimitMeter(security, null, `Bezpieczeństwo państwa ${Math.round(security)} na 100`, lowSecurity)}</dd></div>
            ${id === getStartCountry() && typeof renderEnergyCountryFacts === 'function' ? renderEnergyCountryFacts() : ''}
            <div><dt>Sesja</dt><dd>${typeof getMarketStatus === 'function' ? getMarketStatus(id).text : '—'}</dd></div>
            <div><dt>Prowizja operatora</dt><dd>${formatNumberPl(getCountryCommission(id) * 100, 1)}% (z biletem)</dd></div>
            <div><dt>Spółek na giełdzie</dt><dd>${getCountryIssuers(id).length} z limitu ${getCountryLimit(id)} (wielkość rynku ×${formatNumberPl(getCountryLimitMult(id), 2)} liczby startowej)</dd></div>
            <div><dt>Nadzór</dt><dd>${escapeHtml(getOversight(id).name)} (poziom ${getOversight(id).level}/3), próg wezwania ${Math.round(getCallThreshold(id) * 100)}% głosów</dd></div>
            <div><dt>Pracownicy (profil kraju)</dt><dd>prawa ${escapeHtml(def.labour.rights)}, szansa związku ×${formatNumberPl(def.labour.unionMult, 1)}${def.labour.shadow ? `, szara strefa +${def.labour.shadow} pp` : ''}</dd></div>
            <div><dt>Spółki państwowe</dt><dd>${stateIssuers.length ? stateIssuers.map(i => escapeHtml(i.name)).join(', ') : 'brak'}${stateIssuers.length ? ` · skarb kraju (licznik): ${formatNumberPl(st.treasury, 0)} ${def.currency}` : ''}</dd></div>
        </dl>${id === getStartCountry() && typeof renderHomeCityTable === 'function' ? renderHomeCityTable() : ''}${renderCountryPolitics(id)}</div>`; // 0.19.2a C8 (makieta 53): tabela miast kraju startowego
}

function renderMarketsTab() {
    const joined = getJoinedCountries();
    if (!joined.length) return `<p class="text-muted">Żaden rynek zagraniczny nie jest jeszcze otwarty. Pierwszy bilet w Internecie (Ferie i wakacje) otwiera giełdę kraju; boty mogą być szybsze.</p>
        <div class="btn-row"><button class="btn-ghost" onclick="openInternetPage('ferie')">Idź do Ferie i wakacje</button></div>`;
    if (!marketsSelected || !joined.includes(marketsSelected)) marketsSelected = joined.find(c => canTradeCountry('player', c)) || joined[0]; // 0.17.1 U2: najpierw kraj z biletem
    const id = marketsSelected, def = COUNTRY_DEFS[id], access = canTradeCountry('player', id);
    const tabs = joined.map(c => `<button class="tab-btn ${c === id ? 'active' : ''}" onclick="selectMarketCountry('${c}')" aria-pressed="${c === id}">${escapeHtml(COUNTRY_DEFS[c].name)} · ${COUNTRY_DEFS[c].currency}</button>`).join('');
    const rows = [...getCountryIssuers(id)].sort((a, b) => getForeignTier(b).level - getForeignTier(a).level || toPln(b.price, b.currency) - toPln(a.price, a.currency)).map(i => {
        const h = i.history, change = h.length > 1 ? i.price / h[0] - 1 : 0, held = getIssuerHeld(i), free = getIssuerFree(i);
        return `<tr><td><strong>${getShareSymbol(i)}</strong> <span class="text-muted">${escapeHtml(i.name)}</span>${i.state ? ' <span class="text-xs">(państwowa)</span>' : ''}${i.giant ? ' <span class="text-xs">(gigant)</span>' : ''} <button type="button" class="info-btn" aria-label="Karta spółki ${escapeHtml(i.name)}" title="Karta spółki" onclick="openDescriptionModal('${getShareSymbol(i)}')">${uiIcon('karta', 14)}</button> <button type="button" class="info-btn" aria-label="Wykres ${escapeHtml(i.name)}" title="Wykres ceny" onclick="showPriceHistoryModal('${getShareSymbol(i)}')">${uiIcon('wykres', 14)}</button><br><span class="text-muted text-xs">${escapeHtml(getForeignTier(i).label)}</span>${typeof renderForeignCompanyLine === 'function' ? renderForeignCompanyLine(i) : ''}</td>
            <td>${escapeHtml(i.sectors.map(s => s[0]).join(' + '))}</td>
            <td class="text-right">${formatNumberPl(i.price, 2)} ${i.currency}<br><span class="text-muted text-xs">${fxArrow(change)} ${fxPct(change)} w ${h.length - 1} tyg.</span></td>
            <td class="text-right">${formatZl(toPln(i.price, i.currency), 2)}</td>
            <td class="text-right">${held > 0 ? `${formatNumberPl(held, 0)} (${formatZl(held * toPln(i.price, i.currency), 0)})` : '—'}</td>
            <td class="text-right"><input type="number" min="1" step="1" value="100" id="mkt-qty-${i.id}" aria-label="Liczba akcji ${escapeHtml(i.name)}" style="width:5.5em" ${free <= 0 ? 'disabled' : ''}>
                <button class="btn-primary btn-sm" onclick="marketsUiTrade('${i.id}','buy')" ${access && free > 0 ? '' : 'disabled'}>Kup</button> <button class="btn-ghost btn-sm" onclick="marketsUiTrade('${i.id}','sell')" ${held > 0 ? '' : 'disabled'}>Sprzedaj</button></td></tr>`;
    }).join('');
    return `${typeof renderMarketClockCard === 'function' ? renderMarketClockCard() : ''}${renderSharedExchangeCards()}${renderLinksCard()}<div class="tab-buttons" role="group" aria-label="Rynki zagraniczne">${tabs}</div>
        ${renderCountryCard(id)}
        ${id === 'CH' ? renderHiddenCashCard() : ''}
        ${access ? '' : `<p class="text-sm" role="status">Brak biletu na ten rynek — kupowanie jest zablokowane (sprzedaż posiadanych akcji działa). Bilet kupisz w Internecie, na stronie Ferie i wakacje (${formatZl(getTicketPrice(id), 0)}).</p>`}
        ${countryState[id]?.link ? `<p class="text-sm" role="status">Giełda połączona z naszą: spółki ${escapeHtml(def.name)} (${id}) są na głównej liście akcji, na poziomach naszych giełd (wg ceny i kapitalizacji), z kupnem i sprzedażą jak krajowe (prowizja krajowa, bez biletu; dostęp wg poziomu giełdy). Tu zostają kursy walut i forex.</p>` : `<table class="asset-mini-table w-full mt-3"><thead><tr><th>Spółka</th><th>Sektor</th><th class="text-right">Cena (waluta)</th><th class="text-right">Cena w ${getBaseCurrency()}</th><th class="text-right">Twoje akcje</th><th class="text-right">Zlecenie</th></tr></thead><tbody>${rows}</tbody></table>`}
        <p class="text-sm text-muted">Kupno płacisz najpierw gotówką w ${def.currency}, resztę wymienia kantor (spread). Prowizja ${formatNumberPl(getCountryCommission(id) * 100, 1)}%. Wpływy ze sprzedaży trafiają na konto walutowe — złotówki dostaniesz w kantorze. Zysk to zmiana ceny <em>i</em> kursu ${def.currency}; ceny zawierają dywidendy.</p>`;
}

/** 0.16.9 W3: wiersz spółki kraju połączonego na głównej liście — w grupie poziomu giełdy razem z krajowymi; karta i wykres jak u krajowych, handel przez marketsUiTrade (jedno źródło cen i transakcji). */
function renderLinkedStockRow(tbody, i, previous = {}) {
    const row = tbody.insertRow(), c = i.country, h = i.history, change = h.length > 1 ? i.price / h[h.length - 2] - 1 : 0, held = getIssuerHeld(i), free = getIssuerFree(i), sym = getShareSymbol(i);
    const tier = getForeignTier(i), allowed = tier.level <= playerAccessLevel;
    const cls = change > 0 ? 'up' : change < 0 ? 'down' : 'flat';
    row.className = 'stock-row foreign-row clickable'; row.dataset.symbol = sym; row.dataset.country = c; row.dataset.level = tier.key;
    if (i.tradeHalted) { row.classList.add('locked-row'); row.title = 'HANDEL WSTRZYMANY'; }
    const name = row.insertCell(); name.className = 'stock-company-cell';
    name.innerHTML = `<div class="stock-identity"><div class="stock-name-line"><span class="stock-name" title="${escapeHtml(i.name)}">${escapeHtml(i.name)}</span>${held > 0 ? '<span class="owned-dot" title="Masz akcje tej spółki"></span>' : ''}<button type="button" class="info-btn" aria-label="Karta spółki ${escapeHtml(i.name)}" title="Karta spółki" onclick="openDescriptionModal('${sym}')">${uiIcon('karta', 14)}</button>${typeof favoriteButtonHtml === 'function' ? favoriteButtonHtml(sym, i.name) : ''}</div>
        <div class="stock-meta">${escapeHtml(i.sectors.map(x => x[0]).join(' + '))} · ${sym} · ${escapeHtml(COUNTRY_DEFS[c]?.name || c)} · ${i.currency}${i.state ? ` · ${escapeHtml(getForeignStateOwnerName(i))}` : ''}${i.giant ? ' · gigant' : ''}${i.parentId ? ` · ${escapeHtml(describeForeignSubsidiaryLine(i))}` : ''}${allowed ? '' : ` · wymaga poziomu giełdy: ${escapeHtml(tier.label)}`}</div></div>`;
    const price = row.insertCell(); price.className = 'cell-number cell-price';
    price.innerHTML = `<div class="price-main">${formatZl(toPln(i.price, i.currency), 2)}</div><div class="text-xs text-muted">${formatNumberPl(i.price, 2)} ${i.currency}</div>`;
    const ch = row.insertCell(); ch.className = 'cell-number'; ch.innerHTML = `<span class="change-pill ${cls}"><span aria-hidden="true">${fxArrow(change)}</span> ${fxPct(change)}</span>`;
    row.insertCell().innerHTML = `<div class="availability-cell"><span class="availability-value">${formatNumberPl(free, 0)}</span><span class="mini-progress" aria-hidden="true"><span class="mini-progress-bar" style="width:${Math.max(0, Math.min(100, free / Math.max(1, i.shares) * 100))}%"></span></span></div>`;
    const own = row.insertCell(); own.className = 'cell-number'; own.innerHTML = held > 0 ? `<span class="owned-badge">${formatNumberPl(held, 0)}</span>` : '<span class="owned-zero">0</span>';
    const act = row.insertCell(); act.className = 'trade-actions-cell text-center';
    if (!allowed) act.innerHTML = `<span class="row-state" role="img" aria-label="Brak dostępu do tej giełdy — awans otworzy kolejne" title="Brak dostępu do tej giełdy — awans otworzy kolejne">${uiIcon('klodka', 16)}</span>`;
    else if (i.tradeHalted) act.innerHTML = `<span class="row-state tone-down" role="img" aria-label="Handel wstrzymany" title="Handel wstrzymany">${uiIcon('blokada', 16)}</span>`;
    else act.innerHTML = `<button type="button" class="btn-ghost-icon drawer-toggle-btn" data-symbol="${sym}" title="Kup, sprzedaj, wykres" aria-label="Handel: ${escapeHtml(i.name)}" aria-expanded="${openStockDrawerSymbol === sym}" onclick="event.stopPropagation(); toggleStockDrawer('${sym}')">${uiIcon('chevron-down', 16)}</button>`;
    row.addEventListener('click', e => { if (!e.target.closest('button') && !e.target.closest('input')) toggleStockDrawer(sym); }); // 0.18.0 R1 (Z3): szuflada z wykresem jak u krajowych, także bez dostępu (handel zablokowany w szufladzie)
    return row;
}

/** 0.16.6 S1: rachunek w Waschmabanku (ukryty przed nadzorem, ale w majątku funduszu). */
function renderHiddenCashCard() {
    if (!canUseWaschmabank()) return '';
    const r = HIDDEN_CASH_RULES;
    return `<div class="bank-card mt-3"><header class="bank-card-head"><span class="bank-card-icon">${uiIcon('blokada', 20)}</span><div><h4>Rachunek w Waschmabanku</h4><span class="bank-card-type">poza kontrolą nadzoru · liczy się do majątku funduszu</span></div></header>
        <p class="text-sm">Saldo: <strong id="hidden-cash-balance">${formatZl(getHiddenBalance(), 0)}</strong>. Wpłata kosztuje ${formatNumberPl(r.depositFee * 100, 0)}%, wypłata ${formatNumberPl(r.withdrawFee * 100, 0)}%. Kary i rekwizycja nielegalnych zysków sięgają tylko gotówki na koncie funduszu, ale każdy kwartał grozi wykryciem rachunku, a wyciek „Swiss Leaks” w Waschmabanku ujawnia go od razu: konfiskata całości, przewinienie i spadek zaufania klientów.</p>
        <div class="bank-card-form"><input type="number" min="${r.min}" step="100" id="hidden-cash-amount" placeholder="Kwota (PLN)" aria-label="Kwota wpłaty lub wypłaty (PLN)">
            <button class="btn-primary" onclick="hiddenCashUi('hide')">Wpłać</button> <button class="btn-ghost" onclick="hiddenCashUi('unhide')" ${getHiddenBalance() > 0 ? '' : 'disabled'}>Wypłać</button></div></div>`;
}

function hiddenCashUi(action) {
    const amount = Number(document.getElementById('hidden-cash-amount')?.value) || 0;
    const r = action === 'hide' ? hideCash(amount) : unhideCash(amount);
    showToast(r.ok ? (action === 'hide' ? `Wpłacono na rachunek w Waschmabanku (prowizja ${formatZl(r.fee, 0)}).` : `Wypłacono ${formatZl(r.received, 0)}.`) : r.reason, r.ok ? 'success' : 'warning');
    renderKantor();
    if (typeof updateUI === 'function') updateUI();
}

function marketsUiTrade(id, side) {
    const qty = Number(document.getElementById(`mkt-qty-${id}`)?.value) || 0;
    const tier = foreignIssuers[id] ? getForeignTier(foreignIssuers[id]) : null; // 0.16.9 W3: spółki krajów połączonych kupisz od poziomu giełdy, do którego masz dostęp (jak krajowe)
    if (side === 'buy' && tier?.linked && tier.level > playerAccessLevel) { showToast(`Ta spółka jest na poziomie: ${tier.label}. Twoje stanowisko nie daje jeszcze dostępu do tej giełdy.`, 'warning'); return; }
    const r = side === 'buy' ? buyForeignShares(id, qty) : sellForeignShares(id, qty);
    if (r.needsConfirm && typeof gameConfirm === 'function') { // 0.16.6 S1: kupno ponad próg wezwania — drabina nadzoru
        gameConfirm(`${r.reason} Kupno ponad próg grozi ostrzeżeniem, karą i nakazem odsprzedaży nadzoru. Kupić mimo to?`, () => { const t = buyForeignShares(id, qty, { overThreshold: true }); showToast(t.ok ? `Kupiono ${qty} akcji (ponad próg wezwania).` : t.reason, t.ok ? 'warning' : 'error'); renderKantor(); if (typeof updateUI === 'function') updateUI(); }, { title: 'Przekroczenie progu wezwania', confirmLabel: 'Kupuję mimo to', danger: true });
        return;
    }
    const label = foreignIssuers[id] ? getShareSymbol(foreignIssuers[id]) : id;
    showToast(r.ok ? `${side === 'buy' ? 'Kupiono' : 'Sprzedano'} ${qty} akcji ${label}${side === 'buy' ? ` za ${formatZl(r.cost, 0)} (prowizja ${formatZl(r.commissionPln, 0)})` : ` — wpływ ${formatNumberPl(r.proceeds, 2)} ${r.currency}`}.` : r.reason, r.ok ? 'success' : 'warning');
    renderKantor();
    if (typeof updateUI === 'function') updateUI();
}


// =================================================================================
// 0.16.3 G12/G16: połączone giełdy — okno wydarzenia (z pauzą) i karta stanu połączeń (dane: exchange_links.js)
// =================================================================================

const LINK_KINDS = { home: ['rynek', 'giełda macierzysta'], merged: ['akcjonariat', 'przejęta przez naszą giełdę'], intl: ['kraj', 'giełda międzynarodowa'], taken: ['alert', 'przejęła naszą giełdę'] };

/** 0.19.1c Z5 (makieta 62): grafika giełdy wspólnej: w środku nazwa, dookoła najwyżej 5 giełd ([miasto, waluta]), reszta jako „+N”. */
function renderExchangeArt(title, members) {
    const W = 520, cx = W / 2, cy = 140, shown = members.slice(0, 5), rest = members.length - shown.length;
    const P = { 0: [], 1: [[110, 206]], 2: [[90, 170], [430, 170]], 3: [[90, 130], [430, 130], [260, 240]], 4: [[84, 96], [436, 96], [110, 236], [410, 236]], 5: [[84, 96], [436, 96], [96, 220], [424, 220], [260, 240]] }[shown.length];
    const bld = (x, y, w, h, hub) => { const cols = hub ? 4 : 3, g = w / (cols + 1); return `<path class="bd${hub ? ' hub' : ''}" d="M${x - w / 2 - 4} ${y - h} L${x} ${y - h - (hub ? 20 : 12)} L${x + w / 2 + 4} ${y - h} Z M${x - w / 2} ${y - h} H${x + w / 2} V${y} H${x - w / 2} Z"/>${Array.from({ length: cols }, (_, i) => `<path class="wi" d="M${x - w / 2 + g * (i + 1)} ${y - h + 6} V${y - 6}"/>`).join('')}`; };
    return `<svg viewBox="0 0 ${W} 300" role="img" aria-label="${escapeHtml(`${title} łączy giełdy: ${members.map(m => m[0]).join(', ')}`)}">${P.map(([x, y]) => x === cx ? `<path class="ln hub" d="M${x} ${cy + 42} V${y - 38}"/>` : `<path class="ln hub" d="M${cx} ${cy - 10} Q${(cx + x) / 2} ${Math.min(cy, y) - 34} ${x} ${y - 14}"/><circle class="dot" cx="${(cx + x) / 2}" cy="${(Math.min(cy, y) - 34 + (cy - 10 + y - 14) / 2) / 2 + 2}" r="3"/>`).join('')}
        <path class="ln" d="M30 278 H490"/>${bld(cx, cy + 16, 92, 46, true)}<text x="${cx}" y="${cy + 34}">${escapeHtml(title)}</text>
        ${P.map(([x, y], i) => `${bld(x, y, 48, 26)}<text x="${x}" y="${y + 15}">${escapeHtml(shown[i][0])}</text><text class="sub" x="${x}" y="${y + 29}">${shown[i][1]}</text>`).join('')}${rest > 0 ? `<text class="sub" x="478" y="294">+${rest}</text>` : ''}</svg>`;
}
const getExchangeCity = id => [COUNTRY_DEFS[id]?.city || (id === 'PL' ? 'Warszawa' : COUNTRY_DEFS[id]?.name || id), COUNTRY_DEFS[id]?.currency || BASE_CURRENCY_BY_COUNTRY[id] || 'PLN'];
/** Karty zjednoczonych giełd (międzynarodowa i wspólnota europejska). */
function renderSharedExchangeCards() {
    return getSharedExchanges().map(x => `<article class="ux" aria-labelledby="ux-${x.id}"><div class="art">${renderExchangeArt(x.name, x.members.map(getExchangeCity))}</div><div class="tx"><div><h3 id="ux-${x.id}">${escapeHtml(x.name)} <small>${escapeHtml(x.short)}</small></h3><span class="text-muted text-xs">${x.kind}</span></div><span class="live"><i></i>aktywna od ${formatQuarterDate(x.q)}</span>
        <dl class="kv"><dt>Giełdy</dt><dd>${x.members.length}</dd><dt>Spółki</dt><dd>${formatInt(x.companies)}</dd><dt>Kapitalizacja</dt><dd>${formatZl(x.cap, 0)}</dd><dt>Prowizja</dt><dd>${formatNumberPl(LINK_RULES.domesticCommission * 100, 2)}%</dd></dl></div></article>`).join('');
}
/** Połączone rynki: kraj, połączenie, od kiedy. */
function renderLinksCard() {
    const linked = getLinkedCountries().sort((a, b) => (countryState[a].linkQ ?? 0) - (countryState[b].linkQ ?? 0)), total = Object.keys(COUNTRY_DEFS).length;
    const kind = id => { const [icon, label] = LINK_KINDS[countryState[id].link] || LINK_KINDS.merged; return `${uiIcon(icon, 14)} ${escapeHtml(countryState[id].link === 'intl' && exchangeLinks.intl?.name || label)}`; };
    const taken = exchangeLinks.takenBy ? `<p class="alert alert--warn">${uiIcon('alert', 16)}<span>Giełda ${escapeHtml(COUNTRY_DEFS[exchangeLinks.takenBy].operator.name)} przejęła naszą. Opłaty za notowanie ×${formatNumberPl(LINK_RULES.listingFeeMult, 1)}.</span></p>` : '';
    return `<article class="bank-card links-card"><header class="bank-card-head"><span class="bank-card-icon">${uiIcon('lancuch', 20)}</span><div><h4>Połączone rynki</h4><span class="bank-card-type">${linked.length ? `${linked.length} z ${total} krajów` : 'brak połączeń'}</span></div></header>${taken}
        ${linked.length ? `<table class="lk"><thead><tr><th scope="col">Kraj</th><th scope="col">Połączenie</th><th scope="col">Od</th></tr></thead><tbody>${linked.map(id => `<tr><th scope="row">${escapeHtml(COUNTRY_DEFS[id].name)}</th><td>${kind(id)}</td><td>${formatQuarterDate(countryState[id].linkQ ?? countryState[id].joinedQ)}</td></tr>`).join('')}</tbody></table>` : ''}</article>`;
}

/** Wydarzenie połączenia: pauza gry i okno z opisem skutków (reszta: dziennik, pasek, hasło Akademii). */
function onLinkEvent(entry) {
    const names = entry.members.map(m => COUNTRY_DEFS[m].name).join(', ');
    const titles = { merged: 'Nasza giełda przejmuje giełdę zagraniczną', intl: `Powstaje ${entry.name}`, taken: 'Obca giełda przejmuje naszą' };
    if (typeof addMail === 'function') addMail({ sender: 'PULS', subject: `${titles[entry.kind]}: ${names}`, body: entry.text, importance: 3 });
    if (typeof document === 'undefined') return;
    let modal = document.getElementById('link-event-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'link-event-modal'; modal.className = 'modal'; modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-labelledby', 'link-event-title');
        modal.innerHTML = '<button class="close-btn" onclick="closeModalFrom(this)" aria-label="Zamknij">&times;</button><h2 class="mt-0" id="link-event-title"></h2><div id="link-event-body"></div>';
        document.body.appendChild(modal);
    }
    if (!document.getElementById('toast-notification')) return; // środowisko testowe bez interfejsu
    if (typeof isGamePaused !== 'undefined' && !isGamePaused && typeof togglePauseGame === 'function') togglePauseGame();
    document.getElementById('link-event-title').textContent = titles[entry.kind];
    const effects = entry.kind === 'taken'
        ? `<li>Opłaty za notowanie na ${getMarketLabel('GPW')} rosną ×${formatNumberPl(LINK_RULES.listingFeeMult, 1)}.</li><li>Kurs ${getMarketLabel('GPW')} spada o ok. ${Math.round(entry.drop * 100)}%.</li>`
        : '<li>Spółki kraju kupisz bez biletu, z prowizją krajową.</li>';
    const home = getStartCountry(), art = entry.kind === 'merged' ? '' : `<div class="ux-art">${renderExchangeArt(entry.name || entry.text, [home, ...entry.members.filter(m => m !== home)].map(getExchangeCity))}</div>`; // 0.19.1c Z5
    document.getElementById('link-event-body').innerHTML = `${art}<p>${escapeHtml(entry.text)}</p><ul class="text-sm">${effects}</ul><div class="btn-row"><button class="btn-primary" onclick="closeModalFrom(this)">Wznów grę</button></div>`;
    modal.style.display = 'block';
}
