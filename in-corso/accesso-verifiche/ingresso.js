const modulo = document.documentElement.dataset.modulo;
const destinazione = new URL('https://tele5a-docente.alberto-pignato.workers.dev/prova/');
destinazione.searchParams.set('modulo', modulo);
try {
  const tema = localStorage.getItem('tele5a-theme');
  if (tema === 'dark' || tema === 'light') destinazione.searchParams.set('tema', tema);
} catch {}

let sessione;
try {
  const { StudySync } = await import(document.documentElement.dataset.studio);
  sessione = StudySync.session();
} catch {}

if (/^[a-f0-9]{64}$/.test(sessione?.token ?? '') && sessione.expiresAt > Date.now() / 1000) {
  const accesso = document.createElement('form');
  accesso.method = 'post';
  accesso.action = new URL('accesso-sito' + destinazione.search, destinazione).href;
  const campo = document.createElement('input');
  campo.type = 'hidden';
  campo.name = 'token';
  campo.value = sessione.token;
  accesso.append(campo);
  document.body.append(accesso);
  accesso.submit();
} else {
  location.replace(destinazione);
}
