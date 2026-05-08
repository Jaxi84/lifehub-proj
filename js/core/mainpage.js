/* KELLO */
function updateClock() {
    const now = new Date();
    const clockEl = document.getElementById("clock");
    if (clockEl) {
        clockEl.textContent = now.toLocaleTimeString("fi-FI", { hour12: false }); //käytetään selaimen lokalisaatiota
    }
}
setInterval(updateClock, 1000);
updateClock();



/* INFINITE DASHBOARD (SWIPE + DOTS) */

/*
  Dashboardin toteutus karusellina:
  - käyttäjä voi swipeata vasemmalle/oikealle
  - viimeisen paneelin jälkeen jatketaan suoraan ensimmäiseen
  - toteutus tehdään kloonaamalla alku- ja loppupaneeli
*/

const slider = document.getElementById("dash");
const dots = document.querySelectorAll(".dot-btn");

// Alkuperäiset kloonamattomat dashboard-paneelit
const originalPanels = Array.from(
    document.querySelectorAll(".dashboard-panel")
);

// Poistetaan scroll-snap CSS:stä, koska hallitaan scroll JS:llä
slider.style.scrollSnapType = "none";

/* Kloonaushommat */

// Kloonataan ensimmäinen ja viimeinen paneeli
const firstClone = originalPanels[0].cloneNode(true);
const lastClone = originalPanels[originalPanels.length - 1].cloneNode(true);

// Lisätään kloonit DOMiin
slider.appendChild(firstClone);                 // append - viimeiseksi
slider.insertBefore(lastClone, originalPanels[0]); // ensimmäiseksi

// Kaikki paneelit omat ja kloonatut
const allPanels = document.querySelectorAll(".dashboard-panel");

let currentIndex = 1; // Aloitetaan oikeasta ensimmäisestä paneelista (index 1)
let isTransitioning = false; // Estää useammat animaatiot päällekkäin

/* Scrollauksen päivitys */

function updateScrollPosition(smooth = true) {
    const panelWidth = slider.offsetWidth;

    // Jos leveys ei ole vielä laskettavissa (page load)
    if (panelWidth === 0) return;

    // Scrollataan oikeaan kohtaan
    slider.scrollTo({
        left: currentIndex * panelWidth,
        behavior: smooth ? "smooth" : "auto"
    });

    /* Dottien päivitys */

    // Muunnetaan klooni-indeksi oikeaksi dot-indeksiksi
    let dotIndex = currentIndex - 1;

    // Jos ollaan kloonissa, korjataan indeksi
    if (currentIndex === 0) {
        dotIndex = originalPanels.length - 1;
    }
    if (currentIndex === allPanels.length - 1) {
        dotIndex = 0;
    }

    // Asetetaan aktiivinen dotti
    dots.forEach((dot, i) => {
        dot.classList.toggle("active", i === dotIndex);
    });
}

/* Looppauksen korjaus */

/*
  Kun käyttäjä scrollaa klooniin:
  - hypätään välittömästi vastakkaiseen päähän
  - ilman animaatiota -> efektistä huomaamaton
*/

let scrollTimeout;

slider.addEventListener("scroll", () => {
    clearTimeout(scrollTimeout);

    scrollTimeout = setTimeout(() => {
        const panelWidth = slider.offsetWidth;

        // Jos ollaan viimeisessä kloonissa → takaisin alkuun
        if (currentIndex >= allPanels.length - 1) {
            currentIndex = 1;
            slider.scrollTo({
                left: currentIndex * panelWidth,
                behavior: "auto"
            });
        }
        // Jos ollaan ensimmäisessä kloonissa → loppuun
        else if (currentIndex <= 0) {
            currentIndex = allPanels.length - 2;
            slider.scrollTo({
                left: currentIndex * panelWidth,
                behavior: "auto"
            });
        }

        isTransitioning = false;
    }, 150); // pieni viive -> scroll on pysähtynyt
});

/* Dottien navigointi */

dots.forEach(dot => {
    dot.addEventListener("click", () => {
        if (isTransitioning) return;

        // +1 koska index 0 on klooni
        currentIndex = parseInt(dot.dataset.target) + 1;
        isTransitioning = true;

        updateScrollPosition(true);
    });
});

/* Logiikka: swipe ja drag */

let isDown = false;
let startX;
let startScrollLeft;

// Hiirellä / touchilla aloitus
slider.addEventListener("mousedown", e => {
    if (isTransitioning) return;

    isDown = true;
    startX = e.pageX;   //hiiren x-koordinaatti koko sivulla
    startScrollLeft = slider.scrollLeft;
});

