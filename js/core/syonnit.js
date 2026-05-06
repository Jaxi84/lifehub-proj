/* Init */
function alustaSelectit() {
    // Luodaan kellonajat: oletuksena viiva (-), sitten tunnit 07-23
    let optionsHtml = '<option value="-">-</option>';
    for (let i = 7; i <= 23; i++) {
        const tunti = i < 10 ? `0${i}` : i;
        optionsHtml += `<option value="${tunti}">${tunti}</option>`;
    }
    document.getElementById('klo-aika').innerHTML = optionsHtml;

    // Asetetaan päivämääräksi oletuksena kuluva päivä
    document.getElementById('syonti-pvm').valueAsDate = new Date();
}

/* LOCAL STORAGE*/

function saveEating() {
    const pvm = document.getElementById('syonti-pvm').value;
    const tyyppi = document.getElementById('ruokailu-tyyppi').value;
    const aika = document.getElementById('klo-aika').value;

    if (!pvm) {
        alert("Valitse päivämäärä!");
        return;
    }

    // Haetaan vanhat tiedot
    let syonnitData = JSON.parse(localStorage.getItem('syonnit-data') || '[]');
    
    // etsitään, onko tälle päivälle jo olemassa rivi
    let paivaObj = syonnitData.find(item => item.pvm === pvm);
    
    // Jos päivää ei vielä ole, luodaan sille uusi tyhjä pohja
    if (!paivaObj) {
        paivaObj = { pvm: pvm, ap: '-', lo: '-', p: '-', ip: '-', herkut: false };
        syonnitData.push(paivaObj);
    }

    // Päivitetään valittu tapahtuma
    if (tyyppi === 'herkut') {
        // Jos valitset herkuille minkä tahansa kellonajan (esim. 22), tallennetaan "true" (🔴)
        // Jos valitset viivan (-), se peruuttaa herkut ja tallentaa "false" (🟢)
        paivaObj.herkut = (aika !== '-');
    } else {
        // Tallennetaan normaali ruokailuaika (esim. paivaObj['lo'] = '12')
        paivaObj[tyyppi] = aika;
    }

    // Järjestetään päivämäärän mukaan uusimmat ensin
    syonnitData.sort((a, b) => new Date(b.pvm) - new Date(a.pvm));

    // Tallennetaan muuttunut data takaisin ja päivitetään lista
    localStorage.setItem('syonnit-data', JSON.stringify(syonnitData));
    paivitaLista();
    
    // Palautetaan lomake alkuasentoon uutta kirjausta varten
    document.getElementById('ruokailu-tyyppi').value = 'ap';
    document.getElementById('klo-aika').value = '-';
}

/* Listaus */

function paivitaLista() {
    const listaEl = document.getElementById('syonnit-list');
    const syonnitData = JSON.parse(localStorage.getItem('syonnit-data') || '[]');

    if (syonnitData.length === 0) {
        listaEl.innerHTML = '<div class="empty">Ei vielä kirjattuja syöntejä.</div>';
        return;
    }

    listaEl.innerHTML = '';
    // Määritellään viikonpäivien lyhenteet (JS:ssä sunnuntai on aina 0)
    const viikonpaivat = ['Su', 'Ma', 'Ti', 'Ke', 'To', 'Pe', 'La'];

    syonnitData.forEach((item, index) => {
        const dateObj = new Date(item.pvm);
        // Haetaan viikonpäivä (esim. 'Ma') ja yhdistetään se päivämäärään (esim. '6.5.')
        const vpLyhenne = viikonpaivat[dateObj.getDay()];
        const pvmString = `${vpLyhenne} ${dateObj.getDate()}.${dateObj.getMonth() + 1}.`; 

        const pallo = item.herkut ? '🔴' : '🟢';
        const teksti = `Ap ${item.ap}, Lo ${item.lo}, P ${item.p}, Ip ${item.ip} ${pallo}`;

        const row = document.createElement('div');
        row.className = 'session-row';
        
        row.innerHTML = `
            <div class="session-info" style="width: 100%;">
                <div class="session-row-line" style="margin-bottom: 6px;">
                    <span class="session-laji">${pvmString}</span>
                    <button class="delete-btn" 
                        aria-label="Poista päivän ${pvmString} tiedot"
                        style="padding: 4px 10px; font-size: 0.85rem;">X</button>
                </div>
                <span style="font-size: 1rem; font-weight: bold; color: #333;">${teksti}</span>
            </div>
        `;
        const delBtn = row.querySelector('.delete-btn');
        delBtn.addEventListener('click', () => {
            poistaSyonti(index, row); // Lähetetään index + koko rivi-elementti
        });

        listaEl.appendChild(row);
    });
}

//Poisto
function poistaSyonti(index, element) {
    if (!confirm("Haluatko varmasti poistaa koko tämän päivän merkinnät?")) return;
    

    setTimeout(() => {
        let syonnitData = JSON.parse(localStorage.getItem('syonnit-data') || '[]');
        syonnitData.splice(index, 1);
        localStorage.setItem('syonnit-data', JSON.stringify(syonnitData));
        paivitaLista();
    }, 450); // poiston viive
}

// tallenna syönti
document.getElementById('add-btn').addEventListener('click', saveEating);

// Suoritetaan ohjelman käynnistyessä
alustaSelectit();
paivitaLista();