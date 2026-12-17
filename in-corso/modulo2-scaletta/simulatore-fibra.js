(() => {
  const byId = id => document.getElementById(id);
  const console = byId('fiber-console');
  if (!console) return;

  const modules = {
    short: { fiber: 'Multimodale', loss: 3, transmit: -3, sensitivity: -10, reach: .55, rate: 1 },
    wide: { fiber: 'Monomodale', loss: .35, transmit: -3, sensitivity: -15, reach: 10, rate: 1 },
    fast: { fiber: 'Monomodale', loss: .35, transmit: -3, sensitivity: -13, reach: 10, rate: 10 }
  };
  const reserve = 2;
  const spliceUnitLoss = .1;
  const connectionUnitLoss = .5;
  const moduleSelect = byId('fiber-mode');
  const rate = byId('fiber-rate');
  const distance = byId('fiber-distance');
  const splices = byId('fiber-splices');
  const plugs = byId('fiber-plugs');
  const send = byId('fiber-send');
  const step = byId('fiber-step');
  const repair = byId('fiber-repair');
  const pulse = byId('fiber-pulse');
  const trace = byId('fiber-trace');
  const stage = byId('fiber-stage');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const format = value => value.toLocaleString('it-IT', { maximumFractionDigits: 2 });
  const db = value => format(value) + ' dB';
  const dbm = value => format(value).replace('-', '−') + ' dBm';
  const connectorLabel = count => count + (count === 1 ? ' connessione' : ' connessioni');
  let repaired = false;
  let model;
  let markers = [];
  let stopIndex = -1;
  let frame = 0;

  function makeJoints(count) {
    const joints = Array.from({ length: count }, (_, index) => ({
      at: (index + 1) / (count + 1),
      repair: false
    }));
    if (!repaired) return joints;

    // Put both new joints inside the same gap between the original joints.
    const gap = Math.floor(count / 2);
    for (const fraction of [1 / 3, 2 / 3]) {
      joints.push({ at: (gap + fraction) / (count + 1), repair: true });
    }
    return joints.sort((a, b) => a.at - b.at);
  }

  function buildStops(joints, fiberLoss, connections) {
    const first = Math.floor(connections / 2) * connectionUnitLoss;
    return [
      { at: 0, before: 0, loss: first, label: 'Sede A · ' + connectorLabel(Math.floor(connections / 2)) },
      ...joints.map((joint, index) => ({
        at: joint.at,
        before: first + fiberLoss * joint.at + index * spliceUnitLoss,
        loss: spliceUnitLoss,
        label: joint.repair ? 'Nuovo giunto di riparazione' : 'Giunto'
      })),
      {
        at: 1,
        before: first + fiberLoss + joints.length * spliceUnitLoss,
        loss: (connections - Math.floor(connections / 2)) * connectionUnitLoss,
        label: 'Sede B · ' + connectorLabel(Math.ceil(connections / 2))
      }
    ];
  }

  function drawProfile(stops, option, total) {
    const width = 610;
    const left = 65;
    const top = 36;
    const bottom = 208;
    const interval = Math.max(.25, Math.ceil(total * 1.1) / 4);
    const scale = 4 * interval;
    const y = loss => top + (bottom - top) * loss / scale;
    const points = [];
    const marks = [];
    const svg = 'http://www.w3.org/2000/svg';

    stops.forEach((stop, index) => {
      const x = left + width * stop.at;
      const after = y(stop.before + stop.loss);
      points.push([x, y(stop.before)], [x, after]);
      const connector = index === 0 || index === stops.length - 1;
      const marker = document.createElementNS(svg, connector ? 'rect' : 'circle');
      if (connector) {
        marker.setAttribute('x', x - 4.5);
        marker.setAttribute('y', after - 4.5);
        marker.setAttribute('width', 9);
        marker.setAttribute('height', 9);
        marker.setAttribute('rx', 1.5);
        marker.setAttribute('fill', '#a8d7ff');
      } else {
        marker.setAttribute('cx', x);
        marker.setAttribute('cy', after);
        marker.setAttribute('r', 3.8);
        marker.setAttribute('fill', stop.label.includes('riparazione') ? '#ffce8b' : '#dfc5ff');
      }
      marks.push(marker);
    });
    const line = 'M' + points.map(([x, py]) => x + ' ' + py).join('L');
    byId('fiber-path').setAttribute('d', line);
    byId('fiber-area').setAttribute('d', line + 'L' + (left + width) + ' ' + top + 'Z');
    byId('fiber-joints').replaceChildren(...marks);

    const ticks = Array.from({ length: 4 }, (_, index) => {
      const value = (index + 1) * interval;
      const tick = document.createElementNS(svg, 'text');
      tick.setAttribute('x', 55);
      tick.setAttribute('y', y(value) + 5);
      tick.textContent = format(value);
      return tick;
    });
    byId('fiber-ticks').replaceChildren(...ticks);
    const limit = option.budget - reserve;
    for (const [name, value] of [['limit', limit], ['budget', option.budget]]) {
      const line = byId('fiber-' + name + '-line');
      line.style.display = value > scale ? 'none' : '';
      byId('fiber-key-' + name).hidden = value > scale;
      line.setAttribute('d', 'M' + left + ' ' + y(value) + 'h' + width);
    }
    const offScale = [limit > scale ? 'il limite con riserva' : '', option.budget > scale ? 'il budget' : ''].filter(Boolean);
    byId('fiber-threshold-note').textContent = offScale.length
      ? 'Fuori dalla scala del grafico: ' + offScale.join(' e ') + '.'
      : 'Entrambe le soglie sono visibili nel grafico.';
    byId('fiber-budget-rule').textContent = dbm(option.transmit) + ' − (' + dbm(option.sensitivity) + ') = ' + db(option.budget);
    byId('fiber-limit-rule').textContent = db(option.budget) + ' − ' + db(reserve) + ' = ' + db(limit);
    const joint = stops.find(stop => stop.label === 'Nuovo giunto di riparazione') || stops[1];
    const showJoint = stops.length > 2;
    byId('fiber-joint-detail').hidden = !showJoint;
    if (showJoint) {
      byId('fiber-joint-title').textContent = joint.label === 'Giunto' ? 'Ingrandimento del primo giunto' : 'Ingrandimento di un giunto di riparazione';
      byId('fiber-joint-before').textContent = db(joint.before);
      byId('fiber-joint-after').textContent = db(joint.before + joint.loss);
    }
    byId('fiber-description').textContent =
      'Perdita totale ' + db(total) + '. Limite con riserva ' + db(limit) + '. Budget ' + db(option.budget) + '.';
  }

  function drawTrack(joints, connections = 0) {
    for (const [site, count] of [['a', Math.floor(connections / 2)], ['b', Math.ceil(connections / 2)]]) {
      byId('fiber-connect-' + site).textContent = connectorLabel(count);
      byId('fiber-connectors-' + site).replaceChildren(...Array.from({ length: count }, () => document.createElement('i')));
    }
    markers = joints.map(joint => {
      const marker = document.createElement('span');
      marker.className = joint.repair ? 'fiber-joint fiber-joint-repair' : 'fiber-joint';
      marker.style.left = joint.at * 100 + '%';
      return marker;
    });
    byId('fiber-markers').replaceChildren(...markers);
    const zone = byId('fiber-repair-zone');
    const repairs = joints.filter(joint => joint.repair);
    zone.hidden = !repairs.length;
    byId('fiber-repair-key').hidden = zone.hidden;
    if (repairs.length) {
      zone.style.left = repairs[0].at * 100 + '%';
      zone.style.width = (repairs[1].at - repairs[0].at) * 100 + '%';
    }
  }

  function showResult(pendingRepair = false) {
    const { option, total, margin, fiberLoss, joints, connections, issues } = model;
    const state = byId('fiber-state');
    const comparison = byId('fiber-comparison');
    const beforeRepair = pendingRepair ? 2 * spliceUnitLoss : 0;
    const initialJoints = pendingRepair ? joints.filter(joint => !joint.repair) : joints;
    const plottedTotal = total - beforeRepair;
    byId('fiber-profile-body').hidden = false;
    byId('fiber-profile-note').textContent = pendingRepair
      ? 'Il grafico mostra la tratta prima della riparazione. Invia l’impulso per misurare la nuova perdita.'
      : 'La scala si adatta alla tratta. Le pendenze mostrano la perdita nella fibra e i gradini quella nei punti di unione.';
    drawProfile(pendingRepair ? buildStops(initialJoints, fiberLoss, connections) : model.stops, option, plottedTotal);
    byId('fiber-breakdown').textContent = 'Fibra ' + db(fiberLoss) + ' + giunti ' + db(initialJoints.length * spliceUnitLoss)
      + ' + connessioni ' + db(connections * connectionUnitLoss) + ' = ' + db(plottedTotal) + '.';
    byId('fiber-loss').textContent = pendingRepair ? '—' : db(total);
    byId('fiber-budget').textContent = db(option.budget);
    byId('fiber-margin').textContent = pendingRepair ? '—' : db(margin);
    state.dataset.state = pendingRepair ? 'pending' : issues.length ? 'fail' : 'pass';
    state.textContent = pendingRepair ? 'Misura da fare' : issues.length ? 'Collegamento da rivedere' : 'Collegamento adatto';
    byId('fiber-verdict').textContent = pendingRepair ? 'Misura il margine dopo la riparazione.'
      : issues.length ? 'Verifica: ' + issues.join(', ') + '.'
      : 'Margine, portata e velocità rispettano i requisiti.';
    comparison.hidden = !repaired;
    if (repaired) {
      const extra = 2 * spliceUnitLoss;
      comparison.textContent = pendingRepair
        ? 'Margine prima della riparazione: ' + db(margin + extra) + '. Quanto ne resterà?'
        : 'Margine prima: ' + db(margin + extra) + ' → dopo: ' + db(margin) + ' (−' + db(extra) + ').';
    }

  }

  function announce(message) {
    byId('fiber-announcement').textContent = message;
  }

  function positionPulse(position, loss) {
    pulse.hidden = false;
    trace.style.setProperty('--fiber-progress', position * 100 + '%');
    const brightness = Math.max(.18, Math.pow(10, -loss / 20));
    pulse.style.setProperty('--fiber-brightness', brightness);
    byId('fiber-live-loss').textContent = db(loss);
  }

  function pause() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function resetJourney() {
    pause();
    stopIndex = -1;
    pulse.hidden = true;
    trace.style.setProperty('--fiber-progress', '0%');
    trace.dataset.arrival = '';
    trace.dataset.visit = '';
    markers.forEach(marker => marker.classList.remove('fiber-joint-active'));
    byId('fiber-live-loss').textContent = '0 dB';
  }

  function calculate() {
    resetJourney();
    const valid = splices.validity.valid && plugs.validity.valid && splices.value !== '' && plugs.value !== '';
    send.disabled = step.disabled = !valid;
    byId('fiber-distance-value').value = format(Number(distance.value)) + ' km';
    if (!valid) {
      model = null;
      byId('fiber-state').dataset.state = 'pending';
      byId('fiber-state').textContent = 'Dati da completare';
      byId('fiber-verdict').textContent = '';
      for (const id of ['fiber-loss', 'fiber-budget', 'fiber-margin']) byId(id).textContent = '—';
      byId('fiber-profile-body').hidden = true;
      byId('fiber-profile-note').textContent = 'Completa il numero di giunti e connessioni per aggiornare il grafico.';
      byId('fiber-comparison').hidden = true;
      byId('fiber-spec').textContent = '';
      drawTrack([]);
      stage.textContent = 'Inserisci da 0 a 12 giunti iniziali e da 2 a 16 connessioni.';
      return;
    }

    const selected = modules[moduleSelect.value];
    const option = { ...selected, budget: selected.transmit - selected.sensitivity };
    const km = Number(distance.value);
    const connections = Number(plugs.value);
    const joints = makeJoints(Number(splices.value));
    const fiberLoss = km * option.loss;
    const total = fiberLoss + joints.length * spliceUnitLoss + connections * connectionUnitLoss;
    const margin = option.budget - total;
    const issues = [];
    if (margin < -1e-9) issues.push('la perdita supera il budget');
    else if (margin < reserve - 1e-9) issues.push('il margine è sotto i 2 dB richiesti');
    if (km > option.reach) issues.push('la distanza supera la portata dichiarata');
    if (Number(rate.value) > option.rate) issues.push('i moduli supportano ' + option.rate + ' Gbit/s, ma al progetto servono ' + rate.value + ' Gbit/s');

    const stops = buildStops(joints, fiberLoss, connections);
    model = { option, total, margin, joints, connections, fiberLoss, issues, stops };
    byId('fiber-spec').textContent = option.fiber + ' · ' + format(option.loss)
      + ' dB/km · portata ' + format(option.reach) + ' km · ' + option.rate + ' Gbit/s';
    drawTrack(joints, connections);
    showResult(repaired);
    stage.textContent = repaired
      ? 'Due nuovi giunti. Prevedi il margine, poi misura.'
      : 'Invia l’impulso o seguilo un passaggio alla volta.';
  }

  function visit(index, speak) {
    stopIndex = index;
    const stop = model.stops[index];
    const last = index === model.stops.length - 1;
    trace.dataset.visit = index === 0 ? 'start' : last ? 'end' : '';
    positionPulse(stop.at, stop.before + stop.loss);
    markers.forEach((marker, markerIndex) => marker.classList.toggle('fiber-joint-active', markerIndex === index - 1));
    const message = stop.label + ' · +' + db(stop.loss) + '.';
    if (last) {
      const exceedsBudget = model.total > model.option.budget + 1e-9;
      trace.dataset.arrival = exceedsBudget ? 'fail' : 'received';
      stage.textContent = (exceedsBudget ? 'Segnale sotto la soglia' : 'Segnale ricevuto') + ' · ' + message;
      showResult();
      announce(stage.textContent + ' ' + message + ' Perdita totale ' + db(model.total) + '. Margine ' + db(model.margin) + '.');
    } else {
      stage.textContent = message;
      if (speak) announce(message + ' Perdita accumulata ' + db(stop.before + stop.loss) + '.');
    }
  }

  function advance() {
    const origin = model.stops[stopIndex];
    const next = model.stops[stopIndex + 1];
    if (!next) return;
    const fromLoss = origin.before + origin.loss;
    const duration = Math.max(180, (next.at - origin.at) * 2800);
    const start = performance.now() + 430;
    function tick(now) {
      if (console.closest('[inert]') || reducedMotion.matches) {
        frame = 0;
        positionPulse(origin.at, fromLoss);
        return;
      }
      const progress = Math.max(0, Math.min(1, (now - start) / duration));
      positionPulse(origin.at + (next.at - origin.at) * progress, fromLoss + (next.before - fromLoss) * progress);
      if (progress === 1) {
        frame = 0;
        visit(stopIndex + 1, false);
        advance();
      } else {
        frame = requestAnimationFrame(tick);
      }
    }
    frame = requestAnimationFrame(tick);
  }

  send.addEventListener('click', () => {
    resetJourney();
    visit(0, reducedMotion.matches);
    if (!reducedMotion.matches) advance();
  });
  step.addEventListener('click', () => {
    pause();
    if (stopIndex === model.stops.length - 1) resetJourney();
    visit(stopIndex + 1, true);
  });
  repair.addEventListener('click', () => {
    repaired = !repaired;
    repair.setAttribute('aria-pressed', String(repaired));
    calculate();
    announce(stage.textContent);
  });
  for (const control of [moduleSelect, rate, distance, splices, plugs]) {
    control.addEventListener('input', calculate);
  }
  byId('fiber-exercise').addEventListener('click', () => {
    moduleSelect.value = 'short';
    rate.value = '1';
    distance.value = '6';
    splices.value = '2';
    plugs.value = '2';
    repaired = false;
    repair.setAttribute('aria-pressed', 'false');
    calculate();
    moduleSelect.focus({ preventScroll: true });
    byId('simulatore').scrollIntoView();
  });
  calculate();
})();
