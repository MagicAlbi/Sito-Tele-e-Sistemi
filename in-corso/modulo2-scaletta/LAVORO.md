# Modulo 2 · Come viaggiano i dati tra due sedi

**Scaletta approvata dal docente.** Cinque lezioni e un laboratorio finale. Un consorzio agricolo deve portare alla sede le misure raccolte nei campi. Lo stesso disegno si completa lezione dopo lezione, dal primo tratto del collegamento fino all’arrivo dei dati.

**Bozza testuale della 2.1 approvata.** [Testo completo](BOZZA-2.1.md), con DTE/DCE e confronto ISO/OSI–TCP/IP. Resta da rivedere il [riscontro sulla traccia AIS con proposta di esercizio per la 2.4](RISCONTRO-AIS.md).

## 2.1 · Come fanno due sedi a comunicare?

- **Partenza.** Una misura viene registrata sul campo. Dove deve arrivare? Disegnare i dispositivi alle estremità e il collegamento tra loro. Introdurre LAN come rete locale e WAN come rete che collega sedi lontane.
- **Da spiegare.** Sul tratto fisico, il DTE è il dispositivo che consegna o riceve i dati. Il DCE è il dispositivo che li adatta alla linea. Mostrare i due ruoli in un esempio router–modem. Seguire poi un dato attraverso i livelli della comunicazione, richiamando dal Modulo 1 a cosa servono il modello ISO/OSI e la suite TCP/IP.
- **Prova breve.** Dare lo schema senza etichette e chiedere di segnare chi consegna i dati, chi li mette sulla linea e dove termina la rete locale.
- **Per l’esame.** Disegnare il percorso delle misure dai sensori, attraverso i punti di raccolta, fino alla sede. Spiegare con un esempio come si confrontano ISO/OSI e TCP/IP. Riferimenti alla suppletiva 2025, parte I A, e all’ordinaria 2025, quesito 2. La scelta delle tecnologie radio del progetto agricolo si completa nel Modulo 4.

## 2.2 · Scegliere l’accesso e verificare se basta

- **Partenza.** La sede deve ricevere aggiornamenti regolari dai campi. Che differenza fa avere un accesso sempre predisposto oppure attivarlo quando serve?
- **Da spiegare.** Confrontare accesso commutato e collegamento dedicato con uno schema. Poi mostrare come, all’interno di una rete, il traffico può usare un circuito riservato oppure viaggiare in pacchetti su risorse condivise. Distinguere le due scelte con un caso di accesso dedicato a una rete a pacchetti. Spiegare che si forma una coda quando arrivano più dati di quanti il tratto riesca a smaltirne.
- **Prova breve.** Confrontare quanti messaggi arrivano e quanti ne passano nello stesso intervallo. Chiedere che cosa succede se raddoppiano gli invii e a quale dato si appoggia la previsione.
- **Per l’esame.** Scegliere e motivare un collegamento tra due sedi in base a distanza, traffico e continuità del servizio. Confrontare il traffico richiesto con la capacità utile. Riferimenti all’ordinaria 2026, parte I C, e all’ordinaria 2025, parte I C. Il calcolo completo dei turni radio della traccia 2025 si svolge nel Modulo 3.

## 2.3 · Rame e fibra, ripasso con un caso d’esame

- **Partenza.** Su tre disegni, chiedere agli studenti di indicare dove arriva la fibra e dove c’è ancora rame. Riprendere xDSL come accesso sul doppino telefonico, FTTC come fibra fino all’armadio e FTTH come fibra fino all’abitazione. Usare le risposte per capire quali passaggi riprendere.
- **Da spiegare.** Passare subito a due sedi da collegare in fibra. Riprendere il bilancio ottico già visto a Sistemi e Reti. Sommare le perdite delle tratte, dei giunti e delle connessioni e confrontarle con la perdita sopportata dagli apparati. Controllare anche la velocità richiesta. Usare pochi dati da una scheda tecnica per capire come si scelgono fibra, moduli ottici e dispositivi alle estremità.
- **Prova breve.** Svolgere insieme una scelta fra due opzioni e chiedere quale soddisfa sia il requisito di perdita sia quello di velocità. Lasciare un caso simile per la prova autonoma.
- **Per l’esame.** Valutare attenuazione e banda di un collegamento su più tratte e motivare la scelta di fibra, dispositivi ottici e apparati terminali. Riferimento alla straordinaria 2025, quesito 2.

## 2.4 · Da una misura a un messaggio trasmesso

