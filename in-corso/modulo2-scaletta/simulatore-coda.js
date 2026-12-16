(() => {
  const byId = id => document.getElementById(id);
  const scene = byId('queue-scene');
  if (!scene) return;

  const traffic = byId('queue-in');
  const capacity = byId('queue-out');
  const play = byId('queue-play');
  const next = byId('queue-step');
  const track = byId('queue-flight');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const limit = 8;
  const turnInterval = 1800;
  const transitTime = 740;
  const animationTime = 1180;
  const colors = { delivered: '#8bf3dc', waiting: '#ffce83', dropped: '#ffc0c8' };
  const slots = [];
  const gates = [];
  const history = [];
  let queue = 0;
  let delivered = 0;
  let dropped = 0;
  let turnNumber = 0;
  let timer = 0;
  let frame = 0;
  let mission = null;

  function svg(tag, attributes) {
    const node = document.createElementNS(scene.namespaceURI, tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    return node;
  }

  // The head of the queue is on the right, beside the outgoing link.
  const slotX = index => 531 - index * 49;
  for (let index = 0; index < limit; index++) {
    const slot = svg('rect', { x: slotX(index) - 17, y: 121, width: 34, height: 38, rx: 5, stroke: '#665f95' });
    slots.push(slot);
    byId('queue-slots').append(slot);
  }
  for (let index = 0; index < Number(capacity.max); index++) {
    const gate = svg('line', { x1: 579 + index * 6, x2: 579 + index * 6, y1: 116, y2: 129 });
    gates.push(gate);
    byId('queue-gates').append(gate);
  }

  function updateControls() {
    const arrivals = Number(traffic.value);
    const service = Number(capacity.value);
    byId('queue-in-value').value = arrivals;
    byId('queue-out-value').value = service;
    gates.forEach((gate, index) => gate.setAttribute('opacity', index < service ? 1 : .16));
    const balance = arrivals - service;
    let message = 'Arrivi e capacità coincidono. La coda già presente resta.';
    if (balance > 0) message = 'La coda può crescere di ' + balance + ' per turno finché ci sono posti liberi.';
    if (balance < 0) message = 'La linea può liberare fino a ' + (-balance) + ' posti della coda a ogni turno.';
    byId('queue-forecast').textContent = message;
  }

  function displaySlots() {
    slots.forEach((slot, index) => {
      slot.setAttribute('fill', index < queue ? colors.waiting : '#243253');
      slot.setAttribute('stroke', index < queue ? '#ffe4ae' : '#665f95');
    });
  }

  function render(status, label, report, lost = 0) {
    byId('queue-status').textContent = label;
    byId('queue-status').parentElement.dataset.state = status;
    byId('queue-turn').textContent = 'Turno ' + turnNumber;
    byId('queue-waiting').textContent = queue + ' / ' + limit;
    byId('queue-svg-fill').textContent = queue + ' posti occupati su ' + limit;
    byId('queue-delivered').textContent = delivered;
    byId('queue-dropped').textContent = dropped;
    byId('queue-last-drop').textContent = lost ? '+' + lost + ' in questo turno' : '0 in questo turno';
    byId('queue-report').textContent = report;
    const chart = byId('queue-chart');
    chart.replaceChildren(...history.map(value => {
      const bar = document.createElement('span');
      bar.style.setProperty('--bar-height', 100 * value / limit + '%');
      bar.toggleAttribute('data-full', value === limit);
      return bar;
    }));
    chart.setAttribute('aria-label', history.length
      ? 'Pacchetti in coda, dal turno più vecchio al più recente: ' + history.join(', ')
      : 'Nessun turno registrato');
  }

  function animate(previous, arrivals, sent) {
    cancelAnimationFrame(frame);
    track.replaceChildren();
    if (reducedMotion.matches) {
      displaySlots();
      return;
    }

    slots.forEach(slot => slot.setAttribute('fill', '#243253'));
    const movements = Array.from({ length: previous + arrivals }, (_, index) => {
      const sentPacket = index < sent;
      const waitingPacket = index >= sent && index < sent + queue;
      const color = sentPacket ? colors.delivered : waitingPacket ? colors.waiting : colors.dropped;
      const from = index < previous ? slotX(index) : 114;
      const to = sentPacket ? 637 : waitingPacket ? slotX(index - sent) : 663;
      const endY = sentPacket || waitingPacket ? 141 : 231;
      const packet = svg('g', { opacity: '0' });
      packet.append(
        svg('path', { d: 'M-12 -4 -6 -10H17L11 -4Z', fill: color, opacity: '.72' }),
        svg('path', { d: 'M11 -4 17 -10V3L11 9Z', fill: color, opacity: '.52' }),
        svg('rect', { x: -12, y: -4, width: 23, height: 13, rx: 2, fill: color })
      );
      track.append(packet);
      return { packet, from, to, endY, delay: (index < previous ? index : index - previous + 1) * 42 };
    });
    const start = performance.now();
    function draw(now) {
      const elapsed = now - start;
      for (const { packet, from, to, endY, delay } of movements) {
        const progress = Math.max(0, Math.min(1, (elapsed - delay) / transitTime));
        const easing = progress * progress * (3 - 2 * progress);
        const reachesBranch = endY !== 141 && easing > .7;
        const x = endY === 141 ? from + (to - from) * easing
          : reachesBranch ? 558 + (to - 558) * (easing - .7) / .3
            : from + (558 - from) * easing / .7;
        const y = reachesBranch ? 141 + (endY - 141) * ((easing - .7) / .3) ** 2 : 141;
        packet.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
        packet.setAttribute('opacity', elapsed < delay ? '0' : progress > .94 && endY !== 141 ? '.55' : '1');
      }
      if (elapsed < animationTime) {
        frame = requestAnimationFrame(draw);
      } else {
        track.replaceChildren();
        displaySlots();
      }
    }
    frame = requestAnimationFrame(draw);
  }

  function updateMission(arrivals, lost) {
    if (!mission || mission.finished) return;
    const feedback = byId('queue-mission-feedback');
    if (arrivals < 6 || lost) {
      mission.finished = true;
      feedback.textContent = arrivals < 6
        ? 'Missione da riprovare. La sede richiede almeno 6 arrivi per turno.'
        : 'Missione da riprovare. Hai avuto nuovi scarti dopo il caricamento.';
      return;
    }
    if (queue > 0) {
      mission.emptyTurns = 0;
      mission.reachedEmpty = false;
      feedback.textContent = 'Ancora ' + queue + ' in attesa. Mantieni almeno 6 arrivi.';
      return;
    }
    if (!mission.reachedEmpty) {
      mission.reachedEmpty = true;
      feedback.textContent = 'Coda svuotata. Mantienila a zero per altri due turni.';
      return;
    }
    mission.emptyTurns++;
    feedback.textContent = mission.emptyTurns === 2
      ? 'Missione superata. Coda vuota per due turni dopo lo svuotamento, senza nuovi scarti.'
      : 'Coda a zero per 1 di 2 turni. Fai ancora un turno.';
    if (mission.emptyTurns === 2) mission.finished = true;
  }

  function turn(withMotion = true) {
    const arrivals = Number(traffic.value);
    const service = Number(capacity.value);
    const previous = queue;
    const sent = Math.min(service, previous + arrivals);
    const waiting = previous + arrivals - sent;
    queue = Math.min(waiting, limit);
    const lost = waiting - queue;
    delivered += sent;
    dropped += lost;
    turnNumber++;
    history.push(queue);
    if (history.length > 12) history.shift();

    let status = 'steady';
    let label = queue ? 'Coda stabile' : 'Linea libera';
    if (lost) { status = 'drops'; label = 'Coda piena · scarti'; }
    else if (queue > previous) { status = 'grows'; label = 'La coda cresce'; }
    else if (queue < previous) { status = 'drains'; label = queue ? 'La coda si svuota' : 'Coda svuotata'; }
    render(status, label, 'Ultimo turno · ' + arrivals + ' in ingresso, ' + sent
      + ' consegnati, ' + queue + ' in attesa, ' + lost + ' scartati.', lost);
    if (withMotion) animate(previous, arrivals, sent);
    else displaySlots();
    updateMission(arrivals, lost);
  }

  function pause() {
    clearInterval(timer);
    timer = 0;
    play.textContent = 'Avvia';
    next.disabled = false;
  }

  function reset() {
    pause();
    cancelAnimationFrame(frame);
    track.replaceChildren();
    queue = delivered = dropped = turnNumber = 0;
    history.length = 0;
    mission = null;
    byId('queue-mission-feedback').textContent = '';
    displaySlots();
    render('steady', 'Linea libera', 'Imposta traffico e capacità, poi avanza di un turno.');
  }

  traffic.addEventListener('input', updateControls);
  capacity.addEventListener('input', updateControls);
  next.addEventListener('click', () => turn());
  play.addEventListener('click', () => {
    if (timer) { pause(); return; }
    turn();
    timer = setInterval(turn, turnInterval);
    play.textContent = 'Pausa';
    next.disabled = true;
  });
  byId('queue-reset').addEventListener('click', reset);
  byId('queue-mission').addEventListener('click', () => {
    reset();
    traffic.value = 7;
    capacity.value = 4;
    updateControls();
    for (let index = 0; index < 4; index++) turn(false);
    mission = { emptyTurns: 0, reachedEmpty: false, finished: false };
    byId('queue-mission-feedback').textContent = 'Scenario caricato. Gli scarti già visibili sono precedenti alla missione.';
  });
  byId('queue-exercise').addEventListener('click', () => {
    reset();
    queue = 6;
    traffic.value = 9;
    capacity.value = 7;
    updateControls();
    displaySlots();
    render('grows', 'Scenario dell’esercizio', 'Ci sono già 6 pacchetti in coda. Scegli traffico e capacità prima di avviare.');
    play.focus();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });
  new MutationObserver(records => {
    if (records.some(({ target }) => target === document.body ||
      (target.matches('.presenter-slide') && target.contains(scene) && !target.classList.contains('active-slide')))) {
      pause();
    }
  }).observe(document.body, { attributes: true, attributeFilter: ['class'], subtree: true });
  updateControls();
  turn(false);
})();
