# Seconda prova 2025 · Telecomunicazioni ITTL

Tre PDF ministeriali con codice **A045**, indirizzo **ITTL**, articolazione e disciplina **Telecomunicazioni**. La prima parte è obbligatoria. Nella seconda parte si scelgono due quesiti e si risponde entro 20 righe per quesito, esclusi grafici, schemi e tabelle.

| Sessione | Copia nelle bozze | Fonte della copia |
| --- | --- | --- |
| Ordinaria | [PDF](A045_ORD25.pdf) | [PDF ministeriale riprodotto nell’archivio Zanella](https://simonezanella.it/wp-content/uploads/2020/10/A045_ORD25.pdf) |
| Suppletiva | [PDF](A045_SUP25.pdf) | [PDF ministeriale riprodotto nell’archivio Zanella](https://simonezanella.it/wp-content/uploads/2020/10/A045_SUP25.pdf) |
| Straordinaria | [PDF](A045_STR25.pdf) | [PDF ministeriale riprodotto nell’archivio Zanella](https://simonezanella.it/wp-content/uploads/2020/10/A045_STR25.pdf) |

## Controllo dei materiali

Ho confrontato i 24 punti delle tre tracce con le bozze 2.1–2.5, i materiali dei Moduli 1 e 2 e la [mappa di preparazione](../MAPPA.md). **Coperto** indica che è già disponibile una lezione o un’attività per affrontare il quesito. **Parziale** indica che si può partire da un’attività esistente ma manca l’applicazione completa. **Previsto** indica che l’argomento è assegnato a un modulo successivo o al ripasso.

**Risultato** · 6 coperti, 6 parziali e 12 previsti. La programmazione del corso assegna un posto a tutti e 24. I materiali attuali permettono già di esercitare direttamente piani IP, routing, confronto dei modelli di rete, formato dei messaggi, fading e collegamenti in fibra. Per completare le prime parti pesano soprattutto i ponti radio e il DAB. DTE e DCE non sono oggetto di un quesito specifico nelle tre tracce.

### Ordinaria · Regata e dati AIS

| Punto | Stato | Dove si lavora |
| --- | --- | --- |
| I A · Portata e altezza delle antenne | Parziale | [1.6](../../../modulo1/lezione-1-6.html#ponte-aperto) introduce il margine radio. In 3.6 resta da confrontare la portata ricavata dalla potenza con l’orizzonte determinato dalle altezze. |
| I B · Frequenza degli aggiornamenti | Previsto | In 3.6 e nel laboratorio del Modulo 3 si useranno gli intervalli AIS e la velocità delle imbarcazioni per valutare la distanza percorsa tra due aggiornamenti. |
| I C · Saturazione del canale | Parziale | Le bozze [2.2](../../modulo2-scaletta/anteprima-2-2.html) e [2.4](../../modulo2-scaletta/anteprima-2-4.html) trattano capacità e bit utili. Il [riscontro AIS](../../modulo2-scaletta/RISCONTRO-AIS.md) legge lo slot reale. Resta il calcolo completo con imbarcazioni, frequenze di invio e intervalli disponibili. |
| I D · Presentazione dei dati in sede e da remoto | Previsto | Simulazione d’esame con Sistemi e Reti. Occorre progettare il percorso dal ricevitore AIS alla mappa in sede e alla consultazione da remoto. |
| II 1 · Distance vector e link state | Coperto | La [2.5](../../modulo2-scaletta/anteprima-2-5.html#traccia-ordinaria-2025) confronta i due metodi sulla stessa rete prima e dopo un guasto. |
| II 2 · ISO/OSI e TCP/IP | Coperto | La [2.1](../../modulo2-scaletta/anteprima-2-1.html) confronta i livelli, segue un dato e propone una risposta guidata. |
| II 3 · Campionamento della banda FM per una radio software | Previsto | Modulo 3. Servirà confrontare le frequenze possibili e motivare le ipotesi sul modo in cui si acquisisce la banda. |
| II 4 · Zona di Fresnel | Previsto | In 3.6 e nel ripasso antenne occorre verificare la zona di Fresnel su un collegamento con ostacoli. |

### Suppletiva · Consorzio agricolo

| Punto | Stato | Dove si lavora |
| --- | --- | --- |
| I A · Schema della rete di raccolta | Parziale | Il [laboratorio WAN](../../../modulo2/lab-routing.html#impianto-sensori) fa disegnare sensori, concentratori, ponte e sede. La scelta motivata fra le tecnologie radio per i sensori è prevista nel Modulo 4. |
| I B · Struttura dei pacchetti | Coperto | La [2.4](../../modulo2-scaletta/anteprima-2-4.html) fa codificare le misure e contare i bit. Il [laboratorio WAN](../../../modulo2/lab-routing.html#impianto-sensori) completa il caso con identificativi, istante e formato del messaggio. |
| I C · Ponte radio a 5 GHz | Parziale | Il [bilancio radio della 1.6](../../../modulo1/lezione-1-6.html#ponte-aperto) è la base. In 3.6 restano la scelta di antenne e cavi, il profilo della tratta e il margine del caso da 20 km. |
| I D · Piano IP con almeno 13 concentratori | Coperto | La [2.5](../../modulo2-scaletta/anteprima-2-5.html#traccia-suppletiva-2025) e il [laboratorio WAN](../../../modulo2/lab-routing.html#impianto-sensori) esercitano le reti di campo, sede e transito. |
| II 1 · Adattamento di una Yagi | Previsto | Ripasso antenne. Serve un esercizio su posizione e lunghezza dello stub, uno spezzone di linea usato per l’adattamento. |
| II 2 · QAM, banda e rapporto segnale/rumore | Previsto | Modulo 3 per il calcolo della banda. Il rapporto segnale/rumore alla probabilità d’errore richiesta va esercitato con un modello o con le curve del manuale. |
| II 3 · Fading | Coperto | La [1.5](../../../modulo1/lezione-1-5.html#fading) spiega perché il segnale può indebolirsi e propone rimedi. La 3.6 riprenderà l’applicazione ai ponti radio. |
| II 4 · DAB e FM | Previsto | Recupero AM/FM e lezione 5.4 per un confronto tra i due sistemi. |

### Straordinaria · Impianto DAB

| Punto | Stato | Dove si lavora |
| --- | --- | --- |
| I A · Schema dell’impianto DAB | Previsto | In 5.4 serve uno schema che segua l’audio dal multiplexer al ponte, al trasmettitore e ai quattro pannelli. |
| I B · Perdite e potenza irradiata | Previsto | In 5.4 serve un calcolo per ogni direzione, con divisione della potenza, perdite aggiuntive, cavi e guadagno del pannello. |
| I C · Ponte radio a 17,1 GHz e crescita | Parziale | Il [bilancio radio della 1.6](../../../modulo1/lezione-1-6.html#ponte-aperto) dà il metodo. In 3.6 e 5.4 resta il confronto fra i due canali offerti dalla traccia e la verifica del margine. |
| I D · Rete IP di monitoraggio | Parziale | La [2.5](../../modulo2-scaletta/anteprima-2-5.html) dà la base per indirizzi e rotte. Restano lo schema di gestione dell’impianto e un protocollo di monitoraggio, da collegare a Sistemi e Reti. |
| II 1 · Esposizione ai campi | Previsto | Ripasso antenne. Il metodo per il caso di lavoratori e popolazione e i riferimenti applicabili sono da verificare. |
| II 2 · Fibra fra due LAN | Coperto | La [2.3](../../modulo2-scaletta/anteprima-2-3.html) esercita il caso di tre tratte da 2 km, bilancio ottico, scelta dei moduli e velocità supportata. |
| II 3 · Telelettura idrica | Previsto | Modulo 4. Si trasferirà il ragionamento della rete di sensori al caso dei contatori e del formato numerico richiesto. |
| II 4 · Campionamento e multiplazione | Previsto | Modulo 3 e laboratorio. Serve costruire la trama con i tre segnali campionati e il quarto canale digitale e calcolare la velocità dichiarando l’ipotesi sul ritmo di quest’ultimo. |
