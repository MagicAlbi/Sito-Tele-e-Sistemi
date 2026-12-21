import { readFile, writeFile } from 'node:fs/promises';
import './prepara.mjs';

const originale = new URL('../verifiche-bozza/cloudflare/prova-integrazione.test.mjs', import.meta.url);
const destinazione = new URL('../../.local/chiusura-stampa-verifiche/', import.meta.url);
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
  `  await pagina.emulateMedia({ media: 'print' });
  assert.equal(await pagina.locator('#consegna .scheda-voto .scheda-casella').textContent(), '');
  const segni = async indice => pagina.locator('#consegna .scheda-chiusa').nth(indice)
    .locator('.scheda-opzione .scheda-simbolo-stampa').allTextContents();
  assert.deepEqual((await segni(0)).sort(), ['✓', '✗'].sort());
  assert.deepEqual(await segni(1), ['✓']);
  assert.deepEqual(await segni(2), ['✓']);
  assert.equal(await pagina.locator('#consegna .scheda-chiusa').first().locator('.scheda-pallino').first().isVisible(), false);
  await pagina.emulateMedia({ media: 'screen' });
  await pagina.locator('#consegna [name="voto"]').fill('0');
  await pagina.locator('#consegna [data-punti]').first().fill('0');
  await pagina.emulateMedia({ media: 'print' });
  assert.equal(await pagina.locator('#consegna .scheda-voto .scheda-casella').textContent(), '0');
  assert.equal(await pagina.locator('#consegna .scheda-griglia .scheda-casella').first().textContent(), '0');
  assert.equal(await pagina.locator('#consegna .scheda-griglia .scheda-casella').nth(1).textContent(), '');
  await pagina.emulateMedia({ media: 'screen' });
  await pagina.evaluate(() => { window.print = () => {}; });`);
sostituisci("  assert.equal(await pagina.locator('#stampa-classe > article').count(), 2);",
  `  assert.equal(await pagina.locator('#stampa-classe > article').count(), 2);
  const votiStampati = await pagina.locator('#stampa-classe .scheda-voto .scheda-casella').allTextContents();
  assert.deepEqual(votiStampati.sort(), ['', '0']);`);
test = test.replaceAll("new URL('../../../.local/accesso-verifiche/", "new URL('../../../.local/chiusura-stampa-verifiche/");
const file = new URL('collaudo.test.mjs', destinazione);
await writeFile(file, test);
await import(file);
