(() => {
  const viewer = document.getElementById('fiber-join-viewer');
  if (!viewer) return;

  const geometry = viewer.querySelector('#fiber-model-parts');
  const grid = viewer.querySelector('#fiber-model-grid');
  const angle = viewer.querySelector('#fiber-model-angle');
  const play = viewer.querySelector('#fiber-model-play');
  const reset = viewer.querySelector('#fiber-model-reset');
  const next = viewer.querySelector('#fiber-model-next');
  const stepTitle = viewer.querySelector('#fiber-model-step-title');
  const status = viewer.querySelector('#fiber-model-status');
  const title = viewer.querySelector('#fiber-scene-title');
  const description = viewer.querySelector('#fiber-scene-desc');
  const choices = [...viewer.querySelectorAll('[data-fiber-model]')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const palette = {
    housing: ['#1e4265', '#77c9fa'],
    boot: ['#173351', '#5289bb'],
    ceramic: ['#6485a6', '#e4f2ff'],
    adapter: ['#35285c', '#c4abff'],
    sleeve: ['#286c7e', '#86eee3'],
    rod: ['#8c6138', '#ffcc80'],
    glass: ['#4fbaaa', '#b2ffe9']
  };
  const plans = {
    lc: {
      name: 'Connessione LC',
      exploded: 'I corpi dei connettori restano integri. Il disegno separa i cappucci e mostra la bussola che allinea le ferrule.',
      steps: [
        ['Preparazione', 'I cappucci proteggono le due estremità fino al momento del collegamento.'],
        ['Controllo e pulizia', 'A collegamento spento, si tolgono i cappucci e si controllano le superfici. Se necessario, si puliscono con strumenti per fibra.'],
        ['Allineamento', 'Le ferrule entrano nella bussola dell’adattatore, che tiene i due centri sullo stesso asse.'],
        ['Aggancio e verifica', 'Le linguette tengono fermi i connettori. A collegamento completato, si verifica che il segnale arrivi e si misura la perdita della tratta.']
      ]
    },
    splice: {
      name: 'Giunzione a fusione',
      exploded: 'La fibra, il manicotto trasparente e la barretta di rinforzo sono separati per mostrare come si dispongono attorno al giunto.',
      steps: [
        ['Preparazione', 'Si mette il manicotto su una fibra prima di saldare le estremità.'],
        ['Fibra scoperta', 'Si rimuove il rivestimento, si pulisce il vetro e si tagliano di precisione le due estremità.'],
        ['Allineamento nella giuntatrice', 'Le guide trattengono le fibre. La macchina allinea le estremità di vetro prima della fusione.'],
        ['Fusione e controllo', 'L’arco elettrico fonde il vetro. La giuntatrice controlla il giunto e ne stima la perdita.'],
        ['Protezione', 'Si centra il manicotto sul giunto e lo si riscalda. Il tubo si stringe e la barretta evita che il tratto saldato si pieghi.'],
        ['Sistemazione e collaudo', 'Il giunto protetto viene sistemato nel vassoio. A tratta completa si misura la perdita da un’estremità all’altra.']
      ]
    }
  };
  let mode = 'lc';
  let progress = 0;
  let frame = 0;
  let exploded = false;
  let announcedStep = -1;
  let auto = false;

  const between = (value, from, to) => Math.max(0, Math.min(1, (value - from) / (to - from)));

  function builder() {
    const faces = [];
    const marks = [];
    function box(x0, x1, y0, y1, z0, z1, material, opacity = 1) {
      const corners = [
        [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0],
        [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]
      ];
      [[0, 1, 2, 3], [4, 5, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5], [3, 2, 6, 7], [0, 1, 5, 4]]
        .forEach(indices => faces.push({ points: indices.map(index => corners[index]), material, opacity }));
    }

    function tube(x0, x1, radius0, radius1, y, z, material, opacity = 1, caps = true) {
      const count = 12;
      function ring(x, radius) {
        return Array.from({ length: count }, (_, index) => {
          const radians = index / count * Math.PI * 2;
          return [x, y + Math.cos(radians) * radius, z + Math.sin(radians) * radius];
        });
      }
      const first = ring(x0, radius0), last = ring(x1, radius1);
      first.forEach((point, index) => {
        const next = (index + 1) % count;
        faces.push({ points: [point, first[next], last[next], last[index]], material, opacity });
      });
      if (caps) {
        faces.push({ points: first, material, opacity }, { points: last, material, opacity });
      }
    }

    return { faces, marks, box, tube };
  }

  function connectorParts(model, amount) {
    const insertion = 62 * between(amount, 1, 3);
    const capRemoval = between(amount, 0, 1);
    for (const side of [1, -1]) {
      const at = x => side * (x + insertion - (exploded ? 22 : 0));
      const box = (a, b, y0, y1, z0, z1, material, opacity = 1) =>
        model.box(Math.min(at(a), at(b)), Math.max(at(a), at(b)), y0, y1, z0, z1, material, opacity);
      const tube = (a, b, r0, r1, material) => model.tube(at(a), at(b), r0, r1, 0, 0, material);

      tube(-264, -208, 4, 4, 'glass');
      tube(-208, -176, 6, 15, 'boot');
      for (let x = -204; x <= -180; x += 8) tube(x, x + 2, 10 + (x + 204) * .19, 10 + (x + 204) * .19, 'housing');
      box(-176, -105, -21, 21, -22, 22, 'housing');
      box(-155, -117, 21, 28, -11, 11, 'housing');
      box(-141, -112, 28, 33, -9, 9, 'housing');
      box(-108, -88, -12, 12, -13, 13, 'housing');
      tube(-91, -62, 6.5, 6.5, 'ceramic');
      tube(-63, -61.9, 1.7, 1.7, 'glass');
      if (exploded || capRemoval < 1) {
        const lift = exploded ? 42 : capRemoval * 48;
        box(-91, -54, lift - 10, lift + 10, -9, 9, 'rod', .53);
      }
    }
    const { box, tube, marks } = model;
    const lift = exploded ? 22 : 0;
    box(-46, 46, -26, -18, -28, 28, 'adapter');
    box(-46, 46, 18 + lift, 26 + lift, -28, 28, 'adapter', .48);
    box(-46, 46, -18, 18, -28, -20, 'adapter');
    box(-46, 46, -18, 18, 20, 28, 'adapter', .26);
    box(-8, 8, 26 + lift, 34 + lift, -34, 34, 'adapter', .75);
    box(-8, 8, -34, -26, -34, 34, 'adapter');
    tube(-26, 26, 9.5, 9.5, exploded ? 70 : 0, 0, 'ceramic', .42, false);
    if (!exploded && amount > 2.85) marks.push({ at: [-214 + between(amount, 2.85, 3) * 428, 0, 0], kind: 'signal' });
  }

  function spliceParts(model, amount) {
    const stripped = exploded ? 1 : between(amount, 0, 1);
    const aligned = between(amount, 1, 2);
    const fused = between(amount, 2, 3);
    const cover = between(amount, 3, 4);
    const stored = between(amount, 4, 5);
    const { tube, marks, box } = model;
    for (const side of [1, -1]) {
      const at = x => side * (x + aligned * 17 + fused * 7 - (exploded ? 14 : 0));
      const coating = -27 - stripped * 47;
      tube(at(-265), at(-91), 7, 7, 0, 0, 'boot');
      tube(at(-92), at(coating), 4, 4, 0, 0, 'housing');
      tube(at(coating - 1), at(-24), 1.8, 1.8, 0, 0, 'glass');
    }
    const center = exploded ? 0 : -162 * (1 - cover);
    const radius = 15 - 5 * cover;
    tube(center - 59, center + 59, radius, radius, exploded ? 59 : 0, 0, 'sleeve', .37, false);
    tube(center - 53, center + 53, 2.4, 2.4, exploded ? -30 : -radius * .55, 1.2, 'rod');

    if (!exploded && amount > 1.25 && amount < 3.9) {
      const opacity = Math.min(between(amount, 1.25, 2), 1 - between(amount, 3.45, 3.9));
      box(-123, -47, -21, -8, -17, 17, 'housing', opacity);
      box(47, 123, -21, -8, -17, 17, 'housing', opacity);
      // The short rods represent the opposed electrodes of the splicer.
      const offset = (1 - opacity) * 24;
      box(-4, 4, 8 + offset, 21 + offset, -8, -1, 'ceramic', opacity);
      box(-4, 4, -21 - offset, -8 - offset, 1, 8, 'ceramic', opacity);
    }
    if (!exploded && amount > 2.4) marks.push({ at: [0, 0, 0], kind: amount < 3.25 ? 'arc' : 'joint' });
    if (stored > 0) {
      box(-183, 183, -29, -23, -35, 35, 'adapter', stored * .6);
      box(-183, 183, -23, -14, -35, -29, 'adapter', stored * .6);
      box(-183, 183, -23, -14, 29, 35, 'adapter', stored * .6);
    }
  }

  function camera() {
    const yaw = Number(angle.value) * Math.PI / 180;
    const pitch = .29;
    const yawSin = Math.sin(yaw), yawCos = Math.cos(yaw);
    const pitchSin = Math.sin(pitch), pitchCos = Math.cos(pitch);
    return ([x, y, z]) => {
      const horizontal = x * yawCos + z * yawSin;
      const rotatedDepth = z * yawCos - x * yawSin;
      const vertical = y * pitchCos - rotatedDepth * pitchSin;
      const depth = y * pitchSin + rotatedDepth * pitchCos;
      const scale = 900 / (900 - depth);
      return [360 + horizontal * scale, 106 - vertical * scale, depth];
    };
  }

  function render() {
    const model = builder();
    const project = camera();
    if (mode === 'lc') connectorParts(model, exploded ? 0 : progress);
    else spliceParts(model, exploded ? 0 : progress);

    const ground = [];
    const coord = point => point.slice(0, 2).map(value => value.toFixed(1)).join(',');
    function line(from, to, className) {
      ground.push('<polyline class="' + className + '" points="' + [project(from), project(to)].map(coord).join(' ') + '"/>');
    }
    for (let x = -250; x <= 250; x += 50) line([x, -46, -54], [x, -46, 54], 'fiber-model-gridline');
    for (let z = -54; z <= 54; z += 18) line([-275, -46, z], [275, -46, z], 'fiber-model-gridline');
    line([-282, 0, 0], [282, 0, 0], 'fiber-model-axis');
    grid.innerHTML = ground.join('');

    const surfaces = model.faces.map(face => {
      const points = face.points.map(project);
      const depth = points.reduce((sum, point) => sum + point[2], 0) / points.length;
      const [fill, stroke] = palette[face.material];
      return {
        depth,
        markup: '<polygon points="' + points.map(coord).join(' ') + '" fill="' + fill
          + '" stroke="' + stroke + '" opacity="' + face.opacity + '"/>'
      };
    });
    surfaces.sort((a, b) => a.depth - b.depth);
    const marks = model.marks.map(mark => {
      const [x, y] = project(mark.at);
      const radius = mark.kind === 'arc' ? 5 : mark.kind === 'signal' ? 4.5 : 3.2;
      return '<circle class="fiber-model-mark fiber-model-' + mark.kind + '" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + radius + '"/>';
    });
    geometry.innerHTML = surfaces.map(face => face.markup).join('') + marks.join('');
  }

  function announce(force = false) {
    const plan = plans[mode];
    const index = Math.min(plan.steps.length - 1, Math.ceil(progress - .02));
    if (!force && announcedStep === index) return;
    announcedStep = index;
    const [label, explanation] = plan.steps[index];
    const stepLabel = exploded ? 'Vista esplosa' : (index + 1) + ' / ' + plan.steps.length + ' · ' + label;
    title.textContent = plan.name + ' · ' + stepLabel;
    stepTitle.textContent = stepLabel;
    description.textContent = exploded ? plan.exploded : explanation;
    status.textContent = description.textContent;
    reset.setAttribute('aria-pressed', String(exploded));
    next.textContent = !exploded && index === plan.steps.length - 1 ? 'Torna all’inizio' : 'Passo successivo';
  }

  function stopped() {
    cancelAnimationFrame(frame);
    frame = 0;
    auto = false;
    play.textContent = progress >= plans[mode].steps.length - 1 ? 'Ripeti installazione'
      : progress > 0 && !reducedMotion.matches ? 'Riprendi installazione' : 'Avvia installazione';
  }

  function setPose(value) {
    progress = value;
    render();
    announce(true);
  }

  function moveTo(target, automatic) {
    stopped();
    const from = progress;
    if (reducedMotion.matches || target <= from) {
      setPose(target);
      stopped();
      return;
    }

    auto = automatic;
    if (automatic) play.textContent = 'Pausa';
    else play.textContent = 'Avvia installazione';
    const start = performance.now();
    const duration = automatic ? 1450 : 680;
    const hold = automatic ? .44 : 0;
    const at = Math.floor(from);
    function tick(now) {
      if (viewer.closest('[inert]')) {
        setPose(Math.floor(progress));
        stopped();
        return;
      }
      const elapsed = (now - start) / duration;
      const segment = Math.floor(elapsed);
      const position = between(elapsed - segment, hold, 1);
      const easing = position * position * (3 - 2 * position);
      const nominal = at + segment + easing;
      progress = Math.min(target, Math.max(from, nominal));
      render();
      announce();
      if (progress < target && !reducedMotion.matches) {
        frame = requestAnimationFrame(tick);
      } else {
        setPose(reducedMotion.matches ? Math.ceil(progress) : target);
        stopped();
      }
    }
    frame = requestAnimationFrame(tick);
  }

  function nextStep() {
    stopped();
    if (exploded) {
      exploded = false;
      setPose(0);
    }
    const last = plans[mode].steps.length - 1;
    if (progress >= last) {
      setPose(0);
      stopped();
    } else {
      moveTo(Math.floor(progress + .005) + 1, false);
    }
  }

  function playInstallation() {
    if (auto) {
      stopped();
      return;
    }
    if (exploded) {
      exploded = false;
      setPose(0);
    }
    if (reducedMotion.matches) {
      nextStep();
      return;
    }
    const last = plans[mode].steps.length - 1;
    if (progress >= last) setPose(0);
    moveTo(last, true);
  }

  for (const choice of choices) {
    choice.addEventListener('click', () => {
      stopped();
      mode = choice.dataset.fiberModel;
      exploded = false;
      for (const button of choices) button.setAttribute('aria-pressed', String(button === choice));
      setPose(0);
      stopped();
    });
  }
  play.addEventListener('click', playInstallation);
  next.addEventListener('click', nextStep);
  reset.addEventListener('click', () => {
    stopped();
    exploded = !exploded;
    setPose(Math.floor(progress));
    stopped();
  });
  angle.addEventListener('input', render);
  setPose(0);
})();
