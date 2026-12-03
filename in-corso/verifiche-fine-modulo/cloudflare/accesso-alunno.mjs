import { readFile } from 'node:fs/promises';

const leggi = path => readFile(new URL(path, import.meta.url), 'utf8');
const riscrivi = (testo, prima, dopo) => {
  const risultato = testo.replace(prima, dopo);
  if (risultato === testo) throw new Error('Risorsa delle verifiche da riallineare: ' + prima);
  return risultato;
};

export async function aggiornaRisorse(risorse) {
  const pagina = '/prova/';
  const script = '/prova/risorse/verifica-demo.js';
  const tema = '/prova/risorse/verifica-tema.js';
  const docente = '/docente/verifiche-risorse/scheda-docente.js';
  const overview = await leggi('riepilogo.js');
  let html = riscrivi(risorse[pagina][1], '<form id="accesso" class="prova-card">', [
    '<form id="accesso" class="prova-card" hidden>',
    '      <p>Inserisci il tuo codice personale per vedere lo stato della verifica.</p>'
  ].join('\n'));
  html = riscrivi(html, /<p class="lesson-subtitle">.*?<\/p>/, '');
  html = riscrivi(html, /    <div id="identita"[\s\S]*?    <div id="stato"/, [
    '    <div id="identita" class="prova-card" tabindex="-1" hidden>',
    '      <p id="alunno" class="prova-aiuto"></p>',
    '      <label for="verifica-disponibile" hidden>Sessione della verifica</label>',
    '      <select id="verifica-disponibile" hidden></select>',
    '      <h2 id="riepilogo-verifica" aria-live="polite"></h2>',
    '      <p id="dettaglio-verifica" hidden></p>',
    '      <div class="prova-azioni"><button id="inizia" type="button" class="btn btn-primary" hidden></button></div>',
    '    </div>',
    '    <button id="aggiorna-verifiche" type="button" class="btn btn-ghost" hidden>Aggiorna stato</button>',
    '    <p><a id="torna-riepilogo" class="btn btn-ghost" hidden>Torna al riepilogo</a></p>',
    '    <div id="stato"'
  ].join('\n'));
  html = riscrivi(html, '<script defer src="/prova/risorse/verifica-tema.js"></script>', '');
  html = riscrivi(html, '<link rel="stylesheet"', '<script src="/prova/risorse/verifica-tema.js"></script>\n  <link rel="stylesheet"');
  risorse[pagina][1] = html;
  risorse['/prova/risorse/verifica-demo.css'][1] += [
    '',
    '#identita select:not([hidden]) { display: block; margin: .35rem 0 .85rem; max-width: 100%; padding: .4rem .55rem;',
    '  color: var(--text); background: var(--surface); border: 1px solid var(--border-2);',
    '  border-radius: var(--r-sm); font: inherit; }',
    '#torna-riepilogo { margin-bottom: .75rem; }',
    ''
  ].join('\n');

  let alunno = riscrivi(risorse[script][1], /^const cambia = .*;\r?\n/m, '');
  alunno = riscrivi(alunno, /function mostraAccesso\(alunno\) \{[\s\S]*?(?=const base64 =)/, overview + '\n');
  alunno = riscrivi(alunno, /api\('sessione'\)\.then\(async alunno => \{[\s\S]*$/, 'void avviaPagina();\n');
  alunno = riscrivi(alunno, "    const ricevuta = await api('avvia', { id: idEdizione });", [
    "    const ricevuta = await api('avvia', { id: idEdizione });",
    "    if (ricevuta.consegnata && !prova) {",
    "      copiaLocale(null);",
    "      location.replace(urlRiepilogo);",
    "      return;",
    "    }"
  ].join('\n'));
  alunno = riscrivi(alunno, "    disegnaProva();", [
    "    disegnaProva();",
    "    if (!document.querySelector('#titolo-chiuse').hasAttribute('tabindex')) {",
    "      document.querySelector('#titolo-chiuse').tabIndex = -1;",
    "      document.querySelector('#titolo-chiuse').focus();",
    "    }"
  ].join('\n'));
  alunno = riscrivi(alunno, "    else stato.textContent = motivo(errore) + ' Avvisa il docente.';", [
    "    else if (!prova && [401, 403, 409].includes(errore.status)) location.replace(urlRiepilogo);",
    "    else stato.textContent = motivo(errore) + ' Avvisa il docente.';"
  ].join('\n'));
  risorse[script][1] = alunno;

  let cambioTema = riscrivi(risorse[tema][1], "  const pulsante = document.querySelector('[data-verifica-tema]');", [
    "  const temaSito = new URLSearchParams(location.search).get('tema');",
    "  let temaIniziale = 'light';",
    "  try { temaIniziale = localStorage.getItem('tele5a-theme') === 'dark' ? 'dark' : 'light'; } catch {}",
    "  if (temaSito === 'dark' || temaSito === 'light') temaIniziale = temaSito;",
    "  root.dataset.theme = temaIniziale;",
    "  window.addEventListener('DOMContentLoaded', () => {",
    "  const pulsante = document.querySelector('[data-verifica-tema]');"
  ].join('\n'));
  cambioTema = riscrivi(cambioTema, /  try \{ mostra\(localStorage[\s\S]*?catch \{ mostra\('light'\); \}/, '  mostra(temaIniziale);');
  cambioTema = riscrivi(cambioTema, '    mostra(tema);\n    try', [
    "    mostra(tema);",
    "    const url = new URL(location.href);",
    "    url.searchParams.delete('tema');",
    "    history.replaceState(null, '', url);",
    "    try"
  ].join('\n'));
  risorse[tema][1] = riscrivi(cambioTema, /\}\)\(\);\s*$/, '  });\n})();\n');

  const pannello = riscrivi(risorse[docente][1], "  pulsante.textContent = [voce.classe, data, 'Creata ' + creazione, voce.stato === 'aperta' ? 'Aperta' : 'Chiusa'].join(' · ');", [
    "  const modulo = voce.modulo === 'wifi' ? 'Wi-Fi' : voce.modulo.toUpperCase();",
    "  const consegne = Number.isInteger(voce.consegne) ? voce.consegne + (voce.consegne === 1 ? ' consegna' : ' consegne') : '';",
    "  pulsante.textContent = [modulo, voce.classe, data, 'Creata ' + creazione,",
    "    voce.stato === 'aperta' ? 'Aperta' : 'Chiusa', consegne].filter(Boolean).join(' · ');"
  ].join('\n'));
  risorse[docente][1] = riscrivi(pannello, 'Nessuna verifica svolta per questi filtri.', 'Nessuna verifica per questi filtri.');
}
