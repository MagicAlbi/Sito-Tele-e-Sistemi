# Esame di Stato · Telecomunicazioni 2025

Questa mappa interna guida lo sviluppo dei moduli. Le tre tracce del 2025 sono il riferimento fondamentale. A fine corso gli alunni devono saper svolgere tutti i punti obbligatori e motivare almeno due risposte della seconda parte per ciascuna prova. Il percorso copre anche gli argomenti degli altri quesiti a scelta. Nelle simulazioni si usa il manuale tecnico e si dichiara da dove vengono dati, formule e ipotesi. Allenare anche le risposte sintetiche entro il limite di 20 righe indicato nelle tracce, esclusi schemi, grafici e tabelle.

I tre [PDF delle prove e il controllo della copertura attuale](tracce/README.md) sono nella cartella `tracce/` di questa bozza. La cartella originaria `Materiali/` conserva le programmazioni di Telecomunicazioni, Sistemi e Reti e TPSIT. Gli abbinamenti alle altre discipline si basano su argomenti in programma. Lo svolgimento effettivo in classe è da verificare con il docente.

## Prime parti obbligatorie

| Traccia e punto | Cosa esercitare in Telecomunicazioni | Dove riprendere |
| --- | --- | --- |
| Ordinaria A · Portata AIS | Convertire le potenze, stimare la portata dalla soglia del ricevitore e confrontarla con l’orizzonte radio determinato dalle altezze. Dichiarare perdite, guadagni e ipotesi sulla propagazione. | 1.6 come base, 3.6 e ripasso antenne per il caso marittimo. |
| Ordinaria B · Frequenza degli aggiornamenti | Leggere la tabella degli intervalli, ricavare lo spostamento fra due messaggi dalla velocità e motivare il dettaglio scelto per una regata. Se serve, proporre un sistema alternativo e giustificarne copertura, frequenza di invio e capacità. | 3.6 e laboratorio del Modulo 3. TPSIT 5A per i principi dell’acquisizione periodica, con posizione e orario. |
| Ordinaria C · Saturazione AIS | Distinguere bit utili, bit totali e intervalli di trasmissione. Stimare quanti intervalli servono per barca e per canale, poi confrontare domanda e capacità a regime e con invii più frequenti. Dichiarare numero di barche, frequenza degli invii e ipotesi sui canali. | 2.2 e 2.4 come richiami su condivisione e trama, Modulo 3 per il calcolo con TDMA, cioè accesso a turni. Sistemi e Reti 4A tratta già TDMA. |
| Ordinaria D · Dati in sede e da remoto | Disegnare il percorso dal ricevitore AIS alla visualizzazione locale e remota. Come possibile soluzione, un server del circolo raccoglie i dati e i soci consultano una mappa via HTTPS. Motivare aggiornamento e accessi. | Simulazione di aprile. Richiamare Sistemi e Reti 5A, macroargomento 1 per client/server e 2 per HTTP. La regata è il caso d’esame. |
| Suppletiva A · Rete agricola | Disegnare sensori, centraline, concentratori e sede. Motivare la scelta tra Wi-Fi, ZigBee, LoRa e NB-IoT con copertura, alimentazione, quantità di dati e disponibilità della rete. | Modulo 4 dopo 4.4, con richiamo a 1.1 e 1.6. TPSIT 4A per scelta e acquisizione dei sensori, TPSIT 5A per reti di sensori, Wi-Fi e ZigBee. LoRa e NB-IoT restano un confronto applicativo di Telecomunicazioni. |
| Suppletiva B · Formato dei pacchetti | Definire identificativo, data e ora, misure, unità, precisione e regole di lettura. Stimare la lunghezza del messaggio distinguendo dati utili e campi aggiuntivi. | 2.4 per trama e controllo degli errori, laboratorio del Modulo 2 per il caso completo. Coordinare con TPSIT 5A la costruzione e lettura del messaggio a partire dalle misure. |
| Suppletiva C · Ponte radio a 5 GHz | Scegliere diametro, guadagno e posizione delle antenne. Verificare perdite in spazio libero e nei cavi, ostacoli e prima zona di Fresnel. Calcolare potenza ricevuta e margine rispetto alla sensibilità dichiarando le ipotesi. | 1.6 come base, 3.6 e laboratorio del Modulo 3 per il dimensionamento completo. |
| Suppletiva D · Piano IP | Partire da almeno 13 concentratori e includere gli altri apparati IP. Motivare reti, prefissi, indirizzi dei router e spazio di crescita. | 2.5 e laboratorio del Modulo 2. Sistemi e Reti 4A per sottoreti e piano di indirizzamento completo. |
| Straordinaria A · Schema della stazione DAB | Disegnare multiplexer, ponte radio Ethernet, trasmettitore, divisore e pannelli. Distinguere il collegamento che consegna il flusso al trasmettitore dalla diffusione verso gli ascoltatori. | 5.4, con richiami a 2.1 e 3.6. |
| Straordinaria B · Perdite e potenza per pannello | Seguire ogni ramo e distinguere divisione della potenza, perdita aggiuntiva del divisore, perdita del cavo e guadagno del pannello. Distinguere potenza all’ingresso dell’antenna e potenza irradiata equivalente, dichiarando il riferimento del guadagno. | 5.4 per l’esercizio completo, con richiami a 1.6 e antenne di quarta. |
| Straordinaria C · Ponte radio a 17,1 GHz | Confrontare le due larghezze di canale con il flusso richiesto e l’eventuale crescita. Usare per ciascuna scelta i suoi dati di potenza e sensibilità. Scegliere le antenne e verificare margine e ostacoli. | 3.6 per il metodo, 5.4 per applicarlo alla stazione DAB. |
| Straordinaria D · Monitoraggio IP | Disegnare la rete di gestione, indicare apparati, accesso remoto, protocolli e controlli. Distinguere il traffico audio da quello di monitoraggio. | Telecomunicazioni 5.4 per la stazione DAB e la sua applicazione. Richiamo a Sistemi e Reti 5A, macroargomento 3, per il monitoraggio con SNMP e i ruoli di gestore e agente. |

