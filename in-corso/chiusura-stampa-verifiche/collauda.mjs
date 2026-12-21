import { access, readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { preparaPacchetto } from './prepara.mjs';

const originale = new URL('../verifiche-bozza/cloudflare/prova-integrazione.test.mjs', import.meta.url);
const destinazione = new URL('../../.local/chiusura-stampa-verifiche/', import.meta.url);
const copiaPubblicata = new URL('../../.local/verifiche-bozza/02-versione-con-bozze/', import.meta.url);
const sorgente = await access(new URL('risorse.mjs', copiaPubblicata)).then(() => copiaPubblicata, () => {
  console.log('Collaudo con la base locale Wi-Fi e lo schema delle bozze.');
  const baseCollaudo = new URL('base-collaudo/', destinazione);
  const preparaWifi = new URL('../verifiche-fine-modulo/cloudflare/prepara.mjs', import.meta.url);
  execFileSync(process.execPath, [fileURLToPath(preparaWifi)], {
    env: { ...process.env, VERIFICA_WIFI_DESTINAZIONE: baseCollaudo.href },
    stdio: 'inherit'
  });
  return baseCollaudo;
});
const schemaCollaudo = new URL('../verifiche-bozza/cloudflare/schema-verifiche.sql', import.meta.url);
await preparaPacchetto(sorgente, destinazione, schemaCollaudo);
let test = (await readFile(originale, 'utf8')).replace(/\r\n/g, '\n');

function sostituisci(prima, dopo) {
  if (!test.includes(prima)) throw new Error('Collaudo di base cambiato: ' + prima);
  test = test.replace(prima, dopo);
}

test = test.replaceAll('import.meta.url', 'baseTest.href');
sostituisci("const pacchetto = new URL('../../../.local/verifica-wifi/cloudflare/', baseTest.href);",
  'const baseTest = new URL(' + JSON.stringify(originale.href) + ');\n' +
  'const pacchetto = new URL(' + JSON.stringify(destinazione.href) + ');');
sostituisci("  await import('./prepara.mjs');\n", '');
sostituisci("await import('../../accesso-codici-studenti/studenti.mjs')",
  "await import(new URL('../../accesso-codici-studenti/studenti.mjs', baseTest.href))");
sostituisci('all: () => ({ results: sqlite.prepare(testo).all(...args) }),',
  'all: () => { const stmt = sqlite.prepare(testo); return stmt.columns().length\n' +
  '            ? { results: stmt.all(...args) } : { meta: { changes: Number(stmt.run(...args).changes) } }; },');
sostituisci("name: 'Chiudi verifica', exact: true", "name: 'Chiudi e consegna', exact: true");
sostituisci("  const errori = [];",
  `  const docenteInDiretta = await context.newPage();
  await docenteInDiretta.goto(origine + '/docente/');
  await docenteInDiretta.locator('.docente-verifiche').click();
  await docenteInDiretta.getByRole('button', { name: 'Archivio', exact: true }).click();
  await docenteInDiretta.getByRole('button', { name: /Wi-Fi.*5X.*Aperta.*0 consegne/ }).first().click({ timeout: 6000 });
  await docenteInDiretta.getByText('Consegne ricevute: 0', { exact: false }).waitFor();
  assert.equal(await docenteInDiretta.locator('#esempio').isVisible(), false);
  const errori = [];`);
sostituisci("  await pagina.getByRole('button', { name: 'Esci', exact: true }).click();\n" +
  "  await pagina.getByLabel('Password personale').waitFor({ timeout: 6000 });\n", '');
sostituisci("  assert.deepEqual(errori, []);",
  `  await docenteInDiretta.getByText('Consegne ricevute: 1', { exact: false }).waitFor({ timeout: 6000 });
  assert.equal(await docenteInDiretta.locator('#esempio').isVisible(), true);
  assert.equal(await docenteInDiretta.locator('#esempio option').count(), 1);
  await docenteInDiretta.getByRole('button', { name: 'Esci', exact: true }).click();
  await docenteInDiretta.getByLabel('Password personale').waitFor({ timeout: 6000 });
  assert.deepEqual(errori, []);`);
sostituisci("form: { nome: 'Livia', cognome: 'Bruni' } });",
  `form: { nome: 'Livia', cognome: 'Bruni' } });
  await fetch(urlClasse + '/' + elenco[1].profile_id + '/nome', { cookie, form: { nome: 'Rita', cognome: 'Amato' } });`);
sostituisci("  assert.equal((await alunno('avvia', { id: altra })).status, 200);\n" +
  "  assert.equal((await auth('configura', { id: altra, azione: 'chiudi' })).status, 200);\n" +
  "  assert.equal(await statoProva(altra), 'chiusa');\n" +
  "  assert.equal((await alunno('avvia', { id: altra })).status, 403);",
  `  const inCorso = await (await alunno('avvia', { id: altra })).json();
  inCorso.risposte.aperte[inCorso.aperte[0].id] = 'Ultima risposta salvata prima della chiusura';
  assert.equal((await alunno('salva', { id: altra, residuo: 1000, revisione: inCorso.revisione,
    risposte: inCorso.risposte })).status, 200);
  const chiusura = await (await auth('configura', { id: altra, azione: 'chiudi' })).json();
  assert.equal(chiusura.consegneAutomatiche, 1);
  assert.equal(chiusura.consegne.length, 1);
  assert.equal(chiusura.consegne[0].risposte.aperte[inCorso.aperte[0].id], 'Ultima risposta salvata prima della chiusura');
  assert.equal(chiusura.alunni[2].stato, 'Non avviata');
  assert.equal(await statoProva(altra), 'consegnata');
  inCorso.risposte.aperte[inCorso.aperte[0].id] = 'Tentativo dopo la chiusura';
  const ricevutaChiusura = await (await alunno('salva', { id: altra, residuo: 1000,
    revisione: inCorso.revisione + 1, risposte: inCorso.risposte })).json();
  assert.equal(ricevutaChiusura.origine, 'chiusura-docente');
  assert.ok(ricevutaChiusura.consegnata);
  const dopoChiusura = await (await auth('classe', { id: altra })).json();
  assert.equal(dopoChiusura.consegne[0].risposte.aperte[inCorso.aperte[0].id], 'Ultima risposta salvata prima della chiusura');
  assert.equal((await auth('configura', { id: altra, azione: 'chiudi' })).status, 409);`);
sostituisci("  foglio.risposte.aperte[foglio.aperte[0].id] = 'Risposta fittizia da recuperare';",
  `  const statoBanco = JSON.parse((await db.prepare('SELECT stato FROM verifiche_elaborati WHERE edizione_id = ?')
    .bind(id).first()).stato);
  foglio.risposte.chiuse[foglio.chiuse[0].id] = (statoBanco.chiuse[0].soluzione + 1) % 4;
  foglio.risposte.chiuse[foglio.chiuse[1].id] = statoBanco.chiuse[1].soluzione;
  foglio.risposte.aperte[foglio.aperte[0].id] = 'Risposta fittizia da recuperare';`);
sostituisci("  await pagina.evaluate(() => { window.print = () => {}; });",
  `  assert.deepEqual(await pagina.locator('#esempio option').allTextContents(),
    ['Amato Rita', 'Bruni Livia · Recuperata da file']);
  assert.equal(await pagina.locator('#stato-docente').evaluate(stato =>
    Boolean(stato.compareDocumentPosition(document.querySelector('#esempio')) & Node.DOCUMENT_POSITION_FOLLOWING)), true);
  await pagina.evaluate(() => dispatchEvent(new Event('beforeprint')));
  await pagina.emulateMedia({ media: 'print' });
  assert.equal(await pagina.locator('#consegna .scheda-voto .scheda-casella').textContent(), '');
  const totaliDaCompilare = pagina.locator('#consegna [data-subtotale], #consegna [data-totale]:not([data-totale="chiuse"])');
  assert.ok((await totaliDaCompilare.allTextContents()).every(testo => testo === ''));
  const segni = async indice => pagina.locator('#consegna .scheda-chiusa').nth(indice)
    .locator('.scheda-opzione .scheda-simbolo-stampa').allTextContents();
  assert.deepEqual((await segni(0)).sort(), ['✓', '✗'].sort());
  assert.deepEqual(await segni(1), ['✓']);
  assert.deepEqual(await segni(2), ['✓']);
  assert.equal(await pagina.locator('#consegna .scheda-chiusa').first().locator('.scheda-pallino').first().isVisible(), false);
  const altezzaStampa = await pagina.locator('#consegna .scheda-chiusa').first().evaluate(blocco => blocco.offsetHeight);
  await pagina.emulateMedia({ media: 'screen' });
  await pagina.evaluate(() => dispatchEvent(new Event('afterprint')));
  const altezzaSchermo = await pagina.locator('#consegna .scheda-chiusa').first().evaluate(blocco => blocco.offsetHeight);
  assert.ok(altezzaStampa < altezzaSchermo);
  await pagina.locator('#consegna [name="voto"]').fill('0');
  await pagina.locator('#consegna [data-punti]').first().fill('0');
  await pagina.evaluate(() => dispatchEvent(new Event('beforeprint')));
  await pagina.emulateMedia({ media: 'print' });
  assert.equal(await pagina.locator('#consegna .scheda-voto .scheda-casella').textContent(), '0');
  assert.equal(await pagina.locator('#consegna .scheda-griglia .scheda-casella').first().textContent(), '0');
  assert.equal(await pagina.locator('#consegna .scheda-griglia .scheda-casella').nth(1).textContent(), '');
  await pagina.evaluate(() => {
    for (const campo of document.querySelectorAll('#consegna [data-punti]')) {
      campo.value = '0';
      campo.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
  assert.equal(await pagina.locator('#consegna [data-subtotale]').first().textContent(), '0');
  assert.equal(await pagina.locator('#consegna [data-totale="verifica"]').textContent(),
    await pagina.locator('#consegna [data-totale="chiuse"]').textContent());
  await pagina.emulateMedia({ media: 'screen' });
  await pagina.evaluate(() => {
    dispatchEvent(new Event('afterprint'));
    window.print = () => {};
  });`);
sostituisci("  assert.equal(await pagina.locator('#stampa-classe > article').count(), 2);",
  `  await pagina.waitForFunction(() => document.querySelectorAll('#stampa-classe > article').length === 2);
  assert.equal(await pagina.locator('#stampa-classe > article').count(), 2);
  const votiStampati = await pagina.locator('#stampa-classe .scheda-voto .scheda-casella').allTextContents();
  assert.deepEqual(votiStampati.sort(), ['', '0']);
  const pagineFascicoli = await pagina.locator('#stampa-classe > article').evaluateAll(fascicoli =>
    fascicoli.map(fascicolo => [...fascicolo.children].map(foglio => foglio.childElementCount)));
  assert.ok(pagineFascicoli.every(pagine => pagine.length % 2 === 0));
  await pagina.emulateMedia({ media: 'print' });`);
sostituisci("  await pagina.pdf({ path: fileURLToPath(new URL('stampa-prova.pdf', pacchetto)), preferCSSPageSize: true });",
  `  const pdf = await pagina.pdf({ path: fileURLToPath(new URL('stampa-prova.pdf', pacchetto)), preferCSSPageSize: true });
  assert.equal([...pdf.toString('latin1').matchAll(/\\/Type\\s*\\/Page\\b/g)].length,
    pagineFascicoli.flat().length);
  await pagina.emulateMedia({ media: 'screen' });
  await pagina.evaluate(() => {
    const [modello] = consegneVisibili.values();
    const crea = (cognome, risposta) => ({
      ...modello, cognome, nome: 'Prova', codice: cognome, intestazione: 'Prova fittizia ' + cognome,
      etichetta: cognome + ' Prova', aperte: modello.aperte.map(domanda => ({ ...domanda, risposta }))
    });
    const stampaMisura = prova => {
      document.body.classList.add('stampa-tutte');
      impaginaConsegna(prova);
      const fogli = stampaClasse.firstElementChild.children;
      const pari = fogli[fogli.length - 1].childElementCount !== 0;
      stampaClasse.replaceChildren();
      document.body.classList.remove('stampa-tutte');
      return pari;
    };
    const breve = crea('Abete', 'Risposta breve.');
    const lunga = crea('Cedro', 'Inizio risposta. ' + 'Riga di prova.\\n'.repeat(240) + 'Fine della risposta.');
    const paritaBreve = stampaMisura(breve);
    let mista;
    for (let righe = 30; righe <= 220; righe += 10) {
      const prova = crea('Betulla', 'Riga di prova.\\n'.repeat(righe));
      if (stampaMisura(prova) !== paritaBreve) {
        mista = prova;
        break;
      }
    }
    if (!mista) throw new Error('Il collaudo richiede una prova pari e una dispari.');
    elencaConsegne([lunga, mista, breve]);
  });
  await pagina.getByRole('button', { name: 'Stampa tutte le consegne' }).press('Enter');
  await pagina.waitForFunction(() => document.querySelectorAll('#stampa-classe > article').length === 3);
  const mappa = await pagina.locator('#stampa-classe > article').evaluateAll(fascicoli =>
    fascicoli.map(fascicolo => [...fascicolo.children].map(foglio => ({
      vuota: !foglio.childElementCount,
      entra: foglio.scrollHeight <= foglio.clientHeight,
      inizio: foglio.querySelector('.scheda-intestazione strong')?.textContent ?? null
    }))));
  assert.ok(mappa.every(fascicolo => fascicolo.length % 2 === 0 && fascicolo.every(foglio => foglio.entra)));
  assert.ok(mappa.some(fascicolo => fascicolo.at(-1).vuota) && mappa.some(fascicolo => !fascicolo.at(-1).vuota));
  assert.deepEqual(mappa.map(fascicolo => fascicolo[0].inizio),
    ['Prova fittizia Abete', 'Prova fittizia Betulla', 'Prova fittizia Cedro']);
  const ultimeRisposte = await pagina.locator('#stampa-classe > article').last().locator('.scheda-risposta p').allTextContents();
  const testoAtteso = 'Inizio risposta. ' + 'Riga di prova.\\n'.repeat(240) + 'Fine della risposta.';
  assert.equal(ultimeRisposte.join(''), testoAtteso.repeat(2));
  await pagina.emulateMedia({ media: 'print' });
  const fronteRetro = await pagina.pdf({ path: fileURLToPath(new URL('stampa-fronte-retro.pdf', pacchetto)),
    preferCSSPageSize: true, displayHeaderFooter: true });
  assert.equal([...fronteRetro.toString('latin1').matchAll(/\\/Type\\s*\\/Page\\b/g)].length, mappa.flat().length);
  await pagina.emulateMedia({ media: 'screen' });
  await writeFile(new URL('mappa-fronte-retro.json', pacchetto), JSON.stringify(mappa));`);
test = test.replaceAll("new URL('../../../.local/accesso-verifiche/", "new URL('../../../.local/chiusura-stampa-verifiche/");
const file = new URL('collaudo.test.mjs', destinazione);
await writeFile(file, test);
await import(file);