// Raahaus - drag
slider.addEventListener("mousemove", e => {
    if (!isDown) return;

    e.preventDefault();
    const walk = (e.pageX - startX) * 1.5; // herkkyyden säätö
    slider.scrollLeft = startScrollLeft - walk;
});

// Yhteinen lopetuslogiikka
function handleSwipeEnd(e) {
    if (!isDown) return;

    isDown = false;

    const endX = e.pageX;
    const distance = startX - endX;
    const threshold = 50; // siirtymän minimipituus, jotta lasketaan swipeksi

    if (Math.abs(distance) > threshold) {
        isTransitioning = true;

        // suunta -> vasemmalle -> seuraava
        if (distance > 0) currentIndex++;
        // oikealle -> edellinen
        else currentIndex--;
    }

    updateScrollPosition(true);
}

// Hiiren lopetus up tai leave, jos kursori lähtee alueelta
slider.addEventListener("mouseup", handleSwipeEnd);
slider.addEventListener("mouseleave", handleSwipeEnd);

/* Mobiili (touch) */

slider.addEventListener("touchstart", e => {
    if (isTransitioning) return;

    isDown = true;
    startX = e.touches[0].pageX; // ensimmäinen kosketuspiste
    startScrollLeft = slider.scrollLeft;
}, { passive: true }); // parantaa suorituskykyä -> ei estä scrollia

slider.addEventListener("touchend", e => {
    const endX = e.changedTouches[0].pageX;
    handleSwipeEnd({ pageX: endX });
}, { passive: true });

/* Init */

// Aseta aloitussijainti ilman animaatiota
updateScrollPosition(false);

/* Dashin sum och data, eli sivujen sisältö*/
function updateDashSum() {
    // --- ToDo ---
    const todoData = JSON.parse(localStorage.getItem("todo-list") || "[]");
    const sumTodo = document.getElementById("sum-todo");
    if (sumTodo) sumTodo.textContent = `Tehtäviä: ${todoData.length}`;

    // --- Kauppalista ---
    const shopData = JSON.parse(localStorage.getItem("shop-list") || "[]");
    const remaining = shopData.filter(item => !item.checked).length;
    const sumShop = document.getElementById("sum-shop");
    const shopCountBox = document.getElementById("shop-count");
    const shopRemBox = document.getElementById("shop-remaining");

    if (sumShop) sumShop.textContent = `shop-list: ${remaining} / ${shopData.length}`;
    if (shopCountBox) shopCountBox.textContent = `${shopData.length} tuotetta`;
    if (shopRemBox) shopRemBox.textContent = `Keräämättömiä: ${remaining}`;

    // --- Liikunta ---
    let sessions = [];
    try {
        const workoutData = JSON.parse(localStorage.getItem("liikunta-sessions-v1") || "{}");
        sessions = Array.isArray(workoutData.sessions) ? workoutData.sessions : [];
    } catch (e) { sessions = []; }

    const todayStart = new Date().setHours(0, 0, 0, 0);
    const todaySessions = sessions.filter(s => s.start >= todayStart);
    const todayDuration = todaySessions.reduce((sum, s) => sum + (s.duration || 0), 0);
    
    const walkBox = document.getElementById("sum-walk");
    if (walkBox) walkBox.textContent = `Kävely: ${Math.floor(todayDuration / 60)} min`;

    // Viikko-statsit paneeliin
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const weekSessions = sessions.filter(s => s.start >= weekAgo);
    const weekDur = weekSessions.reduce((sum, s) => sum + (s.duration || 0), 0);

    const workoutPanel = document.querySelector('#workout-panel');
    if (workoutPanel) {
        const p = workoutPanel.querySelectorAll('p');
        if (p.length >= 2) {
            p[0].textContent = `Viime viikko: ${weekSessions.length} sessiota, ${formatTime(weekDur)}`;
            p[1].textContent = `Tänään: ${formatTime(todayDuration)}`;
        }
    }
}

// Muotoilee Liikunnan keston sekunneista
function formatTime(seconds) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return h > 0 ? `${h}h ${m}min` : `${m}min`;
}


