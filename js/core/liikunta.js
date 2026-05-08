// Liikunnan seuranta
/*
   Tämä moduuli vastaa:
   - liikuntasessioiden ajastamisesta
   - tallennuksesta localStorageen
   - raportoinnista (viikko / kuukausi / yhteensä)
   - aiempien sessioiden muokkauksesta
*/

// DOM-elementit
const sessionListEl = document.getElementById('session-list');
const startBtn = document.getElementById('start-btn');
const stopBtn = document.getElementById('stop-btn');
const sportSelect = document.getElementById('sport-select');
const timerEl = document.getElementById('timer');
const statusEl = document.getElementById('status');

// LocalStorage-avain (versionoitu tulevaisuuttaa silmälläpitäen)
const STORAGE_KEY = 'liikunta-sessions-v1';

// Data
let sessions = [];        // Kaikki tallennetut sessiot
let activeSession = null; // Käynnissä oleva sessio
let timerId = null;       // setInterval-tunniste ajastinta varten


/* Mutoiluja */

// Sekunnit -> hh:mm:ss
function formatTime(seconds) {
    const h = String(Math.floor(seconds / 3600)).padStart(2, '0');
    const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
    const s = String(seconds % 60).padStart(2, '0');
    return `${h}:${m}:${s}`;
}

// timestamp -> pvm + kellonajaksi
function formatDate(ts) {
    const d = new Date(ts);
    const weekdays = ['Su', 'Ma', 'Ti', 'Ke', 'To', 'Pe', 'La']; //hox JS:ssä sunnuntai on aina 0
    const dow = weekdays[d.getDay()];
    
    const dateTime = d.toLocaleString('fi-FI', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

    return `${dow} ${dateTime}`;

}

// Apufunkkari datetime-local -kenttiä varten (hox local timezone)
function toLocalISO(ts) { //ISO8601
    const d = new Date(ts); //kysyy OS:lta timezone-offsetin, jotta saa UTC:sta paikallisen ajan
    // Varmistetaan kaksinumeroisuus (esim. 2 -> 02)
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');

    // Palautetaan halutussa muodossa: YYYY-MM-DDThh:mm
    return `${year}-${month}-${day}T${hours}:${minutes}`;
}


/* LOCAL STORAGE*/

// Tallentaa koko tilan localStorageen
function saveState() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({ sessions, activeSession })
        );
    } catch (err) {
        console.error("Virhe tallennuksessa:", err);
    }
}

// Lataa tilan localStoragesta
function loadState() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;

    try {
        const saved = JSON.parse(raw);
        sessions = Array.isArray(saved.sessions) ? saved.sessions : [];
        activeSession = saved.activeSession || null;
    } catch (err) {
        // Jos data on rikki, nollataan turvallisesti
        sessions = [];
        activeSession = null;
    }
}


/* RAPORTOINTI*/

// Rapsan keston muotoilu hh:mm -muotoon - tunnin säbävuorossa ei sekunteja tarvi
function formatDuration(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.round((seconds % 3600) / 60);
    return `${hours} h, ${minutes} min`;
}

/* Lasketaan raportit:
   - viime viikko (edellinen kalenteriviikko ma–su)
   - viime kuukausi (edellinen kalenterikuukausi)
   - koko historia */

function renderReports() {
    const now = new Date();

    // Tämä viikko alkaa maanantaista
    const thisWeekStart = new Date(now);
    const day = thisWeekStart.getDay();
    // Sunnuntai = 0 → siirrytään edelliseen maanantaihin
    const mondayOffset = day === 0 ? -6 : 1 - day;
    thisWeekStart.setDate(thisWeekStart.getDate() + mondayOffset);
    thisWeekStart.setHours(0, 0, 0, 0);

    const lastWeekStart = new Date(thisWeekStart);
    lastWeekStart.setDate(lastWeekStart.getDate() - 7);
    const lastWeekEnd = new Date(thisWeekStart);

    // Kuukausirajat
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    // Suodatetaan sessiot aikarajojen mukaan
    const lastWeekSessions = sessions.filter(
        s => s.start >= lastWeekStart.getTime() &&
             s.start < lastWeekEnd.getTime()
    );

    const lastMonthSessions = sessions.filter(
        s => s.start >= lastMonthStart.getTime() &&
             s.start < thisMonthStart.getTime()
    );

    // Lasketaan määrät ja kestot
    const weekDuration = lastWeekSessions.reduce(
        (sum, s) => sum + (s.duration || 0), 0
    );

    const monthDuration = lastMonthSessions.reduce(
        (sum, s) => sum + (s.duration || 0), 0
    );

    const totalDuration = sessions.reduce(
        (sum, s) => sum + (s.duration || 0), 0
    );

    // Päivitetään DOM
    document.getElementById('week-report').innerHTML =
        `<strong>Viime viikko:</strong> ${lastWeekSessions.length} sessiota, 
        ${formatDuration(weekDuration)}`;

    document.getElementById('month-report').innerHTML =
        `<strong>Viime kuukausi:</strong> ${lastMonthSessions.length} sessiota, 
        ${formatDuration(monthDuration)}`;

    document.getElementById('total-report').innerHTML =
        `<strong>Kokonaistilasto:</strong> ${sessions.length} sessiota, 
        ${formatDuration(totalDuration)}`;
}


