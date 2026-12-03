const moduloRichiesto = new URLSearchParams(location.search).get('modulo') === 'wan' ? 'wan' : 'wifi';
const titoloModulo = moduloRichiesto === 'wan' ? 'Verifica reti WAN' : 'Verifica Wi-Fi';
const riepilogo = document.querySelector('#riepilogo-verifica');
const etichettaEdizioni = document.querySelector('label[for="verifica-disponibile"]');
const aggiorna = document.querySelector('#aggiorna-verifiche');
let edizioni = [];

document.querySelector('h1').textContent = titoloModulo;
document.title = titoloModulo + ' · Telecomunicazioni 5A';
document.querySelector('.lesson-intro-topic').textContent =
  'Telecomunicazioni 5A · Modulo ' + (moduloRichiesto === 'wan' ? '2' : '1');

const stati = {
  disponibile: 'Puoi iniziare la verifica.',
  riprendibile: 'Puoi riprendere la verifica dalle risposte salvate.',
  consegnata: 'La verifica è già stata consegnata.',
  chiusa: 'La verifica è chiusa. Rivolgiti al docente.',
  nonAccessibile: 'La verifica non è ancora accessibile.'
};

function dataEdizione(voce) {
  return new Date(voce.creata).toLocaleString('it-IT', {
    dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Rome'
  });
}

function mostraEdizione() {
  idEdizione = verificaDisponibile.value;
  const edizione = edizioni.find(voce => voce.id === idEdizione);
  const disponibilita = edizione?.disponibilita ?? 'nonAccessibile';
  riepilogo.textContent = stati[disponibilita];
  aggiorna.hidden = !idAlunno || disponibilita !== 'nonAccessibile';
  inizia.hidden = !['disponibile', 'riprendibile'].includes(disponibilita);
  inizia.textContent = disponibilita === 'riprendibile' ? 'Riprendi verifica' : 'Inizia verifica';
  const dettaglio = document.querySelector('#dettaglio-verifica');
  dettaglio.textContent = edizione ? [edizione.classe, dataEdizione(edizione), edizione.minuti + ' minuti'].join(' · ') : '';
  dettaglio.hidden = !edizione;
}

function mostraAccesso(alunno) {
  idAlunno = alunno.id ?? '';
  edizioni = (alunno.edizioni ?? []).filter(voce => voce.modulo === moduloRichiesto);
  const selezionata = verificaDisponibile.value;
  verificaDisponibile.replaceChildren(...edizioni.map(voce => new Option(
    dataEdizione(voce) + (voce.consegnata ? ' · Consegnata' : voce.disponibilita === 'chiusa' ? ' · Chiusa' : ''), voce.id
  )));
  const attiva = edizioni.find(voce => ['riprendibile', 'disponibile'].includes(voce.disponibilita));
  if (edizioni.some(voce => voce.id === selezionata)) verificaDisponibile.value = selezionata;
  else if (attiva) verificaDisponibile.value = attiva.id;
  verificaDisponibile.hidden = etichettaEdizioni.hidden = edizioni.length < 2;
  accesso.hidden = Boolean(idAlunno);
  identita.hidden = !idAlunno;
  document.querySelector('#alunno').textContent = idAlunno ? 'Accesso effettuato come ' + alunno.nome + '.' : '';
  mostraEdizione();
  void notificaCopia();
}

async function leggiSessione() {
  aggiorna.disabled = true;
  try {
    mostraAccesso(await api('sessione'));
    stato.textContent = '';
  } catch {
    identita.hidden = true;
    stato.textContent = 'Non riesco a verificare lo stato. Riprova.';
    aggiorna.hidden = false;
  } finally {
    aggiorna.disabled = false;
  }
}

accesso.addEventListener('submit', async evento => {
  evento.preventDefault();
  const pulsante = accesso.querySelector('button');
  pulsante.disabled = true;
  try {
    mostraAccesso(await api('accesso', { codice: inputCodice.value.trim().toUpperCase() }));
    inputCodice.value = '';
    identita.focus();
    stato.textContent = '';
  } catch (errore) {
    stato.textContent = motivo(errore);
  } finally {
    pulsante.disabled = false;
  }
});
aggiorna.addEventListener('click', () => void leggiSessione());
verificaDisponibile.addEventListener('change', mostraEdizione);
const urlCompilazione = new URL(location.href);
const idCompilazione = urlCompilazione.searchParams.get('compila');
const urlRiepilogo = new URL(urlCompilazione);
urlRiepilogo.searchParams.delete('compila');
const chiaveIngresso = 'verifica-apertura';
const tornaRiepilogo = document.querySelector('#torna-riepilogo');
tornaRiepilogo.href = urlRiepilogo.href;

inizia.addEventListener('click', () => {
  if (!idEdizione || inizia.hidden) return;
  const destinazione = new URL(urlRiepilogo);
  destinazione.searchParams.set('compila', idEdizione);
  try {
    sessionStorage.setItem(chiaveIngresso, JSON.stringify({ alunno: idAlunno, edizione: idEdizione }));
  } catch {
    stato.textContent = 'Consenti il salvataggio dei dati del sito nel browser e riprova.';
    return;
  }
  location.assign(destinazione);
});

async function avviaPagina() {
  let apertura;
  if (idCompilazione) {
    try {
      apertura = JSON.parse(sessionStorage.getItem(chiaveIngresso));
      sessionStorage.removeItem(chiaveIngresso);
    } catch {}
    if (apertura?.edizione !== idCompilazione) {
      location.replace(urlRiepilogo);
      return;
    }
  }

  await leggiSessione();
  if (!idCompilazione) return;
  const edizione = edizioni.find(voce => voce.id === idCompilazione);
  if (!idAlunno || apertura.alunno !== idAlunno ||
      !['disponibile', 'riprendibile'].includes(edizione?.disponibilita)) {
    location.replace(urlRiepilogo);
    return;
  }

  verificaDisponibile.value = idCompilazione;
  mostraEdizione();
  identita.hidden = true;
  tornaRiepilogo.hidden = false;
  await apri();
}

window.addEventListener('pageshow', evento => {
  if (!evento.persisted) return;
  if (idCompilazione) location.replace(urlRiepilogo);
  else void leggiSessione();
});
window.addEventListener('pagehide', () => {
  if (idCompilazione) form.hidden = true;
});