/*  SÄÄ 
    - open-meteo ei tarvi api-avainta 
    - URL - query stringillä
    - lisätty ikonit ja tuulensuunta
*/
async function fetchWeather() {
    try {
        const url = 'https://api.open-meteo.com/v1/forecast?latitude=65.0124&longitude=25.4682&current=temperature_2m,wind_speed_10m,wind_direction_10m,weather_code&wind_speed_unit=ms';
        const res = await fetch(url);
        const data = await res.json();
        const c = data.current;

        let icon = '☁️'; 
        if (c.weather_code === 0) icon = '☀️'; 
        else if (c.weather_code <= 2) icon = '⛅';
        else if (c.weather_code >= 51 && c.weather_code <= 67) icon = '🌧️';
        else if (c.weather_code >= 71 && c.weather_code <= 86) icon = '❄️';

        const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
        const dir = directions[Math.round(c.wind_direction_10m / 45) % 8];

        document.getElementById('weather-icon').textContent = icon;
        document.getElementById('weather-temp').textContent = `${Math.round(c.temperature_2m)}°C`;
        document.getElementById('weather-wind').textContent = `💨 ${c.wind_speed_10m.toFixed(1)} m/s (${dir})`;
    } catch (e) {
        console.error("Säävirhe", e);
    }
}


/* Previewit */
function renderTodoPreview() {
    const todoData = JSON.parse(localStorage.getItem("todo-list") || "[]");
    const previewEl = document.getElementById('todo-preview');
    const countEl = document.getElementById('todo-count');
    
    const active = todoData.filter(t => !t.checked);
    if (countEl) countEl.textContent = `${active.length} tehtävää`;

    if (previewEl) {
        if (active.length === 0) {
            previewEl.innerHTML = '<span style="color:#666; font-size: 0.8rem;">Kaikki tehty! 🎉</span>';
        } else {
            previewEl.innerHTML = '';
            active.slice(0, 2).forEach(t => {
                const div = document.createElement('div');
                div.className = 'todo-preview-item';
                div.textContent = t.text || t;
                previewEl.appendChild(div);
            });
        }
    }
}

function renderEatingPreview() {
    const syonnitData = JSON.parse(localStorage.getItem('syonnit-data') || '[]');
    // ruotsin ISO-päivämäärä tallennukseen ja hakuun, koska antaa oikean YYYY-MM-DD, 
    // muodon toisin kuin suomen fi-FI 
    const todayStr = new Date().toLocaleDateString('sv-SE');
    //aikaisemmin käytetty saattaa sotkea päivän lähellä puoltayötä, koska käyttää UTC
    //const todayStr = new Date().toISOString().split('T')[0]; 
    const paiva = syonnitData.find(item => item.pvm === todayStr);

    // hox: querySelectorAll hakee kaikki, vaikka id olisi duplikaatti,
    // aikaisemmin käytetty getElementById, joka ei toiminut kloonien kanssa
    // päivitetty vielä käyttämään luokkia (.), ei ID-tunnuksia (#)
    const countEls = document.querySelectorAll('.food-count');
    const previewEls = document.querySelectorAll('.food-preview');
    const sumFoodEls = document.querySelectorAll('.sum-food');
    // Apufunktiot infinite looppia varten annetaan textContent ja innerHTML kaikille elementeille
    //if (el) tarkistaa ettei kaadu, jos jokin menee taas vihkoon
    const setTextAll = (nodes, text) => nodes.forEach(el => { if (el) el.textContent = text; });
    const setHtmlAll = (nodes, html) => nodes.forEach(el => { if (el) el.innerHTML = html; });

    if (!paiva) {
        setTextAll(countEls, '0 ateriaa');
        setTextAll(sumFoodEls, 'Ateriat: 0');
        setHtmlAll(previewEls, '<span class="empty-msg">Ei merkintöjä.</span>');
        return;
    }

    // Lasketaan ateriat
    const lkm = ['ap', 'lo', 'p', 'ip'].reduce(
        (acc, k) => (paiva[k] && paiva[k] !== '-') ? acc + 1 : acc,
        0
    );

    setTextAll(countEls, `${lkm} ateriaa`);
    setTextAll(sumFoodEls, `Ateriat: ${lkm}`);

    const pallo = paiva.herkut ? '🔴' : '🟢';
    const html = `
        <div class="todo-preview-item">Ap ${paiva.ap} | Lo ${paiva.lo}</div>
        <div class="todo-preview-item">P ${paiva.p} | Ip ${paiva.ip} ${pallo}</div>
    `;

    setHtmlAll(previewEls, html);
}


/* Init */
window.addEventListener('load', () => {
    updateScrollPosition(false); // Asetetaan alkuun ilman animaatiota
    updateDashSum();
    fetchWeather();
    renderTodoPreview();
    renderEatingPreview();
});