/* LISTAUS */

// Päivittää aiemmat suoritukset -listan
function renderSessions() {
    sessionListEl.textContent = '';

    if (sessions.length === 0) {
        sessionListEl.innerHTML = '<li class="empty">Ei vielä suorituksia</li>';
        return;
    }

    sessions.forEach((session, index) => {
        const li = document.createElement('li');
        li.className = 'session-row';

        li.innerHTML = `
            <div class="session-info">
                <div class="session-row-line">
                    <strong>${session.sport}</strong>
                    <span>Aloitus: ${formatDate(session.start)}</span>
                </div>
                <div class="session-row-line">
                    <strong>Kesto: ${formatTime(session.duration)}</strong>
                    <span>Lopetus: ${formatDate(session.end)}</span>
                </div>
            </div>
        `;

        // Muokkausnappi
        const btn = document.createElement('button');
        btn.textContent = 'Muokkaa';
        btn.className = 'btn small';
        btn.addEventListener('click', () => editSession(index, li));

        li.appendChild(btn);
        sessionListEl.appendChild(li);
    });
}


/* AKTIIVINEN SESSIO */

// Päivittää ajastimen näytön käynnissä olevan session aikana
function updateTimerUI() {
    if (!activeSession) return;
    const elapsed = Math.floor((Date.now() - activeSession.start) / 1000);
    timerEl.textContent = formatTime(elapsed);
}

// Aloitetaan uusi sessio
function startSession() {
    if (activeSession) return;

    activeSession = {
        start: Date.now(),
        end: null,
        duration: 0,
        sport: sportSelect.value
    };

    statusEl.textContent = `Aktiivinen: ${activeSession.sport}`;
    startBtn.disabled = true;
    stopBtn.disabled = false;

    timerId = setInterval(updateTimerUI, 1000);
    saveState();
}

// Lopetetaan aktiivinen sessio
function stopSession() {
    if (!activeSession) return;

    activeSession.end = Date.now();
    activeSession.duration = Math.floor(
        (activeSession.end - activeSession.start) / 1000
    );

    // Tallennetaan uusimmat ensin
    sessions.unshift(activeSession);
    activeSession = null;

    clearInterval(timerId);
    timerId = null;

    statusEl.textContent = 'Ei aktiivia';
    timerEl.textContent = '00:00:00';
    startBtn.disabled = false;
    stopBtn.disabled = true;

    saveState();
    renderSessions();
    renderReports();
}


/* Sessioiden muokkaus */

function editSession(index, rowEl) {
    const session = sessions[index];
    if (!session) return;

    // Estetään useampi dialogi samaan riviin
    if (rowEl.querySelector('.edit-dialog')) return;

    const dialog = document.createElement('div');
    dialog.className = 'edit-dialog';
    dialog.innerHTML = `
        <label>sport:
            <select id="edit-sport">
                <option ${session.sport === 'kävely' ? 'selected' : ''}>kävely</option>
                <option ${session.sport === 'pyöräily' ? 'selected' : ''}>pyöräily</option>
                <option ${session.sport === 'säbä' ? 'selected' : ''}>säbä</option>
                <option ${session.sport === 'juoksu' ? 'selected' : ''}>juoksu</option>
                <option ${session.sport === 'muu' ? 'selected' : ''}>muu</option>
            </select>
        </label>
        <label>Aloitus:
            <input type="datetime-local" id="edit-start" value="${toLocalISO(session.start)}">
        </label>
        <label>Lopetus:
            <input type="datetime-local" id="edit-end" value="${toLocalISO(session.end)}">
        </label>
        <button id="save-edit" class="btn small">Tallenna</button>
        <button id="cancel-edit" class="btn small">Peruuta</button>
    `;

    rowEl.appendChild(dialog);

    // Peruuta
    dialog.querySelector('#cancel-edit').onclick = () => dialog.remove();

    // Tallenna muutokset
    dialog.querySelector('#save-edit').onclick = () => {
        const start = new Date(dialog.querySelector('#edit-start').value).getTime();
        const end = new Date(dialog.querySelector('#edit-end').value).getTime();

        if (end <= start) {
            alert('Lopetusaika pitää olla aloituksen jälkeen');
            return;
        }

        sessions[index] = {
            ...session,
            sport: dialog.querySelector('#edit-sport').value,
            start,
            end,
            duration: Math.floor((end - start) / 1000)
        };

        saveState();
        dialog.remove();
        renderSessions();
        renderReports();
    };
}


/* Init */

startBtn.addEventListener('click', startSession);
stopBtn.addEventListener('click', stopSession);

loadState();
renderSessions();
renderReports();

// Jos sessio oli aktiivinen edellisellä latauksella, jatketaan ajastinta
if (activeSession) {
    startBtn.disabled = true;
    stopBtn.disabled = false;
    statusEl.textContent = `Aktiivinen: ${activeSession.sport}`;
    timerId = setInterval(updateTimerUI, 1000);
    updateTimerUI();
} else {
    statusEl.textContent = 'Ei aktiivia';
}