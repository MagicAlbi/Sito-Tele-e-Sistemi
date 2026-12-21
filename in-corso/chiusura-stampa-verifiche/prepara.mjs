import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { risorse as baseRisorse } from '../../.local/verifiche-bozza/02-versione-con-bozze/risorse.mjs';

const base = new URL('../../.local/verifiche-bozza/02-versione-con-bozze/', import.meta.url);
const destinazione = new URL('../../.local/chiusura-stampa-verifiche/', import.meta.url);
const risorse = { ...baseRisorse };

await mkdir(destinazione, { recursive: true });
for (const file of ['docente.mjs', 'banca.mjs', 'contenuti-verifica.mjs', 'schema-verifiche.sql']) {
  await copyFile(new URL(file, base), new URL(file, destinazione));
}
await copyFile(new URL('cloudflare/verifiche.mjs', import.meta.url), new URL('verifiche.mjs', destinazione));

for (const [rotta, file] of [
  ['/docente/verifiche', 'scheda-docente.html'],
  ['/docente/verifiche-risorse/scheda-docente.js', 'scheda-docente.js'],
  ['/docente/verifiche-risorse/scheda-docente.css', 'scheda-docente.css'],
  ['/prova/risorse/verifica-demo.js', 'verifica-demo.js']
]) {
  risorse[rotta] = [baseRisorse[rotta][0], await readFile(new URL(file, import.meta.url), 'utf8')];
}

await writeFile(new URL('risorse.mjs', destinazione), 'export const risorse = ' + JSON.stringify(risorse) + ';\n');
