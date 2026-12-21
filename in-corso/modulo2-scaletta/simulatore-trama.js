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

  const frameParts = {
    start: {
      title: 'Flag iniziale',
      value: '01111110',
      caption: 'Valore fisso, 7E in esadecimale',
      note: 'Il ricevitore cerca questa sequenza per riconoscere l’inizio della trama.'
    },
    address: {
      title: 'Indirizzo',
      value: '00000011',
      caption: '1 byte, 03 in esadecimale',
      note: 'L’indirizzo identifica la stazione sul collegamento. In questo esempio la sede ha il codice 1. L’ultimo bit dice che il campo finisce qui.',
      bits: [['Codice della sede', '0000001'], ['Fine indirizzo', '1']]
    },
    control: {
      title: 'Controllo',
      value: '00000000',
      caption: '1 byte, 00 in esadecimale',
      note: 'Il mittente inserisce il tipo di trama, il numero che sta inviando, il prossimo numero che si aspetta e il bit P/F (Poll/Final). Qui P/F vale 0: con questa trama il mittente non fa un nuovo sollecito.',
      bits: [['Prossima attesa', '000'], ['P/F', '0'], ['Trama inviata', '000'], ['Tipo dati', '0']]
    },
    message: {
      title: 'Messaggio',
      value: '07 01 EF 3F',
      caption: '4 byte, scritti in esadecimale',
      note: 'Sono i dati preparati dal programma. Il ricevitore sa in quale ordine leggerli e quanti byte prendere per ogni campo.',
      bits: [['Sensore', '07'], ['Istante', '01 EF'], ['Temperatura', '3F']]
    },
    fcs: {
      title: 'FCS',
      value: '2A 55',
      caption: '2 byte, il meno significativo per primo',
      note: 'Il mittente scrive qui il risultato del CRC sui byte di indirizzo, controllo e messaggio. In sede si ricalcola il valore per rilevare errori.'
    },
    end: {
      title: 'Flag finale',
      value: '01111110',
      caption: 'Valore fisso, 7E in esadecimale',
      note: 'Il ricevitore riconosce di nuovo il flag. Qui indica il confine finale della trama.'
    }
  };
  const parts = document.querySelectorAll('[data-frame-part]');
  const partTitle = document.querySelector('[data-frame-part-title]');
  const partValue = document.querySelector('[data-frame-part-value]');
  const partCaption = document.querySelector('[data-frame-part-caption]');
  const partNote = document.querySelector('[data-frame-part-note]');
  const partBits = document.querySelector('[data-frame-part-bits]');
  const pollExample = document.querySelector('[data-frame-poll]');
  parts.forEach(button => button.addEventListener('click', () => {
    parts.forEach(part => part.setAttribute('aria-pressed', String(part === button)));
    const selected = frameParts[button.dataset.framePart];
    partTitle.textContent = selected.title;
    partValue.textContent = selected.value;
    partCaption.textContent = selected.caption;
    partNote.textContent = selected.note;
    partBits.replaceChildren();
    partBits.hidden = !selected.bits;
    pollExample.hidden = button.dataset.framePart !== 'control';
    for (const [label, value] of selected.bits ?? []) {
      const field = document.createElement('div');
      const term = document.createElement('dt');
      const description = document.createElement('dd');
      const code = document.createElement('code');
      term.textContent = label;
      code.textContent = value;
      description.append(code);
      field.append(term, description);
      partBits.append(field);
    }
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
  const inputs = panel.querySelector('[data-frame-inputs]');
  const observation = panel.querySelector('[data-frame-observation]');
  const fieldsDiagram = panel.querySelector('.frame-assembly');
  const serviceBlocks = panel.querySelectorAll('[data-frame-service]');
  const steps = panel.querySelectorAll('[data-frame-step]');
  const messageBlock = panel.querySelector('.frame-assembly-data');
  const receiver = panel.querySelector('[data-frame-receiver]');
  const noise = panel.querySelector('[data-frame-noise]');
  const delivery = panel.querySelector('[data-frame-delivery]');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const next = panel.querySelector('[data-frame-next]');
  const back = panel.querySelector('[data-frame-back]');
  const nextLabels = ['Componi il messaggio', 'Forma la trama', 'Controlla in sede', 'Torna alla misura'];
  const hints = [
    'Questi sono i dati del sensore. Alla fine controlla che la sede legga gli stessi valori.',
    'Individua i tre campi in ordine. Il numero di bit di ciascuno dice quanto spazio occupa nel messaggio.',
    'Individua i campi di servizio ai lati del messaggio. Il CRC calcolato riempie il campo FCS.',
    'Confronta i due FCS. Poi altera un bit e osserva che cosa la sede consegna al programma.'
  ];
  let step = 0;
  const fields = [sensor, time, temperature];
  const binary = (value, width) => value.toString(2).padStart(width, '0');
  const hex = byte => byte.toString(16).padStart(2, '0').toUpperCase();
  const fcsBytes = value => [hex(value & 255), hex(value >>> 8)].join(' ');

  // FCS-16: CRC riflesso della RFC 1662, con complemento finale.
  function crc16(bytes) {
    let remainder = 0xffff;
    for (const byte of bytes) {
      remainder ^= byte;
      for (let bit = 0; bit < 8; bit++) {
        remainder = (remainder >>> 1) ^ ((remainder & 1) ? 0x8408 : 0);
      }
    }
    return remainder ^ 0xffff;
  }

  function update() {
    const scale = Number(precision.value);
    const width = scale === 1 ? 8 : 16;
    temperature.step = String(1 / scale);

    fields.forEach(field => field.setAttribute('aria-invalid', String(!field.validity.valid)));
    const invalid = fields.find(field => !field.validity.valid);
    inputs.hidden = step !== 0;
    view.hidden = Boolean(invalid);
    observation.hidden = Boolean(invalid);
    fieldsDiagram.hidden = step !== 1 && step !== 2;
    receiver.hidden = step !== 3;
    fieldsDiagram.classList.toggle('frame-message-only', step === 1);
    serviceBlocks.forEach(block => { block.hidden = step < 2; });
    steps.forEach((element, index) => {
      if (index === step) element.setAttribute('aria-current', 'step');
      else element.removeAttribute('aria-current');
    });
    next.textContent = nextLabels[step];
    next.disabled = Boolean(invalid);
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
    const minutesSinceMidnight = hours * 60 + minutes;
    const code = temperatureCode(measure, scale);
    const protectedBytes = [0x03, 0x00, id, minutesSinceMidnight >>> 8, minutesSinceMidnight & 255];
    if (width === 16) protectedBytes.push(code >>> 8);
    protectedBytes.push(code & 255);
    const sentFcs = crc16(protectedBytes);
    const received = protectedBytes.slice();
    if (noise.checked) received[received.length - 1] ^= 1;
    const receivedFcs = crc16(received);
    const accepted = sentFcs === receivedFcs;
    const receivedMinutes = (received[3] << 8) | received[4];
    const receivedTemperature = width === 16 ? (received[5] << 8) | received[6] : received[5];
    const formatTemperature = value => value.toLocaleString('it-IT', { minimumFractionDigits: scale === 1 ? 0 : 1 }) + ' °C';
    const pad = number => String(number).padStart(2, '0');
    delivery.dataset.frameDelivery = accepted ? 'accepted' : 'discarded';
    panel.querySelector('[data-frame-decoded]').hidden = !accepted;
    panel.querySelector('[data-frame-discard]').hidden = accepted;
    panel.querySelector('[data-frame-altered]').hidden = !noise.checked;

    const output = {
      id: binary(id, 8),
      time: binary(minutesSinceMidnight, 16),
      temp: binary(code, width),
      width,
      payload: `${message} bit`,
      fcs: fcsBytes(sentFcs),
      'received-fcs': fcsBytes(sentFcs),
      'calculated-fcs': fcsBytes(receivedFcs),
      'original-byte': hex(protectedBytes.at(-1)),
      'altered-byte': hex(received.at(-1)),
      verdict: accepted ? 'Trama accettata' : 'Trama scartata',
      'decoded-id': received[2],
      'decoded-time': pad(Math.floor(receivedMinutes / 60)) + ':' + pad(receivedMinutes % 60),
      'decoded-temp': formatTemperature(receivedTemperature / scale - 40),
      hint: hints[step],
      result: [
        `Il sensore ${id} misura ${formatTemperature(measure)} alle ${time.value}.`,
        `Il messaggio occupa ${message} bit.`,
        `${message} bit utili + ${service} di servizio = ${message + service} bit prima dei bit aggiunti.`,
        accepted ? 'I due FCS coincidono.' : 'L’FCS ricalcolato è diverso da quello ricevuto.'
      ][step]
    };
    for (const [name, value] of Object.entries(output)) {
      panel.querySelector(`[data-frame-${name}]`).textContent = value;
    }
  }

  function reveal(element, offset, delay = 0) {
    element.getAnimations().forEach(animation => animation.cancel());
    element.animate(
      [{ transform: `translateX(${offset}px)`, opacity: .25 }, { transform: 'translateX(0)', opacity: 1 }],
      { duration: 300, delay, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards' }
    );
  }

  next.addEventListener('click', event => {
    const previousPosition = messageBlock.getBoundingClientRect();
    step = (step + 1) % nextLabels.length;
    noise.checked = false;
    update();
    if (step === 0) precision.focus();
    if (event.detail === 0 || motion.matches) return;
    if (step === 1) reveal(messageBlock, -20);
    if (step === 2) {
      const offset = previousPosition.left - messageBlock.getBoundingClientRect().left;
      reveal(messageBlock, Math.max(-55, Math.min(55, offset)));
      serviceBlocks.forEach((block, index) => reveal(block, index === 0 ? -20 : 20, 85));
    }
    if (step === 3) reveal(receiver, 22);
  });
  back.addEventListener('click', () => {
    step -= 1;
    noise.checked = false;
    update();
    if (step === 0) sensor.focus();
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
  const advance = panel.querySelector('[data-ppp-next]');
  const controls = panel.querySelector('[data-ppp-controls]');
  const turns = panel.querySelectorAll('[data-ppp-turn]');
  const send = panel.querySelector('[data-ppp-send]');
  let dialogue = 0;
  const bytes = size => size.toLocaleString('it-IT');

  function update(state, route, message) {
    resultPanel.dataset.pppState = state;
    linkLabel.textContent = route;
    result.textContent = message;
  }

  advance.addEventListener('click', () => {
    dialogue += 1;
    turns[dialogue - 1].hidden = false;
    if (dialogue === 1) {
      advance.textContent = 'Mostra la conferma del campo';
      update('ready', 'Proposta ricevuta al campo', 'Ora il campo può confermare il limite per i suoi invii verso la sede.');
      return;
    }
    advance.hidden = true;
    controls.hidden = false;
    sizeControl.focus();
    showReady();
  });

  send.addEventListener('click', () => {
    const size = Number(sizeControl.value);
    if (authentication.value === 'failed') {
      update('blocked', 'Invio fermato al campo', 'La sede aveva richiesto la verifica dell’identità. La verifica è fallita e il router del campo non può ancora inviare pacchetti IP.');
    } else if (size > limit) {
      update('blocked', 'Pacchetto fermato al campo', `Il pacchetto da ${bytes(size)} byte supera di ${size - limit} byte il limite concordato. Per questo invio serve un pacchetto più piccolo.`);
    } else {
      update('sent', 'Pacchetto arrivato in sede', `Il pacchetto da ${bytes(size)} byte rispetta il limite di ${bytes(limit)} byte. Nel modello può attraversare il collegamento.`);
    }
  });

  function showReady() {
    update('ready', `Limite: ${bytes(limit)} byte verso la sede`, 'Prevedi se il pacchetto può attraversare il collegamento, poi prova.');
  }
  panel.addEventListener('change', showReady);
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
