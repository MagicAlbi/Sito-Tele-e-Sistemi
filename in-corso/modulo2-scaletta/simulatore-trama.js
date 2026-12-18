(() => {
  const temperatureCode = (measure, scale) => Math.round((measure + 40) * scale);
  const precisionDemo = document.querySelector('.frame-mini-lab');
  precisionDemo.addEventListener('change', event => {
    const scale = Number(event.target.value);
    precisionDemo.querySelector('[data-precision-code="first"]').textContent = temperatureCode(23, scale);
    precisionDemo.querySelector('[data-precision-code="second"]').textContent = temperatureCode(23.1, scale);
    precisionDemo.querySelector('[data-precision-note]').textContent = scale === 1
      ? 'Stesso codice. Arrotondando al grado, entrambe le letture diventano 23 °C.'
      : 'Codici diversi. A 85 °C il codice arriva a 1250: supera 255, il massimo con 8 bit. Usiamo 16 bit per restare su byte interi.';
  });

  const partNotes = {
    start: 'Il flag iniziale indica al ricevitore dove comincia la trama.',
    address: 'L’indirizzo identifica una stazione sul collegamento.',
    control: 'Il controllo dice che tipo di trama è e come va gestita nello scambio.',
    message: 'Qui viaggiano i tre campi del sensore: identificativo, istante e temperatura.',
    fcs: 'Il campo FCS contiene il CRC, un valore calcolato a partire dai bit della trama. Il ricevitore lo verifica per rilevare errori.',
    end: 'Il flag finale indica dove termina la trama.'
  };
  const parts = document.querySelectorAll('[data-frame-part]');
  const partNote = document.querySelector('[data-frame-part-note]');
  parts.forEach(button => button.addEventListener('click', () => {
    parts.forEach(part => part.setAttribute('aria-pressed', String(part === button)));
    partNote.textContent = partNotes[button.dataset.framePart];
  }));

  const bitButtons = document.querySelectorAll('[data-bit-run]');
  const bitFeedback = document.querySelector('[data-bit-feedback]');
  const flag = '01111110';
  bitButtons.forEach(button => button.addEventListener('click', () => {
    bitButtons.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
    const run = Number(button.dataset.bitRun);
    const index = run + 1;
    const message = {
      4: 'Hai inserito lo zero troppo presto. La regola lo prevede dopo cinque 1 consecutivi.',
      5: 'È il punto giusto. La sequenza cambia e il ricevitore può togliere lo zero aggiunto.',
      6: 'È troppo tardi. I primi otto bit formano ancora il flag.'
    };
    const sequence = document.createElement('code');
    const insertion = document.createElement('strong');
    insertion.textContent = '0';
    sequence.append(flag.slice(0, index), insertion, flag.slice(index));
    bitFeedback.replaceChildren(sequence, ' · ' + message[run]);
  }));

  const panel = document.getElementById('frame-console');
  const { sensor, time, temperature, precision } = Object.fromEntries(
    Array.from(panel.querySelectorAll('[name]'), control => [control.name, control])
  );
  const error = panel.querySelector('[data-frame-error]');
  const view = panel.querySelector('[data-frame-view]');
  const fieldsDiagram = panel.querySelector('.frame-assembly');
  const serviceBlocks = panel.querySelectorAll('[data-frame-service]');
  const steps = panel.querySelectorAll('[data-frame-step]');
  const next = panel.querySelector('[data-frame-next]');
  const back = panel.querySelector('[data-frame-back]');
  const nextLabels = ['Componi il messaggio', 'Inserisci nella trama', 'Leggi in sede', 'Ricomincia'];
  let step = 0;
  const fields = [sensor, time, temperature];
  const binary = (value, width) => value.toString(2).padStart(width, '0');

  function update() {
    const scale = Number(precision.value);
    const width = scale === 1 ? 8 : 16;
    temperature.step = String(1 / scale);

    fields.forEach(field => field.setAttribute('aria-invalid', String(!field.validity.valid)));
    const invalid = fields.find(field => !field.validity.valid);
    view.hidden = Boolean(invalid);
    fieldsDiagram.hidden = step === 0;
    fieldsDiagram.classList.toggle('frame-message-only', step === 1);
    serviceBlocks.forEach(block => { block.hidden = step < 2; });
    steps.forEach((element, index) => {
      if (index === step) element.setAttribute('aria-current', 'step');
      else element.removeAttribute('aria-current');
    });
    next.textContent = nextLabels[step];
    next.disabled = Boolean(invalid) && step !== 3;
    back.disabled = step === 0;
    error.hidden = !invalid;
    if (invalid) {
      const guidance = {
        sensor: 'Inserisci un identificativo intero da 0 a 255.',
        time: 'Inserisci un orario valido tra 00:00 e 23:59.',
        temperature: scale === 1
          ? 'Inserisci una temperatura intera da −40 a 85 °C.'
          : 'Inserisci una temperatura da −40 a 85 °C, con al massimo un decimale.'
      };
      error.textContent = guidance[invalid.name];
      return;
    }
    error.textContent = '';

    const id = sensor.valueAsNumber;
    const [hours, minutes] = time.value.split(':').map(Number);
    const measure = temperature.valueAsNumber;
    const message = 8 + 16 + width;
    const service = 8 + 8 + 8 + 16 + 8;
    const decoded = measure.toLocaleString('it-IT', { minimumFractionDigits: scale === 1 ? 0 : 1 });
    const output = {
      id: binary(id, 8),
      time: binary(hours * 60 + minutes, 16),
      temp: binary(temperatureCode(measure, scale), width),
      width,
      payload: `${message} bit`,
      result: [
        `Il sensore ${id} misura ${decoded} °C alle ${time.value}.`,
        `Il messaggio occupa ${message} bit. Contiene i tre codici letti nell’ordine concordato.`,
        `${message} bit utili + ${service} di servizio = ${message + service} bit prima dei bit aggiunti.`,
        `In sede: sensore ${id}, ore ${time.value}, ${decoded} °C. Il ricevitore estrae il messaggio dalla trama e interpreta i campi.`
      ][step]
    };
    for (const [name, value] of Object.entries(output)) {
      panel.querySelector(`[data-frame-${name}]`).textContent = value;
    }
  }

  next.addEventListener('click', () => {
    step = (step + 1) % nextLabels.length;
    update();
  });
  back.addEventListener('click', () => {
    step -= 1;
    update();
    if (step === 0) next.focus();
  });
  panel.addEventListener('input', update);
  update();
})();

