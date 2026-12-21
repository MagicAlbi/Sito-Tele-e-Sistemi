(() => {
  const panel = document.querySelector('.route-journey');
  const next = panel.querySelector('[data-journey-next]');
  const status = panel.querySelector('[data-journey-status]');
  const marker = panel.querySelector('.journey-packet');
  const stations = Array.from(panel.querySelectorAll('[data-journey-station]'));
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const positions = [112, 271, 567];
  const actions = ['Invia al gateway', 'Inoltra alla sede', 'Ricomincia'];
  const messages = [
    'Il concentratore prepara il pacchetto con destinazione 10.20.30.8, l’indirizzo del server.',
    'Il router Campo riceve il pacchetto sulla porta 192.168.10.1. La destinazione dentro il pacchetto è ancora 10.20.30.8.',
    'Il pacchetto è arrivato al server 10.20.30.8. Il programma può leggere la misura.'
  ];

  next.hidden = false;
  next.addEventListener('click', event => {
    const current = Number(panel.dataset.journeyStage);
    const step = (current + 1) % actions.length;
    panel.dataset.journeyStage = step;
    next.textContent = actions[step];
    status.textContent = messages[step];
    stations[current].removeAttribute('aria-current');
    stations[step].setAttribute('aria-current', 'step');
    marker.getAnimations().forEach(animation => animation.cancel());
    if (step === 0 || event.detail === 0 || motion.matches) return;
    marker.animate(
      [
        { transform: `translateX(${positions[current]}px)` },
        { transform: `translateX(${positions[step]}px)` }
      ],
      { duration: 460, easing: 'cubic-bezier(.22, 1, .36, 1)' }
    );
  });
})();

(() => {
  const panel = document.getElementById('prova-router');
  const destination = panel.querySelector('select');
  const next = panel.querySelector('[data-lookup-next]');
  const rules = Array.from(panel.querySelectorAll('[data-lookup-rule]'));
  const status = panel.querySelector('[data-lookup-status]');
  const result = panel.querySelector('[data-lookup-result]');
  let step = 0;

  function showNextRule() {
    rules[step].setAttribute('aria-current', 'step');
    rules[step].querySelector('[data-lookup-check]').textContent = 'Da controllare';
  }

  function reset() {
    step = 0;
    next.textContent = 'Controlla la prima regola';
    result.hidden = true;
    status.textContent = '';
    rules.forEach(rule => {
      delete rule.dataset.checked;
      rule.removeAttribute('aria-current');
      rule.querySelector('[data-lookup-check]').textContent = '';
    });
    showNextRule();
  }

  showNextRule();
  next.parentElement.hidden = false;
  destination.addEventListener('change', reset);
  next.addEventListener('click', () => {
    if (!result.hidden) {
      reset();
      return;
    }
    const rule = rules[step];
    const prefix = rule.dataset.lookupRule;
    const matches = destination.value.startsWith(prefix);
    rule.removeAttribute('aria-current');
    rule.dataset.checked = matches ? 'yes' : 'no';
    rule.querySelector('[data-lookup-check]').textContent = matches ? 'Scelta' : 'Non coincide';
    if (!matches) {
      step++;
      showNextRule();
      status.textContent = destination.value + ' non inizia con ' + prefix.slice(0, -1) + '. Passa alla regola successiva.';
      next.textContent = 'Controlla la prossima regola';
      return;
    }

    const { network, hop } = rule.dataset;
    status.textContent = prefix
      ? 'Questa è la prima regola adatta. Campo invia al router ' + hop + '.'
      : 'Le prime due regole non vanno bene. Campo usa la rotta di riserva e invia a B.';
    result.querySelector('[data-lookup-ip]').textContent = destination.value;
    result.querySelector('[data-lookup-network]').textContent = network;
    result.querySelector('[data-lookup-hop]').textContent = hop;
    result.hidden = false;
    next.textContent = 'Ricomincia';
  });
})();