## Seconda parte a scelta

La colonna «Preparazione» propone da quali quesiti partire per avere almeno due risposte praticabili in ogni sessione. Le estensioni specialistiche si affrontano dopo l’allenamento sulle parti obbligatorie.

| Traccia e quesito | Cosa preparare e dove | Preparazione |
| --- | --- | --- |
| Ordinaria 1 · Routing | Nella 2.5 confrontare distance vector e link state usando la stessa rete e un cambio di collegamento. Richiamare topologia e tabelle con Sistemi e Reti 4A. | Tra i primi da preparare. |
| Ordinaria 2 · ISO/OSI e TCP/IP | Nella 2.1 richiamare i livelli facendo seguire un dato dal sensore alla rete. Sistemi e Reti 4A guida il confronto completo fra i modelli. | Tra i primi da preparare. |
| Ordinaria 3 · Campionamento per radio software | Nella 3.1 distinguere campionamento diretto della banda FM, conversione a una frequenza più bassa e campionamento passa-banda con verifica della sovrapposizione delle repliche. | Principio di campionamento nel percorso comune. Scelte avanzate da approfondire in preparazione all’esame. |
| Ordinaria 4 · Zona di Fresnel | Nella 3.6 e nel ripasso antenne spiegare perché vedere l’altra antenna può essere insufficiente e usare un profilo con ostacolo per motivare l’altezza scelta. | Tra i primi da preparare. Serve anche nelle parti obbligatorie. |
| Suppletiva 1 · Adattamento della Yagi | Nel ripasso antenne collocare l’adattamento d’impedenza alle linee. Posizione e lunghezza dello stub, uno spezzone di linea usato per adattare l’antenna, richiedono una guida alla consultazione del manuale e un esercizio dedicato. | Estensione specialistica. |
| Suppletiva 2 · QAM, banda e rapporto segnale/rumore | Nelle 3.3–3.5 collegare numero di stati, bit per simbolo, simboli al secondo e banda, dichiarando le ipotesi sul filtraggio. Per il rapporto segnale/rumore alla probabilità d’errore richiesta, usare curve o formule del manuale e dichiararne il modello. | Calcoli di base nel percorso comune. Probabilità d’errore come estensione. |
| Suppletiva 3 · Fading | Nella 1.5 collegare riflessioni e variazioni del segnale ricevuto. Nella 3.6 esercitare cause e rimedi, fra cui margine, scelta della posizione e uso di più antenne. | Tra i primi da preparare. |
| Suppletiva 4 · DAB e FM | Usare il recupero AM/FM come base. Nella 5.4 confrontare diffusione analogica e digitale, programmi raggruppati, ricezione e differenze operative. | Tra i primi da preparare. |
| Straordinaria 1 · Esposizione ai campi | Nel ripasso antenne spiegare quali dati del sistema radiante servono per stimare l’esposizione e come distinguere lavoratori e popolazione. Il metodo e i riferimenti applicabili sono da verificare prima di preparare un esercizio. | Estensione specialistica. |
| Straordinaria 2 · Fibra fra due LAN | Nella 2.3 esercitare la scelta di fibra e apparati, il bilancio ottico su tre tratte e la verifica della capacità. Coordinare con Sistemi e Reti 4A, dove è già previsto il bilancio di potenza in fibra. | Tra i primi da preparare. |
| Straordinaria 3 · Telelettura idrica | Nel Modulo 4 estendere il caso agricolo a contatori con un messaggio breve. Progettare rete e frequenza di invio, separando i dati del contatore dai campi aggiunti. TPSIT 4A–5A per acquisizione e rete di dispositivi. | Tra i primi da preparare. |
| Straordinaria 4 · Campionamento e multiplazione | Nella 3.1 e nel laboratorio del Modulo 3 organizzare in una trama i campioni analogici e il flusso numerico. Calcolare la velocità dichiarando il ritmo del quarto canale, che la traccia non indica esplicitamente, e gli eventuali bit di servizio. | Tra i primi da preparare. |

