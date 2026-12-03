import { mkdir, writeFile } from 'node:fs/promises';
import '../verifiche-fine-modulo/cloudflare/prepara.mjs';

await mkdir(new URL('../../.local/accesso-verifiche/', import.meta.url), { recursive: true });
const cartella = new URL('../../.local/accesso-verifiche/', import.meta.url);
const { risorse } = await import(new URL('../../.local/verifica-wifi/cloudflare/risorse.mjs', import.meta.url));

function servizioDimostrativo() {
  const url = new URL(location.href);
  const caso = url.searchParams.get('caso') || 'consegnata';
  const durata = 35;
  const chiave = 'anteprima-verifica-wifi:' + caso;
  let salvaDemo = {};
  if (!url.searchParams.has('ripristina')) {
    try { salvaDemo = JSON.parse(sessionStorage.getItem(chiave)) || {}; } catch {}
  } else {
    url.searchParams.delete('ripristina');
    history.replaceState(null, '', url.href);
    sessionStorage.removeItem(chiave);
  }

  const nomi = { consegnata: 'Sofia', inizia: 'Elia', riprendi: 'Marta', riepilogo: 'Nina' };
  const id = 'wifi-demo-' + caso;
  const nome = nomi[caso];
  const risposte = salvaDemo.risposte || {
    chiuse: caso === 'riprendi' ? { esempio: 0 } : {},
    aperte: caso === 'riprendi' ? { appunti: 'Prima controllerei dove si perde il segnale.' } : {},
    esercizi: {}
  };
  let consegnata = Boolean(salvaDemo.consegnata || caso === 'consegnata');
  let ripresa = Boolean(salvaDemo.ripresa || caso === 'riprendi');
  const voce = (id, creata, disponibilita) => ({
    id, creata, disponibilita, minuti: durata, classe: '5X', modulo: 'wifi',
    consegnata: disponibilita === 'consegnata'
  });
  const oggi = '2026-12-03T08:30:00Z';
  const passato = '2026-11-25T09:00:00Z';
  const anagrafica = { nome, cognome: 'Esempio', classe: '5X', data: oggi };
  const sessione = () => ({
    id: 'alunno-demo-' + caso, nome,
    edizioni: caso === 'riepilogo'
      ? [voce(id, oggi, 'chiusa'), voce('wifi-demo-novembre', passato, 'consegnata')]
      : [voce(id, oggi, consegnata ? 'consegnata' : ripresa ? 'riprendibile' : 'disponibile')]
  });
  const foglio = {
    anagrafica, risposte, revisione: salvaDemo.revisione || 0,
    residuo: salvaDemo.residuo || (caso === 'riprendi' ? 22 : durata) * 60000,
    chiuse: [{ id: 'esempio', prompt: 'Dove metteresti un access point per coprire l’aula?',
      opzioni: ['In una posizione centrale', 'Dentro un armadio metallico', 'Dietro una parete schermata'] }],
    aperte: [{ id: 'appunti', title: 'Un primo controllo', prompt: 'Che cosa controlleresti se il segnale fosse debole in fondo all’aula?' }],
    esercizi: { file: [30, 120, 50], radio: [18, 3, 0, 60, 8, -75] }
  };
  const conserva = () => sessionStorage.setItem(chiave, JSON.stringify({
    ripresa, consegnata, risposte: foglio.risposte, revisione: foglio.revisione, residuo: foglio.residuo
  }));
  const ricevuta = () => ({ anagrafica, consegnata: oggi, residuo: 0, revisione: foglio.revisione });
  window.fetch = async (path, opzioni) => {
    const azione = String(path).split('/').pop();
    if (azione === 'sessione') return Response.json(sessione());
    if (['salute', 'copia'].includes(azione)) return Response.json({});
    const richiesta = JSON.parse(opzioni?.body ?? '{}');
    if (richiesta.id !== id || caso === 'riepilogo') {
      return Response.json({ errore: 'La verifica non è accessibile.' }, { status: 403 });
    }
    if (consegnata) return Response.json(ricevuta());
    if (azione === 'avvia') ripresa = true;
    if (azione === 'salva' || azione === 'consegna') {
      foglio.risposte = richiesta.risposte;
      foglio.revisione++;
      foglio.residuo = richiesta.residuo;
      consegnata = azione === 'consegna';
    }
    conserva();
    return Response.json(consegnata ? ricevuta() : foglio);
  };
}

const opzioni = [
  ['consegnata', 'Già consegnata'], ['inizia', 'Può iniziare'],
  ['riprendi', 'Può riprendere'], ['riepilogo', 'Riepilogo delle sessioni']
];
const menu = '<nav class="demo-menu" aria-label="Scenari della bozza">' +
  '<p>Anteprima per il docente · Dati fittizi</p><div>' +
  opzioni.map(([id, testo]) => '<a href="?caso=' + id + '&amp;ripristina=1">' + testo + '</a>').join('') +
  '</div></nav>';
const stileMenu = '<style>.demo-menu{margin:0 auto 1rem;max-width:860px;padding:.7rem 0;border-bottom:1px solid var(--border-2)}' +
  '.demo-menu p{font-size:.875rem;color:var(--text-muted);margin:0 0 .45rem}' +
  '.demo-menu div{display:flex;flex-wrap:wrap;gap:.45rem .8rem}' +
  '.demo-menu a{color:var(--primary);text-decoration:underline;text-underline-offset:.2em}' +
  '.demo-menu a[aria-current]{color:var(--text);font-weight:750}</style>';

let html = risorse['/prova/'][1];
html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g,
  (_, percorso) => '<style>' + risorse[percorso][1].replace(/^[ \t]*@import[^\r\n]*\r?\n/gm, '') + '</style>');
html = html.replace(/<script( defer)? src="([^"]+)"><\/script>/g, (_, defer, percorso) => {
  const js = risorse[percorso][1];
  return defer ? '' : '<script>' + js + '</script>';
});
html = html.replace(/src="(\/prova\/risorse\/[^"]+\.svg)"/g, (_, percorso) =>
  'src="data:image/svg+xml;base64,' + Buffer.from(risorse[percorso][1]).toString('base64') + '"');
html = html.replace('<main class="prova module-one">', '<main class="prova module-one">' + menu);
html = html.replace('</head>', stileMenu + '</head>');
const evidenziaCaso = [
  "const casoDemo = new URLSearchParams(location.search).get('caso') || 'consegnata';",
  "const linkDemo = [...document.querySelectorAll('.demo-menu a')].find(a => new URL(a.href).searchParams.get('caso') === casoDemo);",
  "linkDemo?.setAttribute('aria-current', 'page');",
  "if (new URLSearchParams(location.search).has('compila')) document.querySelector('.demo-menu').hidden = true;"
].join('\n');
html = html.replace('</body>', '<script>(' + servizioDimostrativo.toString() + ')();\n' + evidenziaCaso + '\n' +
  risorse['/prova/risorse/verifica-demo.js'][1] + '</script></body>');
await writeFile(new URL('anteprima.html', cartella), html);