(() => {
  const nav = document.querySelector('.route-exam-picker');
  const links = Array.from(nav.querySelectorAll('a'));
  const pages = new Map(links.map(link => [link.hash, document.getElementById(link.hash.slice(1))]));

  function show(hash, focus) {
    const active = pages.get(hash);
    if (!active) return;
    pages.forEach(page => { page.hidden = page !== active; });
    links.forEach(link => {
      if (link.hash === hash) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    if (focus) {
      active.focus({ preventScroll: true });
      active.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
  }

  nav.hidden = false;
  show(pages.has(location.hash) ? location.hash : links[0].hash, false);
  window.addEventListener('hashchange', () => show(location.hash, true));
})();

(() => {
  const panel = document.getElementById('route-address-lab');
  const reserve = panel.querySelector('[data-address-reserve]');
  const prefix = panel.querySelector('[data-address-prefix]');
  const used = panel.querySelector('[data-address-used]');
  const free = panel.querySelector('[data-address-free]');
  const result = panel.querySelector('[data-address-result]');
  const equipment = 13 + 1 + 1;

  function update() {
    const length = Number(prefix.value);
    const capacity = 2 ** (32 - length) - 2;
    const required = equipment + Number(reserve.value);
    const best = [28, 27, 26].find(option => 2 ** (32 - option) - 2 >= required);
    free.textContent = Math.max(0, capacity - equipment) + ' liberi';
    used.textContent = capacity < equipment ? capacity + ' occupabili su ' + equipment + ' richiesti' : equipment + ' apparati';
    const reason = capacity < required
      ? 'Ne mancano ' + (required - capacity) + '. Prova /' + best + '.'
      : length === best
        ? 'È il blocco più piccolo adatto.'
        : 'È sufficiente, ma basta anche /' + best + '.';
    result.dataset.routeState = capacity < required ? 'short' : 'ready';
    result.textContent = 'Con /' + length + ' hai ' + capacity + ' indirizzi assegnabili. Con la riserva ne servono ' + required + '. ' + reason;
  }

  panel.addEventListener('change', update);
  update();
})();

(() => {
  const panel = document.getElementById('route-lab');
  const destination = panel.querySelector('[data-route-destination]');
  const method = panel.querySelector('[data-route-method]');
  const failure = panel.querySelector('[data-route-failure]');
  const status = panel.querySelector('[data-route-result]');
  const phaseButtons = panel.querySelectorAll('[data-route-phase]');
  const phaseNote = panel.querySelector('[data-route-phase-instruction]');
  const failureControls = panel.querySelectorAll('[data-route-failure-control]');
  const deliveryControl = panel.querySelector('[data-route-delivery-control]');
  const title = panel.querySelector('[data-route-method-title]');
  const note = panel.querySelector('[data-route-method-note]');
  const mapDescription = panel.querySelector('#route-map-alt');
  const cut = panel.querySelector('[data-route-cut]');
  const packet = panel.querySelector('[data-route-packet-motion]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let lastPath = '';
  const edges = new Map(Array.from(panel.querySelectorAll('[data-route-edge]'), edge => [edge.dataset.routeEdge, edge]));
  const rows = new Map(Array.from(panel.querySelectorAll('[data-route-row]'), row => [row.dataset.routeRow, row]));
  const routes = [
    { key: 'local', prefix: '192.168.10.0', length: 27 },
    { key: 'office', prefix: '10.20.30.0', length: 24 },
    { key: 'general', prefix: '10.20.0.0', length: 16 },
    { key: 'default', prefix: '0.0.0.0', length: 0 }
  ];
  const paths = [
    { next: 'A', cost: 1 + 2, edges: ['ca', 'as'], text: 'Campo → A → Sede' },
    { next: 'B', cost: 2 + 3, edges: ['cb', 'bs'], text: 'Campo → B → Sede' }
  ];

  const asInteger = address => address.split('.').reduce((value, octet) => value * 256 + Number(octet), 0);
  function matches(address, { prefix, length }) {
    if (length === 0) return true;
    const shift = 32 - length;
    return (address >>> shift) === (asInteger(prefix) >>> shift);
  }

  function update(event) {
    const address = asInteger(destination.value);
    const availablePaths = paths.filter(path => !failure.checked || !path.edges.includes('as'));
    const path = availablePaths.reduce((best, candidate) => candidate.cost < best.cost ? candidate : best);
    const candidates = routes.filter(route => matches(address, route));
    const winner = candidates.reduce((best, route) => route.length > best.length ? route : best);
    rows.get('office').querySelector('[data-route-hop]').textContent = path.next;
    for (const route of routes) {
      const row = rows.get(route.key);
      const selected = route === winner;
      const match = candidates.includes(route);
      row.dataset.routeMatchState = selected ? 'winner' : match ? 'match' : 'absent';
      row.querySelector('[data-route-match]').textContent = selected ? 'Scelta' : match ? 'Corrisponde' : 'No';
    }

    const throughOffice = winner.key === 'office';
    const local = winner.key === 'local';
    const selectedEdges = throughOffice ? path.edges : local ? [] : ['cb', 'out'];
    for (const [name, edge] of edges) {
      edge.classList.toggle('route-active', selectedEdges.includes(name));
      edge.classList.toggle('route-broken', failure.checked && name === 'as');
    }
    cut.toggleAttribute('hidden', !failure.checked);
    const pathSignature = selectedEdges.join(',');
    if (pathSignature !== lastPath && packet.getAttribute('path')) packet.endElement();
    if (event && pathSignature && pathSignature !== lastPath && !reducedMotion.matches) {
      const travel = selectedEdges.map((name, index) => {
        const geometry = edges.get(name).getAttribute('d');
        return index === 0 ? geometry : geometry.replace(/^M/, 'L');
      }).join(' ');
      packet.setAttribute('path', travel);
      packet.beginElement();
    }
    lastPath = pathSignature;
    const prefix = winner.prefix + '/' + winner.length;
    const explanation = throughOffice
      ? 'Il router Campo passa il pacchetto al router ' + path.next + '. Percorso: ' + path.text + (panel.dataset.routingPhase === 'failure' ? ', costo ' + path.cost : '') + '.'
      : local
        ? 'È sulla LAN del campo. Il concentratore che invia lo consegna direttamente al destinatario, senza usare il gateway.'
        : 'Il router inoltra a B verso le altre reti. La sede non è sul percorso.';
    status.textContent = local ? explanation : 'Riga scelta: ' + prefix + '. ' + explanation;
    mapDescription.textContent = explanation + (failure.checked ? ' Il collegamento A–Sede è interrotto.' : ' Entrambi i percorsi per la sede sono disponibili.');

    const distance = method.value === 'distance';
    title.textContent = distance ? 'Distance vector · Dal vicino' : 'Link state · Dalla mappa';
    note.textContent = distance
      ? failure.checked
        ? 'Il vicino A ritira la proposta. Il vicino B offre costo 3. Campo aggiunge il costo 2 per raggiungere B: totale 5.'
        : 'A comunica 2, B comunica 3 per arrivare alla sede. Campo aggiunge il costo fino a ciascun vicino: 1 + 2 = 3 via A, 2 + 3 = 5 via B.'
      : failure.checked
        ? 'La mappa perde il collegamento A–Sede. Campo ricalcola e passa da B: costo 2 + 3 = 5.'
        : 'Dalla mappa Campo somma i costi dei singoli collegamenti: 1 + 2 = 3 via A, 2 + 3 = 5 via B. La strada via A costa meno.';
    panel.dataset.routingMode = method.value;
  }

  phaseButtons.forEach(button => button.addEventListener('click', () => {
    const phase = button.dataset.routePhase;
    if (phase === panel.dataset.routingPhase) return;
    panel.dataset.routingPhase = phase;
    const faultTest = phase === 'failure';
    failure.checked = false;
    if (faultTest) destination.value = '10.20.30.8';
    deliveryControl.hidden = faultTest;
    failureControls.forEach(control => { control.hidden = !faultTest; });
    phaseButtons.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
    phaseNote.textContent = faultTest
      ? 'Destinazione: il server. Interrompi A–Sede e confronta le due spiegazioni.'
      : 'Parti dal server. Poi cambia destinazione e guarda la riga scelta.';
    update();
  }));
  panel.addEventListener('change', update);
  update();
})();

QuizEngine.init('quizContainer', [
  {
    question: 'Il campo ha 13 concentratori, una porta LAN del router e uno switch gestito. Servono altri quattro posti. Quale prefisso basta?',
    answers: [
      { text: '/28, con 14 indirizzi assegnabili', correct: false },
      { text: '/27, con 30 indirizzi assegnabili', correct: true },
      { text: '/29, con 6 indirizzi assegnabili', correct: false }
    ],
    explain_correct: '13 + 1 + 1 + 4 = 19. Il /27 offre 30 posti e il /28 solo 14.',
    explain_wrong: 'Conta tutti gli apparati e i quattro posti di riserva. Servono 19 indirizzi assegnabili.'
  },
  {
    question: 'Il concentratore deve mandare un pacchetto a un server su un’altra rete. A chi lo consegna al primo salto?',
    answers: [
      { text: 'Al gateway della sua rete locale', correct: true },
      { text: 'Al gateway della rete del server, direttamente', correct: false },
      { text: 'All’indirizzo di broadcast della propria LAN', correct: false }
    ],
    explain_correct: 'Il gateway sulla stessa LAN inoltra il pacchetto verso la rete del server.',
    explain_wrong: 'Per uscire dalla LAN si passa dalla porta locale del router. L’IP di destinazione resta quello del server.'
  },
  {
    question: 'Per la destinazione 10.20.30.8 corrispondono 10.20.30.0/24, 10.20.0.0/16 e 0.0.0.0/0. Quale rotta si usa?',
    answers: [
      { text: '0.0.0.0/0', correct: false },
      { text: '10.20.0.0/16', correct: false },
      { text: '10.20.30.0/24', correct: true }
    ],
    explain_correct: 'Tra le rotte compatibili, /24 identifica la destinazione con più precisione.',
    explain_wrong: 'Confronta le lunghezze dei prefissi corrispondenti. /24 è più lungo di /16 e /0.'
  },
  {
    question: 'Dopo un guasto, quali informazioni distinguono i due modi di aggiornare le rotte?',
    answers: [
      { text: 'Distance vector usa le distanze offerte dai vicini. Link state aggiorna la mappa dei collegamenti.', correct: true },
      { text: 'Entrambi scambiano solo gli indirizzi dei concentratori.', correct: false },
      { text: 'Link state riceve solo le distanze dei vicini. Distance vector costruisce la mappa.', correct: false }
    ],
    explain_correct: 'I due metodi possono scegliere lo stesso percorso con informazioni diverse.',
    explain_wrong: 'Distance vector ragiona a partire dalle offerte dei vicini. Link state ricostruisce i collegamenti della rete.'
  }
]);