## Verifica dei moduli 1 e 2

Gli approfondimenti assegnati ai Moduli 1 e 2 sono già nei file del sito. La [scheda di lavoro](LAVORO.md#bozze-dei-moduli-1-e-2) registra i controlli.

| Materiale integrato | Approfondimento coperto |
| --- | --- |
| [1.5 · Strato fisico e antenne](../../modulo1/lezione-1-5.html#fading) | Riflessioni, fading e rimedi. |
| [1.6 · Copertura e sicurezza](../../modulo1/lezione-1-6.html#ponte-aperto) | Bilancio di un collegamento all’aperto con perdite dei cavi e margine rispetto alla soglia. |
| [2.3 · Accesso in rame e fibra](../../modulo2/lezione-2-3.html#bilancio-fibra) | Collegamento in fibra fra sedi con perdite, margine e capacità. |
| [2.4 · HDLC e PPP](../../modulo2/lezione-2-4.html#messaggio-sensori) | Campi e lunghezza di un messaggio di sensori. |
| [2.5 · Routing](../../modulo2/lezione-2-5.html#routing-dinamico) | Confronto fra distance vector e link state. |
| [Laboratorio WAN](../../modulo2/lab-routing.html#impianto-sensori) | Schema della rete, formato dei messaggi e piano IP per un impianto con 13 concentratori. |

## Da aggiungere nei moduli successivi e ad aprile

| Dove | Aggiunte da preparare | Riferimenti d’esame |
| --- | --- | --- |
| Recupero AM/FM | Collegare portante, modulazione e banda alla radio FM. Preparare il confronto con DAB da completare nella 5.4. | Suppletiva 4, Ordinaria 3. |
| 3.1 · Sistema digitale | Dal segnale analogico ai campioni e ai bit. Applicare il criterio di campionamento, trattare quantizzazione e velocità. Combinare canali numerici e campionati in una trama a turni con bit di servizio e ipotesi sul quarto canale. Introdurre l’esempio di radio via software e il caso di traslazione della banda. | Straordinaria 4, Ordinaria 3. |
| 3.3–3.5 · Canale e modulazioni | Collegare bit per simbolo, baud, banda, filtraggio e qualità. Esercitare le scelte 4/16/64-QAM e il confronto fra le opzioni del ponte QPSK. Il calcolo fine del rapporto segnale/rumore per una data probabilità d’errore resta un’estensione con il manuale. | Suppletiva 2, Straordinaria C. |
| 3.6 · Ponti radio | Sviluppare due progetti. Nel caso a 5 GHz scegliere guadagno, diametro e montaggio delle antenne, cavi e margine. A 17,1 GHz confrontare larghezze di canale, capacità utile, dati radio e crescita. In entrambi usare il profilo degli ostacoli e la prima zona di Fresnel. Nel caso marittimo confrontare portata da potenza e orizzonte dalle altezze. Riprendere cause e rimedi del fading. | Suppletiva C e 3, Straordinaria C, Ordinaria A e 4. |
| Laboratorio del Modulo 3 | Leggere gli intervalli di invio, stimare lo spostamento fra aggiornamenti e valutare una soluzione alternativa. Calcolare l’occupazione del canale AIS a partire da numero di barche, bit utili, bit totali, durata degli intervalli e frequenza di invio. Dichiarare ipotesi, anche sui canali in uso. Verificare il calcolo di una trama con sorgenti miste. | Ordinaria B–C, Straordinaria 4. |
| Modulo 4 dopo 4.4 | Confrontare Wi-Fi, ZigBee, LoRa e NB-IoT nel caso agricolo secondo portata, consumo, quantità di dati e copertura. Riutilizzare il laboratorio WAN per concentratori, messaggio e piano IP. Trasferire il ragionamento alla telelettura idrica. Coordinare con TPSIT sensori, misure e reti di dispositivi. | Suppletiva A–B–D, Straordinaria 3. |
| 5.4 · DAB in Telecomunicazioni | Ampliare il confronto FM/DAB, il raggruppamento delle emittenti e le reti a frequenza unica. Far disegnare la stazione completa dal multiplexer al ponte Ethernet e ai pannelli. Calcolare perdita dei cavi, divisione e perdita del divisore, potenza in ingresso al pannello e irradiata equivalente. Riutilizzare il ponte a 17,1 GHz della 3.6. Disegnare la rete IP di gestione con un richiamo al monitoraggio in Sistemi e Reti. | Suppletiva 4, Straordinaria A–D. |
| Ripasso antenne e simulazioni di aprile | Riprendere Fresnel, orizzonte, antenne e margine con profili realistici. Nell’ordinaria esercitare come mostrare i dati AIS ai soci in sede e da remoto. Fare tre simulazioni con tutti i punti obbligatori e due quesiti scelti per prova, usando manuale, schemi e ipotesi dichiarate. Dopo, proporre le eventuali estensioni su campionamento passa-banda, adattamento con stub, errore QAM ed esposizione ai campi. | Tutte le sessioni. |

Mentre sviluppa ciascun modulo, Codex integra gli argomenti della tabella nelle attività e registra qui i collegamenti ai materiali verificati. Per ogni aggiunta approvata riallinea lezioni, presentazioni, banca, esercizi e verifica. Prima delle simulazioni, controlla tutte e tre le tracce punto per punto e completa i materiali mancanti, comprese le estensioni dei quesiti a scelta.
