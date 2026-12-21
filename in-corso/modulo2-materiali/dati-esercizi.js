(() => {
  const numero = value => value.toLocaleString('it-IT', { useGrouping: false, maximumFractionDigits: 2 });
  const risposta = (label, unit, value, decimals = 0, errors = []) => ({ label, unit, value, decimals, errors });
  const errore = (value, hint) => ({ value, hint });
  const passaggio = (title, text, ...equations) => ({ title, text, equations });

  function coda(title, context, capienza, iniziali, arrivi, uscite) {
    let attesa = iniziali;
    let consegnati = 0;
    let scarti = 0;
    const turni = arrivi.map((nuovi, index) => {
      const disponibili = attesa + nuovi;
      const serviti = Math.min(disponibili, uscite[index]);
      const residui = disponibili - serviti;
      const rifiutati = Math.max(0, residui - capienza);
      attesa = residui - rifiutati;
      consegnati += serviti;
      scarti += rifiutati;
      return passaggio(`Turno ${index + 1}`, 'Servi prima l’uscita, poi conserva nella coda solo chi trova posto.',
        `${disponibili} presenti, ${serviti} consegnati, ${attesa} in attesa, ${rifiutati} scartati`);
    });
    return {
      title, context,
      task: 'In ogni turno usa prima l’uscita, poi metti in coda i pacchetti rimasti. Determina attesa finale, consegne e scarti complessivi.',
      facts: [['Posti in coda', capienza], ['Già in attesa', iniziali],
        ['Arrivi per turno', arrivi.join(' · ')], ['Uscite massime per turno', uscite.join(' · ')]],
      answers: [
        risposta('In attesa alla fine', 'pacchetti', attesa),
        risposta('Consegnati in totale', 'pacchetti', consegnati),
        risposta('Scartati in totale', 'pacchetti', scarti)
      ],
      steps: [...turni, passaggio('Ricontrolla i totali', 'Pacchetti iniziali e nuovi devono risultare consegnati, in attesa o scartati.',
        `${iniziali + arrivi.reduce((a, b) => a + b, 0)} = ${consegnati} + ${attesa} + ${scarti}`)]
    };
  }

  function ottico(title, context, km, fibra, giunti, singoloGiunto, connessioni, singolaConnessione, budget, riserva, portata, velocita, richiesta) {
    const perdita = km * fibra + giunti * singoloGiunto + connessioni * singolaConnessione;
    const margine = budget - perdita;
    const adatta = Number(margine >= riserva && portata >= km && velocita >= richiesta);
    const portataOK = portata >= km ? 'distanza coperta' : 'distanza oltre il limite';
    const bandaOK = velocita >= richiesta ? 'velocità sufficiente' : 'velocità insufficiente';
    const riservaOK = margine >= riserva ? 'riserva rispettata' : 'riserva insufficiente';
    return {
      title, context,
      task: 'Calcola perdita e margine. Indica 1 se la coppia ottica rispetta riserva, portata e velocità, altrimenti 0. I dati dei moduli sono assegnati per l’esercizio.',
      facts: [['Lunghezza', km + ' km'], ['Fibra', numero(fibra / 100) + ' dB/km'],
        ['Giunti', giunti + ' da ' + numero(singoloGiunto / 100) + ' dB'],
        ['Connessioni', connessioni + ' da ' + numero(singolaConnessione / 100) + ' dB'],
        ['Budget e riserva', numero(budget / 100) + ' dB e ' + numero(riserva / 100) + ' dB'],
        ['Portata della coppia', portata + ' km'], ['Coppia ottica', velocita + ' Gbit/s'], ['Richiesta', richiesta + ' Gbit/s']],
      answers: [
        risposta('Perdite totali', 'dB', perdita / 100, 2,
          [errore(km * fibra / 100, 'Aggiungi giunti e connessioni.')]),
        { ...risposta('Margine residuo', 'dB', margine / 100, 2), signed: true },
        risposta('Coppia adatta (1 = sì, 0 = no)', '', adatta)
      ],
      steps: [
        passaggio('Somma le perdite', 'Moltiplica la perdita della fibra per la distanza, poi aggiungi le perdite nei punti di unione.',
          `${km} × ${numero(fibra / 100)} + ${giunti} × ${numero(singoloGiunto / 100)} + ${connessioni} × ${numero(singolaConnessione / 100)} = ${numero(perdita / 100)} dB`),
        passaggio('Calcola il margine', 'Sottrai la perdita dal budget.',
          `${numero(budget / 100)} − ${numero(perdita / 100)} = ${numero(margine / 100)} dB`),
        passaggio('Decidi se la coppia è adatta', `${riservaOK}, ${portataOK}, ${bandaOK}.`,
          adatta ? 'Tutte e tre le condizioni sono soddisfatte.' : 'Con i dati assegnati serve una scelta diversa.')
      ]
    };
  }

  function trama(title, context, campi, servizio) {
    const utili = campi.reduce((somma, [, quanti, byte]) => somma + quanti * byte * 8, 0);
    const totale = utili + servizio;
    return {
      title, context,
      task: 'Calcola i bit del messaggio e quelli della trama. Il conteggio precede eventuali zeri inseriti sulla linea.',
      facts: [...campi.map(([nome, quanti, byte]) => [nome, `${quanti} × ${byte} byte`]),
        ['Servizio della trama', servizio + ' bit']],
      answers: [
        risposta('Bit utili', 'bit', utili, 0, [errore(utili / 8, 'Il risultato è in byte. Converti in bit.')]),
        risposta('Bit complessivi', 'bit', totale, 0, [errore(utili, 'Aggiungi i bit di servizio.')])
      ],
      steps: [
        passaggio('Conta il messaggio', 'Somma i byte dei campi, rispettando quante volte compare ciascuno, poi moltiplica per otto.',
          `(${campi.map(([, quanti, byte]) => `${quanti} × ${byte}`).join(' + ')}) × 8 = ${utili} bit`),
        passaggio('Aggiungi il servizio', 'I bit aggiunti sono già espressi in bit e servono alla trama.',
          `${utili} + ${servizio} = ${totale} bit`)
      ]
    };
  }

  function lan(title, context, rete, ottetto, nodi, apparati, riserva) {
    const occupati = nodi + apparati;
    const richiesti = occupati + riserva;
    const bitHost = Math.ceil(Math.log2(richiesti + 2));
    const blocco = 2 ** bitHost;
    const prefisso = 32 - bitHost;
    const fine = ottetto + blocco - 1;
    const liberi = blocco - 2 - occupati;
    return {
      title, context,
      task: 'Scegli il blocco allineato più piccolo che parte dall’indirizzo indicato. Scrivi il numero dopo la barra, l’ultimo numero del broadcast e i posti ancora liberi, riserva compresa.',
      facts: [['Rete di partenza', rete + ottetto], ['Apparati principali', nodi], ['Router e altri apparati IP', apparati],
        ['Posti da tenere liberi', riserva]],
      answers: [
        risposta('Prefisso (numero dopo la barra)', '', prefisso),
        risposta('Ultimo ottetto del broadcast', '', fine),
        risposta('Indirizzi liberi', '', liberi)
      ],
      steps: [
        passaggio('Conta i posti richiesti', 'Somma apparati già presenti e riserva.',
          `${nodi} + ${apparati} + ${riserva} = ${richiesti} posti richiesti`),
        passaggio('Confronta due blocchi', 'Togli rete e broadcast prima di confrontare i posti disponibili.',
          `${blocco / 2 - 2} posti col /${prefisso + 1}; ${blocco - 2} posti col /${prefisso}`),
        passaggio('Individua fine del blocco e posti liberi', 'Il broadcast è l’ultimo indirizzo del blocco. La riserva è ancora libera.',
          `${rete}${ottetto} + ${blocco - 1} indirizzi → broadcast ${rete}${fine}`,
          `${blocco - 2} − ${occupati} = ${liberi} posti liberi`)
      ]
    };
  }

  const id = (byte = 1) => ['Identificativo', 1, byte];
  const ora = (byte = 2) => ['Istante', 1, byte];
  const misure = (quante, byte) => ['Valori misurati', quante, byte];
  const ip = '192.168.';
  function riferimento(lesson, anchor, title, tone, equations, symbols, use) {
    return { title, tone, lessonLabel: `Lezione 2.${lesson}`,
      lesson: `../modulo2-scaletta/anteprima-2-${lesson}.html#${anchor}`, equations, symbols, use };
  }

  window.numericalExercises = {
    reference: [
      riferimento(2, 'simulatore', 'Capacità e coda', 'speed', ['Arrivi → uscite → coda → eventuali scarti'],
        'I posti del buffer sono la capienza disponibile per i pacchetti che non escono subito.', 'Ripeti il conteggio a ogni turno.'),
      riferimento(3, 'bilancio-fibra', 'Bilancio ottico', 'link',
        ['Perdita = km × dB/km + perdite dei giunti + perdite delle connessioni', 'Margine = budget − perdita'],
        'Usa i dB per perdite, budget e margine.', 'Controlla anche portata e velocità della coppia.'),
      riferimento(4, 'messaggio', 'Messaggio e trama', 'space', ['Un byte contiene otto bit'],
        'I campi del messaggio sono dati utili. I campi della trama si aggiungono.', 'Porta tutti i numeri nella stessa unità prima di sommare.'),
      riferimento(5, 'indirizzi', 'Posti nella LAN', 'time', ['Tieni da parte rete e broadcast'],
        'Il prefisso identifica la dimensione del blocco. Nelle LAN di questi esercizi rete e broadcast non si assegnano.', 'Conta insieme apparati e crescita richiesta.')
    ],
    types: [
      { title: 'Capacità, coda e scarti', tone: 'speed', exercises: [
        coda('Misure dopo il temporale', 'La pioggia induce più centraline a spedire letture nello stesso intervallo. Il picco dura un turno.', 5, 0, [9, 3, 3], [4, 4, 4]),
        coda('Aggiornamento delle serre', 'Oltre alle misure normali parte un aggiornamento. Quando termina, la coda può riassorbirsi.', 8, 2, [7, 7, 4], [4, 4, 7]),
        coda('Ponte con manutenzione', 'La capacità è ridotta nel primo turno. Nei turni seguenti il ponte riprende la normale velocità.', 6, 3, [5, 5, 5], [2, 7, 7]),
        coda('Due aree irrigue', 'Le due aree inviano insieme a ogni turno. Il traffico non diminuisce durante la prova.', 4, 0, [8, 8, 8], [5, 5, 5]),
        coda('Allarme lungo il canale', 'La sala tecnica parte con una coda piena. Dopo il primo picco gli invii rallentano.', 7, 7, [6, 2, 1], [4, 5, 6]),
        coda('Sede con uscita a turni', 'Le altre applicazioni lasciano alla raccolta misure un numero variabile di uscite.', 5, 1, [5, 5, 5, 5], [4, 1, 7, 7]),
        coda('Archivio in pausa', 'Nel primo turno la porta di uscita è ferma. Dal secondo riprende a servire la coda.', 6, 2, [5, 3, 2], [0, 5, 6]),
        coda('Invio di fine giornata', 'Arrivano in ordine un riepilogo, un picco di invii e gli ultimi dati della giornata.', 9, 0, [3, 14, 1], [6, 6, 6]),
        coda('Porta appena ampliata', 'La porta è stata resa più veloce mentre alcuni pacchetti aspettavano già.', 8, 8, [4, 4, 4], [7, 7, 7]),
        coda('Raccolta di fotografie', 'Le immagini arrivano in due raffiche con un turno quasi vuoto in mezzo.', 7, 2, [10, 1, 9, 0], [5, 5, 5, 5])
      ]},
      { title: 'Fibra fra due sedi', tone: 'link', exercises: [
        ottico('Tre spezzoni verso il laboratorio', 'Due LAN vengono unite con tre spezzoni da 2 km e due moduli ottici uguali alle estremità.', 6, 35, 2, 10, 2, 50, 900, 200, 8, 1, 1),
        ottico('Sede e magazzino', 'Il percorso è già posato. Il magazzino chiede 10 Gbit/s per gli archivi di immagini.', 5, 34, 1, 12, 4, 45, 800, 200, 7, 1, 10),
        ottico('Dopo un ripristino', 'Un cavo riparato due volte ha più giunti rispetto all’installazione iniziale.', 8, 37, 6, 15, 2, 55, 650, 200, 10, 1, 1),
        ottico('Polo artigiano', 'La tratta è lunga. Prima di acquistare i moduli controlla anche la portata dichiarata.', 11, 33, 2, 15, 2, 35, 1050, 200, 10, 10, 10),
        ottico('Due piani e una sede esterna', 'La fibra passa da due armadi di permutazione, perciò ci sono sei connessioni.', 3, 36, 1, 12, 6, 40, 750, 250, 5, 10, 10),
        ottico('Anello del consorzio', 'La via tra le due LAN attraversa quattro spezzoni giuntati, senza apparati attivi intermedi.', 9, 40, 3, 20, 2, 60, 780, 200, 12, 10, 10),
        ottico('Raccordo con riserva al limite', 'Il collaudo accetta un margine uguale alla riserva minima dichiarata.', 4, 35, 2, 10, 2, 50, 460, 200, 6, 1, 1),
        ottico('Collegamento al centro dati', 'L’allestimento richiede 10 Gbit/s, con due connessioni agli estremi e due intermedie.', 7, 34, 2, 15, 4, 55, 920, 300, 10, 10, 10),
        ottico('Sede temporanea oltre il crinale', 'Il budget della coppia disponibile è ridotto. La riserva serve per interventi futuri.', 6, 40, 4, 20, 4, 60, 500, 100, 8, 1, 1),
        ottico('Aggiornamento della linea ottica', 'La stessa fibra rimane in opera. Valuta la nuova coppia alla velocità richiesta.', 6, 35, 2, 10, 2, 50, 1000, 200, 10, 10, 10)
      ]},
      { title: 'Messaggi, bit utili e trama', tone: 'space', exercises: [
        trama('Umidità e temperatura della serra', 'Il centro legge temperatura in decimi e umidità percentuale. Le due misure hanno lo stesso formato.', [id(), ora(), misure(2, 2)], 48),
        trama('Campione dal frutteto', 'Quattro sensori vicini riportano ciascuno un valore codificato in un byte.', [id(), ora(), misure(4, 1)], 48),
        trama('Registro del bacino', 'Il dispositivo invia livello e portata con un istante su quattro byte.', [id(2), ora(4), misure(2, 2)], 56),
        trama('Stazione meteo di collina', 'La stazione invia tre misure a precisione uniforme e una parola di stato.', [id(), ora(4), misure(3, 2), ['Stato apparato', 1, 1]], 48),
        trama('Allarme di irrigazione', 'Ogni notifica contiene una misura rilevata, una soglia e il codice dell’allarme.', [id(), ora(), ['Misura e soglia', 2, 2], ['Codice allarme', 1, 1]], 40),
        trama('Rilievo della galleria', 'La lettura aggrega sei punti, identificati dalla posizione concordata nel messaggio.', [id(2), ora(), misure(6, 2)], 48),
        trama('Posizione della squadra', 'La posizione viene inviata con due coordinate da quattro byte ciascuna e un breve indicatore di qualità.', [id(), ora(4), ['Coordinate', 2, 4], ['Qualità', 1, 1]], 64),
        trama('Stato del ponte', 'Il formato raggruppa stato, livello ricevuto, temperatura e tensione.', [id(2), ora(4), ['Stato', 1, 1], misure(3, 2)], 56),
        trama('Aggiornamento del pontile', 'Il messaggio comprende un rapporto di 21 byte. Gli altri campi occupano 88 bit nel modello della traccia AIS.', [['Rapporto', 1, 21]], 88),
        trama('Riepilogo del distributore', 'A ogni ciclo vengono inviati identificativo, istante e cinque contatori a due byte.', [id(2), ora(4), ['Contatori', 5, 2]], 64)
      ]},
      { title: 'Piano IPv4 della LAN', tone: 'time', exercises: [
        lan('Rete dei concentratori', 'Il consorzio conta 13 concentratori, la porta del router e la gestione dello switch.', ip + '10.', 0, 13, 2, 4),
        lan('Secondo campo in crescita', 'Sedici concentratori devono restare sulla stessa LAN della porta del router e dello switch gestito.', ip + '20.', 0, 16, 2, 6),
        lan('Deposito con telecamere', 'Il blocco disponibile inizia a .64. Oltre alle telecamere sono presenti router e registratore.', ip + '24.', 64, 18, 2, 8),
        lan('Serra pilota', 'Nella prima installazione sono previsti pochi concentratori ma il progettista vuole quattro posti liberi.', ip + '30.', 32, 7, 2, 4),
        lan('Magazzino con palmari', 'I palmari e tre apparati di rete vanno nella stessa LAN a partire da .128.', ip + '34.', 128, 40, 3, 12),
        lan('Rete locale per i controlli', 'Cinque strumenti IP condividono la rete con un’interfaccia del router.', ip + '40.', 16, 5, 1, 2),
        lan('Monitoraggio di una vasca', 'Tre centraline, una porta del router e uno switch gestito occupano il blocco che inizia a .80.', ip + '45.', 80, 3, 2, 1),
        lan('Estensione del campo nord', 'La LAN parte da .192 e deve accogliere sia i concentratori già installati sia la crescita prevista.', ip + '50.', 192, 26, 2, 10),
        lan('Sede con postazioni tecniche', 'Postazioni e router sono già presenti. Va prenotato spazio per un secondo gruppo di tecnici.', ip + '55.', 64, 27, 1, 2),
        lan('Rete delle barriere', 'Il piazzale ha barriere automatizzate, router e gestione. Il blocco proposto comincia a .224.', ip + '60.', 224, 8, 2, 4)
      ]}
    ]
  };
})();
