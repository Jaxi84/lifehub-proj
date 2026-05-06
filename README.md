# LifeHub

LifeHub on TVT AMK Web-sovellusten perusteet IN00DL12-3007 (kevät 2026) -kurssin extratyö.  
Sovellus on HTML- ja JavaScript‑pohjainen henkilökohtainen “lifehub”, joka on suunniteltu ensisijaisesti mobiilikäyttöön (swipe‑eleet, isot napit ja selkeä näkymä).
Toivon mukaan saisin tehtyä sovelluksestä myös oikean mobiiliappin.

## Mitä sovellus tekee

- Etusivu (dashboard): näyttää päivän yhteenvedot ja esikatselut
- ToDo-lista: tehtävien lisääminen, valmiiksi merkkaus, järjestely ja poisto
- Kauppalista: tuotteiden lisääminen, kerätyksi merkkaus, järjestely ja poisto
- Liikunta: sessioiden ajastus ja kesto, tallennus, raportit (viime viikko / viime kuukausi / yhteensä) ja muokkaus
- Syönnit: päivän ruokailujen kirjaus + herkut kyllä/ei (väripallo) ja aiemmat merkinnät

Data tallennetaan selaimen localStorageen.

## Sivuja / navigointi

- `index.html` – dashboard + linkit ominaisuuksiin
- `todo.html` – ToDo
- `kauppa.html` – Kauppalista
- `liikunta.html` – Liikunta
- `syonnit.html` – Syönnit

Navigointi tapahtuu etusivun pikanapeista ja jokaiselta sivulta on “🏠 Etusivu”.

## Käyttöönotto

1) Suositus: aja paikallisella serverillä (varmin testaus)
- VS Code: Live Server (avaa `index.html` ja “Go Live”)
- tai terminaalissa projektikansiossa:
  - `python -m http.server 5500`
  - avaa selaimessa: `http://localhost:5500/index.html`

2) Vaihtoehto: avaa `index.html` suoraan
- Toimii usein myös näin, mutta localStorage voi käyttäytyä eri tavoin jos sivu avataan `file://`-osoitteesta.

## Käyttö lyhyesti

- Etusivu: selaa dashboard-paneeleita swipe-eleillä tai doteilla
- ToDo/Kauppa: lisää uusi rivi + napilla tai Enterillä, klikkaa riviä (valmis), pyyhkäise poistaaksesi (Listojen järjestely käyttää HTML5 drag & dropia, joka toimii hiirellä mutta ei kosketuslaitteilla. <- tämä selvisi minulle lopputesteissä.)
- Liikunta: valitse laji, Aloita → Lopeta, muokkaa vanhoja sessioita tarvittaessa
- Syönnit: valitse päivä, tapahtuma ja kellonaika/tila, tallenna, poista päivä tarvittaessa

## Tallennus (localStorage-avaimet)

- ToDo: `todo-list`
- Kauppa: `kauppalista`
- Liikunta: `liikunta-sessions-v1`
- Syönnit: `syonnit-data`

## Avoin data

- Etusivu näyttää Oulun sään Open-Meteo API:sta (ei vaadi API-avainta peruskäytössä).

## Lähteet / lukuvinkit

Dokumentaatioita joita sovellus hyödyntää / jotka liittyvät suoraan tai epäsuoraan toteutukseen:

- CSS overscroll-behavior (estää scroll chaining / “pull-to-refresh” -tyyppisiä juttuja mobiilissa): https://www.w3schools.com/Cssref/css_pr_overscroll-behavior.php
- CSS scroll-snap-type (snap-tyylinen paneeliselailu / perusideana karusellille): https://www.w3schools.com/CSSref/css_pr_scroll-snap-type.php
- CSS scroll-behavior (smooth scroll / scrollin käyttäytymisen säätämistä): https://www.w3schools.com/cssref/pr_scroll-behavior.php
- Window.scrollTo() (JS:llä scrollaus tiettyyn kohtaan, mm. sliderin ohjaus): https://www.w3schools.com/jsref/met_win_scrollto.asp
- Window.setInterval() (kello/ajastin-tyyppiset päivitykset): https://www.w3schools.com/jsref/met_win_setinterval.asp
- CSS position: sticky (yläpalkin “sticky” käyttäytyminen): https://www.w3schools.com/css/css_positioning_sticky.asp
- Accessibility labels (aria-label saavutettavuus / label-käytännöt nappeihin ja kenttiin): https://www.w3schools.com/accessibility/accessibility_labels.php
- (MDN) CSS touch-action (tärkeä swipe/drag -UI:ssa, kertoo selaimelle mitä eleitä ja miten käsitellään): https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/touch-action

## AI ja kuinka se liittyy projektiin

Pohjatyöt ovat varsin pitkälle kurssilla opittuja asioita, mutta tällainen henkilökohtainen avustaja ei oikein pääse täysin oikeuksiinsa kotikoneella, vaan se pitää saada mukaan lenkille tai kauppaan, minkä seurauksena minun oli syvennyttävä mobiilipuolen käytettävyyteen. Tämä aiheutti projektin "turpoamisen" (scope creep) ja tähän käytetyn kokonaisajan paisuneen arvioni mukaan 70-90h tienoille.  
Projektista, suunnittelusta, vaiheista ja toteutuksesta olen keskustellut Copilotin kanssa tuntien ajan. Monesti keskustelut ja haastamiset ovat vieneet minut aivan uusille vesille. Useimmat keskustelut ovat alkaneet tyyliin "Voinko tehdä"/"Miksi tämä pitäisi tehdä"/"Kerro lisää..."

Viimeistelyvaiheessa koodia on refaktoroitu, optimoitu ja debugattu Claude- ja Copilot- malleja hyödyntäen. Lopulliset päätökset ja toteutus ovat kuitenkin omiani.