- **Partenza.** Alla sede arriva il valore «23». Che cosa manca per capire chi l’ha misurato, quando e con quale unità?
- **Da spiegare.** Costruire il messaggio con identificativo, istante e misure. Scegliere ordine, unità, precisione e spazio per ogni campo. Mostrare poi come il protocollo di linea trasporta il messaggio in una trama. Usare HDLC per riconoscere i confini della trama, i dati utili e il controllo degli errori. Presentare PPP con un esempio breve di collegamento fra due punti e spiegare che concorda i parametri del collegamento e può richiedere l’autenticazione.
- **Prova breve.** Preparare la tabella dei campi di un messaggio, calcolarne i bit e aggiungere i campi di servizio indicati. Confrontare i bit del messaggio con il totale trasmesso.
- **Per l’esame.** Definire un formato che il ricevente possa interpretare e giustificarne la lunghezza. Leggere una trama HDLC fornita e ricavare quanti bit restano disponibili per i dati. Riferimenti alla suppletiva 2025, parte I B, e all’ordinaria 2025, parte I C.

## 2.5 · Indirizzi e percorso dei dati

- **Partenza.** Il dispositivo che raccoglie i dati deve inviarli a un server della sede. Il server è sulla stessa rete o bisogna passare dal router?
- **Da spiegare.** Contare concentratori e altri apparati, scegliere una sottorete abbastanza grande e assegnare indirizzi e gateway, cioè il router da usare per uscire dalla rete locale. Seguire poi un pacchetto in una tabella con poche rotte, compresa quella predefinita. Con un unico guasto, confrontare *distance vector*, in cui i router ricevono informazioni sulle distanze dai vicini, e *link state*, in cui ciascun router costruisce una mappa dei collegamenti e calcola i percorsi.
- **Prova breve.** Scegliere la sottorete per il campo, motivare la riserva di indirizzi e indicare il primo passo di un pacchetto diretto alla sede.
- **Per l’esame.** Proporre e motivare un piano IP a partire da almeno 13 concentratori e comprendere gli altri dispositivi IP. Spiegare in poche righe come differiscono i due modi di aggiornare le rotte. Riferimenti alla suppletiva 2025, parte I D, all’ordinaria 2025, quesito 1, e all’ordinaria 2026, parte I B.

## Laboratorio, verifica e materiali per la classe

- **Laboratorio guidato.** Completare il progetto agricolo già presente nel sito. Consegna in tre passi: disegno della rete con il collegamento motivato, tabella dei campi del messaggio, tabella degli indirizzi IP. Riprendere la fibra con il caso fra due sedi della lezione 2.3.
- **Prova autonoma.** Cambiare scenario o dati e chiedere agli studenti di disegnare, scegliere, calcolare e spiegare. Alternare dimensionamento in fibra, messaggi e piano IP. Il calcolo della capacità entra nel caso in cui serve decidere se il collegamento basta.
- **Struttura delle lezioni.** Una domanda concreta all’inizio, uno schema che accompagna la spiegazione, un esempio svolto e una prova da fare. Introdurre ciascuna sigla dopo aver mostrato a quale problema risponde. La presentazione alla classe segue lo stesso esempio e si chiude con «Da ricordare».
- **Profondità.** Il percorso comune privilegia le scelte e i calcoli richiesti dalle tracce. L’8N1 resta disponibile come eventuale esempio quando si riprende la trasmissione seriale nel Modulo 3. Calcoli ripetitivi su E1 e quote PON, dettagli di cablaggio seriale e fasi interne di PPP escono dalla scaletta comune.

## Base e controlli

- **Base.** Versione locale `7dbfe2e`, programmazione di Telecomunicazioni 5A, macroargomento 2, programmazione di Sistemi e Reti 4A, [mappa delle tracce di Telecomunicazioni 2025](../preparazione-esame-2025/MAPPA.md) e [ordinaria 2026 di Sistemi e Reti](https://simonezanella.it/wp-content/uploads/2020/10/Ordinaria-2026.pdf#page=2). Il docente indica che fibra, FTTC, FTTH e bilancio ottico sono già stati affrontati l’anno precedente.
- **File coinvolti dopo l’approvazione.** Lezioni 2.1–2.5 e relative presentazioni, laboratorio, esercizi, quiz e verifica del Modulo 2.
- **Controlli della scaletta.** DTE/DCE e accesso remoto nelle lezioni 2.1–2.2. Accessi commutati e dedicati nella 2.2. xDSL e FTTx nella 2.3. Protocolli di linea nella 2.4. Ogni lezione indica una prova breve e una prestazione d’esame. Il ripasso della fibra è raccolto in una lezione applicata.
- **Prossimo passo.** Alla ripresa con il docente, la mattina del 16 dicembre 2026, preparare solo la pagina 2.1 in anteprima nell’area di lavoro. Mantenere il linguaggio della bozza, inserire lo schema delle due sedi e la prova finale con la soluzione da aprire. Mostrare l’anteprima al docente prima di intervenire sulla pagina destinata agli studenti.