(() => {
  const panel = document.getElementById('ppp-console');
  const limit = 1400;
  const sizeControl = panel.querySelector('[name="ppp-size"]');
  const authentication = panel.querySelector('[name="ppp-auth"]');
  const linkLabel = panel.querySelector('[data-ppp-route]');
  const result = panel.querySelector('[data-ppp-result]');
  const resultPanel = result.parentElement;
  const bytes = size => size.toLocaleString('it-IT');

  function update(state, route, message) {
    resultPanel.dataset.pppState = state;
    linkLabel.textContent = route;
    result.textContent = message;
  }

  panel.querySelector('[data-ppp-send]').addEventListener('click', () => {
    const size = Number(sizeControl.value);
    if (authentication.value === 'failed') {
      update('blocked', 'Invio fermato al campo', 'La sede aveva richiesto la verifica dell’identità. La verifica è fallita e il router del campo non può ancora inviare pacchetti IP.');
    } else if (size > limit) {
      update('blocked', 'Pacchetto fermato al campo', `Il pacchetto da ${bytes(size)} byte supera di ${size - limit} byte il limite concordato. Per questo invio serve un pacchetto più piccolo.`);
    } else {
      update('sent', 'Pacchetto arrivato in sede', `Il pacchetto da ${bytes(size)} byte rispetta il limite di ${bytes(limit)} byte. Nel modello può attraversare il collegamento.`);
    }
  });

  panel.addEventListener('change', () => {
    update('ready', `Limite: ${bytes(limit)} byte verso la sede`, 'Prevedi se il pacchetto può attraversare il collegamento, poi prova.');
  });
})();

QuizEngine.init('quizContainer', [
  {
    question: 'Perché il sensore e la sede devono concordare la lunghezza dei campi?',
    answers: [
      { text: 'Per capire dove finisce ciascun campo e come interpretare il successivo', correct: true },
      { text: 'Per riservare un circuito nella WAN', correct: false },
      { text: 'Per eliminare la necessità del controllo degli errori', correct: false }
    ],
    explain_correct: 'La sede legge i bit nell’ordine previsto dal formato.',
    explain_wrong: 'La lunghezza di ogni campo indica quanti bit leggere prima di passare al successivo.'
  },
  {
    question: 'Nel modello una trama occupa 88 bit e i campi di servizio ne occupano 48. Quanti sono i bit del messaggio?',
    answers: [
      { text: '32 bit', correct: false },
      { text: '40 bit', correct: true },
      { text: '136 bit', correct: false }
    ],
    explain_correct: '88 − 48 = 40 bit utili.',
    explain_wrong: 'Dal totale si sottraggono i bit di servizio: 88 − 48 = 40.'
  },
  {
    question: 'Quale campo permette di controllare se la trama ha subito errori?',
    answers: [
      { text: 'Il flag finale', correct: false },
      { text: 'L’indirizzo', correct: false },
      { text: 'Il campo FCS', correct: true }
    ],
    explain_correct: 'Il campo FCS porta il risultato del CRC, che il destinatario può verificare.',
    explain_wrong: 'I flag delimitano la trama. Il campo FCS è quello usato per rilevare gli errori.'
  },
  {
    question: 'Sul collegamento PPP la verifica dell’identità è obbligatoria per il router del campo, ma fallisce. Che cosa succede a un pacchetto da 1.200 byte che rispetta il limite?',
    answers: [
      { text: 'L’invio resta fermo: prima deve riuscire la verifica richiesta', correct: true },
      { text: 'Il pacchetto parte perché rispetta il limite di dimensione', correct: false },
      { text: 'Il router può passare direttamente ai dati dopo un tentativo fallito', correct: false }
    ],
    explain_correct: 'Quando la verifica è richiesta, deve riuscire prima che si possano scambiare i dati IP.',
    explain_wrong: 'La dimensione è adatta. Resta da superare la verifica dell’identità richiesta dalla sede.'
  }
]);
