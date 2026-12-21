// La topologia e le coordinate sono condivise da scena, etichette e traiettorie.
window.WanMap = (() => {
  const nodi = {
    orig: { label: 'Concentratore', point: [-5.9, .88, 2.1], marker: [-5.9, 1.65, 2.5] },
    mag: { label: 'Magazzino locale', point: [-6.0, 1.10, -2.35], marker: [-6.0, 1.85, -2.3] },
    campo: { label: 'Router Campo', point: [-3.65, 1.72, .15], marker: [-3.8, 2.45, .2] },
    ponte: { label: 'Ripetitore', point: [.1, 1.95, -2.9], marker: [.1, 2.75, -2.9] },
    sede: { label: 'Router Sede', point: [3.6, 1.72, .15], marker: [3.7, 2.45, .2] },
    server: { label: 'Server di sede', point: [5.9, 1.05, 2.1], marker: [5.95, 1.85, 2.5] }
  };
  const collegamenti = [
    { da: 'orig', a: 'mag', arco: 0 },
    { da: 'orig', a: 'campo', arco: 0 },
    { da: 'campo', a: 'sede', arco: .84, stato: 'diretta' },
    { da: 'campo', a: 'ponte', arco: .57, stato: 'riserva' },
    { da: 'ponte', a: 'sede', arco: .57, stato: 'riserva' },
    { da: 'sede', a: 'server', arco: 0 }
  ];
  const palette = {
    andata: '#59f2d5', ritorno: '#b7a3ff', guasto: '#ffac66',
    radio: '#6885aa', rame: '#52738d', bordo: '#233e58'
  };
  const key = (da, a) => [da, a].sort().join(':');
  const mix = (a, b, t) => a + (b - a) * t;
  const reti = {
    campo: ['#244c52', '#173542', '#10293b'],
    sede: ['#303f64', '#202c4c', '#16243f'],
    isola: ['#35455d', '#21354e', '#14273b'],
    edificio: ['#7487a1', '#455973', '#344762'],
    tetto: ['#aac1d2', '#577388', '#3b5b72'],
    antenna: ['#aec1d1', '#546c83', '#364c66'],
    giardino: ['#37685f', '#295449', '#213940'],
    sensore: ['#55c9b9', '#317c77', '#28555d']
  };

  function crea(canvas) {
    const ctx = canvas.getContext('2d');
    let larghezza = 1000;
    let altezza = 510;
    let alto = false;
    let scala, centroX, centroY, cosYaw, sinYaw, cosPitch, sinPitch;
    const facce = [];

    function inquadra(width, height, vistaAlta) {
      larghezza = width;
      altezza = height;
      alto = vistaAlta;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const yaw = alto ? 0 : -.12;
      const pitch = alto ? Math.PI / 2 : .59;
      cosYaw = Math.cos(yaw);
      sinYaw = Math.sin(yaw);
      cosPitch = Math.cos(pitch);
      sinPitch = Math.sin(pitch);
      scala = Math.min(width / 16.9, height / (alto ? 10.1 : 7.25));
      centroX = width * .50;
      centroY = height * (alto ? .55 : .58);
    }

    function proietta([x, y, z]) {
      const laterale = x * cosYaw - z * sinYaw;
      const lontano = x * sinYaw + z * cosYaw;
      return {
        x: centroX + laterale * scala,
        y: centroY + (lontano * sinPitch - y * cosPitch) * scala,
        depth: lontano * cosPitch + y * sinPitch
      };
    }

    function faccia(vertices, colore, bordo) {
      const punti = vertices.map(proietta);
      const depth = punti.reduce((somma, p) => somma + p.depth, 0) / punti.length;
      facce.push({ punti, colore, bordo, depth });
    }

    function blocco(x1, y1, z1, x2, y2, z2, colori, bordo = null) {
      const A = [x1, y1, z1], B = [x2, y1, z1], C = [x2, y1, z2], D = [x1, y1, z2];
      const E = [x1, y2, z1], F = [x2, y2, z1], G = [x2, y2, z2], H = [x1, y2, z2];
      if (!alto) {
        faccia([A, B, F, E], colori[2], bordo);
        faccia([B, C, G, F], colori[2], bordo);
        faccia([D, C, G, H], colori[1], bordo);
        faccia([A, D, H, E], colori[1], bordo);
      }
      faccia([E, F, G, H], colori[0], bordo);
    }

    function tratta(da, a, tratto, posizione) {
      const primo = nodi[da].point;
      const ultimo = nodi[a].point;
      return [
        mix(primo[0], ultimo[0], posizione),
        mix(primo[1], ultimo[1], posizione) + Math.sin(posizione * Math.PI) * tratto.arco,
        mix(primo[2], ultimo[2], posizione)
      ];
    }

    function traccia(punti) {
      ctx.beginPath();
      punti.forEach((p, index) => {
        if (index === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
    }

    function fondo() {
      const luce = ctx.createLinearGradient(0, 0, larghezza, altezza);
      luce.addColorStop(0, '#14243d');
      luce.addColorStop(.52, '#0a172a');
      luce.addColorStop(1, '#1b2849');
      ctx.fillStyle = luce;
      ctx.fillRect(0, 0, larghezza, altezza);
      const alone = ctx.createRadialGradient(larghezza * .48, altezza * .54, 0,
        larghezza * .48, altezza * .54, larghezza * .51);
      alone.addColorStop(0, '#234a6b80');
      alone.addColorStop(1, '#234a6b00');
      ctx.fillStyle = alone;
      ctx.fillRect(0, 0, larghezza, altezza);
      ctx.strokeStyle = '#719bc123';
      ctx.lineWidth = 1;
      for (let x = -13; x <= 13; x += 1) {
        traccia([[x, -.76, -9], [x, -.76, 9]].map(proietta));
        ctx.stroke();
      }
      for (let z = -9; z <= 9; z += 1) {
        traccia([[-13, -.76, z], [13, -.76, z]].map(proietta));
        ctx.stroke();
      }
    }

    function edificio(x, z, width, length, height, sala = false) {
      const x2 = x + width;
      const z2 = z + length;
      blocco(x, .12, z, x2, height, z2, sala ? reti.edificio : reti.tetto, palette.bordo);
      blocco(x - .07, height, z - .07, x2 + .07, height + .07, z2 + .07, reti.tetto);
      if (sala) {
        blocco(x + .24, height + .07, z + .18, x2 - .2, height + .3, z2 - .18, reti.isola);
      }
    }

    function torre(x, z, altezza) {
      blocco(x - .38, .11, z - .36, x + .38, .33, z + .36, reti.isola, palette.bordo);
      blocco(x - .08, .33, z - .08, x + .08, altezza, z + .08, reti.antenna);
      blocco(x - .28, altezza - .36, z - .13, x + .28, altezza - .18, z + .13, reti.antenna);
      blocco(x - .18, altezza - .06, z - .18, x + .18, altezza + .07, z + .18, reti.sensore);
    }

    function disegnaFacce() {
      facce.sort((a, b) => a.depth - b.depth).forEach(({ punti, colore, bordo }) => {
        traccia(punti);
        ctx.closePath();
        ctx.fillStyle = colore;
        ctx.fill();
        if (bordo) {
          ctx.strokeStyle = bordo;
          ctx.lineWidth = .8;
          ctx.stroke();
        }
      });
      facce.length = 0;
    }

    function terreno() {
      blocco(-7.3, -.55, -3.55, -2.38, .03, 3.25, reti.campo, '#477a80');
      blocco(2.42, -.55, -3.55, 7.3, .03, 3.25, reti.sede, '#545c8d');
      blocco(-.99, -.55, -3.88, 1.17, .03, -1.88, reti.isola, '#68809e');
      disegnaFacce();
      for (let fila = 0; fila < 6; fila++) {
        const x = -7.04 + fila * .37;
        blocco(x, .03, -.95, x + .25, .085, 1.28, reti.giardino);
        for (let z = -.72; z <= 1.19; z += .31) {
          blocco(x + .05, .085, z, x + .18, .19, z + .19, reti.giardino);
        }
      }
      blocco(-4.65, .04, -3.4, -4.25, .055, 3.08, reti.isola);
      blocco(4.74, .04, -3.4, 5.18, .055, 3.06, reti.isola);
      for (let i = 0; i < 3; i++) {
        edificio(5.42 + i * .42, -2.78, .35, 1.08, .65 + i * .13);
      }
      edificio(-6.48, -2.87, .96, .96, .94);
      edificio(-6.24, 1.79, .69, .58, .69, true);
      edificio(5.41, 1.66, 1, .77, .98, true);
      torre(-3.65, .15, 1.72);
      torre(.1, -2.9, 1.95);
      torre(3.6, .15, 1.72);
      disegnaFacce();
    }

    function disegnaTratta(tratto, da, a, colore, width, luce, dashed = false) {
      const punti = Array.from({ length: 19 }, (_, i) => proietta(tratta(da, a, tratto, i / 18)));
      ctx.save();
      ctx.strokeStyle = colore;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      if (dashed) ctx.setLineDash([6, 5]);
      if (luce) {
        ctx.shadowBlur = 12;
        ctx.shadowColor = colore;
      }
      traccia(punti);
      ctx.stroke();
      ctx.restore();
    }

    function disegna({ condizioni, andata = [], ritorno = [], moto, ferma }) {
      fondo();
      terreno();
      const trattiAndata = new Set(andata.slice(1).map((a, i) => key(andata[i], a)));
      const trattiRitorno = new Set(ritorno.slice(1).map((a, i) => key(ritorno[i], a)));
      for (const tratto of collegamenti) {
        const {da, a} = tratto;
        const interrotto = tratto.stato && !condizioni[tratto.stato];
        const k = key(da, a);
        if (interrotto) {
          disegnaTratta(tratto, da, a, palette.guasto, 2, false, true);
          const p = proietta(tratta(da, a, tratto, .5));
          ctx.strokeStyle = palette.guasto;
          ctx.lineWidth = 2.4;
          traccia([{x:p.x-4,y:p.y-4},{x:p.x+4,y:p.y+4}]); ctx.stroke();
          traccia([{x:p.x-4,y:p.y+4},{x:p.x+4,y:p.y-4}]); ctx.stroke();
        } else if (trattiRitorno.has(k) || trattiAndata.has(k)) {
          const percorsaAndata = trattiAndata.has(k);
          if (percorsaAndata) disegnaTratta(tratto, da, a, palette.andata, 3.3, true);
          if (trattiRitorno.has(k)) disegnaTratta(tratto, da, a, palette.ritorno, 3.3, true, percorsaAndata);
        } else {
          disegnaTratta(tratto, da, a, tratto.arco ? palette.radio : palette.rame, 1.8, false);
        }
      }
      if (moto) {
        const tratto = collegamenti.find(legame => key(legame.da, legame.a) === key(moto.da, moto.a));
        const p = proietta(tratta(moto.da, moto.a, tratto, moto.frazione));
        ctx.save();
        ctx.shadowBlur = 16;
        ctx.shadowColor = palette[moto.fase];
        ctx.fillStyle = palette[moto.fase];
        ctx.beginPath();
        ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f2fffc';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      if (ferma) {
        const p = proietta(nodi[ferma].point);
        ctx.strokeStyle = palette.guasto;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 12, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    return { inquadra, disegna, proietta };
  }

  return { crea, nodi };
})();
