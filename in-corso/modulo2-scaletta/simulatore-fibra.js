(() => {
  const byId = id => document.getElementById(id);
  if (!byId('fiber-console')) return;

  const modules = {
    short: { loss: 3, budget: 7, reach: .55, rate: 1 },
    wide: { loss: .35, budget: 12, reach: 10, rate: 1 },
    fast: { loss: .35, budget: 10, reach: 10, rate: 10 }
  };
  const reserve = 2;
  const spliceUnitLoss = .1;
  const connectionUnitLoss = .5;
  const moduleSelect = byId('fiber-mode');
  const rate = byId('fiber-rate');
  const distance = byId('fiber-distance');
  const splices = byId('fiber-splices');
  const plugs = byId('fiber-plugs');
  const format = (value, decimals = 2) => value.toLocaleString('it-IT', { maximumFractionDigits: decimals });
  const db = value => format(value) + ' dB';

  function drawProfile(lengthLoss, joints, connections, budget, total) {
    const width = 610;
    const bottom = 208;
    const top = 36;
    const scale = Math.max(15, Math.ceil((total + 1) / 5) * 5);
    const y = loss => top + (bottom - top) * loss / scale;
    const left = 65;
    const right = left + width;
    const initial = Math.floor(connections / 2) * connectionUnitLoss;
    const points = [[left, top], [left, y(initial)]];
    const markers = [];
    for (let index = 1; index <= joints; index++) {
      const fraction = index / (joints + 1);
      const x = left + width * fraction;
      const before = initial + lengthLoss * fraction + (index - 1) * spliceUnitLoss;
      const after = y(before + spliceUnitLoss);
      points.push([x, y(before)], [x, after]);
      const marker = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      marker.setAttribute('cx', x);
      marker.setAttribute('cy', after);
      marker.setAttribute('r', 3.2);
      markers.push(marker);
    }
    points.push([right, y(initial + lengthLoss + joints * spliceUnitLoss)], [right, y(total)]);
    const line = 'M' + points.map(([x, py]) => x + ' ' + py).join('L');
    byId('fiber-path').setAttribute('d', line);
    byId('fiber-area').setAttribute('d', line + 'L' + right + ' ' + top + 'Z');
    byId('fiber-joints').replaceChildren(...markers);
    byId('fiber-end').setAttribute('cx', right);
    byId('fiber-end').setAttribute('cy', y(total));
    byId('fiber-limit-line').setAttribute('d', 'M' + left + ' ' + y(budget - reserve) + 'h' + width);
    byId('fiber-budget-line').setAttribute('d', 'M' + left + ' ' + y(budget) + 'h' + width);
    byId('fiber-scale').textContent = scale + ' dB';
    byId('fiber-description').textContent =
      'Perdita totale ' + db(total) + '. Limite con riserva ' + db(budget - reserve) + '. Budget ' + db(budget) + '.';
  }

  function calculate() {
    const result = byId('fiber-result');
    if (!splices.validity.valid || !plugs.validity.valid || splices.value === '' || plugs.value === '') {
      result.textContent = 'Per aggiornare il bilancio inserisci un numero di giunti tra 0 e 12 e di connessioni tra 2 e 16.';
      return;
    }
    const option = modules[moduleSelect.value];
    const km = Number(distance.value);
    const joints = Number(splices.value);
    const connections = Number(plugs.value);
    const lengthLoss = km * option.loss;
    const spliceLoss = joints * spliceUnitLoss;
    const plugLoss = connections * connectionUnitLoss;
    const total = lengthLoss + spliceLoss + plugLoss;
    const margin = option.budget - total;
    const issues = [];

    if (margin < -1e-9) issues.push('la perdita supera il budget');
    else if (margin < reserve - 1e-9) issues.push('il margine è sotto i 2 dB richiesti');
    if (km > option.reach) issues.push('la distanza supera la portata dichiarata');
    if (Number(rate.value) > option.rate) issues.push('la velocità del modulo è insufficiente');

    byId('fiber-distance-value').value = format(km) + ' km';
    byId('fiber-spec').textContent = 'Dati della coppia: ' + format(option.loss)
      + ' dB/km · portata ' + format(option.reach) + ' km · ' + option.rate + ' Gbit/s.';
    byId('fiber-loss').textContent = db(total);
    byId('fiber-budget').textContent = db(option.budget);
    byId('fiber-margin').textContent = db(margin);
    byId('fiber-breakdown').textContent = 'Fibra ' + db(lengthLoss) + ' + giunti ' + db(spliceLoss)
      + ' + connessioni ' + db(plugLoss) + '.';
    byId('fiber-state').dataset.state = issues.length ? 'fail' : 'pass';
    byId('fiber-state').textContent = issues.length ? 'Collegamento da rivedere' : 'Collegamento adatto';
    result.textContent = issues.length ? 'Da verificare: ' + issues.join('; ') + '.'
      : 'Margine, portata e velocità rispettano i requisiti del caso.';
    drawProfile(lengthLoss, joints, connections, option.budget, total);
  }

  for (const control of [moduleSelect, rate, distance, splices, plugs]) {
    control.addEventListener('input', calculate);
  }
  byId('fiber-exercise').addEventListener('click', () => {
    moduleSelect.value = 'short';
    rate.value = '1';
    distance.value = '6';
    splices.value = '2';
    plugs.value = '2';
    calculate();
    moduleSelect.focus({ preventScroll: true });
    byId('simulatore').scrollIntoView();
  });
  calculate();
})();
