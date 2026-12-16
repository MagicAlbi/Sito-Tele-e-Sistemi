(() => {
  const format = (number) => number.toLocaleString('it-IT', { useGrouping: false });
  const fixed = (number, decimals = 2) => number.toFixed(decimals).replace('.', ',').replace(/^-/, '−');
  const percentHint = 'Verifica se hai usato la velocità nominale senza applicare la percentuale.';
  const conversionHint = 'Verifica la conversione da megabyte a megabit. Ogni byte contiene 8 bit.';
  const speedLaw = 'Rᵤ = Rₙ × η';
  const timeLaw = 't = D ÷ Rᵤ';
  const lossLaw = 'Lₛ = 20 log₁₀(d) + 20 log₁₀(f) − 27,55';
  const powerLaw = 'Pᵣₓ = Pₜₓ + Gₜₓ + Gᵣₓ − Lₛ − L꜀ − Lₒ';
  const marginLaw = 'Δ = Pᵣₓ − S';

  function transfer(title, context, nominal, percent, size, exactSize = false) {
    const effective = nominal * percent / 100;
    const megabits = size * 8;
    const time = megabits / effective;
    const answers = [
      { label: 'Velocità utile', unit: 'Mbps', value: effective, decimals: 2, tolerance: 0.03,
        errors: [{ value: nominal, hint: percentHint }] },
      { label: 'Tempo di trasferimento', unit: 's', value: time, decimals: 2, tolerance: 0.03, errors: [
        { value: size / effective, hint: conversionHint },
        { value: megabits / nominal, hint: percentHint }
      ] }
    ];
    if (exactSize) {
      answers.unshift({ label: 'Dimensione esatta del file', unit: 'Mbit', value: megabits, decimals: 0,
        errors: [{ value: size, hint: conversionHint }] });
    }
    return {
      title,
      context,
      task: (exactSize ? 'Converti la dimensione del file in Mbit e riporta il valore intero esatto. ' : '') +
        'Calcola la velocità utile e il tempo di trasferimento, assumendo una velocità utile costante.',
      facts: [
        ['Velocità nominale', `${nominal} Mbps`],
        ['Quota utile', `${percent}%`],
        ['Dimensione del file', `${size} MB`]
      ],
      answers,
      steps: [
        {
          title: 'Converti la percentuale e il file',
          text: 'Scrivi la percentuale come frazione di 1 e porta la dimensione del file da megabyte a megabit.',
          equations: [`η = ${percent} ÷ 100 = ${format(percent / 100)}`, `D = ${size} MB × 8 Mbit/MB = ${megabits} Mbit`]
        },
        {
          title: 'Trova la velocità utile',
          text: 'Moltiplica la velocità nominale per la quota che trasporta i dati utili.',
          equations: [`${speedLaw} = ${nominal} Mbps × ${format(percent / 100)} = ${format(effective)} Mbps`]
        },
        {
          title: 'Calcola il tempo di trasferimento',
          text: 'Dividi i megabit del file per i megabit effettivamente trasferiti ogni secondo.',
          equations: [`${timeLaw} = ${megabits} Mbit ÷ ${format(effective)} Mbps ≈ ${fixed(time)} s`]
        }
      ]
    };
  }

  function freeSpace(title, context, distance, frequency) {
    const mhz = frequency * 1000;
    const distanceTerm = 20 * Math.log10(distance);
    const frequencyTerm = 20 * Math.log10(mhz);
    const loss = distanceTerm + frequencyTerm - 27.55;
    return {
      title,
      context,
      task: 'Calcola la perdita di propagazione in spazio libero.',
      facts: [['Distanza tra le antenne', `${distance} m`], ['Frequenza', `${format(frequency)} GHz`]],
      answers: [{
        label: 'Perdita in spazio libero', unit: 'dB', value: loss, decimals: 2, tolerance: 0.03,
        errors: [{ value: loss - 60, hint: 'Verifica se hai convertito la frequenza da GHz a MHz prima di sostituirla.' }]
      }],
      steps: [
        {
          title: 'Porta la frequenza in megahertz',
          text: 'La formula richiede la distanza in metri e la frequenza in megahertz. La distanza è già in metri.',
          equations: [`f = ${format(frequency)} GHz × 1000 MHz/GHz = ${mhz} MHz`]
        },
        {
          title: 'Sostituisci distanza e frequenza',
          text: 'Usa il modello in spazio libero per il solo percorso diretto tra le antenne.',
          equations: [lossLaw, `Lₛ = 20 log₁₀(${distance}) + 20 log₁₀(${mhz}) − 27,55`]
        },
        {
          title: 'Combina i due termini',
          text: 'Somma i contributi della distanza e della frequenza, poi sottrai la costante. Conserva le cifre della calcolatrice fino al risultato finale.',
          equations: [`Lₛ ≈ ${fixed(distanceTerm, 4)} + ${fixed(frequencyTerm, 4)} − 27,55 ≈ ${fixed(loss)} dB`]
        }
      ]
    };
  }

  function linkBudget(title, context, tx, txGain, rxGain, spaceLoss, obstacleLoss, threshold) {
    const gains = tx + txGain + rxGain;
    const losses = spaceLoss + obstacleLoss;
    const received = gains - losses;
    const margin = received - threshold;
    return {
      title,
      context,
      task: 'Calcola la potenza ricevuta e il margine rispetto alla soglia. Usa un margine negativo se il segnale è sotto soglia.',
      facts: [
        ['Potenza trasmessa', `${tx} dBm`],
        ['Guadagni delle antenne in trasmissione (TX) e ricezione (RX)', `${txGain} e ${rxGain} dBi`],
        ['Perdita in spazio libero', `${spaceLoss} dB`],
        ['Perdita dei cavi (antenne integrate)', '0 dB'],
        ['Perdita per ostacoli', `${obstacleLoss} dB`],
        ['Soglia richiesta', `${fixed(threshold, 0)} dBm`]
      ],
      answers: [
        { label: 'Potenza ricevuta', unit: 'dBm', value: received, decimals: 2, tolerance: 0.03, signed: true, errors: [
          { value: received + obstacleLoss, hint: 'Verifica se hai sottratto anche la perdita dovuta agli ostacoli.' }
        ] },
        { label: 'Margine rispetto alla soglia', unit: 'dB', value: margin, decimals: 2, tolerance: 0.03, signed: true, errors: [
          { value: -margin, hint: 'Verifica l’ordine della sottrazione. Parti dalla potenza ricevuta e sottrai la soglia.' }
        ] }
      ],
      steps: [
        {
          title: 'Raggruppa guadagni e perdite',
          text: 'Aggiungi alla potenza trasmessa i guadagni delle due antenne. Somma le perdite in spazio libero e per gli ostacoli. Le antenne integrate danno 0 dB di perdita nei cavi.',
          equations: [`${tx} + ${txGain} + ${rxGain} = ${gains} dBm`, `${spaceLoss} + 0 + ${obstacleLoss} = ${losses} dB`]
        },
        {
          title: 'Ricava la potenza ricevuta',
          text: 'Sottrai la perdita totale dalla potenza con i guadagni già inclusi.',
          equations: [powerLaw, `Pᵣₓ = (${gains} − ${losses}) dBm = ${fixed(received, 0)} dBm`]
        },
        {
          title: 'Confronta con la soglia',
          text: 'Sottrai la soglia dalla potenza ricevuta, mantenendo il segno di entrambi i valori.',
          equations: [`${marginLaw} = [${fixed(received, 0)} − (${fixed(threshold, 0)})] dB = ${fixed(margin, 0)} dB`]
        }
      ],
      conclusion: margin === 0 ? 'Il segnale arriva esattamente alla soglia.' :
        margin > 0 ? 'Il segnale supera la soglia.' : 'Il segnale è sotto soglia.'
    };
  }

  const speedLesson = '../../modulo1/lezione-1-2.html#slide-2';
  const radioLesson = 'lezione-1-6.html#slide-1';

  function outdoorLink(title, context, { tx, txGain, rxGain, txCable, rxCable, space, obstacle, threshold }) {
    const cable = txCable + rxCable;
    const received = tx + txGain + rxGain - space - cable;
    const margin = received - obstacle - threshold;
    return {
      title,
      context,
      task: 'Calcola la potenza ricevuta senza ostacoli e il margine dopo la perdita aggiuntiva.',
      facts: [
        ['Potenza trasmessa', `${tx} dBm`],
        ['Guadagni delle antenne', `${txGain} dBi in trasmissione e ${rxGain} dBi in ricezione`],
        ['Perdita dei cavi', `${txCable} dB in trasmissione e ${rxCable} dB in ricezione`],
        ['Perdita in spazio libero', `${space} dB`], ['Perdita aggiuntiva', `${obstacle} dB`],
        ['Soglia', `${fixed(threshold, 0)} dBm`]
      ],
      answers: [
        { label: 'Potenza ricevuta senza ostacoli', unit: 'dBm', value: received, decimals: 2, tolerance: 0.03, signed: true,
          errors: [{ value: received + cable, hint: 'Sottrai anche le perdite dei due cavi.' }] },
        { label: 'Margine dopo la perdita aggiuntiva', unit: 'dB', value: margin, decimals: 2, tolerance: 0.03, signed: true,
          errors: [{ value: received - threshold, hint: 'Sottrai la perdita aggiuntiva prima di confrontare con la soglia.' }] }
      ],
      steps: [
        { title: 'Calcola la potenza ricevuta', text: 'Somma i guadagni e sottrai la perdita in spazio libero e nei cavi.',
          equations: [`Pᵣₓ = ${tx} + ${txGain} + ${rxGain} − ${space} − (${txCable} + ${rxCable}) = ${fixed(received, 0)} dBm`] },
        { title: 'Verifica il margine con l’ostacolo', text: 'Sottrai la perdita aggiuntiva, poi la soglia.',
          equations: [`${fixed(received, 0)} − ${obstacle} − (${fixed(threshold, 0)}) = ${fixed(margin, 0)} dB`] }
      ],
      conclusion: margin === 0 ? 'Il segnale stimato arriva esattamente alla soglia.' :
        margin > 0 ? 'Il segnale stimato resta sopra soglia.' : 'Il segnale stimato scende sotto soglia.'
    };
  }

  window.numericalExercises = {
    reference: [
      {
        title: 'Velocità utile', tone: 'speed', lesson: speedLesson, lessonLabel: 'Lezione 1.2',
        equations: [speedLaw],
        symbols: 'Rₙ è la velocità nominale, Rᵤ quella utile (entrambe in Mbps) e η la quota utile espressa come numero decimale.',
        use: 'Usala quando conosci la percentuale di velocità disponibile per i dati.'
      },
      {
        title: 'Tempo di trasferimento', tone: 'time', lesson: speedLesson, lessonLabel: 'Lezione 1.2',
        equations: [timeLaw, '1 MB = 8 Mbit'],
        symbols: 'D è la dimensione del file in Mbit, Rᵤ la velocità utile in Mbps e t il tempo in secondi.',
        use: 'Usala quando puoi considerare costante la velocità utile.'
      },
      {
        title: 'Perdita in spazio libero', tone: 'space', lesson: radioLesson, lessonLabel: 'Lezione 1.6',
        equations: [lossLaw],
        symbols: 'Lₛ è la perdita in dB, d la distanza in metri e f la frequenza in MHz. Per passare da GHz a MHz moltiplica per 1000.',
        use: 'Stima l’attenuazione del percorso diretto tra antenne a vista. Calcola a parte l’effetto degli ostacoli.'
      },
      {
        title: 'Bilancio di collegamento', tone: 'link', lesson: radioLesson, lessonLabel: 'Lezione 1.6',
        equations: [powerLaw, marginLaw],
        symbols: 'Pₜₓ e Pᵣₓ sono le potenze trasmessa e ricevuta in dBm. Gₜₓ e Gᵣₓ sono i guadagni in dBi. Lₛ è la perdita in spazio libero, L꜀ la somma delle perdite nei cavi d’antenna e Lₒ la perdita dovuta agli ostacoli. Le perdite sono in dB.',
        use: 'Un’antenna integrata è incorporata nell’apparato radio, come quella di un portatile. A quel capo la perdita del cavo d’antenna vale 0 dB. Con antenne integrate a entrambi i capi, L꜀ = 0 dB. Confronta la potenza ricevuta con la soglia S in dBm. Il margine Δ è in dB. La soglia è raggiunta per Δ ≥ 0.'
      }
    ],
    types: [
      {
        title: 'Collegamento radio all’aperto · cavi e ostacoli', tone: 'link',
        exercises: [
          outdoorLink('Depositi oltre il piazzale', 'I due depositi sono a vista. Un furgone alto può entrare nel percorso durante il carico.',
            { tx: 18, txGain: 10, rxGain: 10, txCable: 2, rxCable: 1, space: 105, obstacle: 10, threshold: -78 }),
          outdoorLink('Due laboratori in cortile', 'Un collegamento attraversa il cortile fra due laboratori. Considera la perdita dovuta ai rami di un albero.',
            { tx: 18, txGain: 10, rxGain: 10, txCable: 2, rxCable: 1, space: 108, obstacle: 5, threshold: -82 }),
          outdoorLink('Dalla serra al locale tecnico', 'La radio della serra usa il cavo più lungo. Le chiome degli alberi attenuano il segnale in estate.',
            { tx: 16, txGain: 12, rxGain: 9, txCable: 3, rxCable: 1, space: 100, obstacle: 6, threshold: -76 }),
          outdoorLink('Cantiere con recinzione mobile', 'Il ponte radio serve un ufficio di cantiere. La recinzione metallica può finire davanti a un’antenna.',
            { tx: 17, txGain: 13, rxGain: 11, txCable: 1, rxCable: 2, space: 102, obstacle: 9, threshold: -73 }),
          outdoorLink('Portineria e cancello', 'La radio in ricezione è integrata nell’antenna del cancello. Quando il cancello scorre, una lamiera può schermare il percorso.',
            { tx: 14, txGain: 11, rxGain: 8, txCable: 2, rxCable: 0, space: 99, obstacle: 12, threshold: -75 }),
          outdoorLink('Magazzino e pesa', 'Il collegamento porta i dati della pesa al magazzino. Un autocarro in sosta aggiunge una perdita sul percorso.',
            { tx: 15, txGain: 12, rxGain: 12, txCable: 1, rxCable: 1, space: 103, obstacle: 8, threshold: -72 }),
          outdoorLink('Palestra e tribuna', 'Sulla tribuna è montata l’antenna con maggiore guadagno. Una struttura temporanea riduce il segnale durante le gare.',
            { tx: 19, txGain: 9, rxGain: 14, txCable: 2, rxCable: 3, space: 104, obstacle: 7, threshold: -80 }),
          outdoorLink('Ricovero attrezzi agricoli', 'Le antenne sono collegate alle radio con cavi di lunghezze diverse. La vegetazione lungo il percorso cresce in primavera.',
            { tx: 16, txGain: 13, rxGain: 12, txCable: 2, rxCable: 4, space: 106, obstacle: 5, threshold: -79 }),
          outdoorLink('Officina e deposito ricambi', 'Le due antenne sporgono dalle facciate. Un telo rinforzato nella zona di carico introduce una perdita aggiuntiva.',
            { tx: 18, txGain: 8, rxGain: 14, txCable: 1, rxCable: 2, space: 101, obstacle: 11, threshold: -73 }),
          outdoorLink('Vivaio e punto di raccolta', 'I dati dei sensori arrivano al punto di raccolta. Dopo la pioggia, la vegetazione bagnata attenua maggiormente il segnale.',
            { tx: 15, txGain: 14, rxGain: 10, txCable: 4, rxCable: 1, space: 107, obstacle: 4, threshold: -83 })
        ]
      },
      {
        title: 'Velocità utile e tempo di trasferimento', tone: 'speed',
        exercises: [
          transfer('Video in biblioteca', 'Una postazione scarica un video didattico dalla rete locale.', 300, 55, 420),
          transfer('Cartografia sul portatile', 'Un portatile riceve un archivio di mappe dal server locale.', 144, 50, 270),
          transfer('Aggiornamento di una postazione', 'Una postazione scarica un aggiornamento dal server del laboratorio.', 240, 60, 520),
          transfer('Filmato della palestra', 'Un tablet carica il filmato di una gara. L’interfaccia mostra i megabyte, mentre il registro richiede anche il numero di megabit.', 96, 65, 185, true),
          transfer('Tavole dell’officina', 'L’addetto scarica le tavole per la manutenzione mentre la rete è condivisa con le altre postazioni.', 180, 45, 72),
          transfer('Copia delle fotografie', 'Il portatile invia al server un archivio di fotografie. Per confrontarlo con il registro di rete serve anche la dimensione in megabit.', 433, 58, 640, true),
          transfer('Sorgenti per il laboratorio', 'Una postazione scarica un progetto prima della lezione. Si usa la quota utile misurata al banco.', 72, 75, 96),
          transfer('Mappe per il sopralluogo', 'Un portatile scarica le mappe da usare senza connessione. La quota utile lascia spazio al traffico degli altri dispositivi.', 120, 62, 315),
          transfer('Registrazione del concerto', 'La registrazione è sul server locale. Il programma di controllo richiede di annotare la dimensione del file in megabit.', 390, 68, 875, true),
          transfer('Progetto della stampante 3D', 'Una postazione invia alla stampante il progetto da produrre. La quota utile è stata misurata durante un trasferimento di prova.', 54, 70, 38)
        ]
      },
      {
        title: 'Perdita in spazio libero', tone: 'space',
        exercises: [
          freeSpace('Piazzale di un deposito', 'Una postazione mobile ha il punto di accesso in vista.', 12, 2.4),
          freeSpace('Cortile con punto di accesso', 'Un tecnico prova il collegamento in un cortile aperto.', 21, 5),
          freeSpace('Prova in palestra', 'Due apparati di collaudo comunicano ai lati di una palestra vuota, con visibilità diretta.', 26, 6),
          freeSpace('Collaudo sui tetti', 'Le antenne su due tetti si vedono direttamente. Isola la perdita del percorso prima di considerare i cavi.', 135, 5.5),
          freeSpace('Prova sulla pista', 'Due apparati sono alle estremità di un tratto rettilineo di prova. Usa la distanza fra le antenne come lunghezza del percorso diretto.', 65, 2.45),
          freeSpace('Ponte sul vivaio', 'I due apparati sono sopra le serre e a vista. Stima l’attenuazione del solo percorso diretto alla frequenza indicata.', 210, 5.8),
          freeSpace('Passerella coperta', 'Le antenne sono alle estremità di una passerella, con percorso libero. Il modello considera soltanto il percorso diretto.', 47, 5.2),
          freeSpace('Banchi sotto la tettoia', 'Durante una prova senza ostacoli, i dispositivi sono ai due lati della tettoia. Calcola la perdita alla frequenza del canale.', 19, 6.25),
          freeSpace('Cortile del magazzino', 'Il tecnico avvicina il ricevitore lasciando invariata la frequenza. Calcola la perdita per la nuova distanza indicata.', 32, 2.4),
          freeSpace('Area di sosta', 'Il collegamento viene misurato quando il piazzale è vuoto. Stima la perdita nel percorso in vista prima dell’arrivo dei veicoli.', 88, 6.4)
        ]
      },
      {
        title: 'Bilancio di collegamento e margine', tone: 'link',
        exercises: [
          linkBudget('Attraverso il corridoio', 'Un portatile si collega a un punto di accesso oltre una parete.', 18, 3, 1, 70, 8, -67),
          linkBudget('Archivio dietro due pareti', 'Un terminale in archivio deve raggiungere il punto di accesso nel vano adiacente.', 17, 2, 1, 74, 19, -67),
          linkBudget('Lettore nel magazzino', 'Un lettore portatile comunica con un punto di accesso attraverso una scaffalatura.', 15, 4, 2, 69, 12, -60),
          linkBudget('Sala prove insonorizzata', 'Un tablet deve ricevere l’audio dal corridoio. La porta schermata introduce la perdita aggiuntiva indicata.', 17, 4, 1, 72, 18, -68),
          linkBudget('Ingresso con vetrata', 'Il lettore dei badge riceve dal punto di accesso attraverso una vetrata. Confronta il livello con la soglia del lettore.', 16, 5, 2, 66, 4, -61),
          linkBudget('Deposito con scaffali vuoti', 'Il ricevitore è a vista nel corridoio del deposito. In questa misura la perdita aggiuntiva dovuta agli ostacoli è zero.', 14, 4, 3, 73, 0, -60),
          linkBudget('Postazione dietro la parete tecnica', 'La parete tecnica rimane sul percorso. Usa la soglia richiesta dall’applicazione della postazione.', 19, 4, 2, 71, 13, -65),
          linkBudget('Aula accanto all’atrio', 'L’antenna del punto di accesso ha guadagno maggiore di quella del portatile. Il segnale attraversa una porta chiusa.', 17, 6, 1, 70, 5, -58),
          linkBudget('Dispositivo sotto il soppalco', 'La soletta introduce una perdita misurata. Verifica il margine alla soglia del piccolo ricevitore.', 13, 3, 0, 60, 16, -58),
          linkBudget('Chiosco informativo', 'Il punto di accesso è nell’atrio e il chiosco dietro una parete divisoria. Il costruttore indica la soglia minima per il servizio.', 16, 5, 1, 68, 9, -64)
        ]
      }
    ]
  };
})();
