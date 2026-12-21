(() => {
  const lab = document.getElementById('banco-wan');
  const container = lab.querySelector('.wan-field-map');
  const mappa = WanMap.crea(container.querySelector('canvas'));
  const markers = Array.from(container.querySelectorAll('[data-field-marker]'));
  const destinazione = lab.querySelector('#field-target');
  const pulsantiDestinazione = Array.from(lab.querySelectorAll('[data-field-target]'));
  const condizioniInput = Array.from(lab.querySelectorAll('[data-field-condition]'));
  const invia = lab.querySelector('[data-field-send]');
  const passo = lab.querySelector('[data-field-step]');
  const vista = lab.querySelector('[data-field-view]');
  const rapporto = lab.querySelector('[data-field-report]');
  const esito = lab.querySelector('[data-field-status]');
  const trattaAndata = lab.querySelector('[data-field-out]');
  const trattaRitorno = lab.querySelector('[data-field-back]');
  const movimentoRidotto = window.matchMedia('(prefers-reduced-motion: reduce)');
  let stato = leggiCondizioni();
  let piano = null;
  let indice = 0;
  let frame = { andata: [], ritorno: [], moto: null, ferma: null };
  let alto = false;
  let automatico = false;
  let generazione = 0;

  function leggiCondizioni() {
    return Object.fromEntries(condizioniInput.map(input => [input.dataset.fieldCondition, input.checked]));
  }

  function pianifica(target, { diretta, riserva, ritorno }) {
    if (target === 'mag') {
      return {
        andata: ['orig', 'mag'], ritorno: ['mag', 'orig'], stato: 'ok',
        testo: 'Misura e risposta consegnate. Il magazzino è sulla stessa LAN: lo scambio resta nel campo.'
      };
    }

    if (!diretta && !riserva) {
      return {
        andata: ['orig', 'campo'], ritorno: [], stato: 'error', ferma: 'campo',
        testo: 'Il pacchetto si ferma al router Campo. La tratta diretta e il percorso via ripetitore sono interrotti.'
      };
    }

    const andata = diretta ? ['orig', 'campo', 'sede', 'server'] : ['orig', 'campo', 'ponte', 'sede', 'server'];
    if (!ritorno) {
      return {
        andata, ritorno: ['server', 'sede'], stato: 'partial', ferma: 'sede',
        testo: 'La misura arriva. La risposta si ferma al router Sede: manca la rotta verso 192.168.10.0/27.'
      };
    }

    return {
      andata, ritorno: andata.slice().reverse(), stato: 'ok',
      testo: diretta
        ? 'Misura e risposta consegnate. I router usano la tratta diretta.'
        : 'Misura e risposta consegnate. I router passano dal ripetitore perché la tratta diretta è interrotta.'
    };
  }

  function movimenti(percorso, fase) {
    return percorso.slice(1).map((a, i) => ({ da: percorso[i], a, fase }));
  }

  function descrivi(nomi) {
    return nomi.map(nome => WanMap.nodi[nome].label).join(' → ');
  }

  function aggiornaEsito(testo, tipo) {
    esito.textContent = testo;
    rapporto.dataset.state = tipo;
  }

  function disegna() {
    mappa.disegna({ condizioni: stato, ...frame });
  }

  function adatta() {
    const { width, height } = container.getBoundingClientRect();
    if (!width || !height) return;
    mappa.inquadra(width, height, alto);
    markers.forEach(marker => {
      const {x, y} = mappa.proietta(WanMap.nodi[marker.dataset.fieldMarker].marker);
      marker.style.setProperty('--marker-x', `${x}px`);
      marker.style.setProperty('--marker-y', `${y}px`);
    });
    disegna();
  }

  function mostraDestinazione() {
    pulsantiDestinazione.forEach(pulsante => {
      pulsante.setAttribute('aria-pressed', String(pulsante.dataset.fieldTarget === destinazione.value));
    });
  }

  function interrompi() {
    generazione++;
    automatico = false;
    frame.moto = null;
    passo.disabled = false;
    invia.textContent = 'Invia misura';
  }

  function azzera(testo) {
    interrompi();
    piano = null;
    indice = 0;
    frame = { andata: [], ritorno: [], moto: null, ferma: null };
    stato = leggiCondizioni();
    mostraDestinazione();
    trattaAndata.textContent = 'In attesa';
    trattaRitorno.textContent = 'In attesa';
    aggiornaEsito(testo, 'ready');
    disegna();
  }

  function prepara() {
    piano = pianifica(destinazione.value, stato);
    piano.movimenti = [...movimenti(piano.andata, 'andata'), ...movimenti(piano.ritorno, 'ritorno')];
    indice = 0;
    frame = { andata: [], ritorno: [], moto: null, ferma: null };
    trattaAndata.textContent = 'In corso';
    trattaRitorno.textContent = 'In attesa';
  }

  function prossimo() {
    const movimento = piano.movimenti[indice++];
    const percorso = frame[movimento.fase];
    if (percorso.length === 0) percorso.push(movimento.da);
    percorso.push(movimento.a);
    trattaAndata.textContent = descrivi(frame.andata);
    if (frame.ritorno.length) trattaRitorno.textContent = descrivi(frame.ritorno);

    if (indice === piano.movimenti.length) {
      frame.ferma = piano.ferma;
      if (!piano.ritorno.length) trattaRitorno.textContent = 'Nessuna risposta';
      aggiornaEsito(piano.testo, piano.stato);
    } else {
      const fase = movimento.fase === 'andata' ? 'Misura' : 'Risposta';
      aggiornaEsito(`${fase} arrivata a ${WanMap.nodi[movimento.a].label}.`, 'running');
    }
    disegna();
  }

  function anima(movimento, turno) {
    return new Promise(resolve => {
      let inizio;
      function fotogramma(ora) {
        if (turno !== generazione) {
          resolve(false);
          return;
        }
        inizio ??= ora;
        const frazione = Math.min((ora - inizio) / 610, 1);
        frame.moto = frazione < 1 ? { ...movimento, frazione } : null;
        disegna();
        if (frazione < 1) requestAnimationFrame(fotogramma);
        else resolve(true);
      }
      requestAnimationFrame(fotogramma);
    });
  }

  invia.addEventListener('click', async () => {
    if (automatico) {
      azzera('Invio fermato. Puoi riprovare o seguire un passo alla volta.');
      return;
    }
    prepara();
    const turno = ++generazione;
    automatico = true;
    passo.disabled = true;
    invia.textContent = 'Ferma invio';
    aggiornaEsito('Il concentratore ha spedito la misura.', 'running');

    while (indice < piano.movimenti.length) {
      const animazione = !movimentoRidotto.matches && await anima(piano.movimenti[indice], turno);
      if (turno !== generazione) return;
      if (!animazione) frame.moto = null;
      prossimo();
    }
    interrompi();
  });

  passo.addEventListener('click', () => {
    if (!piano || indice >= piano.movimenti.length) prepara();
    prossimo();
  });
  vista.addEventListener('click', () => {
    alto = !alto;
    vista.textContent = alto ? 'Vista 3D' : 'Vista dall’alto';
    vista.setAttribute('aria-pressed', String(alto));
    adatta();
  });
  destinazione.addEventListener('change', () => azzera('Nuova destinazione. Invia la misura per provare il percorso.'));
  pulsantiDestinazione.forEach(pulsante => pulsante.addEventListener('click', () => {
    destinazione.value = pulsante.dataset.fieldTarget;
    azzera(`Selezionato ${WanMap.nodi[destinazione.value].label}. Invia la misura per provare il percorso.`);
  }));
  condizioniInput.forEach(input => input.addEventListener('change', () => azzera('Condizioni modificate. Invia di nuovo la misura per vedere l’effetto.')));
  const casi = {
    normale: 'Rete ripristinata. Invia una nuova misura.',
    riserva: 'Tratta diretta interrotta. Prevedi il percorso prima di inviare.',
    ritorno: 'Rotta di ritorno rimossa in sede. Prevedi dove si fermerà la risposta.'
  };
  document.querySelectorAll('[data-field-preset]').forEach(pulsante => pulsante.addEventListener('click', () => {
    const caso = pulsante.dataset.fieldPreset;
    destinazione.value = 'server';
    for (const input of condizioniInput) {
      const condizione = input.dataset.fieldCondition;
      input.checked = !(caso === 'riserva' && condizione === 'diretta' || caso === 'ritorno' && condizione === 'ritorno');
    }
    azzera(casi[caso]);
    invia.focus({ preventScroll: true });
    lab.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }));

  new ResizeObserver(adatta).observe(container);
  adatta();
})();
